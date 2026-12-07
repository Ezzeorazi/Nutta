"use client";

import { useMemo, useState } from "react";
import { TrendingDown, TrendingUp } from "lucide-react";
import Sheet from "@/components/ui/Sheet";
import Chip from "@/components/ui/Chip";
import {
  RANGE_LABEL,
  buildReview,
  type ReviewRange,
  type ExerciseReview,
} from "@/lib/review";
import type { PlanDay } from "@/lib/plan";
import type { BodyweightOn, KindOf } from "@/lib/exerciseKind";
import type { StrengthSet } from "@/lib/types";

const DOW = ["Dom", "Lun", "Mar", "Mié", "Jue", "Vie", "Sáb"];
const ORDEN_DOW = [1, 2, 3, 4, 5, 6, 0];
const kg = (n: number) => Math.round(n).toLocaleString("es-AR");
const mesLabel = (m: string) =>
  new Date(`${m}-01T12:00:00`).toLocaleDateString("es-AR", {
    month: "long",
    year: "2-digit",
  });

/** El valor de un ejercicio con su unidad, según cómo se mide. */
const valor = (e: ExerciseReview, v: number) =>
  e.kind === "tiempo" ? `${v} s` : e.kind === "reps" ? `${v} reps` : `${v} kg`;

function Seccion({
  titulo,
  bajada,
  children,
}: {
  titulo: string;
  bajada?: string;
  children: React.ReactNode;
}) {
  return (
    <section className="flex flex-col gap-2">
      <h3 className="text-sm font-semibold">{titulo}</h3>
      {bajada && <p className="-mt-1 text-xs text-muted">{bajada}</p>}
      {children}
    </section>
  );
}

/**
 * El repaso: si la rutina está funcionando.
 *
 * Es el análisis que antes había que hacer exportando el CSV y mirándolo
 * afuera. Arranca por lo accionable —qué subir hoy, qué está clavado— y recién
 * después muestra los totales: un repaso que empieza por un gráfico se lee una
 * vez y nunca más.
 */
export default function ReviewSheet({
  strengthSets,
  plan,
  today,
  kindOf,
  bodyweightOn,
  onClose,
}: {
  strengthSets: StrengthSet[];
  plan: PlanDay[];
  today: string;
  kindOf: KindOf;
  bodyweightOn: BodyweightOn;
  onClose: () => void;
}) {
  const [range, setRange] = useState<ReviewRange>(30);
  const r = useMemo(
    () => buildReview({ strengthSets, plan, today, range, kindOf, bodyweightOn }),
    [strengthSets, plan, today, range, kindOf, bodyweightOn],
  );

  const subieron = (r?.exercises ?? []).filter((e) => e.delta > 0).slice(0, 8);
  const clavados = (r?.exercises ?? []).filter((e) => e.stalled);
  const maxSets = Math.max(1, ...(r?.byGroup ?? []).map((g) => g.sets));

  return (
    <Sheet
      title="Repaso"
      description="Si la rutina está funcionando, según lo que cargaste"
      onClose={onClose}
    >
      <div className="flex flex-col gap-5">
        <div className="flex flex-wrap gap-2">
          {([30, 90, 0] as ReviewRange[]).map((d) => (
            <Chip key={d} selected={range === d} onClick={() => setRange(d)}>
              {RANGE_LABEL[d]}
            </Chip>
          ))}
        </div>

        {!r ? (
          <p className="rounded-card border border-dashed border-border p-6 text-center text-sm text-muted">
            Todavía no hay series cargadas en este período.
          </p>
        ) : (
          <>
            <div className="grid grid-cols-2 gap-2">
              {[
                [`${r.days}`, `días en ${r.weeks} semanas`],
                [`${r.daysPerWeek}`, "días por semana"],
                [`${r.sets}`, "series"],
                [`${kg(r.volume)} kg`, "volumen total"],
              ].map(([v, t]) => (
                <div key={t} className="rounded-card bg-sunken px-3 py-2">
                  <p className="text-lg font-bold tabular-nums">{v}</p>
                  <p className="text-xs text-muted">{t}</p>
                </div>
              ))}
            </div>

            {r.ready.length > 0 && (
              <Seccion
                titulo="Toca subir"
                bajada="Llegaste al tope de repeticiones: la próxima, más peso."
              >
                <ul className="flex flex-col gap-1.5">
                  {r.ready.map((x) => (
                    <li
                      key={x.name}
                      className="flex items-center justify-between gap-2 rounded-xl bg-primary/10 px-3 py-2 text-sm"
                    >
                      <span className="min-w-0 truncate">{x.name}</span>
                      <span className="shrink-0 font-semibold tabular-nums text-primary">
                        {x.from} → {x.to} kg{x.assisted && " asist."}
                      </span>
                    </li>
                  ))}
                </ul>
              </Seccion>
            )}

            {clavados.length > 0 && (
              <Seccion
                titulo="Clavados"
                bajada="Mismo peso y mismas repeticiones en las últimas tres sesiones. Si se repite el mes que viene, conviene cambiarlos."
              >
                <ul className="flex flex-col gap-1">
                  {clavados.map((e) => (
                    <li
                      key={e.name}
                      className="flex items-center justify-between gap-2 text-sm"
                    >
                      <span className="min-w-0 truncate text-muted">{e.name}</span>
                      <span className="shrink-0 tabular-nums">
                        {valor(e, e.last)}
                      </span>
                    </li>
                  ))}
                </ul>
              </Seccion>
            )}

            {subieron.length > 0 && (
              <Seccion titulo="Lo que subió">
                <ul className="flex flex-col gap-1">
                  {subieron.map((e) => (
                    <li
                      key={e.name}
                      className="flex items-center justify-between gap-2 text-sm"
                    >
                      <span className="min-w-0 truncate">{e.name}</span>
                      <span className="shrink-0 tabular-nums">
                        <span className="text-muted">
                          {valor(e, e.first)} →{" "}
                        </span>
                        <span className="font-semibold">{valor(e, e.last)}</span>
                        <TrendingUp
                          size={13}
                          className="ml-1 inline text-primary"
                          aria-hidden
                        />
                      </span>
                    </li>
                  ))}
                </ul>
                {subieron.some((e) => e.kind === "asistido") && (
                  <p className="text-xs text-muted">
                    En las asistidas el número son los kilos que levantás de
                    verdad (tu peso menos la ayuda): sube cuando bajás la
                    asistencia.
                  </p>
                )}
              </Seccion>
            )}

            <Seccion titulo="Series por grupo" bajada="Por semana, en el período.">
              <ul className="flex flex-col gap-1.5">
                {r.byGroup.map((g) => (
                  <li key={g.group} className="flex items-center gap-2 text-sm">
                    <span className="w-20 shrink-0 capitalize">{g.group}</span>
                    <span className="h-2 flex-1 overflow-hidden rounded-full bg-sunken">
                      <span
                        className="block h-full rounded-full bg-primary"
                        style={{ width: `${(g.sets / maxSets) * 100}%` }}
                      />
                    </span>
                    <span className="w-14 shrink-0 text-right text-xs tabular-nums text-muted">
                      {g.perWeek}/sem
                    </span>
                  </li>
                ))}
              </ul>
            </Seccion>

            <Seccion titulo="Qué días entrenaste">
              <div className="flex gap-1.5">
                {ORDEN_DOW.map((d) => (
                  <div key={d} className="flex-1 text-center">
                    <div className="rounded-lg bg-sunken py-2 text-sm font-semibold tabular-nums">
                      {r.byDow[d]}
                    </div>
                    <p className="mt-1 text-[11px] text-muted">{DOW[d]}</p>
                  </div>
                ))}
              </div>
            </Seccion>

            {r.byMonth.length > 1 && (
              <Seccion titulo="Mes a mes">
                <ul className="flex flex-col gap-1">
                  {r.byMonth.map((m) => (
                    <li
                      key={m.month}
                      className="flex items-center justify-between gap-2 text-sm"
                    >
                      <span className="capitalize">{mesLabel(m.month)}</span>
                      <span className="tabular-nums text-muted">
                        {m.days} días · {kg(m.volume)} kg
                      </span>
                    </li>
                  ))}
                </ul>
              </Seccion>
            )}

            {(r.missing.length > 0 || r.extra.length > 0) && (
              <Seccion titulo="Plan contra realidad">
                {r.missing.length > 0 && (
                  <p className="flex items-start gap-2 text-sm">
                    <TrendingDown
                      size={15}
                      className="mt-0.5 shrink-0 text-accent"
                      aria-hidden
                    />
                    <span>
                      <span className="text-muted">Del plan, sin hacer: </span>
                      {r.missing.join(", ")}
                    </span>
                  </p>
                )}
                {r.extra.length > 0 && (
                  <p className="text-sm text-muted">
                    {r.extra.length}{" "}
                    {r.extra.length === 1 ? "ejercicio" : "ejercicios"} por fuera
                    del plan. Si alguno lo repetís siempre, metelo en la rutina
                    desde «Editar rutina».
                  </p>
                )}
              </Seccion>
            )}
          </>
        )}
      </div>
    </Sheet>
  );
}
