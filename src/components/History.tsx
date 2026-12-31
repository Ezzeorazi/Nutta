"use client";

import { axisProps, chartMargin, tooltipStyle, yAxis } from "@/lib/chart";
import { useMemo, useState } from "react";
import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Legend,
  Line,
  LineChart,
  ReferenceLine,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import AchievementsCard from "@/components/AchievementsCard";
import AppHeader from "@/components/AppHeader";
import ExportPanel from "@/components/ExportPanel";
import CollapsibleCard from "@/components/ui/CollapsibleCard";
import { averages, byWeek, lastNDays } from "@/lib/analytics";
import { coreLabel, coreTotalOf, isCoreEntry } from "@/lib/core";
import { groupByExercise, groupStatsInRange } from "@/lib/gym";
import type {
  CustomGoal,
  DailyMetrics,
  ExerciseEntry,
  FoodEntry,
  Goals,
  MeasureEntry,
  PhotoEntry,
  StrengthSet,
  Supplement,
  SupplementLog,
  WeightEntry,
} from "@/lib/types";
import { dayLabel } from "@/lib/types";

type Props = {
  foods: FoodEntry[];
  exercises: ExerciseEntry[];
  goals: Goals;
  strengthSets: StrengthSet[];
  weights: WeightEntry[];
  metrics: DailyMetrics[];
  measures: MeasureEntry[];
  customGoals: CustomGoal[];
  photos: Pick<PhotoEntry, "id">[];
  supplements: Supplement[];
  supplementLogs: SupplementLog[];
  targetWeight?: number;
  today: string;
  /** Se lleva la alimentación. Sin eso, los números son los del entrenamiento. */
  conComida: boolean;
};

/** Cuántas veces de core se listan; con "Todo" pueden ser meses. */
const CORE_VISIBLES = 10;

/** Ventanas del historial. 0 = todo, desde el primer registro. */
type Range = 7 | 30 | 90 | 0;
const RANGES: Range[] = [7, 30, 90, 0];

export default function History({
  foods,
  exercises,
  goals,
  strengthSets,
  weights,
  metrics,
  measures,
  customGoals,
  photos,
  supplements,
  supplementLogs,
  targetWeight,
  today,
  conComida,
}: Props) {
  // 0 = todo: desde el primer registro. Con 20 semanas de datos, una ventana
  // de 30 días era la vista más larga que había — justo la escala a la que se
  // nota si un plan sirve.
  const [days, setDays] = useState<Range>(7);
  const spanDays = useMemo(() => {
    if (days !== 0) return days;
    const fechas = [...foods, ...exercises, ...strengthSets]
      .map((r) => r.date)
      .sort();
    const primera = fechas[0];
    if (!primera) return 30;
    const d =
      (new Date(`${today}T12:00:00`).getTime() -
        new Date(`${primera}T12:00:00`).getTime()) /
        86_400_000 +
      1;
    return Math.max(7, Math.ceil(d));
  }, [days, foods, exercises, strengthSets, today]);

  const stats = useMemo(
    () => lastNDays(foods, exercises, spanDays, supplements, supplementLogs),
    [foods, exercises, spanDays, supplements, supplementLogs],
  );
  const avg = useMemo(() => averages(stats), [stats]);
  // Más de un mes se grafica POR SEMANA: 90 puntos diarios en un teléfono son
  // una mancha, y el promedio semanal es lo que se lee a esa escala.
  const porSemana = spanDays > 31;
  const chartData = useMemo(
    () => (porSemana ? byWeek(stats) : stats),
    [porSemana, stats],
  );
  const xKey = days === 7 ? "label" : "dm";
  const xInterval = days === 7 ? 0 : porSemana ? 1 : 4;

  // Ventana de fuerza: la misma que la de los gráficos de comida (7d/30d).
  const fromISO = stats[0]?.date ?? today;
  const groupStats = useMemo(
    () =>
      groupStatsInRange(strengthSets, fromISO, today).filter(
        (g) => g.sets > 0,
      ),
    [strengthSets, fromISO, today],
  );
  const maxGroupSets = Math.max(1, ...groupStats.map((g) => g.sets));
  const setsInRange = useMemo(
    () => strengthSets.filter((x) => x.date >= fromISO && x.date <= today),
    [strengthSets, fromISO, today],
  );
  const strengthDaysInRange = useMemo(
    () => new Set(setsInRange.map((x) => x.date)).size,
    [setsInRange],
  );
  // Días con fuerza o con cardio: un día con las dos cosas cuenta una vez.
  const trainingDaysInRange = useMemo(
    () =>
      new Set(
        [
          ...setsInRange,
          ...exercises.filter((e) => e.date >= fromISO && e.date <= today),
        ].map((r) => r.date),
      ).size,
    [setsInRange, exercises, fromISO, today],
  );
  // El circuito de core no son series: sin esto no aparecía en ningún lado.
  const coreInRange = useMemo(
    () =>
      exercises
        .filter((e) => isCoreEntry(e) && e.date >= fromISO && e.date <= today)
        .sort((a, b) => (a.date < b.date ? 1 : -1)),
    [exercises, fromISO, today],
  );
  const topExercises = useMemo(
    () =>
      groupByExercise(setsInRange)
        .sort((a, b) => b.volume - a.volume)
        .slice(0, 5),
    [setsInRange],
  );

  // Ejes con dominio y marcas redondas. La meta entra en el dominio de las
  // calorías para que su línea punteada nunca quede fuera del gráfico.
  const netAxis = useMemo(
    () => yAxis([...chartData.map((s) => s.net), goals.calories], { zero: true }),
    [chartData, goals.calories],
  );
  const macroAxis = useMemo(
    () =>
      yAxis(
        chartData.flatMap((s) => [s.protein, s.carbs, s.fat]),
        { zero: true },
      ),
    [chartData],
  );

  return (
    <main className="mx-auto flex w-full max-w-md flex-1 flex-col gap-6 px-4 pb-28 pt-6">
      <AppHeader
        title="Historial"
        subtitle="Rachas, logros y estadísticas"
        below={
          <div className="flex rounded-full bg-sunken p-1 text-sm">
            {RANGES.map((d) => (
              <button
                key={d}
                type="button"
                onClick={() => setDays(d)}
                aria-pressed={days === d}
                className={`min-h-9 flex-1 rounded-full px-3.5 font-medium transition-colors ${
                  days === d
                    ? "bg-primary text-primary-foreground"
                    : "text-muted"
                }`}
              >
                {d === 0 ? "Todo" : `${d}d`}
              </button>
            ))}
          </div>
        }
      />

      <AchievementsCard
        foods={foods}
        exercises={exercises}
        strengthSets={strengthSets}
        weights={weights}
        metrics={metrics}
        photos={photos}
        targetWeight={targetWeight}
        today={today}
      />

      {/* Entrenamiento: qué grupos y ejercicios se trabajaron en la ventana */}
      <CollapsibleCard
        icon="🏋️"
        title="Entrenamiento"
        summary={`${strengthDaysInRange} días de fuerza`}
        defaultOpen={!conComida}
      >
        {groupStats.length === 0 ? (
          <p className="py-2 text-center text-sm text-muted">
            Cargá series de fuerza para ver qué grupos entrenaste.
          </p>
        ) : (
          <>
            <div className="flex flex-col gap-2">
              {groupStats.map((g) => (
                <div key={g.group} className="flex flex-col gap-1">
                  <div className="flex items-baseline justify-between text-sm">
                    <span className="font-medium capitalize">{g.group}</span>
                    <span className="text-xs text-muted tabular-nums">
                      {g.sets} {g.sets === 1 ? "serie" : "series"} ·{" "}
                      {Math.round(g.volume).toLocaleString("es-AR")} kg
                    </span>
                  </div>
                  <div className="h-1.5 rounded-full bg-border">
                    <div
                      className="h-1.5 rounded-full bg-primary"
                      style={{ width: `${(g.sets / maxGroupSets) * 100}%` }}
                    />
                  </div>
                </div>
              ))}
            </div>

            {topExercises.length > 0 && (
              <div className="flex flex-col gap-1.5 border-t border-border pt-3">
                <h3 className="text-xs font-semibold text-muted">
                  Top ejercicios
                </h3>
                {topExercises.map((ex) => (
                  <div
                    key={ex.exercise}
                    className="flex items-baseline justify-between text-sm"
                  >
                    <span>{ex.exercise}</span>
                    <span className="text-xs text-muted tabular-nums">
                      {ex.sets.length}{" "}
                      {ex.sets.length === 1 ? "serie" : "series"} ·{" "}
                      {Math.round(ex.volume).toLocaleString("es-AR")} kg
                    </span>
                  </div>
                ))}
              </div>
            )}
          </>
        )}
      </CollapsibleCard>

      {coreInRange.length > 0 && (
        <CollapsibleCard
          icon="🔥"
          title="Core en rondas"
          summary={`${coreInRange.length} ${coreInRange.length === 1 ? "vez" : "veces"}`}
          defaultOpen={!conComida}
        >
          <ul className="flex flex-col gap-1.5">
            {coreInRange.slice(0, CORE_VISIBLES).map((e) => (
              <li
                key={e.id}
                className="flex items-baseline justify-between text-sm"
              >
                <span>{dayLabel(e.date)}</span>
                <span className="text-xs text-muted tabular-nums">
                  {coreLabel(coreTotalOf(e))}
                </span>
              </li>
            ))}
          </ul>
          {coreInRange.length > CORE_VISIBLES && (
            <p className="text-xs text-muted">
              Y {coreInRange.length - CORE_VISIBLES} más antes.
            </p>
          )}
        </CollapsibleCard>
      )}

      {conComida ? (
        <>
          {/* Promedios */}
          <section className="flex flex-col gap-2">
            <div className="grid grid-cols-3 gap-3">
              <StatTile
                label="Días"
                value={avg.daysLogged}
                suffix={`/${spanDays}`}
              />
              <StatTile label="Prom. kcal" value={avg.calories} />
              <StatTile label="Prom. prot." value={avg.protein} suffix="g" />
            </div>
            {/* Sobre qué se promedia. Sin esto, "Prom. kcal" con la mitad de los
                días sin comida registrada parece un diagnóstico y es un vacío. */}
            {avg.daysWithFood > 0 && avg.daysWithFood < avg.daysLogged && (
              <p className="text-center text-xs text-muted">
                kcal y proteína promedian los {avg.daysWithFood} días con comida
                registrada, no los {avg.daysLogged} con actividad.
              </p>
            )}
          </section>

          {porSemana && (
            <p className="-mb-3 text-xs text-muted">
              Más de un mes se muestra por semana: cada punto es el promedio de los
              días que registraste esa semana.
            </p>
          )}

          {/* Calorías netas por día */}
          <CollapsibleCard
            icon="🔥"
            title={porSemana ? "Calorías netas por semana" : "Calorías netas"}
            summary={`Prom. ${avg.calories} kcal · meta ${goals.calories}`}
            defaultOpen
          >
            <ResponsiveContainer width="100%" height={180}>
              <BarChart data={chartData} margin={chartMargin}>
                <CartesianGrid vertical={false} stroke="var(--border)" />
                <XAxis
                  dataKey={xKey}
                  interval={xInterval}
                  {...axisProps}
                  fontSize={12}
                />
                <YAxis {...axisProps} {...netAxis} />
                <Tooltip
                  contentStyle={tooltipStyle}
                  cursor={{ fill: "var(--border)", opacity: 0.4 }}
                  formatter={(v) => [`${v} kcal`, "Neto"]}
                />
                <ReferenceLine
                  y={goals.calories}
                  stroke="var(--accent)"
                  strokeDasharray="4 4"
                />
                <Bar dataKey="net" radius={[6, 6, 0, 0]}>
                  {chartData.map((s) => (
                    <Cell
                      key={s.date}
                      fill={
                        s.net > goals.calories ? "var(--accent)" : "var(--primary)"
                      }
                    />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </CollapsibleCard>

          {/* Macros por día */}
          <CollapsibleCard
            icon="🍽️"
            title={porSemana ? "Macros por semana (g)" : "Macros (g)"}
            summary={`Prom. proteína ${avg.protein} g`}
          >
            <ResponsiveContainer width="100%" height={180}>
              <LineChart data={chartData} margin={chartMargin}>
                <CartesianGrid vertical={false} stroke="var(--border)" />
                <XAxis
                  dataKey={xKey}
                  interval={xInterval}
                  {...axisProps}
                  fontSize={12}
                />
                <YAxis {...axisProps} {...macroAxis} />
                <Tooltip contentStyle={tooltipStyle} />
                <Legend iconType="plainline" wrapperStyle={{ fontSize: 12 }} />
                <Line
                  type="monotone"
                  dataKey="protein"
                  name="Proteína"
                  stroke="var(--primary)"
                  strokeWidth={2}
                  dot={false}
                />
                <Line
                  type="monotone"
                  dataKey="carbs"
                  name="Carbos"
                  stroke="var(--accent)"
                  strokeWidth={2}
                  dot={false}
                />
                {/* Azul, no verde: `success` y `primary` son dos verdes casi
                    iguales y esta línea era indistinguible de la de proteína. */}
                <Line
                  type="monotone"
                  dataKey="fat"
                  name="Grasas"
                  stroke="var(--info)"
                  strokeWidth={2}
                  dot={false}
                />
              </LineChart>
            </ResponsiveContainer>
          </CollapsibleCard>

          {avg.daysLogged === 0 && (
            <p className="text-center text-sm text-muted">
              Registrá comidas y ejercicio para ver tu progreso acá.
            </p>
          )}
        </>
      ) : (
        <div className="grid grid-cols-3 gap-3">
          <StatTile
            label="Días de entreno"
            value={trainingDaysInRange}
            suffix={`/${spanDays}`}
          />
          <StatTile label="Series" value={setsInRange.length} />
          <StatTile
            label="Series por día"
            value={
              strengthDaysInRange
                ? Math.round(setsInRange.length / strengthDaysInRange)
                : 0
            }
          />
        </div>
      )}

      <ExportPanel
        foods={foods}
        exercises={exercises}
        strengthSets={strengthSets}
        weights={weights}
        measures={measures}
        metrics={metrics}
        customGoals={customGoals}
      />
    </main>
  );
}

function StatTile({
  label,
  value,
  suffix,
}: {
  label: string;
  value: number;
  suffix?: string;
}) {
  return (
    <div className="rounded-card bg-card p-3 shadow-e1 text-center">
      <p className="text-xl font-bold tabular-nums">
        {value}
        {suffix && <span className="text-sm text-muted">{suffix}</span>}
      </p>
      <p className="text-xs text-muted">{label}</p>
    </div>
  );
}
