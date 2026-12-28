"use client";

import { useEffect } from "react";
import { CloudOff } from "lucide-react";
import { useToast } from "@/components/ui/Toast";
import { alFallarGuardado } from "@/lib/db";
import type { EstadoGrupo, Grupo } from "@/lib/useNutta";

/**
 * Cuántas fallas seguidas hacen falta para avisar. Una sola suele arreglarse en
 * el primer reintento, a los 2 segundos: avisar por eso sería un cartel que
 * aparece y desaparece cada vez que se abre la app.
 */
const FALLAS_PARA_AVISAR = 2;

/**
 * La base no contesta, pero hay con qué seguir.
 *
 * Es una franja y no una pantalla porque no hay nada que hacer: los datos están
 * a la vista y los reintentos van solos. Solo dice que puede faltar lo último.
 */
export default function AvisoConexion({
  grupos,
  onReintentar,
}: {
  grupos: Record<Grupo, EstadoGrupo>;
  onReintentar: () => void;
}) {
  const toast = useToast();
  useEffect(
    () =>
      alFallarGuardado(() =>
        toast("No se guardó el último cambio. Fijate si quedó y, si no, cargalo de nuevo."),
      ),
    [toast],
  );

  const caidos = Object.values(grupos).filter(
    (g) => g.pedido && g.fallas >= FALLAS_PARA_AVISAR,
  );
  if (caidos.length === 0) return null;

  return (
    <div
      role="status"
      className="mx-auto flex w-full max-w-md items-center gap-2 border-b border-border bg-sunken px-4 py-1.5 text-xs text-muted"
    >
      <CloudOff size={14} strokeWidth={2} className="shrink-0" aria-hidden />
      <span className="min-w-0 flex-1">
        {caidos.every((g) => g.listo)
          ? "La base no contesta. Ves tu última copia."
          : "La base no contesta. Falta una parte."}
      </span>
      <button
        type="button"
        onClick={onReintentar}
        className="-my-1.5 min-h-9 shrink-0 px-2 font-semibold text-primary"
      >
        Reintentar
      </button>
    </div>
  );
}
