"use client";

import { useState } from "react";
import { Play } from "lucide-react";
import { emojiForExercise } from "@/lib/emoji";

/**
 * Miniatura de un ejercicio (imagen bundleada de RepDB en /public/exercises).
 * Si no hay imagen o falla la carga, cae a un placeholder con emoji.
 */
export default function ExerciseImage({
  image,
  name,
  className = "",
  play = false,
}: {
  image?: string | null;
  name: string;
  className?: string;
  /** Le suma el ▶: tocar la foto abre el video. El botón lo pone quien la usa. */
  play?: boolean;
}) {
  const [failed, setFailed] = useState(false);
  const show = image && !failed;

  const foto = (
    <span
      className={`grid shrink-0 place-items-center overflow-hidden rounded-xl bg-background ${className}`}
    >
      {show ? (
        // eslint-disable-next-line @next/next/no-img-element -- estáticos self-host, sin optimizador
        <img
          src={`/exercises/${image}`}
          alt={name}
          loading="lazy"
          decoding="async"
          className="h-full w-full object-cover"
          onError={() => setFailed(true)}
        />
      ) : (
        <span className="text-2xl" aria-hidden>
          {emojiForExercise(name)}
        </span>
      )}
    </span>
  );
  if (!play) return foto;

  return (
    <span className="relative block shrink-0">
      {foto}
      <span className="absolute -bottom-1 -right-1 grid h-5 w-5 place-items-center rounded-full bg-primary text-primary-foreground ring-2 ring-card">
        <Play size={10} fill="currentColor" aria-hidden />
      </span>
    </span>
  );
}
