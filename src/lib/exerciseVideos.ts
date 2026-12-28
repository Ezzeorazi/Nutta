/**
 * Los videos que explican la técnica de cada ejercicio.
 *
 * Son animaciones propias de unos 15 segundos, en vertical, generadas con
 * `scripts/exercise-videos` y servidas desde `/public/videos` con el id del
 * ejercicio en el catálogo. Por ahora están el lunes (Empuje A)
 * y el martes (Tirón A).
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
