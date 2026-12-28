"use client";

import { useEffect, useState } from "react";
import { Check, Flame, Play, Timer } from "lucide-react";
import ExerciseImage from "@/components/ExerciseImage";
import ExerciseVideoSheet from "@/components/ExerciseVideoSheet";
import { Button, useToast } from "@/components/ui";
import {
  CORE_REST_S,
  CORE_ROUNDS,
  CORE_STEPS,
  CORE_VIDEO,
  coreEntry,
  coreMinutes,
  coreRoundsOf,
} from "@/lib/core";
import type { ExerciseEntry } from "@/lib/types";

/** El circuito a medio hacer. `since` es cuándo se marcó la última ronda. */
type Progress = { rounds: number; since?: number };

/** Rondas hechas, con el descanso arrancando ahora si hay que cronometrarlo. */
const advance = (rounds: number, timed: boolean): Progress =>
  timed ? { rounds, since: Date.now() } : { rounds };

const KEY = "nutta.core";

function readAll(): Record<string, Progress> {
  if (typeof window === "undefined") return {};
  try {
    const x: unknown = JSON.parse(localStorage.getItem(KEY) ?? "{}");
    return x && typeof x === "object" ? (x as Record<string, Progress>) : {};
  } catch {
    return {};
  }
}

const read = (date: string): Progress | null => {
  const p = readAll()[date];
  return p && p.rounds >= 0 && p.rounds < CORE_ROUNDS ? p : null;
};

function write(date: string, p: Progress | null) {
  const all = readAll();
  delete all[date];
  if (p) all[date] = p;
  try {
    // Solo los últimos días: un circuito que se activó y no se hizo no tiene
    // por qué quedar guardado para siempre.
    localStorage.setItem(
      KEY,
      JSON.stringify(Object.fromEntries(Object.entries(all).sort().slice(-3))),
    );
  } catch {
    // Sin almacenamiento (modo privado) el circuito anda igual hasta salir.
  }
}

/** Cuenta para atrás entre rondas; al llegar a cero avisa que toca la próxima. */
function RoundRest({ since, next }: { since: number; next: number }) {
  const [now, setNow] = useState(() => Date.now());
  useEffect(() => {
    const id = setInterval(() => setNow(Date.now()), 500);
    return () => clearInterval(id);
  }, []);

  const left = Math.max(0, CORE_REST_S - Math.floor((now - since) / 1000));
  return (
    <div
      className={`flex items-center gap-3 rounded-xl px-4 py-3 ${
        left ? "bg-sunken" : "bg-primary/10"
      }`}
    >
      <Timer
        size={18}
        className={`shrink-0 ${left ? "text-accent" : "text-primary"}`}
        aria-hidden
      />
      {left ? (
        <>
          <span className="text-sm text-muted">Descanso</span>
          <span
            className="flex-1 text-right text-xl font-bold tabular-nums"
            role="timer"
            aria-live="off"
          >
            {Math.floor(left / 60)}:{String(left % 60).padStart(2, "0")}
          </span>
        </>
      ) : (
        <span className="text-sm font-semibold text-primary">
          Dale con la ronda {next}
        </span>
      )}
    </div>
  );
}

/**
 * El circuito de core opcional del día (ver `lib/core.ts`).
 *
 * El día que se sugiere es una tarjeta; los demás, un botón discreto como el
 * de "día de descanso". Así está siempre a mano para el día que sobra energía
 * sin que el resto de la semana parezca que falta hacer algo.
 *
 * Montar con `key={date}`: lo que quedó a medias se lee una sola vez, al abrir.
 */
export default function CoreCard({
  date,
  isToday,
  suggested,
  hint,
  done,
  bodyWeight,
  onAdd,
  onRemove,
}: {
  date: string;
  isToday: boolean;
  /** La app lo propone para este día. */
  suggested: boolean;
  /** Qué tener en cuenta si se hace este día. */
  hint: string | null;
  /** El registro ya guardado, si ese día se hizo. */
  done: ExerciseEntry | null;
  bodyWeight: number;
  onAdd: (e: ExerciseEntry) => void;
  onRemove: (id: string) => void;
}) {
  const [progress, setProgress] = useState<Progress | null>(() => read(date));
  const [watching, setWatching] = useState(false);
  const toast = useToast();

  const update = (p: Progress | null) => {
    setProgress(p);
    write(date, p);
  };

  const finish = (rounds: number) => {
    onAdd(coreEntry({ date, isToday, rounds, bodyWeight }));
    update(null);
    toast(
      rounds === CORE_ROUNDS
        ? `Core completo: ${rounds} rondas 💪`
        : `Guardado: ${rounds} ${rounds === 1 ? "ronda" : "rondas"} de core`,
    );
  };

  /** Marca la ronda que sigue, o desmarca la última si se tocó de más. */
  const toggleRound = (i: number) => {
    const rounds = progress?.rounds ?? 0;
    if (i === rounds - 1) update({ rounds: i });
    else if (i + 1 === CORE_ROUNDS) finish(CORE_ROUNDS);
    // Al cargar un día que ya pasó no hay nada que cronometrar.
    else update(advance(i + 1, isToday));
  };

  /** Vuelve a dejarlo a medias, sin la última ronda: es para corregir un toque de más. */
  const reopen = (entry: ExerciseEntry) => {
    onRemove(entry.id);
    update({ rounds: Math.min(coreRoundsOf(entry), CORE_ROUNDS - 1) });
  };

  const video = watching && (
    <ExerciseVideoSheet
      name="Core en rondas"
      video={CORE_VIDEO}
      onClose={() => setWatching(false)}
    />
  );
  const playButton = (
    <Button
      variant="secondary"
      className="shrink-0 whitespace-nowrap"
      onClick={() => setWatching(true)}
    >
      <Play size={16} fill="currentColor" aria-hidden />
      Ver video
    </Button>
  );

  if (done) {
    const rounds = coreRoundsOf(done);
    return (
      <section className="flex items-center gap-3 rounded-card border-l-4 border-l-primary bg-card px-4 py-3 shadow-e1">
        <span className="grid h-8 w-8 shrink-0 place-items-center rounded-full bg-primary text-primary-foreground">
          <Check size={17} strokeWidth={2.5} aria-hidden />
        </span>
        <div className="min-w-0 flex-1">
          <p className="text-sm font-semibold">Core en rondas</p>
          <p className="mt-0.5 text-xs text-muted">
            {rounds} {rounds === 1 ? "ronda" : "rondas"} · ~{done.minutes} min
          </p>
        </div>
        <Button size="sm" variant="secondary" onClick={() => reopen(done)}>
          Corregir
        </Button>
      </section>
    );
  }

  if (!progress) {
    if (!suggested)
      return (
        <button
          type="button"
          onClick={() => update({ rounds: 0 })}
          className="flex min-h-11 items-center justify-center gap-2 rounded-card border border-dashed border-border px-4 py-3 text-sm font-medium text-muted transition-colors active:scale-[0.99] hover:border-primary hover:text-primary"
        >
          <Flame size={16} strokeWidth={2} aria-hidden />
          {isToday ? "¿Con energía? Sumá core" : "Sumar core a este día"} (~
          {coreMinutes(CORE_ROUNDS)} min)
        </button>
      );
    return (
      <section className="flex flex-col gap-3 rounded-card border border-dashed border-primary/60 bg-card px-4 py-3">
        <div>
          <p className="text-sm font-semibold">🔥 Core opcional</p>
          <p className="mt-0.5 text-xs text-muted">
            5 movimientos × {CORE_ROUNDS} rondas · ~{coreMinutes(CORE_ROUNDS)}{" "}
            min. Va en lugar del cardio, no además. Si no lo hacés, el día está
            completo igual.
          </p>
          {hint && <p className="mt-1 text-xs text-accent">{hint}</p>}
        </div>
        <div className="flex gap-2">
          <Button full onClick={() => update({ rounds: 0 })}>
            Activar
          </Button>
          {playButton}
        </div>
        {video}
      </section>
    );
  }

  const { rounds, since } = progress;
  return (
    <section className="flex flex-col gap-3 rounded-card border-l-4 border-l-primary bg-card px-4 py-3 shadow-e1">
      <div className="flex items-center gap-3">
        <div className="min-w-0 flex-1">
          <p className="text-sm font-semibold">🔥 Core en rondas</p>
          <p className="mt-0.5 text-xs text-muted">
            Los 5 seguidos y recién ahí descansás {CORE_REST_S} s. Con una pesa
            rusa de 8 a 12 kg.
          </p>
        </div>
        {playButton}
      </div>

      {hint && <p className="text-xs text-accent">{hint}</p>}

      <ol className="flex flex-col gap-2.5">
        {CORE_STEPS.map((s) => (
          <li key={s.name} className="flex items-center gap-3 text-sm">
            <ExerciseImage image={s.image} name={s.name} className="h-9 w-9" />
            <span className="flex min-w-0 flex-1 flex-col">
              <span className="truncate">{s.name}</span>
              <span className="truncate text-xs text-muted">{s.cue}</span>
            </span>
            <span className="shrink-0 text-xs font-semibold tabular-nums text-muted">
              {s.dose}
            </span>
          </li>
        ))}
      </ol>

      <div className="grid grid-cols-3 gap-2">
        {Array.from({ length: CORE_ROUNDS }, (_, i) => {
          const hecha = i < rounds;
          return (
            <button
              key={i}
              type="button"
              aria-pressed={hecha}
              // Solo se marca la que sigue y se desmarca la última: contar
              // rondas salteadas no significa nada.
              disabled={i !== rounds && i !== rounds - 1}
              onClick={() => toggleRound(i)}
              className={`flex min-h-13 items-center justify-center gap-1.5 rounded-control text-sm font-semibold transition-transform duration-(--duration-fast) active:scale-[0.97] ${
                hecha
                  ? "bg-primary text-primary-foreground"
                  : i === rounds
                    ? "border-2 border-primary text-primary"
                    : "border border-border text-muted opacity-60"
              }`}
            >
              {hecha && <Check size={16} strokeWidth={2.5} aria-hidden />}
              Ronda {i + 1}
            </button>
          );
        })}
      </div>

      {rounds > 0 && since != null && (
        <RoundRest key={since} since={since} next={rounds + 1} />
      )}

      <button
        type="button"
        onClick={() => (rounds > 0 ? finish(rounds) : update(null))}
        className="min-h-11 text-sm font-medium text-muted hover:text-foreground"
      >
        {rounds > 0
          ? `Terminar con ${rounds} ${rounds === 1 ? "ronda" : "rondas"}`
          : "Hoy no, sacarlo"}
      </button>
      {video}
    </section>
  );
}
