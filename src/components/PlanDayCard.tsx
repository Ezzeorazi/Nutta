"use client";

import { ArrowLeftRight, Check, Pencil, Play, TrendingUp } from "lucide-react";
import ExerciseImage from "@/components/ExerciseImage";
import { muscleWork } from "@/lib/exerciseDb";
import { exerciseVideo } from "@/lib/exerciseVideos";
import { lastLabel, nextTarget, type LastPerformance } from "@/lib/gym";
import type { KindOf } from "@/lib/exerciseKind";
import type { SwappedDay } from "@/lib/planSwaps";
import { dayLabel, type StrengthSet } from "@/lib/types";

/**
 * Sesión fija del plan del mes, con tap-to-fill: tocar un ejercicio lo carga en
 * el formulario de abajo, con el peso de tu última vez. El plan no trae pesos:
 * salen de tu historial. Es la única rutina que se muestra —antes convivía con
 * una sugerencia generada por la app y no se sabía cuál seguir—.
 */
export default function PlanDayCard({
  planDay,
  daySets,
  isToday = true,
  viewDate,
  lastByExercise,
  onSelectExercise,
  onSwapExercise,
  onPlayVideo,
  onEditRoutine,
  kindOf = () => "peso",
  imageOf = () => null,
}: {
  planDay: SwappedDay;
  daySets: StrengthSet[];
  isToday?: boolean;
  viewDate?: string;
  /** Última sesión de cada ejercicio, por nombre del plan. */
  lastByExercise?: Map<string, LastPerformance>;
  onSelectExercise: (name: string) => void;
  /** Abre el reemplazo de ese ejercicio. */
  onSwapExercise?: (name: string) => void;
  /** Abre el video de técnica, en los ejercicios que lo tienen. */
  onPlayVideo?: (name: string) => void;
  /** Abre el editor de la rutina semanal. */
  onEditRoutine?: () => void;
  /** Cómo se mide cada ejercicio (ver `lib/exerciseKind.ts`). */
  kindOf?: KindOf;
  /** La foto de cada ejercicio (la del catálogo o la propia). */
  imageOf?: (name: string) => string | null;
}) {
  const doneNames = new Set(
    daySets.map((s) => s.exercise.trim().toLowerCase()),
  );

  /**
   * Los que topearon el rango la última vez: hoy toca subirles.
   *
   * Va arriba y con nombre y peso, no solo como una flechita al lado del
   * ejercicio. La flecha ya estaba y pasaba desapercibida: en un historial
   * real había cinco ejercicios listos para subir hace semanas y el usuario
   * seguía repitiendo el mismo peso, porque la app le sugería el último y él
   * lo confirmaba.
   */
  const paraSubir = planDay.rest
    ? []
    : planDay.exercises
        .map((ex) => {
          const last = lastByExercise?.get(ex.name);
          if (!last?.topped) return null;
          const kind = kindOf(ex.name);
          if (kind !== "peso" && kind !== "asistido") return null;
          const t = nextTarget(last, kind);
          return {
            name: ex.name,
            de: last.weight,
            a: t.weight,
            asistido: kind === "asistido",
          };
        })
        .filter((x) => x !== null);

  return (
    <section className="flex flex-col gap-2">
      <div className="flex items-center justify-between gap-2">
        <h2 className="text-sm font-semibold text-muted">
          {isToday || !viewDate
            ? "Tu rutina de hoy"
            : `Tu rutina — ${dayLabel(viewDate)}`}
        </h2>
        {onEditRoutine && (
          <button
            type="button"
            onClick={onEditRoutine}
            className="flex items-center gap-1 rounded-full border border-dashed border-border px-3 py-1 text-xs font-medium text-primary active:scale-95 hover:border-primary"
          >
            <Pencil size={12} aria-hidden />
            Editar rutina
          </button>
        )}
      </div>
      <div className="flex flex-col gap-3 rounded-card border-l-4 border-l-primary bg-card px-4 py-3 shadow-e1">
        <div className="flex items-center gap-3">
          <span className="text-lg leading-none">{planDay.emoji}</span>
          <div className="min-w-0 flex-1">
            <p className="text-sm font-semibold">{planDay.label}</p>
            {planDay.warning && (
              <p className="mt-0.5 text-xs text-accent">⚠️ {planDay.warning}</p>
            )}
          </div>
        </div>

        {paraSubir.length > 0 && (
          <div className="flex items-start gap-2 rounded-xl bg-primary/10 px-3 py-2">
            <TrendingUp
              size={15}
              strokeWidth={2.25}
              className="mt-0.5 shrink-0 text-primary"
              aria-hidden
            />
            <p className="text-xs text-foreground">
              <span className="font-semibold text-primary">
                Hoy toca subir:{" "}
              </span>
              {paraSubir.map((x, i) => (
                <span key={x.name}>
                  {i > 0 && " · "}
                  {x.name}{" "}
                  <span className="font-semibold tabular-nums">
                    {x.de} → {x.a} kg
                  </span>
                  {x.asistido && " de asistencia"}
                </span>
              ))}
            </p>
          </div>
        )}

        {planDay.rest ? (
          <p className="pl-1 text-xs text-muted">🧘 {planDay.cardio}</p>
        ) : (
          <>
            <div className="flex flex-col gap-1.5 pl-1">
              {planDay.exercises.map((ex) => {
                const done = doneNames.has(ex.name.trim().toLowerCase());
                // Qué músculos compromete: es lo que convierte la rutina en
                // algo que se puede razonar (y reemplazar) en vez de una lista
                // de nombres de máquinas.
                const musculos = muscleWork(ex.name).primary;
                const last = lastByExercise?.get(ex.name);
                const kind = kindOf(ex.name);
                const hasVideo = !!onPlayVideo && !!exerciseVideo(ex.name);
                // El dibujo es lo que distingue dos ejercicios con nombres
                // parecidos: un press inclinado con barra y uno plano con
                // mancuernas se leen casi igual y comprometen el mismo músculo
                // ("pectoral"), así que la fila de texto sola parecía repetida.
                const foto = (
                  <ExerciseImage
                    image={imageOf(ex.name)}
                    name={ex.name}
                    className="h-9 w-9 shrink-0"
                  />
                );
                return (
                  <div
                    key={ex.swappedFrom ?? ex.name}
                    className={`flex items-stretch rounded-xl border ${
                      done
                        ? "border-primary bg-primary/10"
                        : "border-border bg-background hover:border-primary"
                    }`}
                  >
                    {/* Con video, la foto pasa a ser el botón de play. Va ahí y
                        no en una columna propia porque a lo ancho de un teléfono
                        otro botón más se comía el nombre del ejercicio. */}
                    {hasVideo && (
                      <button
                        onClick={() => onPlayVideo(ex.name)}
                        aria-label={`Ver el video de ${ex.name}`}
                        className="relative grid shrink-0 place-items-center rounded-l-xl py-2 pl-3 active:scale-95"
                      >
                        <span className="relative">
                          {foto}
                          <span className="absolute -bottom-1 -right-1 grid h-5 w-5 place-items-center rounded-full bg-primary text-primary-foreground ring-2 ring-card">
                            <Play size={10} fill="currentColor" aria-hidden />
                          </span>
                        </span>
                      </button>
                    )}
                    <button
                      onClick={() => onSelectExercise(ex.name)}
                      className={`flex min-w-0 flex-1 items-center justify-between gap-2 py-2 pr-3 text-left text-sm active:scale-[0.99] ${
                        hasVideo ? "pl-2" : "pl-3"
                      }`}
                    >
                      {!hasVideo && foto}
                      <span className="flex min-w-0 flex-1 flex-col gap-0.5">
                        <span className="flex min-w-0 items-center gap-2">
                          {done && (
                            <Check
                              size={14}
                              className="shrink-0 text-primary"
                              aria-hidden
                            />
                          )}
                          <span className="truncate">{ex.name}</span>
                        </span>
                        {(musculos.length > 0 || ex.swappedFrom) && (
                          <span className="truncate text-xs text-muted">
                            {ex.swappedFrom && (
                              <span className="text-accent">
                                en vez de {ex.swappedFrom}
                                {musculos.length > 0 ? " · " : ""}
                              </span>
                            )}
                            {musculos.join(", ")}
                          </span>
                        )}
                      </span>
                      <span className="shrink-0 pl-2 text-right text-xs text-muted tabular-nums">
                        {ex.sets}
                        {last ? (
                          <span
                            className={
                              last.topped
                                ? "block font-semibold text-primary"
                                : "block"
                            }
                          >
                            {lastLabel(last, kind)}
                          </span>
                        ) : (
                          <span className="block">
                            {ex.weight ||
                              (kind === "peso" || kind === "asistido"
                                ? "buscá tu peso"
                                : "peso corporal")}
                          </span>
                        )}
                      </span>
                    </button>
                    {onSwapExercise && (
                      <button
                        onClick={() => onSwapExercise(ex.name)}
                        aria-label={`Cambiar ${ex.name} por otro ejercicio`}
                        className="grid w-11 shrink-0 place-items-center rounded-r-xl border-l border-border/60 text-muted transition-colors active:scale-95 hover:text-primary"
                      >
                        <ArrowLeftRight size={15} strokeWidth={2} aria-hidden />
                      </button>
                    )}
                  </div>
                );
              })}
            </div>
            {planDay.cardio && (
              <p className="pl-1 text-xs text-muted">🏃 {planDay.cardio}</p>
            )}
          </>
        )}
      </div>
    </section>
  );
}
