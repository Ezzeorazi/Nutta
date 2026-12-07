"use client";

import { Minus, Plus } from "lucide-react";

type Props = {
  value: string;
  onChange: (next: string) => void;
  /** Cuánto suma o resta cada toque. En el gym, 2.5 kg = el disco más chico. */
  step?: number;
  /**
   * Segundo salto, más fino. Con él son cuatro botones (−5 −1 … +1 +5) en vez
   * de dos: el salto grande saca de encima los cambios de disco y el chico
   * llega al número exacto sin abrir el teclado — las mancuernas van de 2 en 2
   * y las torres de placas tienen escalones que no son múltiplos de 5.
   */
  fineStep?: number;
  min?: number;
  max?: number;
  /** Unidad mostrada dentro del campo (g, kg, min…). */
  suffix?: string;
  ariaLabel: string;
};

const round = (n: number) => Math.round(n * 100) / 100;

/**
 * Número con − y + a los costados.
 *
 * Existe porque en el gym y en la cocina se carga con una mano, mirando otra
 * cosa: acertarle a un botón de 44px es mucho más fácil que a un campo de
 * texto, y evita abrir el teclado numérico para sumar 10 gramos. El campo sigue
 * siendo editable a mano para los saltos grandes.
 */
export default function Stepper({
  value,
  onChange,
  step = 1,
  fineStep,
  min = 0,
  max,
  suffix,
  ariaLabel,
}: Props) {
  const nudge = (delta: number) => {
    const next = round((Number(value) || 0) + delta);
    if (next < min) return onChange(String(min));
    if (max != null && next > max) return onChange(String(max));
    onChange(String(next));
  };

  const atMin = (Number(value) || 0) <= min;
  const atMax = max != null && (Number(value) || 0) >= max;

  // min-w evita que, en una fila apretada, el número quede sin espacio para
  // mostrarse entero — mejor que desborde a que se tape un dígito.
  // JSX suelto y no un componente: declarado acá adentro, `<Campo/>` sería un
  // componente nuevo en cada render y el input perdería el foco al tipear.
  const campo = (
    <div className="relative min-w-11 flex-1">
      <input
        type="number"
        inputMode="decimal"
        value={value}
        onChange={(e) => onChange(e.target.value)}
        aria-label={ariaLabel}
        placeholder="0"
        className={`w-full rounded-control border border-border bg-background py-2.5 text-center text-lg font-semibold tabular-nums outline-none transition-colors placeholder:text-muted placeholder:font-normal focus:border-primary ${suffix ? "pl-3.5 pr-9" : "px-3.5"}`}
      />
      {suffix && (
        <span className="pointer-events-none absolute inset-y-0 right-3.5 flex items-center text-sm text-muted">
          {suffix}
        </span>
      )}
    </div>
  );

  /**
   * Con dos saltos los botones llevan el número escrito: cuatro signos iguales
   * no dicen cuál es cuál, y adivinar con el teléfono en una mano no es opción.
   */
  const paso = (delta: number, fino: boolean) => (
    <button
      key={delta}
      type="button"
      onClick={() => nudge(delta)}
      disabled={delta < 0 ? atMin : atMax}
      aria-label={`${delta < 0 ? "Restar" : "Sumar"} ${Math.abs(delta)}`}
      className={`grid h-11 shrink-0 place-items-center rounded-control bg-sunken font-semibold tabular-nums text-foreground transition-transform duration-(--duration-fast) active:scale-90 disabled:opacity-30 ${
        fino ? "w-10 text-sm" : "w-11 text-base"
      }`}
    >
      {delta > 0 ? "+" : "−"}
      {Math.abs(delta)}
    </button>
  );

  if (fineStep) {
    return (
      <div className="flex items-center gap-1.5">
        {paso(-step, false)}
        {paso(-fineStep, true)}
        {campo}
        {paso(fineStep, true)}
        {paso(step, false)}
      </div>
    );
  }

  return (
    <div className="flex items-center gap-2">
      <button
        type="button"
        onClick={() => nudge(-step)}
        disabled={atMin}
        aria-label={`Restar ${step}`}
        className="grid h-11 w-11 shrink-0 place-items-center rounded-control bg-sunken text-foreground transition-transform duration-(--duration-fast) active:scale-90 disabled:opacity-30"
      >
        <Minus size={18} strokeWidth={2.5} aria-hidden />
      </button>

      {campo}

      <button
        type="button"
        onClick={() => nudge(step)}
        disabled={atMax}
        aria-label={`Sumar ${step}`}
        className="grid h-11 w-11 shrink-0 place-items-center rounded-control bg-sunken text-foreground transition-transform duration-(--duration-fast) active:scale-90 disabled:opacity-30"
      >
        <Plus size={18} strokeWidth={2.5} aria-hidden />
      </button>
    </div>
  );
}
