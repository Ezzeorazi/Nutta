"use client";

import { useEffect, useState } from "react";
import { Check, CloudOff, Flame, Play, Timer } from "lucide-react";
import ExerciseImage from "@/components/ExerciseImage";
import ExerciseVideoSheet from "@/components/ExerciseVideoSheet";
import { Button, useToast } from "@/components/ui";
import Stepper from "@/components/ui/Stepper";
import {
  CORE_NADA,
  CORE_REST_S,
  CORE_ROUNDS,
  CORE_STEPS,
  CORE_VIDEO,
  coreEntry,
  coreFromTotal,
  coreLabel,
  coreMinutes,
  coreSummary,
  coreToggleRound,
  coreToggleStep,
  coreTotal,
  coreTotalOf,
  parseKg,
  type CoreDone,
} from "@/lib/core";
import { dayLabel, type ExerciseEntry } from "@/lib/types";

/**
 * El circuito del día, como lo recuerda el teléfono. Lo que vale es el registro
 * de la base; acá va lo que la base no sabe: qué movimientos son los marcados,
 * desde cuándo se descansa y si la tarjeta quedó abierta.
 */
type Progress = CoreDone & {
  open: boolean;
  /** Cuándo se cerró la última ronda, para el descanso. */
  since?: number;
  /** El registro en la base. Es siempre el mismo, aunque se desmarque todo. */
  id?: string;
  /** Cuándo se marcó lo primero. */
  at?: number;
  /** La pesa rusa, tal como está escrita en el campo. */
  kg?: string;
};

const KEY = "nutta.core";

const kgText = (e: ExerciseEntry | null) => (e?.kg ? String(e.kg) : "");

function readAll(): Record<string, Partial<Progress>> {
  if (typeof window === "undefined") return {};
  try {
    const x: unknown = JSON.parse(localStorage.getItem(KEY) ?? "{}");
    return x && typeof x === "object"
      ? (x as Record<string, Partial<Progress>>)
      : {};
  } catch {
    return {};
  }
}

function read(date: string): Progress | null {
  const p = readAll()[date];
  if (!p || typeof p.rounds !== "number") return null;
  // Antes se guardaban solo las rondas, y solo mientras estaba a medias.
  return { ...p, rounds: p.rounds, steps: p.steps ?? [], open: p.open ?? true };
}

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

/**
 * Con qué arranca la tarjeta. Si el teléfono y la base no coinciden gana el que
 * tiene más hecho: o el guardado no llegó, o se siguió desde otro lado.
 */
function start(
  stored: Progress | null,
  entry: ExerciseEntry | null,
): Progress | null {
  if (!entry) return stored;
  const total = coreTotalOf(entry);
  const done =
    stored && coreTotal(stored) >= total
      ? stored
      : { ...coreFromTotal(total), open: stored?.open ?? false };
  return {
    ...done,
    id: entry.id,
    at: entry.createdAt,
    kg: (done === stored ? stored.kg : undefined) ?? kgText(entry),
  };
}

const now = () => Date.now();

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

/** Cuánto se espera antes de decir que algo no se guardó. */
const SIN_GUARDAR_MS = 4_000;

/**
 * Lo marcado todavía no está en la base. Espera un poco antes de aparecer: en
 * condiciones normales el registro llega enseguida y no hay nada que avisar.
 */
function Unsaved({ onRetry }: { onRetry: () => void }) {
  const [late, setLate] = useState(false);
  useEffect(() => {
    const id = setTimeout(() => setLate(true), SIN_GUARDAR_MS);
    return () => clearTimeout(id);
  }, []);
  if (!late) return null;
  return (
    <div className="flex items-center gap-2 text-xs text-accent">
      <CloudOff size={14} className="shrink-0" aria-hidden />
      <span className="flex-1">Por ahora está solo en este teléfono.</span>
      <button
        type="button"
        onClick={onRetry}
        className="-my-2 min-h-11 shrink-0 px-2 font-semibold underline underline-offset-2"
      >
        Guardar
      </button>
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
 * Todo lo que se marca se guarda en el momento, sin un botón para confirmar: el
 * circuito se hace en el piso, con el teléfono al lado, y si se corta por la
 * mitad lo hecho ya quedó.
 *
 * Montar con `key={date}`: lo que recuerda el teléfono se lee una vez, al abrir.
 */
export default function CoreCard({
  date,
  isToday,
  suggested,
  hint,
  entry,
  last,
  bodyWeight,
  onSave,
  onRemove,
}: {
  date: string;
  isToday: boolean;
  /** La app lo propone para este día. */
  suggested: boolean;
  /** Qué tener en cuenta si se hace este día. */
  hint: string | null;
  /** El registro de ese día, si ya hay algo hecho. */
  entry: ExerciseEntry | null;
  /** El de la vez anterior. */
  last: ExerciseEntry | null;
  bodyWeight: number;
  /** Con `id` actualiza ese registro. Devuelve el id con el que quedó. */
  onSave: (e: Omit<ExerciseEntry, "id">, id?: string) => string | null;
  onRemove: (id: string) => void;
}) {
  const [stored] = useState(() => read(date));
  // Lo que se tocó desde que se abrió (`undefined` = nada todavía). Manda sobre
  // lo que diga la base: con mala señal el registro tarda en volver, y mientras
  // tanto el botón tiene que quedar marcado igual.
  const [mine, setMine] = useState<Progress | null>();
  const [watching, setWatching] = useState(false);
  const toast = useToast();

  const progress = mine === undefined ? start(stored, entry) : mine;

  const update = (p: Progress | null) => {
    setMine(p);
    write(date, p);
  };

  /** Deja el circuito en `done`, en la pantalla y en la base. */
  const save = (
    from: Progress,
    done: CoreDone,
    {
      open = true,
      since,
      kg = from.kg,
    }: { open?: boolean; since?: number; kg?: string } = {},
  ): Progress => {
    const total = coreTotal(done);
    const next: Progress = {
      rounds: done.rounds,
      steps: done.steps,
      open,
      since,
      kg,
      id: from.id,
    };
    if (total > 0) {
      const e = coreEntry({
        date,
        isToday,
        total,
        kg: parseKg(kg),
        bodyWeight,
        createdAt: from.at,
      });
      next.at = e.createdAt;
      next.id = onSave(e, from.id) ?? from.id;
    } else if (from.id) onRemove(from.id);
    update(next);
    return next;
  };

  const mark = (from: Progress, done: CoreDone, viaRound: boolean) => {
    const complete = done.rounds === CORE_ROUNDS;
    const closed = done.rounds > from.rounds;
    const next = save(from, done, {
      open: !complete,
      // Al cargar un día que ya pasó no hay nada que cronometrar.
      since: closed && !complete && isToday ? now() : undefined,
    });
    // Un movimiento se desmarca tocándolo de nuevo. Una ronda cambia varios de
    // una: por eso avisa y se puede deshacer.
    if (!closed && !viaRound) return;
    const total = coreTotal(done);
    toast(
      complete
        ? `Core completo: ${coreLabel(total)} 💪`
        : closed
          ? `Ronda ${done.rounds} hecha`
          : total > 0
            ? `Quedó en ${coreLabel(total)}`
            : "Core desmarcado",
      { label: "Deshacer", onAction: () => save(next, from) },
    );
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
  const lastTime = last && (
    <p className="text-xs text-muted">
      Última vez: {dayLabel(last.date)} · {coreSummary(last)}
    </p>
  );
  // Arranca con los kilos de la vez anterior: casi siempre es la misma pesa.
  const activate = () =>
    update({ ...CORE_NADA, open: true, kg: kgText(last) });

  if (!progress || (!progress.open && coreTotal(progress) === 0)) {
    if (!suggested)
      return (
        <button
          type="button"
          onClick={activate}
          className="flex min-h-11 items-center justify-center gap-2 rounded-card border border-dashed border-border px-4 py-3 text-sm font-medium text-muted transition-colors active:scale-[0.99] hover:border-primary hover:text-primary"
        >
          <Flame size={16} strokeWidth={2} aria-hidden />
          {isToday ? "¿Con energía? Sumá core" : "Sumar core a este día"} (~
          {coreMinutes(CORE_ROUNDS)} min)
        </button>
      );
    return (
      <section className="flex flex-col gap-3 rounded-card border border-dashed border-primary/60 bg-card px-4 py-3">
        <div className="flex flex-col gap-1">
          <p className="text-sm font-semibold">🔥 Core opcional</p>
          <p className="text-xs text-muted">
            5 movimientos × {CORE_ROUNDS} rondas · ~{coreMinutes(CORE_ROUNDS)}{" "}
            min. Va en lugar del cardio, no además. Si no lo hacés, el día está
            completo igual.
          </p>
          {hint && <p className="text-xs text-accent">{hint}</p>}
          {lastTime}
        </div>
        <div className="flex gap-2">
          <Button full onClick={activate}>
            Activar
          </Button>
          {playButton}
        </div>
        {video}
      </section>
    );
  }

  const { rounds, steps, since } = progress;
  const total = coreTotal(progress);
  const complete = rounds >= CORE_ROUNDS;
  const kg = parseKg(progress.kg);
  const changeKg = (v: string) =>
    // Sin nada marcado no hay registro todavía: espera en el teléfono.
    total > 0
      ? save(progress, progress, { ...progress, kg: v })
      : update({ ...progress, kg: v });
  const unsaved = (total !== (entry ? coreTotalOf(entry) : 0) ||
    (total > 0 && kg !== (entry?.kg ?? null))) && (
    <Unsaved onRetry={() => save(progress, progress, progress)} />
  );

  if (!progress.open)
    return (
      <section className="flex flex-col gap-2 rounded-card border-l-4 border-l-primary bg-card px-4 py-3 shadow-e1">
        <div className="flex items-center gap-3">
          <span className="grid h-8 w-8 shrink-0 place-items-center rounded-full bg-primary text-primary-foreground">
            <Check size={17} strokeWidth={2.5} aria-hidden />
          </span>
          <div className="min-w-0 flex-1">
            <p className="text-sm font-semibold">Core en rondas</p>
            <p className="mt-0.5 text-xs text-muted">
              {coreLabel(total)}
              {kg && ` · ${kg.toLocaleString("es-AR")} kg`}
            </p>
          </div>
          <Button
            size="sm"
            variant="secondary"
            onClick={() => update({ ...progress, open: true })}
          >
            {complete || !isToday ? "Corregir" : "Seguir"}
          </Button>
        </div>
        {unsaved}
      </section>
    );

  return (
    <section className="flex flex-col gap-3 rounded-card border-l-4 border-l-primary bg-card px-4 py-3 shadow-e1">
      <div className="flex items-center gap-3">
        <div className="min-w-0 flex-1">
          <p className="text-sm font-semibold">🔥 Core en rondas</p>
          <p className="mt-0.5 text-xs text-muted">
            {complete
              ? "Las 3 rondas hechas"
              : `Ronda ${rounds + 1} de ${CORE_ROUNDS}`}
          </p>
        </div>
        {playButton}
      </div>

      {hint && <p className="text-xs text-accent">{hint}</p>}

      <p className="text-xs text-muted">
        Tocá cada movimiento al terminarlo, o la ronda entera acá abajo. Se
        guarda solo.
      </p>

      <div className="flex items-center gap-3">
        <span className="shrink-0 text-sm font-medium">Pesa rusa</span>
        <div className="min-w-0 flex-1">
          {/* De a 2: es el salto entre una pesa y la que sigue. */}
          <Stepper
            value={progress.kg ?? ""}
            onChange={changeKg}
            step={2}
            suffix="kg"
            ariaLabel="Kilos de la pesa rusa"
          />
        </div>
      </div>

      <ol className="flex flex-col gap-1.5">
        {CORE_STEPS.map((s, i) => {
          const hecho = complete || steps.includes(i);
          return (
            <li key={s.name}>
              <button
                type="button"
                aria-pressed={hecho}
                onClick={() =>
                  mark(progress, coreToggleStep(progress, i), false)
                }
                className={`flex w-full items-center gap-3 rounded-xl border px-3 py-2 text-left text-sm active:scale-[0.99] ${
                  hecho
                    ? "border-primary bg-primary/10"
                    : "border-border bg-background hover:border-primary"
                }`}
              >
                <ExerciseImage
                  image={s.image}
                  name={s.name}
                  className="h-9 w-9"
                />
                <span className="flex min-w-0 flex-1 flex-col">
                  <span className="truncate">{s.name}</span>
                  <span className="text-xs text-muted">
                    <span className="font-semibold">{s.dose}</span> · {s.cue}
                  </span>
                </span>
                <span
                  className={`grid h-6 w-6 shrink-0 place-items-center rounded-full ${
                    hecho
                      ? "bg-primary text-primary-foreground"
                      : "border-2 border-border"
                  }`}
                >
                  {hecho && <Check size={14} strokeWidth={3} aria-hidden />}
                </span>
              </button>
            </li>
          );
        })}
      </ol>

      <div className="grid grid-cols-3 gap-2">
        {Array.from({ length: CORE_ROUNDS }, (_, i) => {
          const hecha = i < rounds;
          const actual = i === rounds;
          return (
            <button
              key={i}
              type="button"
              aria-pressed={hecha}
              onClick={() => mark(progress, coreToggleRound(progress, i), true)}
              className={`flex min-h-13 items-center justify-center gap-1.5 rounded-control text-sm font-semibold transition-transform duration-(--duration-fast) active:scale-[0.97] ${
                hecha
                  ? "bg-primary text-primary-foreground"
                  : actual
                    ? "border-2 border-primary text-primary"
                    : "border border-border text-muted"
              }`}
            >
              {hecha && <Check size={16} strokeWidth={2.5} aria-hidden />}
              <span className="flex flex-col items-center leading-tight">
                Ronda {i + 1}
                {actual && steps.length > 0 && (
                  <span className="text-xs font-medium tabular-nums">
                    {steps.length} de {CORE_STEPS.length}
                  </span>
                )}
              </span>
            </button>
          );
        })}
      </div>

      {rounds > 0 && since != null && (
        <RoundRest key={since} since={since} next={rounds + 1} />
      )}

      <div className="flex flex-col gap-1">
        <p className="text-xs text-muted">
          Los 5 van seguidos y recién ahí descansás {CORE_REST_S} s. Para
          empezar, una pesa de 8 a 12 kg.
        </p>
        {lastTime}
        {unsaved}
      </div>

      <button
        type="button"
        onClick={() =>
          update(total > 0 ? { ...progress, open: false } : null)
        }
        className="min-h-11 text-sm font-medium text-muted hover:text-foreground"
      >
        {total > 0
          ? isToday
            ? "Listo por hoy"
            : "Listo"
          : isToday
            ? "Hoy no, sacarlo"
            : "Sacarlo"}
      </button>
      {video}
    </section>
  );
}
