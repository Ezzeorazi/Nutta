/**
 * El repaso del período: si la rutina está funcionando o no.
 *
 * Es el análisis que hasta ahora había que hacer a mano exportando el CSV:
 * cuánto entrenaste, qué subió, qué está clavado, qué grupo quedó corto y qué
 * del plan no estás haciendo. Los datos ya estaban todos en la app; lo que
 * faltaba era la cuenta.
 *
 * Función pura: no toca la red ni la base. Todo sale de las series cargadas.
 */

import {
  exerciseKey,
  groupsOf,
  lastPerformance,
  MUSCLE_GROUPS,
  machinesFor,
} from "@/lib/gym";
import {
  loadVolume,
  setScore,
  type BodyweightOn,
  type KindOf,
} from "@/lib/exerciseKind";
import type { PlanDay } from "@/lib/plan";
import type { ExerciseKind, StrengthSet } from "@/lib/types";
import { shiftISO } from "@/lib/types";

/** Ventanas del repaso. "todo" arranca en la primera serie cargada. */
export type ReviewRange = 30 | 90 | 0;

export const RANGE_LABEL: Record<ReviewRange, string> = {
  30: "Último mes",
  90: "3 meses",
  0: "Todo",
};

export type ExerciseReview = {
  /** Nombre tal como lo escribís (el más usado del período). */
  name: string;
  /**
   * Cómo se mide. Importa para leer los números: en una asistida `first` y
   * `last` son kg NETOS (tu peso menos la ayuda), así que suben cuando la
   * asistencia baja.
   */
  kind: ExerciseKind;
  sessions: number;
  /** Puntaje de la primera y la última sesión: kg, kg netos, reps o segundos. */
  first: number;
  last: number;
  /** Cuánto mejoró. En una asistida, bajar la ayuda cuenta como subir. */
  delta: number;
  /**
   * Clavado de verdad: mismo peso Y sin ganar repeticiones en las últimas tres
   * sesiones. Subir reps con el mismo peso ES progresar —es la mitad de la
   * doble progresión—, así que mirar solo el peso marcaba como estancado medio
   * entrenamiento que venía avanzando.
   */
  stalled: boolean;
};

export type MonthRow = { month: string; days: number; sets: number; volume: number };
export type GroupRow = { group: string; sets: number; perWeek: number };
export type ReadyRow = { name: string; from: number; to: number; assisted: boolean };

export type Review = {
  from: string;
  to: string;
  weeks: number;
  days: number;
  daysPerWeek: number;
  sets: number;
  volume: number;
  byMonth: MonthRow[];
  /** Días entrenados por día de la semana (0 = domingo). */
  byDow: number[];
  byGroup: GroupRow[];
  /** Ejercicios con 2+ sesiones, los que más movieron primero. */
  exercises: ExerciseReview[];
  /** Listos para subir hoy, según el esquema del plan. */
  ready: ReadyRow[];
  /** Del plan, sin una sola serie en el período. */
  missing: string[];
  /** Hechos en el período que el plan no pide. */
  extra: string[];
};

export type ReviewInput = {
  strengthSets: StrengthSet[];
  /** La semana vigente: de ahí salen el esquema de reps y qué se está saltando. */
  plan: PlanDay[];
  today: string;
  range: ReviewRange;
  kindOf: KindOf;
  bodyweightOn: BodyweightOn;
};

/** La grafía más usada de un ejercicio (ante empate, la más reciente). */
function displayName(sets: StrengthSet[]): string {
  const n = new Map<string, { n: number; last: number }>();
  for (const s of sets) {
    const c = n.get(s.exercise) ?? { n: 0, last: 0 };
    c.n++;
    c.last = Math.max(c.last, s.createdAt);
    n.set(s.exercise, c);
  }
  return [...n.entries()].sort((a, b) => b[1].n - a[1].n || b[1].last - a[1].last)[0][0];
}

export function buildReview(input: ReviewInput): Review | null {
  const { strengthSets, plan, today, range, kindOf, bodyweightOn } = input;
  const todas = [...strengthSets].sort((a, b) => a.date.localeCompare(b.date));
  if (todas.length === 0) return null;

  const desde = range === 0 ? todas[0].date : shiftISO(today, -(range - 1));
  const sets = todas.filter((s) => s.date >= desde && s.date <= today);
  if (sets.length === 0) return null;

  const dias = [...new Set(sets.map((s) => s.date))].sort();
  const span =
    (new Date(`${today}T12:00:00`).getTime() -
      new Date(`${dias[0]}T12:00:00`).getTime()) /
      86_400_000 +
    1;
  const weeks = Math.max(1, span / 7);

  // --- Mes a mes: la vista que no existía en ningún lado -------------------
  const meses = new Map<string, MonthRow>();
  for (const s of sets) {
    const m = s.date.slice(0, 7);
    const row = meses.get(m) ?? { month: m, days: 0, sets: 0, volume: 0 };
    row.sets++;
    row.volume += loadVolume(s, kindOf(s.exercise), bodyweightOn(s.date));
    meses.set(m, row);
  }
  for (const d of dias) {
    const row = meses.get(d.slice(0, 7));
    if (row) row.days++;
  }

  // --- Cumplimiento por día de la semana -----------------------------------
  const byDow = Array(7).fill(0) as number[];
  for (const d of dias) byDow[new Date(`${d}T00:00:00`).getDay()]++;

  // --- Series por grupo ----------------------------------------------------
  const grupos = new Map<string, number>();
  for (const s of sets) {
    for (const g of groupsOf(s.exercise)) grupos.set(g, (grupos.get(g) ?? 0) + 1);
  }
  const byGroup: GroupRow[] = [...MUSCLE_GROUPS, "core"]
    .map((g) => ({
      group: g,
      sets: grupos.get(g) ?? 0,
      perWeek: Math.round(((grupos.get(g) ?? 0) / weeks) * 10) / 10,
    }))
    .sort((a, b) => b.sets - a.sets);

  // --- Progresión por ejercicio --------------------------------------------
  const porEjercicio = new Map<string, StrengthSet[]>();
  for (const s of sets) {
    const k = exerciseKey(s.exercise);
    porEjercicio.set(k, [...(porEjercicio.get(k) ?? []), s]);
  }
  const exercises: ExerciseReview[] = [];
  for (const arr of porEjercicio.values()) {
    const name = displayName(arr);
    const kind = kindOf(name);
    const porDia = new Map<string, number>();
    for (const s of arr) {
      const v = setScore(s, kind, bodyweightOn(s.date));
      porDia.set(s.date, Math.max(porDia.get(s.date) ?? -Infinity, v));
    }
    const fechas = [...porDia.keys()].sort();
    if (fechas.length < 2) continue;
    const first = porDia.get(fechas[0])!;
    const last = porDia.get(fechas.at(-1)!)!;
    // Clavado: mismo puntaje Y sin ganar reps en las últimas tres sesiones.
    const ultimas = fechas.slice(-3);
    const pesoIgual =
      ultimas.length === 3 &&
      ultimas.every((f) => porDia.get(f) === porDia.get(ultimas[0]));
    const repsDe = (f: string) => {
      const delDia = arr.filter((s) => s.date === f);
      const v = porDia.get(f)!;
      const aEse = delDia.filter(
        (s) => setScore(s, kind, bodyweightOn(s.date)) === v,
      );
      return Math.max(...aEse.map((s) => s.reps));
    };
    const stalled =
      pesoIgual && repsDe(ultimas.at(-1)!) <= repsDe(ultimas[0]);
    exercises.push({
      name,
      kind,
      sessions: fechas.length,
      first,
      last,
      delta: Math.round((last - first) * 10) / 10,
      stalled,
    });
  }
  exercises.sort((a, b) => b.delta - a.delta || b.sessions - a.sessions);

  // --- Qué toca subir hoy, y qué del plan no estás haciendo ----------------
  const ready: ReadyRow[] = [];
  const missing: string[] = [];
  const delPlan = new Set<string>();
  for (const d of plan) {
    if (d.rest) continue;
    for (const ex of d.exercises) {
      delPlan.add(exerciseKey(ex.name));
      const kind = kindOf(ex.name);
      const last = lastPerformance(
        strengthSets,
        ex.name,
        shiftISO(today, 1),
        ex.sets,
        (a, b) => exerciseKey(a) === exerciseKey(b),
        kind,
        machinesFor(strengthSets, ex.name)[0],
      );
      if (!last) {
        missing.push(ex.name);
        continue;
      }
      if (!porEjercicio.has(exerciseKey(ex.name))) missing.push(ex.name);
      if (last.topped && (kind === "peso" || kind === "asistido")) {
        ready.push({
          name: ex.name,
          from: last.weight,
          to: last.next,
          assisted: kind === "asistido",
        });
      }
    }
  }
  // Un ejercicio que topeó el rango no está clavado: está esperando el salto
  // de peso. Marcarlo en las dos listas a la vez era contradecirse.
  const porSubir = new Set(ready.map((r) => exerciseKey(r.name)));
  for (const e of exercises) {
    if (porSubir.has(exerciseKey(e.name))) e.stalled = false;
  }

  const extra = [
    ...new Set(
      sets.filter((s) => !delPlan.has(exerciseKey(s.exercise))).map((s) => s.exercise),
    ),
  ];

  return {
    from: dias[0],
    to: dias.at(-1)!,
    weeks: Math.round(weeks * 10) / 10,
    days: dias.length,
    daysPerWeek: Math.round((dias.length / weeks) * 10) / 10,
    sets: sets.length,
    volume: Math.round(sets.reduce((a, s) => a + loadVolume(s, kindOf(s.exercise), bodyweightOn(s.date)), 0)),
    byMonth: [...meses.values()].sort((a, b) => a.month.localeCompare(b.month)),
    byDow,
    byGroup,
    exercises,
    ready,
    missing: [...new Set(missing)],
    extra,
  };
}
