"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { db, type Tabla } from "@/lib/db";

/** Tablas enteras, sin filtros: `{ weights: {}, metrics: {} }`. */
export type Query = { [T in Tabla]?: Record<string, never> };

/** Cuánto se espera antes de cada reintento. El último se repite. */
const ESPERAS_MS = [2_000, 5_000, 15_000, 30_000, 60_000];
const espera = (fallas: number) =>
  ESPERAS_MS[Math.min(Math.max(fallas, 1), ESPERAS_MS.length) - 1];

/**
 * Si en este tiempo no llegó ni una copia ni un error, se da por fallada. El
 * servidor corta a los 5 s, así que más que esto es que el error se perdió por
 * el camino, y sin este límite la pantalla quedaba cargando para siempre.
 */
const SIN_RESPUESTA_MS = 12_000;

export type Consulta = {
  /** Lo último bueno: la copia del teléfono o la respuesta de la base. */
  data: Record<string, unknown[]> | undefined;
  /** El error crudo, mientras la base siga sin contestar bien. */
  error: string | null;
  /** Veces seguidas que falló. Vuelve a 0 cuando la base contesta. */
  fallas: number;
};

const VACIA: Consulta = { data: undefined, error: null, fallas: 0 };

const mensajeDe = (e: unknown) =>
  (e as { message?: string } | null)?.message || "Error de conexión";

/**
 * Una consulta que no se cae cuando la base tarda.
 *
 * InstantDB corta toda consulta que pase de 5 segundos, y `db.useQuery` no
 * perdona: al llegar el error BORRA los datos que ya estaba mostrando (aunque
 * la copia siga en el teléfono) y no vuelve a preguntar hasta que se recarga la
 * página. Esto conserva lo último bueno y reintenta solo, cada vez más
 * espaciado, y también apenas se vuelve a la app.
 *
 * El reintento va por `queryOnce` y no por volver a suscribirse porque la
 * suscripción no avisa cuando la respuesta es igual a la copia: con ella no hay
 * forma de saber que la base ya anda. `queryOnce` contesta siempre, y de paso
 * deja viva la suscripción original.
 *
 * `query` tiene que ser una constante del módulo: si cambia de identidad en
 * cada render, se vuelve a suscribir en cada render.
 */
export function useConsulta(
  /** De quién son los datos. Sin sesión (`undefined`) no se pide nada. */
  owner: string | undefined,
  query: Query | null,
): Consulta & { reintentar: () => void } {
  // Se guarda de quién es: al cambiar de cuenta, lo anterior deja de valer en
  // el mismo render, sin esperar a que nadie lo limpie.
  const [estado, setEstado] = useState<Consulta & { owner?: string }>(VACIA);
  const pedir = useRef<() => void>(() => {});

  useEffect(() => {
    if (!owner || !query) return;

    let vivo = true;
    let fallas = 0;
    let llegoAlgo = false;
    let pidiendo = false;
    let reloj: ReturnType<typeof setTimeout> | undefined;

    const guardar = (cambio: Partial<Consulta>) => {
      if (!vivo) return;
      setEstado((e) => ({
        ...(e.owner === owner ? e : VACIA),
        ...cambio,
        owner,
      }));
    };

    const fallo = (e: unknown) => {
      if (!vivo) return;
      llegoAlgo = true;
      fallas += 1;
      guardar({ error: mensajeDe(e), fallas });
      clearTimeout(reloj);
      // Con la app en segundo plano no se insiste: se pide al volver.
      if (!document.hidden) reloj = setTimeout(reintentar, espera(fallas));
    };

    const reintentar = () => {
      if (!vivo || pidiendo) return;
      clearTimeout(reloj);
      pidiendo = true;
      db.queryOnce(query).then(
        (r) => {
          pidiendo = false;
          fallas = 0;
          guardar({
            ...(r?.data ? { data: r.data as unknown as Consulta["data"] } : {}),
            error: null,
            fallas: 0,
          });
        },
        (e) => {
          pidiendo = false;
          fallo(e);
        },
      );
    };
    pedir.current = reintentar;

    const cerrar = db.core.subscribeQuery(query, (r) => {
      if (r.error) {
        // Durante un reintento el mismo error llega también por `queryOnce`,
        // que es quien lo cuenta.
        if (!pidiendo) fallo(r.error);
        return;
      }
      if (!r.data) return;
      llegoAlgo = true;
      // Ojo: esto puede ser la copia o un cambio propio todavía sin confirmar,
      // así que NO limpia el error. Eso solo lo hace una respuesta de la base.
      guardar({ data: r.data as unknown as Consulta["data"] });
    });

    const sinRespuesta = setTimeout(() => {
      if (!llegoAlgo) fallo({ message: "La base no contestó a tiempo" });
    }, SIN_RESPUESTA_MS);

    const alVolver = () => {
      if (!document.hidden && fallas > 0) reintentar();
    };
    document.addEventListener("visibilitychange", alVolver);
    window.addEventListener("online", alVolver);

    return () => {
      vivo = false;
      clearTimeout(reloj);
      clearTimeout(sinRespuesta);
      document.removeEventListener("visibilitychange", alVolver);
      window.removeEventListener("online", alVolver);
      cerrar();
    };
  }, [owner, query]);

  const reintentar = useCallback(() => pedir.current(), []);
  const { data, error, fallas } =
    owner && estado.owner === owner ? estado : VACIA;
  return { data, error, fallas, reintentar };
}

/**
 * Rearma la conexión cuando queda trabada.
 *
 * Si lo que se pasa de los 5 segundos es el saludo inicial, InstantDB marca la
 * conexión como `errored` y no la vuelve a abrir: no se pide nada más y, peor,
 * lo que se carga tampoco aparece en pantalla. `_startSocket` es interno (no
 * hay una forma pública de reconectar), por eso va con `?.`: si una versión
 * nueva lo saca, se pierde este rescate y nada más.
 */
export function useReconexion() {
  useEffect(() => {
    let intentos = 0;
    let reloj: ReturnType<typeof setTimeout> | undefined;
    const cerrar = db.core.subscribeConnectionStatus((s) => {
      if (s === "authenticated") intentos = 0;
      if (s !== "errored") return;
      intentos += 1;
      clearTimeout(reloj);
      reloj = setTimeout(() => {
        const reactor = db.core._reactor as unknown as {
          status?: string;
          _startSocket?: () => void;
        };
        if (reactor.status === "errored") reactor._startSocket?.();
      }, espera(intentos));
    });
    return () => {
      clearTimeout(reloj);
      cerrar();
    };
  }, []);
}
