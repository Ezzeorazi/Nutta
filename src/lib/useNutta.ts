"use client";

import { useEffect, useState } from "react";
import { db, guardar, id } from "@/lib/db";
import { downscaleImage } from "@/lib/image";
import { useConsulta, useReconexion, type Query } from "@/lib/useConsulta";
import { localDateFromMs, startOfLocalDayMs } from "@/lib/types";
import type { Profile } from "@/lib/nutrition";
import { caloriesFor, type DrinkOption } from "@/lib/drinks";
import { parseRoutineExercises } from "@/lib/routine";
import type { PlanDay } from "@/lib/plan";
import type {
  BodyPart,
  ChatMessage,
  CustomExercise,
  CustomGoal,
  DailyMetrics,
  DrinkEntry,
  ExerciseEntry,
  ExerciseKind,
  FavoriteFood,
  FoodEntry,
  GoalKind,
  MeasureEntry,
  MemoryFact,
  MemoryKind,
  PhotoEntry,
  PlanPick,
  PlanSwap,
  Recipe,
  RecipeItem,
  RoutineDayRecord,
  StrengthSet,
  Supplement,
  SupplementLog,
  Vacation,
  WeightEntry,
} from "@/lib/types";

/** Foto de progreso con la URL ya resuelta desde $files. */
export type ResolvedPhoto = PhotoEntry & { url?: string };

/** Suscripción Web Push de un dispositivo (ver `lib/push.ts`). */
export type PushSubRecord = {
  id: string;
  endpoint: string;
  p256dh: string;
  auth: string;
  tzOffset: number;
  createdAt: number;
};

/**
 * Los datos, partidos en grupos: una consulta por grupo.
 *
 * Antes era UNA con las 22 tablas y todo el historial. InstantDB corta lo que
 * pase de 5 segundos, así que alcanzaba con que tardara esa para quedarse sin
 * nada, y crecía con cada serie cargada. Partida, cada grupo tiene sus propios
 * 5 segundos y si uno falla los demás siguen andando.
 *
 * El corte sigue lo que necesita cada pantalla, no el parecido entre tablas:
 * - `base`: tablas chicas sin las que no se puede abrir (el perfil, y todo lo
 *   que decide qué toca hoy). Los avisos van acá porque activarlos sin saber
 *   si el teléfono ya estaba suscrito duplica la fila.
 * - `entreno`: lo que más crece.
 * - `comida` y `chat`: se piden solo si se usan (ver `useNutta`).
 */
const GRUPOS = {
  base: {
    profiles: {},
    weights: {},
    metrics: {},
    vacations: {},
    routineDays: {},
    planSwaps: {},
    planPicks: {},
    customExercises: {},
    pushSubs: {},
  },
  entreno: { strengthSets: {}, exercises: {} },
  progreso: {
    measures: {},
    customGoals: {},
    photos: {},
    supplements: {},
    supplementLogs: {},
    memories: {},
  },
  comida: { foods: {}, drinks: {}, favorites: {}, recipes: {} },
  chat: { messages: {} },
} satisfies Record<string, Query>;

export type Grupo = keyof typeof GRUPOS;

/** Cómo viene cada grupo, para decidir qué se puede mostrar. */
export type EstadoGrupo = {
  /** Se pidió. `comida` y `chat` pueden no hacer falta. */
  pedido: boolean;
  /** Hay algo para mostrar, aunque sea la copia del teléfono. */
  listo: boolean;
  /** El error crudo mientras la base no conteste, o `null`. */
  error: string | null;
  /** Fallas seguidas. */
  fallas: number;
};

/**
 * Capa de datos de Nutta sobre InstantDB.
 *
 * Centraliza auth, las consultas de las entidades del usuario, el filtrado por
 * `owner` (se consulta sin `where` y se filtra en cliente, ver db.ts) y las
 * mutaciones. Antes vivía todo dentro de page.tsx; extraerlo permite crecer
 * sin volver frágil la pantalla principal.
 */
export function useNutta({
  comida,
  chat,
}: {
  /** Si hace falta traer las comidas. */
  comida: boolean;
  /** Si hace falta traer el historial del chat. */
  chat: boolean;
}) {
  const { isLoading: authLoading, user } = db.useAuth();
  const owner = user?.id;

  // Una vez pedido, se queda: soltarlo al salir de la pantalla y volver a
  // traerlo al entrar sería más trabajo para la base, no menos.
  const [conComida, setConComida] = useState(comida);
  if (comida && !conComida) setConComida(true);
  const [conChat, setConChat] = useState(chat);
  if (chat && !conChat) setConChat(true);

  useReconexion();
  const base = useConsulta(owner, GRUPOS.base);
  const entreno = useConsulta(owner, GRUPOS.entreno);
  const progreso = useConsulta(owner, GRUPOS.progreso);
  const comidas = useConsulta(owner, conComida ? GRUPOS.comida : null);
  const mensajes = useConsulta(owner, conChat ? GRUPOS.chat : null);

  const estadoDe = (
    c: { data: unknown; error: string | null; fallas: number },
    pedido = true,
  ): EstadoGrupo => ({
    pedido,
    listo: c.data !== undefined,
    error: c.error,
    fallas: c.fallas,
  });
  const grupos: Record<Grupo, EstadoGrupo> = {
    base: estadoDe(base),
    entreno: estadoDe(entreno),
    progreso: estadoDe(progreso),
    comida: estadoDe(comidas, conComida),
    chat: estadoDe(mensajes, conChat),
  };
  const reintentar = () => {
    for (const c of [base, entreno, progreso, comidas, mensajes])
      if (c.error) c.reintentar();
  };

  const data = {
    ...base.data,
    ...entreno.data,
    ...progreso.data,
    ...comidas.data,
    ...mensajes.data,
  };

  // El `date` efectivo se deriva del createdAt LOCAL (con fallback al date
  // guardado): así los registros quedan en el día correcto aunque se hayan
  // guardado en UTC (bug histórico), sin esperar la migración.
  const foods = (
    (data.foods ?? []) as unknown as (FoodEntry & { owner: string })[]
  )
    .filter((f) => f.owner === owner)
    .map((f) => (f.createdAt ? { ...f, date: localDateFromMs(f.createdAt) } : f));
  const drinks = (
    (data.drinks ?? []) as unknown as (DrinkEntry & { owner: string })[]
  )
    .filter((d) => d.owner === owner)
    .map((d) => (d.createdAt ? { ...d, date: localDateFromMs(d.createdAt) } : d));
  const exercises = (
    (data.exercises ?? []) as unknown as (ExerciseEntry & { owner: string })[]
  )
    .filter((e) => e.owner === owner)
    .map((e) => (e.createdAt ? { ...e, date: localDateFromMs(e.createdAt) } : e));
  const messages = (
    (data.messages ?? []) as unknown as (ChatMessage & { owner: string })[]
  )
    .filter((m) => m.owner === owner)
    .sort((a, b) => a.createdAt - b.createdAt);
  const memories = (
    (data.memories ?? []) as unknown as (MemoryFact & { owner: string })[]
  )
    .filter((m) => m.owner === owner)
    .sort((a, b) => b.createdAt - a.createdAt);
  const weights = (
    (data.weights ?? []) as unknown as (WeightEntry & { owner: string })[]
  )
    .filter((w) => w.owner === owner)
    .sort((a, b) => a.date.localeCompare(b.date));
  const metrics = (
    (data.metrics ?? []) as unknown as (DailyMetrics & { owner: string })[]
  )
    .filter((m) => m.owner === owner)
    .map((m) => (m.createdAt ? { ...m, date: localDateFromMs(m.createdAt) } : m));
  const measures = (
    (data.measures ?? []) as unknown as (MeasureEntry & { owner: string })[]
  )
    .filter((m) => m.owner === owner)
    .sort((a, b) => a.date.localeCompare(b.date));
  const supplements = (
    (data.supplements ?? []) as unknown as (Supplement & { owner: string })[]
  )
    .filter((s) => s.owner === owner)
    .sort((a, b) => a.createdAt - b.createdAt);
  const supplementLogs = (
    (data.supplementLogs ?? []) as unknown as (SupplementLog & {
      owner: string;
    })[]
  )
    .filter((s) => s.owner === owner)
    .map((s) => (s.createdAt ? { ...s, date: localDateFromMs(s.createdAt) } : s));
  const pushSubs = (
    (data.pushSubs ?? []) as unknown as (PushSubRecord & { owner: string })[]
  ).filter((s) => s.owner === owner);
  const strengthSets = (
    (data.strengthSets ?? []) as unknown as (StrengthSet & {
      owner: string;
    })[]
  )
    .filter((s) => s.owner === owner)
    .map((s) => ({ ...s, date: localDateFromMs(s.createdAt) }))
    .sort((a, b) => a.createdAt - b.createdAt);
  // Los cambios de ejercicio guardan su `date` de entrada (no hay filas
  // viejas mal-fechadas que corregir), así que se lee tal cual.
  const planSwaps = (
    (data.planSwaps ?? []) as unknown as (PlanSwap & { owner: string })[]
  )
    .filter((s) => s.owner === owner)
    .sort((a, b) => a.createdAt - b.createdAt);
  // Días del plan elegidos a mano, por fecha (modo vacaciones).
  const planPicks = (
    (data.planPicks ?? []) as unknown as (PlanPick & { owner: string })[]
  ).filter((p) => p.owner === owner);
  // Días de la rutina editados (ver `lib/routine.ts`).
  const routineDays: RoutineDayRecord[] = (
    (data.routineDays ?? []) as unknown as (Omit<RoutineDayRecord, "exercises"> & {
      owner: string;
      exercises: string;
    })[]
  )
    .filter((d) => d.owner === owner)
    .map((d) => ({ ...d, exercises: parseRoutineExercises(d.exercises) }));
  // Ejercicios propios y overrides de medición/foto del catálogo.
  const customExercises = (
    (data.customExercises ?? []) as unknown as (CustomExercise & { owner: string })[]
  )
    .filter((c) => c.owner === owner)
    .sort((a, b) => a.name.localeCompare(b.name, "es"));
  // Tramos de vacaciones, del más reciente al más viejo: el activo, si hay
  // uno, es el primero que cubra el día que se esté mirando.
  const vacations = (
    (data.vacations ?? []) as unknown as (Vacation & { owner: string })[]
  )
    .filter((v) => v.owner === owner)
    .sort((a, b) => b.start.localeCompare(a.start));
  const customGoals = (
    (data.customGoals ?? []) as unknown as (CustomGoal & { owner: string })[]
  )
    .filter((g) => g.owner === owner)
    .sort((a, b) => a.createdAt - b.createdAt);
  const favorites = (
    (data.favorites ?? []) as unknown as (FavoriteFood & { owner: string })[]
  )
    .filter((f) => f.owner === owner)
    .sort((a, b) => b.createdAt - a.createdAt);
  const recipes: Recipe[] = (
    (data.recipes ?? []) as unknown as {
      id: string;
      owner: string;
      name: string;
      items: string;
      createdAt: number;
    }[]
  )
    .filter((r) => r.owner === owner)
    .sort((a, b) => b.createdAt - a.createdAt)
    .map((r) => {
      let items: RecipeItem[] = [];
      try {
        const parsed = JSON.parse(r.items);
        if (Array.isArray(parsed)) items = parsed;
      } catch {
        // receta sin items válidos → lista vacía
      }
      return { id: r.id, name: r.name, items, createdAt: r.createdAt };
    });
  const photoRecords = (
    (data.photos ?? []) as unknown as (PhotoEntry & { owner: string })[]
  )
    .filter((p) => p.owner === owner)
    .sort((a, b) => a.date.localeCompare(b.date));

  // Las URLs de storage se resuelven por path con la API de storage (no se
  // puede consultar $files como entidad porque no está en el esquema).
  const [photoUrls, setPhotoUrls] = useState<Record<string, string>>({});
  const photoKey = photoRecords.map((p) => p.path).join("|");
  useEffect(() => {
    let cancelled = false;
    const missing = photoRecords.filter((p) => !photoUrls[p.path]);
    if (missing.length === 0) return;
    (async () => {
      const resolved: Record<string, string> = {};
      await Promise.all(
        missing.map(async (p) => {
          try {
            const url = await db.storage.getDownloadUrl(p.path);
            if (url) resolved[p.path] = String(url);
          } catch {
            // sin URL: la foto simplemente no se muestra
          }
        }),
      );
      if (!cancelled && Object.keys(resolved).length) {
        setPhotoUrls((prev) => ({ ...prev, ...resolved }));
      }
    })();
    return () => {
      cancelled = true;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [photoKey]);

  const photos: ResolvedPhoto[] = photoRecords.map((p) => ({
    ...p,
    url: photoUrls[p.path],
  }));
  const profileRec = (
    (data.profiles ?? []) as unknown as (Profile & {
      id: string;
      owner: string;
    })[]
  ).find((p) => p.owner === owner);
  const profileId = profileRec?.id;
  const profile = (profileRec
    ? {
        sex: profileRec.sex,
        age: profileRec.age,
        weight: profileRec.weight,
        height: profileRec.height,
        activity: profileRec.activity,
        objective: profileRec.objective,
      }
    : null) as Profile | null;

  // Las dos migraciones de abajo escriben según lo que leen, así que esperan a
  // tener leído TODO lo que tocan y a que la base esté contestando.
  const leido = (g: EstadoGrupo) => g.listo && !g.error;
  const baseLista = leido(grupos.base);
  const todoLeido = leido(grupos.entreno) && leido(grupos.comida);

  // Migración única de los datos locales (localStorage) a la cuenta.
  useEffect(() => {
    // Sin saber qué hay en la base no se migra NADA: copiar encima solo puede
    // duplicar.
    if (!user || !baseLista) return;
    if (localStorage.getItem("nutta.migrated")) return;
    try {
      const lsFoods = JSON.parse(localStorage.getItem("nutta.foods") || "[]");
      const lsEx = JSON.parse(localStorage.getItem("nutta.exercises") || "[]");
      const lsProfile = JSON.parse(
        localStorage.getItem("nutta.profile") || "null",
      );
      const txns = [];
      for (const f of lsFoods) {
        txns.push(
          db.tx.foods[id()].update({
            owner: user.id,
            date: f.date,
            meal: f.meal,
            name: f.name,
            qty: f.qty,
            calories: f.calories,
            protein: f.protein,
            carbs: f.carbs,
            fat: f.fat,
          }),
        );
      }
      for (const e of lsEx) {
        txns.push(
          db.tx.exercises[id()].update({
            owner: user.id,
            date: e.date,
            name: e.name,
            minutes: e.minutes,
            caloriesBurned: e.caloriesBurned,
          }),
        );
      }
      if (lsProfile && !profileId) {
        txns.push(
          db.tx.profiles[id()].update({
            owner: user.id,
            sex: lsProfile.sex,
            age: lsProfile.age,
            weight: lsProfile.weight,
            height: lsProfile.height,
            activity: lsProfile.activity,
            objective: lsProfile.objective,
          }),
        );
      }
      localStorage.setItem("nutta.migrated", "1");
      if (txns.length) db.transact(txns);
    } catch {
      // si algo falla, no bloquea la app
    }
  }, [user, baseLista, profileId]);

  // Migración única: corrige el `date` de registros mal-fechados por el bug de
  // UTC, reescribiéndolo con el día LOCAL de su createdAt.
  useEffect(() => {
    if (!user || !todoLeido) return;
    if (localStorage.getItem("nutta.datefix.v1")) return;
    try {
      const txns = [];
      for (const f of foods) {
        if (!f.createdAt) continue;
        const correct = localDateFromMs(f.createdAt);
        if (f.date !== correct) {
          txns.push(db.tx.foods[f.id].update({ date: correct }));
        }
      }
      for (const e of exercises) {
        if (!e.createdAt) continue;
        const correct = localDateFromMs(e.createdAt);
        if (e.date !== correct) {
          txns.push(db.tx.exercises[e.id].update({ date: correct }));
        }
      }
      for (const s of strengthSets) {
        const correct = localDateFromMs(s.createdAt);
        if (s.date !== correct) {
          txns.push(db.tx.strengthSets[s.id].update({ date: correct }));
        }
      }
      localStorage.setItem("nutta.datefix.v1", "1");
      if (txns.length) db.transact(txns);
    } catch {
      // no bloquea la app
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [user, todoLeido]);

  const saveProfile = (p: Profile) => {
    if (!user) return;
    if (profileId) guardar(db.tx.profiles[profileId].update(p));
    else guardar(db.tx.profiles[id()].update({ owner: user.id, ...p }));

    // El peso del onboarding siembra la serie de la balanza. Sin esto los dos
    // valores nacen separados: el perfil dice 94 para siempre y la balanza
    // arranca vacía, y todas las metas se calculan con un número que nadie
    // volvió a tocar. A partir del primer pesaje manda `weights` (ver
    // `effectiveWeight`), así que solo se siembra si todavía no hay ninguno.
    if (weights.length === 0 && p.weight > 0) {
      const todayISO = localDateFromMs(Date.now());
      guardar(
        db.tx.weights[id()].update({
          owner: user.id,
          date: todayISO,
          kg: p.weight,
          createdAt: Date.now(),
        }),
      );
    }
  };

  /** Agrega un alimento. Devuelve el id creado (para deshacer). */
  const addFood = (entry: FoodEntry) => {
    if (!user) return null;
    const fid = id();
    guardar(
      db.tx.foods[fid].update({
        owner: user.id,
        date: entry.date,
        meal: entry.meal,
        name: entry.name,
        qty: entry.qty,
        calories: entry.calories,
        protein: entry.protein,
        carbs: entry.carbs,
        fat: entry.fat,
        createdAt: entry.createdAt ?? Date.now(),
      }),
    );
    return fid;
  };
  const removeFood = (fid: string) => guardar(db.tx.foods[fid].delete());

  /**
   * Registra un trago/cerveza del catálogo en la porción indicada. Las kcal se
   * derivan de los ml (una caguama no son las kcal de una lata). Devuelve el id
   * creado (para deshacer).
   */
  const addDrink = (
    opt: DrinkOption,
    ml: number,
    date: string,
    createdAt?: number,
  ) => {
    if (!user) return null;
    const did = id();
    guardar(
      db.tx.drinks[did].update({
        owner: user.id,
        date,
        catalogId: opt.id,
        name: opt.name,
        brand: opt.brand,
        category: opt.category,
        ml,
        calories: caloriesFor(opt, ml),
        emoji: opt.emoji,
        createdAt: createdAt ?? Date.now(),
      }),
    );
    return did;
  };
  const removeDrink = (did: string) => guardar(db.tx.drinks[did].delete());

  const addFavorite = (fav: Omit<FavoriteFood, "id" | "createdAt">) => {
    if (!user || !fav.name.trim()) return;
    const dup = favorites.find(
      (f) => f.name.toLowerCase() === fav.name.trim().toLowerCase(),
    );
    if (dup) return;
    guardar(
      db.tx.favorites[id()].update({
        owner: user.id,
        name: fav.name.trim(),
        qty: fav.qty,
        calories: fav.calories,
        protein: fav.protein,
        carbs: fav.carbs,
        fat: fav.fat,
        createdAt: Date.now(),
      }),
    );
  };
  const removeFavorite = (fid: string) =>
    guardar(db.tx.favorites[fid].delete());

  const addRecipe = (name: string, items: RecipeItem[]) => {
    if (!user || !name.trim() || items.length === 0) return;
    guardar(
      db.tx.recipes[id()].update({
        owner: user.id,
        name: name.trim(),
        items: JSON.stringify(items),
        createdAt: Date.now(),
      }),
    );
  };
  const removeRecipe = (rid: string) =>
    guardar(db.tx.recipes[rid].delete());

  /** Agrega un ejercicio de cardio. Devuelve el id creado (para deshacer). */
  /** Con `eid` pisa ese registro (o lo vuelve a crear, si se había borrado). */
  const addExercise = (entry: Omit<ExerciseEntry, "id">, eid = id()) => {
    if (!user) return null;
    guardar(
      db.tx.exercises[eid].update({
        owner: user.id,
        date: entry.date,
        name: entry.name,
        minutes: entry.minutes,
        caloriesBurned: entry.caloriesBurned,
        createdAt: entry.createdAt ?? Date.now(),
        ...(entry.source && { source: entry.source }),
        // `null` borra el que había: si se sacan los kilos, no puede quedar el
        // número viejo en el registro.
        ...(entry.kg !== undefined && { kg: entry.kg }),
        ...(entry.avgHeartRate != null && { avgHeartRate: entry.avgHeartRate }),
        ...(entry.maxHeartRate != null && { maxHeartRate: entry.maxHeartRate }),
        ...(entry.trainingEffect != null && {
          trainingEffect: entry.trainingEffect,
        }),
      }),
    );
    return eid;
  };
  const removeExercise = (eid: string) =>
    guardar(db.tx.exercises[eid].delete());

  /** Agrega un mensaje al historial del chat. Devuelve su id. */
  const addMessage = (role: ChatMessage["role"], text: string) => {
    if (!user) return null;
    const mid = id();
    guardar(
      db.tx.messages[mid].update({
        owner: user.id,
        role,
        text,
        createdAt: Date.now(),
      }),
    );
    return mid;
  };
  const removeMessage = (mid: string) =>
    guardar(db.tx.messages[mid].delete());

  /** Guarda un hecho en la memoria del usuario (evita duplicar textos iguales). */
  const addMemory = (kind: MemoryKind, text: string) => {
    if (!user) return null;
    const clean = text.trim();
    if (!clean) return null;
    const dup = memories.find(
      (m) => m.kind === kind && m.text.toLowerCase() === clean.toLowerCase(),
    );
    if (dup) return dup.id;
    const mid = id();
    guardar(
      db.tx.memories[mid].update({
        owner: user.id,
        kind,
        text: clean,
        createdAt: Date.now(),
      }),
    );
    return mid;
  };
  const removeMemory = (mid: string) =>
    guardar(db.tx.memories[mid].delete());

  const targetWeight = (
    profileRec as unknown as { targetWeight?: number } | undefined
  )?.targetWeight;
  const setTargetWeight = (kg: number) => {
    if (!profileId) return;
    guardar(db.tx.profiles[profileId].update({ targetWeight: kg }));
  };

  /** Registra el peso del día (upsert: si ya hay uno ese día, lo actualiza). */
  const addWeight = (kg: number, date: string) => {
    if (!user || !(kg > 0)) return;
    const existing = weights.find((w) => w.date === date) as
      | (WeightEntry & { id: string })
      | undefined;
    const wid = existing?.id ?? id();
    guardar(
      db.tx.weights[wid].update({
        owner: user.id,
        date,
        kg,
        createdAt: Date.now(),
      }),
    );
  };
  const removeWeight = (wid: string) =>
    guardar(db.tx.weights[wid].delete());

  /** Registra una medida corporal del día (upsert por parte + día). */
  const addMeasure = (part: BodyPart, cm: number, date: string) => {
    if (!user || !(cm > 0)) return;
    const existing = measures.find(
      (m) => m.part === part && m.date === date,
    ) as (MeasureEntry & { id: string }) | undefined;
    const mid = existing?.id ?? id();
    guardar(
      db.tx.measures[mid].update({
        owner: user.id,
        date,
        part,
        cm,
        createdAt: Date.now(),
      }),
    );
  };
  const removeMeasure = (mid: string) =>
    guardar(db.tx.measures[mid].delete());

  const addSupplement = (
    name: string,
    dose?: string,
    time?: string,
    defaultQty?: number,
    unit?: string,
    protein?: number,
  ) => {
    if (!user || !name.trim()) return;
    guardar(
      db.tx.supplements[id()].update({
        owner: user.id,
        name: name.trim(),
        ...(dose?.trim() ? { dose: dose.trim() } : {}),
        ...(time?.trim() ? { time: time.trim() } : {}),
        ...(defaultQty && defaultQty > 0 ? { defaultQty } : {}),
        ...(unit?.trim() ? { unit: unit.trim() } : {}),
        ...(protein && protein > 0 ? { protein } : {}),
        createdAt: Date.now(),
      }),
    );
  };
  const removeSupplement = (sid: string) =>
    guardar(db.tx.supplements[sid].delete());

  /**
   * Guarda (o actualiza) la suscripción push de ESTE dispositivo. Se identifica
   * por `endpoint`: el navegador puede renovarlo, y duplicar la fila haría que
   * el mismo teléfono reciba el aviso dos veces.
   */
  const savePushSub = (
    keys: { endpoint: string; p256dh: string; auth: string },
    tzOffset: number,
  ) => {
    if (!user) return;
    const existing = pushSubs.find((s) => s.endpoint === keys.endpoint);
    guardar(
      db.tx.pushSubs[existing?.id ?? id()].update({
        owner: user.id,
        endpoint: keys.endpoint,
        p256dh: keys.p256dh,
        auth: keys.auth,
        tzOffset,
        createdAt: existing?.createdAt ?? Date.now(),
      }),
    );
  };

  const removePushSub = (endpoint: string) => {
    const existing = pushSubs.find((s) => s.endpoint === endpoint);
    if (existing) guardar(db.tx.pushSubs[existing.id].delete());
  };

  /**
   * Registra una serie de fuerza. Devuelve el id creado (para deshacer).
   * El `date` efectivo y el ORDEN de las series se derivan del `createdAt`:
   * para hoy es Date.now(); para un día pasado, el llamador pasa un timestamp
   * anclado a ese día (mediodía + offset por serie) para no saltar a hoy.
   */
  const addSet = (
    exercise: string,
    reps: number,
    weight: number,
    date: string,
    createdAt?: number,
    machine?: string,
  ) => {
    if (!user || !exercise.trim() || !(reps > 0)) return null;
    const sid = id();
    guardar(
      db.tx.strengthSets[sid].update({
        owner: user.id,
        date,
        exercise: exercise.trim(),
        reps,
        weight: weight || 0,
        ...(machine?.trim() ? { machine: machine.trim() } : {}),
        createdAt: createdAt ?? Date.now(),
      }),
    );
    return sid;
  };
  const removeSet = (sid: string) =>
    guardar(db.tx.strengthSets[sid].delete());

  /** Corrige reps/peso de una serie ya cargada (no toca su día ni su orden). */
  const updateSet = (sid: string, reps: number, weight: number) => {
    if (!user || !(reps > 0)) return;
    guardar(
      db.tx.strengthSets[sid].update({ reps, weight: weight || 0 }),
    );
  };

  /**
   * Cambia un ejercicio de la rutina por otro, solo para ese día. Repetir el
   * cambio sobre el mismo ejercicio lo pisa en vez de acumular filas.
   */
  const swapExercise = (date: string, from: string, to: string) => {
    if (!user || !from.trim() || !to.trim()) return;
    const existing = planSwaps.find((s) => s.date === date && s.from === from);
    guardar(
      db.tx.planSwaps[existing?.id ?? id()].update({
        owner: user.id,
        date,
        from,
        to: to.trim(),
        createdAt: startOfLocalDayMs(date),
      }),
    );
  };

  /** Vuelve al ejercicio original del plan. */
  const undoSwap = (date: string, from: string) => {
    const existing = planSwaps.find((s) => s.date === date && s.from === from);
    if (existing) guardar(db.tx.planSwaps[existing.id].delete());
  };

  /**
   * Guarda un día de la rutina (pisa al del plan fijo). Uno por día de la
   * semana: guardar de nuevo actualiza la misma fila.
   */
  const saveRoutineDay = (day: PlanDay) => {
    if (!user) return;
    const existing = routineDays.find((d) => d.dow === day.dow);
    const exercises = day.rest
      ? []
      : day.exercises
          .filter((e) => e.name.trim())
          .map((e) => ({
            name: e.name.trim(),
            sets: e.sets.trim(),
            ...(e.weight?.trim() ? { weight: e.weight.trim() } : {}),
          }));
    guardar(
      db.tx.routineDays[existing?.id ?? id()].update({
        owner: user.id,
        dow: day.dow,
        label: day.label.trim() || "Entreno",
        emoji: day.emoji.trim() || "💪",
        exercises: JSON.stringify(exercises),
        cardio: day.cardio?.trim() ?? "",
        rest: !!day.rest,
        updatedAt: Date.now(),
      }),
    );
  };

  /** Vuelve ese día al plan fijo (o a "sin rutina", si no hay plan). */
  const resetRoutineDay = (dow: number) => {
    const existing = routineDays.find((d) => d.dow === dow);
    if (existing) guardar(db.tx.routineDays[existing.id].delete());
  };

  /**
   * Crea o actualiza un ejercicio propio. Sin `id`, se busca por nombre: así
   * cambiar la medición de un ejercicio del catálogo no duplica filas.
   */
  const saveCustomExercise = (x: {
    id?: string;
    name: string;
    kind: ExerciseKind;
    image?: string;
    group?: string;
  }) => {
    if (!user || !x.name.trim()) return;
    const name = x.name.trim();
    const existing = x.id
      ? customExercises.find((c) => c.id === x.id)
      : customExercises.find(
          (c) => c.name.trim().toLowerCase() === name.toLowerCase(),
        );
    guardar(
      db.tx.customExercises[existing?.id ?? id()].update({
        owner: user.id,
        name,
        kind: x.kind,
        image: x.image ?? existing?.image ?? "",
        group: x.group ?? existing?.group ?? "",
        ...(existing ? {} : { createdAt: Date.now() }),
      }),
    );
  };

  /** Borra un ejercicio propio. Sus series quedan: se guardan por nombre. */
  const removeCustomExercise = (cid: string) =>
    guardar(db.tx.customExercises[cid].delete());

  const addGoal = (
    kind: GoalKind,
    label: string,
    target: number,
    ref?: string,
  ) => {
    if (!user || !label.trim() || !(target > 0)) return;
    guardar(
      db.tx.customGoals[id()].update({
        owner: user.id,
        kind,
        label: label.trim(),
        target,
        ...(ref?.trim() ? { ref: ref.trim() } : {}),
        createdAt: Date.now(),
      }),
    );
  };
  const removeGoal = (gid: string) =>
    guardar(db.tx.customGoals[gid].delete());

  /** Sube una foto de progreso (la redimensiona antes) y guarda su metadata. */
  const addPhoto = async (file: File, date: string) => {
    if (!user) return;
    const blob = await downscaleImage(file);
    const path = `progress/${user.id}/${date}-${id()}.jpg`;
    const res = await db.storage.uploadFile(path, blob, {
      contentType: "image/jpeg",
    });
    await db.transact(
      db.tx.photos[id()].update({
        owner: user.id,
        date,
        path,
        fileId: res.data.id,
        createdAt: Date.now(),
      }),
    );
  };
  const removePhoto = (photoId: string, path: string) => {
    guardar(db.tx.photos[photoId].delete());
    void db.storage.delete(path).catch(() => {});
  };

  /** Marca/desmarca un suplemento como tomado en un día (cantidad = la habitual). */
  const toggleSupplement = (supId: string, date: string) => {
    if (!user) return;
    const existing = supplementLogs.find(
      (l) => l.supId === supId && l.date === date,
    ) as (SupplementLog & { id: string }) | undefined;
    if (existing) {
      guardar(db.tx.supplementLogs[existing.id].delete());
    } else {
      const sup = supplements.find((s) => s.id === supId);
      guardar(
        db.tx.supplementLogs[id()].update({
          owner: user.id,
          supId,
          date,
          ...(sup?.defaultQty ? { qty: sup.defaultQty } : {}),
          // Anclado al día: el `date` efectivo del log se deriva del createdAt,
          // así marcar un suplemento en un día pasado no salta a hoy.
          createdAt: startOfLocalDayMs(date),
        }),
      );
    }
  };

  /** Ajusta la cantidad tomada ese día (ej. 2 vs 3 cápsulas). 0 desmarca. */
  const setSupplementQty = (supId: string, date: string, qty: number) => {
    if (!user) return;
    const existing = supplementLogs.find(
      (l) => l.supId === supId && l.date === date,
    ) as (SupplementLog & { id: string }) | undefined;
    const q = Math.max(0, Math.round(qty));
    if (q === 0) {
      if (existing) guardar(db.tx.supplementLogs[existing.id].delete());
      return;
    }
    if (existing) {
      guardar(db.tx.supplementLogs[existing.id].update({ qty: q }));
    } else {
      guardar(
        db.tx.supplementLogs[id()].update({
          owner: user.id,
          supId,
          date,
          qty: q,
          createdAt: startOfLocalDayMs(date),
        }),
      );
    }
  };

  /**
   * Elige (o cambia) el día del plan que se hace en una fecha. Un solo registro
   * por día: volver a elegir pisa lo anterior, no acumula.
   */
  const pickPlanDay = (date: string, dow: number) => {
    if (!user) return;
    const existing = planPicks.find((p) => p.date === date);
    const pid = existing?.id ?? id();
    guardar(
      db.tx.planPicks[pid].update({
        owner: user.id,
        date,
        dow,
        ...(existing ? {} : { createdAt: Date.now() }),
      }),
    );
  };

  /** Vuelve al default del día (la rutina corta de viaje). */
  const clearPlanPick = (date: string) => {
    const existing = planPicks.find((p) => p.date === date);
    if (existing) guardar(db.tx.planPicks[existing.id].delete());
  };

  /**
   * Abre un tramo de vacaciones. Si ya hay uno que cubre el arranque, se
   * extiende en vez de crear otro solapado: dos tramos encimados no cambian
   * nada de lo que hace la app, pero ensucian el historial y la tarjeta.
   */
  const startVacation = (start: string, end: string, label?: string) => {
    if (!user || end < start) return null;
    const overlap = vacations.find((v) => start <= v.end && end >= v.start);
    if (overlap) {
      const merged = {
        start: start < overlap.start ? start : overlap.start,
        end: end > overlap.end ? end : overlap.end,
        ...(label?.trim() ? { label: label.trim() } : {}),
      };
      guardar(db.tx.vacations[overlap.id].update(merged));
      return overlap.id;
    }
    const vid = id();
    guardar(
      db.tx.vacations[vid].update({
        owner: user.id,
        start,
        end,
        ...(label?.trim() ? { label: label.trim() } : {}),
        createdAt: Date.now(),
      }),
    );
    return vid;
  };

  /**
   * Corta el tramo en una fecha: es "volví antes". No lo borra —esos días
   * fueron vacaciones y el historial tiene que poder decirlo—, salvo que se
   * corte antes de que empezara.
   */
  const endVacation = (vid: string, lastDay: string) => {
    const v = vacations.find((x) => x.id === vid);
    if (!v) return;
    if (lastDay < v.start) {
      guardar(db.tx.vacations[vid].delete());
      return;
    }
    // Solo acorta. Se llama con la fecha de HOY, y si se está mirando un viaje
    // que ya terminó, "volví antes" no puede estirarlo hasta hoy.
    if (lastDay < v.end) guardar(db.tx.vacations[vid].update({ end: lastDay }));
  };

  /** Estira (o recorta) la vuelta de un tramo. */
  const extendVacation = (vid: string, end: string) => {
    const v = vacations.find((x) => x.id === vid);
    if (!v || end < v.start) return;
    guardar(db.tx.vacations[vid].update({ end }));
  };

  const removeVacation = (vid: string) =>
    guardar(db.tx.vacations[vid].delete());

  /** Actualiza (o crea) las métricas de bienestar de un día. */
  const setMetric = (
    date: string,
    patch: Partial<
      Pick<
        DailyMetrics,
        "water" | "sleepHours" | "sleepQuality" | "steps" | "restDay"
      >
    >,
  ) => {
    if (!user) return;
    const existing = metrics.find((m) => m.date === date) as
      | (DailyMetrics & { id: string })
      | undefined;
    const mid = existing?.id ?? id();
    guardar(
      db.tx.metrics[mid].update({
        owner: user.id,
        date,
        // createdAt anclado al día: el `date` efectivo se deriva de él, así una
        // métrica cargada para un día pasado no salta a hoy.
        ...(existing ? {} : { createdAt: startOfLocalDayMs(date) }),
        ...patch,
      }),
    );
  };

  return {
    authLoading,
    grupos,
    reintentar,
    user,
    foods,
    drinks,
    exercises,
    messages,
    memories,
    weights,
    metrics,
    measures,
    supplements,
    supplementLogs,
    pushSubs,
    strengthSets,
    planSwaps,
    planPicks,
    routineDays,
    customExercises,
    vacations,
    customGoals,
    favorites,
    recipes,
    photos,
    targetWeight,
    profile,
    profileId,
    saveProfile,
    addFood,
    removeFood,
    addDrink,
    removeDrink,
    addFavorite,
    removeFavorite,
    addRecipe,
    removeRecipe,
    addExercise,
    removeExercise,
    addMessage,
    removeMessage,
    addMemory,
    removeMemory,
    addWeight,
    removeWeight,
    setTargetWeight,
    setMetric,
    addMeasure,
    removeMeasure,
    addSupplement,
    removeSupplement,
    savePushSub,
    removePushSub,
    toggleSupplement,
    setSupplementQty,
    addSet,
    removeSet,
    updateSet,
    swapExercise,
    undoSwap,
    saveRoutineDay,
    resetRoutineDay,
    saveCustomExercise,
    removeCustomExercise,
    pickPlanDay,
    clearPlanPick,
    startVacation,
    endVacation,
    extendVacation,
    removeVacation,
    addGoal,
    removeGoal,
    addPhoto,
    removePhoto,
  };
}
