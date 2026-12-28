"use client";

import { useState } from "react";

export type Tab = "chat" | "hoy" | "gym" | "progreso" | "historial";

/** Todas las secciones, en el orden de la barra. */
export const TABS: Tab[] = ["chat", "hoy", "gym", "progreso", "historial"];

/**
 * Para qué se usa la app: en qué pantalla arranca y qué secciones no se ven.
 *
 * Se guardan las OCULTAS y no las visibles para que una sección que se agregue
 * más adelante aparezca sola, en vez de nacer escondida para quien ya eligió.
 */
export type Secciones = { inicio: Tab; ocultas: Tab[] };

/** Nutta completa, con el chat adelante. */
export const COMPLETA: Secciones = { inicio: "chat", ocultas: [] };

/** Solo entrenar: sin el chat ni la alimentación. */
export const ENTRENO: Secciones = { inicio: "gym", ocultas: ["chat", "hoy"] };

const KEY = "nutta.secciones";
const esTab = (x: unknown): x is Tab => TABS.includes(x as Tab);

/** Lo elegido en este dispositivo, o `null` si nunca se tocó (o no se entiende). */
function leer(): Secciones | null {
  if (typeof window === "undefined") return null;
  try {
    const x = JSON.parse(localStorage.getItem(KEY) ?? "null") as {
      inicio?: unknown;
      ocultas?: unknown;
    } | null;
    if (!x || !esTab(x.inicio) || !Array.isArray(x.ocultas)) return null;
    const { inicio } = x;
    // La pantalla de inicio nunca puede estar oculta: así siempre queda por lo
    // menos una sección a la vista.
    return { inicio, ocultas: x.ocultas.filter(esTab).filter((t) => t !== inicio) };
  } catch {
    return null;
  }
}

/**
 * Las secciones elegidas, con `porDefecto` mientras no se haya elegido nada.
 *
 * Es una preferencia local, como la de las metas del plan: se lee al instante,
 * antes que los datos de la cuenta, así la app abre directo donde corresponde
 * en vez de mostrar una pantalla y saltar a otra.
 */
export function useSecciones(porDefecto: Secciones) {
  const [elegidas, setElegidas] = useState<Secciones | null>(leer);
  const secciones = elegidas ?? porDefecto;

  const guardar = (next: Secciones) => {
    setElegidas(next);
    try {
      localStorage.setItem(KEY, JSON.stringify(next));
    } catch {
      // sin localStorage: la preferencia no persiste, pero no rompe nada
    }
  };

  return {
    inicio: secciones.inicio,
    visibles: TABS.filter((t) => !secciones.ocultas.includes(t)),
    setInicio: (inicio: Tab) =>
      guardar({ inicio, ocultas: secciones.ocultas.filter((t) => t !== inicio) }),
    /** Muestra u oculta una sección. La de inicio no se puede ocultar. */
    alternar: (t: Tab) => {
      if (t === secciones.inicio) return;
      guardar({
        ...secciones,
        ocultas: secciones.ocultas.includes(t)
          ? secciones.ocultas.filter((o) => o !== t)
          : [...secciones.ocultas, t],
      });
    },
  };
}
