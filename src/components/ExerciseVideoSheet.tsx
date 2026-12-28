"use client";

import { useCallback, useRef, useState } from "react";
import { Maximize, Play, Volume2, VolumeX } from "lucide-react";
import { Button, Sheet } from "@/components/ui";
import type { ExerciseVideo } from "@/lib/exerciseVideos";

/** Safari de iPhone no tiene pantalla completa estándar: usa la del video. */
type IOSVideo = HTMLVideoElement & { webkitEnterFullscreen?: () => void };

/**
 * El video de técnica de un ejercicio, en el sheet.
 *
 * Arranca solo y en loop: entre serie y serie se mira de reojo, con el teléfono
 * en una mano. Tocarlo lo pausa y lo retoma.
 *
 * No usa los controles del navegador: aparecen encima del tercio de abajo, que
 * es donde el video escribe las indicaciones, y tapaban justo la primera.
 */
export default function ExerciseVideoSheet({
  name,
  video,
  onClose,
}: {
  name: string;
  video: ExerciseVideo;
  onClose: () => void;
}) {
  const [failed, setFailed] = useState(false);
  const [paused, setPaused] = useState(false);
  const [muted, setMuted] = useState(false);
  const elRef = useRef<IOSVideo | null>(null);

  // Va en el ref y no en un efecto porque el sheet monta su contenido recién
  // cuando se abre. Y memorizado: si cambiara en cada render, React lo volvería
  // a llamar y le daría play a un video que se había pausado.
  const start = useCallback((el: HTMLVideoElement | null) => {
    elRef.current = el;
    el?.play().catch((e: unknown) => {
      // El navegador puede frenar un video con sonido que arranca solo. Mudo
      // siempre deja, y todo lo importante está también escrito en pantalla.
      // Cerrar el sheet a mitad de carga rechaza la promesa con otro error, y
      // ahí no hay nada que reintentar.
      if (e instanceof DOMException && e.name === "NotAllowedError") {
        el.muted = true;
        el.play().catch(() => setPaused(true));
      }
    });
  }, []);

  const togglePlay = () => {
    const el = elRef.current;
    if (!el) return;
    if (el.paused) el.play().catch(() => {});
    else el.pause();
  };

  const toggleSound = () => {
    const el = elRef.current;
    if (el) el.muted = !el.muted;
  };

  const fullscreen = () => {
    const el = elRef.current;
    if (!el) return;
    if (el.requestFullscreen) el.requestFullscreen().catch(() => {});
    else el.webkitEnterFullscreen?.();
  };

  return (
    <Sheet title={name} onClose={onClose}>
      {failed ? (
        <p className="rounded-card bg-sunken px-4 py-8 text-center text-sm text-muted">
          No se pudo cargar el video. Necesita conexión: probá de nuevo cuando
          tengas señal.
        </p>
      ) : (
        <div className="flex flex-col items-center gap-3">
          <button
            type="button"
            onClick={togglePlay}
            aria-label={paused ? "Reproducir el video" : "Pausar el video"}
            className="relative overflow-hidden rounded-card bg-sunken"
          >
            <video
              ref={start}
              src={video.src}
              poster={video.poster}
              loop
              playsInline
              preload="auto"
              onPlay={() => setPaused(false)}
              onPause={() => setPaused(true)}
              onVolumeChange={(e) => setMuted(e.currentTarget.muted)}
              onError={() => setFailed(true)}
              // El alto manda: lo que queda del sheet después del título y los
              // botones, así entra entero sin tener que scrollear.
              className="block aspect-9/16 h-[calc(92dvh-11.5rem)] max-h-[calc((100vw-2.5rem)*16/9)]"
            />
            {paused && (
              <span className="absolute inset-0 grid place-items-center bg-black/35">
                <span className="grid h-16 w-16 place-items-center rounded-full bg-primary text-primary-foreground shadow-e3">
                  <Play size={28} fill="currentColor" aria-hidden />
                </span>
              </span>
            )}
          </button>
          <div className="flex w-full gap-2">
            <Button variant="secondary" full onClick={toggleSound}>
              {muted ? (
                <VolumeX size={18} aria-hidden />
              ) : (
                <Volume2 size={18} aria-hidden />
              )}
              {muted ? "Activar sonido" : "Silenciar"}
            </Button>
            <Button variant="secondary" full onClick={fullscreen}>
              <Maximize size={18} aria-hidden />
              Ampliar
            </Button>
          </div>
        </div>
      )}
    </Sheet>
  );
}
