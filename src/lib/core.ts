/**
 * El circuito de core opcional: cinco movimientos con una pesa rusa y una
 * colchoneta, en rondas.
 *
 * Vive aparte del plan (`lib/plan.ts`) a propósito: es un extra que se activa
 * el día que hay ganas, así que no hacerlo nunca deja una sesión incompleta.
 *
 * Al terminar se guarda como UN registro en el cardio del día, no como series.
 * Es lo que reemplaza (los jueves va en lugar de la cinta), y cargar quince
 * series sin kilos por circuito ensuciaba la sesión, los récords y la
 * progresión sin decir nada útil: lo que se quiere saber es si se hizo y
 * cuántas rondas.
 */

import { caloriesFromMet } from "@/lib/exercises";
import type { ExerciseVideo } from "@/lib/exerciseVideos";
import { groupsOf } from "@/lib/gym";
import type { PlanDay } from "@/lib/plan";
import { uid } from "@/lib/uid";
import { startOfLocalDayMs, type ExerciseEntry } from "@/lib/types";

export type CoreStep = { name: string; dose: string; cue: string; image: string };

/** En orden: primero lo que más estabilidad pide, con el abdomen fresco. */
export const CORE_STEPS: CoreStep[] = [
  {
    name: "Arrastres en plancha",
    dose: "5 por lado",
    cue: "que la cadera no se mueva",
    image: "core-arrastres.webp",
  },
  {
    name: "Leñador",
    dose: "10 por lado",
    cue: "gira el torso, no la cadera",
    image: "core-lenador.webp",
  },
  {
    // En lugar de los giros rusos: mismo abdomen, sin girar la lumbar flexionada
    // en una semana que ya trae hack, rumano y Pendlay.
    name: "Dead bug",
    dose: "8 por lado",
    cue: "cintura pegada al piso",
    image: "core-dead-bug.webp",
  },
  {
    name: "Around the world",
    dose: "8 para cada lado",
    cue: "el torso no se sacude",
    image: "core-around-the-world.webp",
  },
  {
    name: "Plancha",
    dose: "30-45 s",
    cue: "glúteos y abdomen apretados",
    image: "core-plancha.webp",
  },
];

export const CORE_ROUNDS = 3;
/** Minutos de una ronda con su descanso. */
const ROUND_MIN = 6;
export const CORE_REST_S = 60;

/** Los cinco movimientos en un solo video, generado con `scripts/exercise-videos`. */
export const CORE_VIDEO: ExerciseVideo = {
  src: "/videos/core-circuit.mp4",
  poster: "/videos/core-circuit.webp",
};

/** Marca en `ExerciseEntry.source` de los registros que salieron de acá. */
const SOURCE = "core";
/** Calistenia moderada, el mismo valor que usa la tabla de `lib/exercises.ts`. */
const MET = 4;

export const coreMinutes = (rounds: number) => rounds * ROUND_MIN;

export const isCoreEntry = (e: Pick<ExerciseEntry, "source">) =>
  e.source === SOURCE;

/** Cuántas rondas tiene un registro ya guardado. */
export const coreRoundsOf = (e: Pick<ExerciseEntry, "minutes">) =>
  Math.min(CORE_ROUNDS, Math.max(1, Math.round(e.minutes / ROUND_MIN)));

export function coreEntry(x: {
  date: string;
  isToday: boolean;
  rounds: number;
  bodyWeight: number;
}): ExerciseEntry {
  const minutes = coreMinutes(x.rounds);
  return {
    id: uid(),
    date: x.date,
    name: `Core en rondas · ${x.rounds} ${x.rounds === 1 ? "ronda" : "rondas"}`,
    minutes,
    caloriesBurned: caloriesFromMet(MET, x.bodyWeight, minutes),
    // El día de un registro sale de su `createdAt`: si se carga uno viejo hay
    // que anclarlo ahí.
    ...(!x.isToday && { createdAt: startOfLocalDayMs(x.date) }),
    source: SOURCE,
  };
}

/** El primer ejercicio de core que ya trae ese día de la rutina. */
const coreDelDia = (d: PlanDay) =>
  d.exercises.find((e) => groupsOf(e.name).includes("core"));

/** Un día de pierna es el que le dedica al menos la mitad de sus ejercicios. */
const esDePierna = (d: PlanDay) =>
  d.exercises.filter((e) => groupsOf(e.name).includes("piernas")).length * 2 >=
  Math.max(1, d.exercises.length);

/** El jueves: empuje, sin core propio, y al otro día no hay pierna. */
const SUGGESTED_DOW = 4;

/**
 * Si ese día la app lo propone. Va por la rutina que se está haciendo y no por
 * el almanaque: si el jueves se hizo el miércoles, el circuito va con él. Y si
 * al jueves se le agregó un ejercicio de core, ya no hace falta.
 */
export const coreSuggested = (d: PlanDay) =>
  d.dow === SUGGESTED_DOW && !d.rest && !coreDelDia(d);

/**
 * Qué tener en cuenta para sumarlo ese día, o `null` si no hay nada que decir.
 *
 * Aconseja y no bloquea: cualquier día se puede activar, porque cuánto queda
 * en el tanque lo sabe quien entrena.
 */
export function coreHint(x: {
  day: PlanDay;
  tomorrow: PlanDay;
  /** Marcado como descanso. */
  restDay: boolean;
  /** Recuperación 0-100, o `null` sin datos. */
  recovery: number | null;
}): string | null {
  // El mismo corte con el que "¿Qué hago hoy?" manda a descansar.
  if (x.recovery != null && x.recovery < 45)
    return `Venís con ${x.recovery}% de recuperación: hoy conviene dejarlo para otro día.`;
  if (x.restDay || x.day.rest)
    return "Es día de descanso: solo si te sentís entero, y sin apurarte.";

  const core = coreDelDia(x.day);
  const motivos = [
    core && `hoy ya tenés ${core.name}`,
    esDePierna(x.day)
      ? "la espalda baja viene cargada de la pierna"
      : esDePierna(x.tomorrow) && "mañana toca pierna",
  ].filter((m): m is string => !!m);
  if (motivos.length === 0) return null;

  const porque = motivos.join(" y ");
  return `${porque[0].toUpperCase()}${porque.slice(1)}: con 2 rondas livianas alcanza${
    core ? ", o hacelo en lugar de ese ejercicio" : ""
  }.`;
}
