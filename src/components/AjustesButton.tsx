"use client";

import { createContext, useContext } from "react";
import { Settings } from "lucide-react";

/** Abre los ajustes. Lo provee `page.tsx`; sin proveedor el botón no aparece. */
export const AbrirAjustes = createContext<(() => void) | null>(null);

/**
 * El engranaje. Va en el encabezado de TODAS las pantallas a propósito: como
 * cualquiera se puede ocultar, si viviera en una sola se podría esconder la
 * única forma de volver a mostrarla.
 */
export default function AjustesButton() {
  const abrir = useContext(AbrirAjustes);
  if (!abrir) return null;
  return (
    <button
      type="button"
      onClick={abrir}
      aria-label="Ajustes"
      className="grid h-11 w-11 shrink-0 place-items-center rounded-full bg-sunken text-muted transition-transform duration-(--duration-fast) active:scale-90 hover:text-foreground"
    >
      <Settings size={20} strokeWidth={2} aria-hidden />
    </button>
  );
}
