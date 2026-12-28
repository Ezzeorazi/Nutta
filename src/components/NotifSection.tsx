"use client";

import { Bell, BellOff } from "lucide-react";
import type { PushState } from "@/lib/usePlanReminders";

/**
 * Los avisos del plan en este dispositivo: activarlos, probarlos y apagarlos.
 * Está en la tarjeta del plan (Hoy) y en Ajustes, que es donde queda a mano
 * cuando Hoy está oculta.
 */
export default function NotifSection({
  push,
  vacationActive,
}: {
  push: PushState;
  /** Hay un tramo de vacaciones cubriendo hoy: llega un aviso solo. */
  vacationActive: boolean;
}) {
  return (
    <>
      <EstadoAvisos push={push} />
      <p className="mt-2 text-[11px] text-muted">
        {vacationActive
          ? "De vacaciones llega uno solo, a la mañana: el de la noche —el que reclama— no se manda."
          : "Dos avisos por día: a la mañana, qué toca entrenar y cómo venís de recuperado; a la noche, lo que todavía podés corregir. Llegan aunque tengas la app cerrada."}
      </p>
    </>
  );
}

function EstadoAvisos({ push }: { push: PushState }) {
  const { enabled, blocker, busy, error } = push;

  if (blocker === "instalar") {
    return (
      <p className="flex items-start gap-2 text-xs text-muted">
        <BellOff size={14} className="mt-0.5 shrink-0" aria-hidden />
        Para recibir avisos en iPhone hay que instalar Nutta: tocá Compartir →
        «Agregar a inicio» y abrila desde ahí.
      </p>
    );
  }
  if (blocker === "no-soportado") {
    return (
      <p className="flex items-center gap-2 text-xs text-muted">
        <BellOff size={14} aria-hidden />
        Este navegador no soporta avisos.
      </p>
    );
  }
  if (blocker === "bloqueado") {
    return (
      <p className="flex items-start gap-2 text-xs text-muted">
        <BellOff size={14} className="mt-0.5 shrink-0" aria-hidden />
        Avisos bloqueados: habilitalos en los permisos del navegador para este
        sitio.
      </p>
    );
  }

  return (
    <div className="flex flex-col gap-2">
      <div className="flex items-center justify-between gap-2">
        {enabled ? (
          <p className="flex items-center gap-2 text-xs font-medium text-primary">
            <Bell size={14} aria-hidden />
            Avisos activados en este dispositivo
          </p>
        ) : (
          <button
            type="button"
            onClick={push.enable}
            disabled={busy}
            className="flex min-h-9 items-center gap-2 rounded-full border border-primary bg-primary/10 px-3.5 text-sm font-semibold text-primary active:scale-95 disabled:opacity-50"
          >
            <Bell size={15} aria-hidden />
            {busy ? "Activando…" : "Activar avisos"}
          </button>
        )}
        {enabled && (
          <div className="flex shrink-0 items-center gap-3">
            <button
              type="button"
              onClick={push.sendTest}
              className="text-xs font-medium text-muted underline-offset-2 hover:underline"
            >
              Probar
            </button>
            <button
              type="button"
              onClick={push.disable}
              disabled={busy}
              className="text-xs font-medium text-muted underline-offset-2 hover:underline disabled:opacity-50"
            >
              Desactivar
            </button>
          </div>
        )}
      </div>
      {error && <p className="text-xs text-accent">{error}</p>}
    </div>
  );
}
