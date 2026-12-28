"use client";

import { useRef } from "react";
import { ChevronRight, LogOut, Palmtree, User } from "lucide-react";
import { TAB_INFO } from "@/components/BottomNav";
import NotifSection from "@/components/NotifSection";
import { Chip, Sheet } from "@/components/ui";
import type { PushState } from "@/lib/usePlanReminders";
import { TABS, type Tab } from "@/lib/useSecciones";

/** Qué se pierde de vista al ocultar cada sección. */
const QUE_TIENE: Record<Tab, string> = {
  chat: "Contarle al coach qué comiste o entrenaste",
  hoy: "Alimentación, agua, sueño y suplementos",
  gym: "Tu rutina, las series y los videos",
  progreso: "Peso, medidas, fotos y metas",
  historial: "Rachas, logros y estadísticas",
};

/**
 * Ajustes: para qué se usa la app y lo que es de la cuenta.
 *
 * Perfil, vacaciones, avisos y cerrar sesión también están en Hoy. Se repiten
 * acá porque Hoy se puede ocultar, y con ella se iban las cuatro cosas.
 */
export default function AjustesSheet({
  inicio,
  visibles,
  onInicio,
  onAlternar,
  email,
  hasPlan,
  vacationActive,
  push,
  onEditProfile,
  onOpenVacation,
  onSignOut,
  onClose,
}: {
  inicio: Tab;
  visibles: Tab[];
  onInicio: (t: Tab) => void;
  onAlternar: (t: Tab) => void;
  email?: string | null;
  /** Vacaciones y avisos giran alrededor de la rutina del plan: sin él, no van. */
  hasPlan: boolean;
  vacationActive: boolean;
  push: PushState;
  onEditProfile: () => void;
  onOpenVacation: () => void;
  onSignOut: () => void;
  onClose: () => void;
}) {
  // Lo que se abre desde acá espera a que este sheet termine de cerrarse.
  const despues = useRef<(() => void) | null>(null);

  return (
    <Sheet
      title="Ajustes"
      description="Dejá a la vista solo lo que usás"
      onClose={() => {
        onClose();
        despues.current?.();
      }}
    >
      {(close) => {
        const irA = (abrir: () => void) => () => {
          despues.current = abrir;
          close();
        };
        return (
          <div className="flex flex-col gap-6 pt-1">
            <section className="flex flex-col gap-2.5">
              <h3 className="text-sm font-semibold">Al abrir la app, mostrar</h3>
              <div className="flex flex-wrap gap-2">
                {visibles.map((t) => (
                  <Chip key={t} selected={t === inicio} onClick={() => onInicio(t)}>
                    {TAB_INFO[t].label}
                  </Chip>
                ))}
              </div>
            </section>

            <section className="flex flex-col gap-1">
              <h3 className="text-sm font-semibold">Secciones</h3>
              <ul className="flex flex-col divide-y divide-border">
                {TABS.map((t) => {
                  const { label, Icon } = TAB_INFO[t];
                  const visible = visibles.includes(t);
                  const esInicio = t === inicio;
                  return (
                    <li key={t}>
                      <button
                        type="button"
                        role="switch"
                        aria-checked={visible}
                        aria-label={label}
                        disabled={esInicio}
                        onClick={() => onAlternar(t)}
                        className="flex min-h-14 w-full items-center gap-3 py-2 text-left"
                      >
                        <Icon
                          size={20}
                          strokeWidth={2}
                          className={visible ? "text-primary" : "text-muted"}
                          aria-hidden
                        />
                        <span className="min-w-0 flex-1">
                          <span className="block text-sm font-medium">{label}</span>
                          <span className="block text-xs text-muted">
                            {esInicio ? "Es tu pantalla de inicio" : QUE_TIENE[t]}
                          </span>
                        </span>
                        <span
                          aria-hidden
                          className={`flex h-7 w-12 shrink-0 items-center rounded-full p-0.5 transition-colors ${
                            visible ? "bg-primary" : "bg-border"
                          } ${esInicio ? "opacity-40" : ""}`}
                        >
                          <span
                            className={`h-6 w-6 rounded-full bg-white shadow-e1 transition-transform duration-(--duration-fast) ${
                              visible ? "translate-x-5" : ""
                            }`}
                          />
                        </span>
                      </button>
                    </li>
                  );
                })}
              </ul>
              <p className="text-xs text-muted">
                Ocultar una sección no borra nada: lo que cargaste sigue guardado
                y vuelve cuando la activás. Se recuerda en este dispositivo.
              </p>
            </section>

            <section className="flex flex-col gap-1">
              <h3 className="text-sm font-semibold">Cuenta</h3>
              <div className="flex flex-col divide-y divide-border">
                <Fila Icon={User} label="Editar perfil" onClick={irA(onEditProfile)} />
                {hasPlan && (
                  <Fila
                    Icon={Palmtree}
                    label="Modo vacaciones"
                    detail={vacationActive ? "Activo" : undefined}
                    onClick={irA(onOpenVacation)}
                  />
                )}
                {hasPlan && (
                  <div className="py-3">
                    <NotifSection push={push} vacationActive={vacationActive} />
                  </div>
                )}
                <Fila
                  Icon={LogOut}
                  label="Cerrar sesión"
                  detail={email ?? undefined}
                  onClick={irA(onSignOut)}
                />
              </div>
            </section>
          </div>
        );
      }}
    </Sheet>
  );
}

function Fila({
  Icon,
  label,
  detail,
  onClick,
}: {
  Icon: typeof User;
  label: string;
  detail?: string;
  onClick: () => void;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      className="flex min-h-12 w-full items-center gap-3 py-2 text-left text-sm"
    >
      <Icon size={18} strokeWidth={2} className="shrink-0 text-muted" aria-hidden />
      <span className="shrink-0 font-medium">{label}</span>
      <span className="min-w-0 flex-1 truncate text-right text-xs text-muted">
        {detail}
      </span>
      <ChevronRight size={16} className="shrink-0 text-muted" aria-hidden />
    </button>
  );
}
