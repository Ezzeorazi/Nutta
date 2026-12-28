/**
 * Envío de los avisos del plan desde el servidor.
 *
 * Es la mitad que faltaba: hasta ahora el recordatorio vivía en un `setInterval`
 * de la página, así que solo podía sonar con la app abierta —justo cuando no
 * hace falta que te avise—. Acá el cron de Vercel entra por `/api/push/[slot]`,
 * este módulo lee los datos con el SDK admin de InstantDB, arma el MISMO estado
 * del atleta que ve la pantalla y empuja el mensaje al dispositivo.
 *
 * Todo lo horario se calcula con el desfase guardado en la suscripción: el
 * servidor corre en UTC y "son las 8 de la mañana" solo es cierto en un lugar.
 */

import { init } from "@instantdb/admin";
import webpush from "web-push";
import { buildAthleteState } from "@/lib/athlete";
import { APP_ID } from "@/lib/appId";
import { bodyweightResolver, effectiveWeight } from "@/lib/nutrition";
import { PLAN_GOALS, PLAN_SINCE, WEEKLY_PLAN, getPlanDay } from "@/lib/plan";
import { buildWeeklyPlan, freshRoutineDays, parseRoutineExercises } from "@/lib/routine";
import { kindResolver, loadSets } from "@/lib/exerciseKind";
import { isPlanOwner } from "@/lib/planOwner";
import { inSlot, planReminder, type Slot } from "@/lib/reminders";
import {
  planDayFor,
  vacationDays,
  vacationGoals,
  vacationOn,
} from "@/lib/vacation";
import type {
  CustomExercise,
  DailyMetrics,
  DrinkEntry,
  ExerciseEntry,
  FoodEntry,
  PlanPick,
  RoutineDayRecord,
  StrengthSet,
  Supplement,
  SupplementLog,
  Vacation,
  WeightEntry,
} from "@/lib/types";

export type PushSub = {
  id: string;
  owner: string;
  endpoint: string;
  p256dh: string;
  auth: string;
  tzOffset: number;
};

export type SendResult = {
  /** Suscripciones consideradas. */
  total: number;
  sent: number;
  /** Fuera de la franja horaria local (no es un error). */
  skippedHour: number;
  /** Sin nada que valga la pena interrumpir. */
  skippedEmpty: number;
  /** Cuentas que no son las del plan: los avisos son del plan, no aplican. */
  skippedNoPlan: number;
  /** Suscripciones vencidas que se borraron. */
  expired: number;
  failed: number;
};

/** Fecha (YYYY-MM-DD) y hora en la zona del usuario, a partir del desfase. */
export function localParts(ms: number, tzOffsetMinutes: number) {
  const shifted = new Date(ms + tzOffsetMinutes * 60_000);
  return {
    date: shifted.toISOString().slice(0, 10),
    hour: shifted.getUTCHours(),
  };
}

/**
 * El día efectivo de un registro, en la zona del usuario. Replica lo que hace
 * `useNutta` en el cliente (derivar del `createdAt`, con el `date` guardado como
 * respaldo), pero sin depender de la zona horaria del servidor.
 */
function withLocalDate<T extends { date: string; createdAt?: number }>(
  rows: T[],
  tzOffset: number,
): T[] {
  return rows.map((r) =>
    r.createdAt ? { ...r, date: localParts(r.createdAt, tzOffset).date } : r,
  );
}

function adminDb() {
  const adminToken = process.env.INSTANT_ADMIN_TOKEN;
  if (!adminToken) throw new Error("Falta INSTANT_ADMIN_TOKEN");
  return init({ appId: APP_ID, adminToken });
}

function configureWebPush() {
  const publicKey = process.env.NEXT_PUBLIC_VAPID_PUBLIC_KEY;
  const privateKey = process.env.VAPID_PRIVATE_KEY;
  if (!publicKey || !privateKey) {
    throw new Error("Faltan las claves VAPID");
  }
  // `mailto:` es lo que exige el estándar para que el servicio de push tenga a
  // quién avisarle si algo va mal con los envíos.
  webpush.setVapidDetails(
    process.env.VAPID_SUBJECT || "mailto:nutta@example.com",
    publicKey,
    privateKey,
  );
}

/** Manda el aviso de una franja a todos los dispositivos suscritos. */
export async function sendSlot(slot: Slot, now = Date.now()): Promise<SendResult> {
  configureWebPush();
  const db = adminDb();

  const data = (await db.query({
    pushSubs: {},
    profiles: {},
    foods: {},
    drinks: {},
    exercises: {},
    strengthSets: {},
    metrics: {},
    supplements: {},
    supplementLogs: {},
    weights: {},
    vacations: {},
    planPicks: {},
    routineDays: {},
    customExercises: {},
    $users: {},
  })) as unknown as Record<string, unknown[]>;

  // Los avisos hablan del plan del mes, que es de una sola persona (ver
  // lib/planOwner.ts). Al resto no se le manda nada en vez de reclamarle una
  // rutina ajena.
  const users = (data.$users ?? []) as { id: string; email?: string | null }[];
  const planOwners = new Set<string>();
  for (const u of users) if (await isPlanOwner(u.email)) planOwners.add(u.id);

  const subs = (data.pushSubs ?? []) as unknown as PushSub[];
  const result: SendResult = {
    total: subs.length,
    sent: 0,
    skippedHour: 0,
    skippedEmpty: 0,
    skippedNoPlan: 0,
    expired: 0,
    failed: 0,
  };

  const mine = <T extends { owner: string }>(rows: unknown[], owner: string) =>
    (rows as T[]).filter((r) => r.owner === owner);

  for (const sub of subs) {
    const { date: today, hour } = localParts(now, sub.tzOffset);
    // El cron dispara a una hora UTC fija; si en el teléfono son las 3 de la
    // mañana, no se manda nada. Vale más un aviso de menos que uno a deshora.
    if (!inSlot(slot, hour)) {
      result.skippedHour++;
      continue;
    }

    const owner = sub.owner;
    if (!planOwners.has(owner)) {
      result.skippedNoPlan++;
      continue;
    }
    const tz = sub.tzOffset;
    const foods = withLocalDate(mine<FoodEntry & { owner: string }>(data.foods ?? [], owner), tz);
    const drinks = withLocalDate(mine<DrinkEntry & { owner: string }>(data.drinks ?? [], owner), tz);
    const exercises = withLocalDate(
      mine<ExerciseEntry & { owner: string }>(data.exercises ?? [], owner),
      tz,
    );
    const strengthSets = withLocalDate(
      mine<StrengthSet & { owner: string }>(data.strengthSets ?? [], owner),
      tz,
    );
    const metrics = withLocalDate(
      mine<DailyMetrics & { owner: string }>(data.metrics ?? [], owner),
      tz,
    );
    const supplementLogs = withLocalDate(
      mine<SupplementLog & { owner: string }>(data.supplementLogs ?? [], owner),
      tz,
    );
    const supplements = mine<Supplement & { owner: string }>(data.supplements ?? [], owner);
    const weights = mine<WeightEntry & { owner: string }>(data.weights ?? [], owner);
    const profile = mine<{ owner: string; weight: number; objective: string }>(
      data.profiles ?? [],
      owner,
    )[0];
    // Vacaciones: el cron tiene que saberlo tanto como la pantalla. Sin esto el
    // teléfono te reclama el día de pierna desde la playa, que es exactamente
    // lo que el modo viene a evitar.
    const vacations = mine<Vacation & { owner: string }>(data.vacations ?? [], owner);
    const vacation = vacationOn(vacations, today);
    // De viaje el día lo elige el usuario: el aviso tiene que nombrar el que
    // eligió, no el que le tocaría por almanaque.
    const planPicks = mine<PlanPick & { owner: string }>(data.planPicks ?? [], owner);
    // La rutina con los días que editó (ver `lib/routine.ts`).
    const routineDays = mine<
      Omit<RoutineDayRecord, "exercises"> & { owner: string; exercises: string }
    >(data.routineDays ?? [], owner).map((d) => ({
      ...d,
      exercises: parseRoutineExercises(d.exercises),
    }));
    const plan = buildWeeklyPlan(freshRoutineDays(routineDays, PLAN_SINCE), WEEKLY_PLAN);
    const planDay = planDayFor(
      today,
      vacations,
      (iso) => getPlanDay(iso, plan),
      planPicks,
      plan,
    );

    const bodyWeight = effectiveWeight(profile?.weight ?? 0, weights, today);
    // Asistidas y de tiempo, con su carga real (ver `lib/exerciseKind.ts`).
    const kindOf = kindResolver(
      mine<CustomExercise & { owner: string }>(data.customExercises ?? [], owner),
    );
    const state = buildAthleteState({
      foods,
      drinks,
      exercises,
      strengthSets: loadSets(
        strengthSets,
        kindOf,
        bodyweightResolver(profile?.weight ?? 0, weights),
      ),
      metrics,
      supplements,
      supplementLogs,
      // Las metas del plan son las que la app usa por defecto (ver page.tsx);
      // de vacaciones, las flexibles derivadas de ellas.
      goals: vacation ? vacationGoals(PLAN_GOALS) : PLAN_GOALS,
      bodyWeight,
      date: today,
      today,
      objective: profile?.objective as never,
      vacationDays: vacationDays(vacations),
      hour,
    });

    // Si viene registrando comida, mirado en los datos y no en la preferencia de
    // ocultar Hoy: esa vive en el teléfono y el cron no la ve. Una semana sin
    // cargar nada es haber dejado; al volver a cargar, vuelve solo.
    const haceUnaSemana = localParts(now - 7 * 86_400_000, tz).date;
    const conComida = foods.some((f) => f.date >= haceUnaSemana);

    const reminder = planReminder({
      slot,
      date: today,
      state,
      planDay,
      vacation,
      conComida,
    });
    if (!reminder) {
      result.skippedEmpty++;
      continue;
    }

    try {
      await webpush.sendNotification(
        {
          endpoint: sub.endpoint,
          keys: { p256dh: sub.p256dh, auth: sub.auth },
        },
        JSON.stringify({
          title: reminder.title,
          body: reminder.body,
          tag: reminder.tag,
          url: "/",
          requireInteraction: reminder.requireInteraction ?? false,
        }),
      );
      result.sent++;
    } catch (err) {
      // 404/410 = el navegador dio de baja ese endpoint (app desinstalada,
      // permisos revocados). Guardarlo para siempre solo acumula basura.
      const status = (err as { statusCode?: number })?.statusCode;
      if (status === 404 || status === 410) {
        await db.transact(db.tx.pushSubs[sub.id].delete());
        result.expired++;
      } else {
        result.failed++;
      }
    }
  }

  return result;
}
