/**
 * Los videos que explican la técnica de cada ejercicio.
 *
 * Son animaciones propias de unos 15 segundos, en vertical, generadas con
 * `scripts/exercise-videos` y servidas desde `/public/videos` con el id del
 * ejercicio en el catálogo. Están los de los seis días del plan; un ejercicio
 * que se agregue o se cambie en la rutina no tiene video hasta generarlo.
 */

import { matchExercise } from "@/lib/exerciseDb";

/** Ids del catálogo que ya tienen `<id>.mp4` y su póster `<id>.webp`. */
const WITH_VIDEO = new Set([
  // Lunes: Empuje A
  "paused-bench-press",
  "chest-press-machine",
  "ohp",
  "dips",
  "lateral-raise",
  "ab-wheel-rollout",
  // Martes: Tirón A
  "pendlay-row",
  "neutral-grip-pull-ups",
  "t-bar-row",
  "dumbbell-reverse-fly",
  "barbell-preacher-curl",
  "captains-chair-knee-raise",
  // Miércoles: Pierna A
  "hack-squat",
  "walking-lunge",
  "romanian-deadlift",
  "single-leg-lying-leg-curl",
  "hip-adduction", // también está el sábado, con más repes: el video dice las dos
  "hip-abduction", // ídem
  "seated-calf-raise",
  // Jueves: Empuje B
  "incline-db-press",
  "cable-fly",
  "arnold-press",
  "cable-lateral-raise",
  "skull-crusher",
  "tricep-pushdown",
  // Viernes: Tirón B
  "v-bar-lat-pulldown",
  "chest-supported-db-row",
  "db-pullover",
  "face-pull",
  "cable-curl",
  "cross-body-hammer-curl",
  // Sábado: Pierna B (abducción y aducción son las del miércoles)
  "barbell-glute-bridge",
  "step-ups",
  "seated-leg-curl",
  "hack-squat-calf-raise",
  "dumbbell-side-hyperextension",
  "side-plank", // ya no está en el plan: reemplazo sin banco ni mancuerna
]);

export type ExerciseVideo = { src: string; poster: string };

/**
 * El video de un ejercicio por su nombre, o null si todavía no tiene.
 *
 * Usa el match inequívoco a propósito: mostrarle a alguien la técnica de un
 * ejercicio parecido es peor que no mostrarle nada.
 */
export function exerciseVideo(name: string): ExerciseVideo | null {
  const id = matchExercise(name)?.id;
  if (!id || !WITH_VIDEO.has(id)) return null;
  return { src: `/videos/${id}.mp4`, poster: `/videos/${id}.webp` };
}
