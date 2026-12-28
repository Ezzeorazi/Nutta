"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { motion } from "motion/react";
import { AbrirAjustes } from "@/components/AjustesButton";
import AjustesSheet from "@/components/AjustesSheet";
import BottomNav from "@/components/BottomNav";
import AvisoConexion from "@/components/AvisoConexion";
import AppProviders from "@/components/ui/AppProviders";
import { ScreenSkeleton } from "@/components/ui/Skeleton";
import Chat from "@/components/Chat";
import DataErrorScreen from "@/components/DataErrorScreen";
import GymTab from "@/components/GymTab";
import History from "@/components/History";
import HoyTab from "@/components/HoyTab";
import MemorySheet from "@/components/MemorySheet";
import ProgresoTab from "@/components/ProgresoTab";
import Login from "@/components/Login";
import Onboarding from "@/components/Onboarding";
import VacationSheet from "@/components/VacationSheet";
import { uid } from "@/lib/uid";
import { formatLog, splitLog } from "@/lib/chatLog";
import { db } from "@/lib/db";
import {
  bodyweightResolver,
  computeGoals,
  effectiveWeight,
  waterGoalL,
} from "@/lib/nutrition";
import { buildAthleteState } from "@/lib/athlete";
import { dailyScore } from "@/lib/score";
import { buildInsights } from "@/lib/insights";
import {
  athleteBrief,
  frequentFoodsSummary,
  weeklySummary,
} from "@/lib/coachContext";
import { emojiForExercise, emojiForFood } from "@/lib/emoji";
import { PLAN_GOALS, PLAN_SINCE, PLAN_TARGET_WEIGHT, WEEKLY_PLAN } from "@/lib/plan";
import { buildWeeklyPlan, freshRoutineDays } from "@/lib/routine";
import type { PlanDay } from "@/lib/plan";
import { kindResolver, loadSets } from "@/lib/exerciseKind";
import { vacationDays, vacationGoals, vacationOn } from "@/lib/vacation";
import { usePlanReminders } from "@/lib/usePlanReminders";
import { usePlanOwner } from "@/lib/usePlanOwner";
import { useNutta, type Grupo } from "@/lib/useNutta";
import { COMPLETA, ENTRENO, useSecciones, type Tab } from "@/lib/useSecciones";
import {
  DEFAULT_GOALS,
  localDateFromMs,
  todayISO,
  type ExerciseEntry,
  type FoodEntry,
  type MemoryKind,
} from "@/lib/types";
import { aiFetch } from "@/lib/aiFetch";

/** Registros creados en un turno del chat (para poder deshacerlos). */
type ChatBatch = { foods: string[]; exercises: string[]; sets: string[] };
const emptyBatch = (): ChatBatch => ({ foods: [], exercises: [], sets: [] });
const batchSize = (b: ChatBatch) =>
  b.foods.length + b.exercises.length + b.sets.length;

/** Los datos sin los que una pantalla mostraría algo que no es (ceros, vacíos). */
const NECESITA: Record<Tab, Grupo[]> = {
  chat: ["base", "entreno", "progreso", "comida", "chat"],
  hoy: ["base", "entreno", "progreso", "comida"],
  gym: ["base", "entreno"],
  progreso: ["base", "entreno", "progreso"],
  historial: ["base", "entreno", "progreso"],
};

/** Semana sin plan fijo: estable entre renders para no romper los memos. */
const NO_PLAN: PlanDay[] = [];

export default function Home() {
  const today = todayISO();

  // El plan del mes es de una persona (ver lib/planOwner.ts). Mientras se
  // resuelve (`null`) se muestra igual, para que a la dueña no le parpadee;
  // las escrituras esperan a `true`.
  const { user: sesion } = db.useAuth();
  const planOwner = usePlanOwner(sesion?.email);
  const hasPlan = planOwner !== false;

  // Qué pantallas se ven y en cuál abre la app. Quien sigue el plan la usa para
  // entrenar, así que arranca en Gym sin el chat ni la alimentación; el resto,
  // con la app completa. Es solo el punto de partida: se cambia en Ajustes.
  const secciones = useSecciones(hasPlan ? ENTRENO : COMPLETA);
  const { inicio, visibles } = secciones;
  // `null` = todavía no se tocó la barra: manda la pantalla de inicio. También
  // si la sección en la que se estaba se acaba de ocultar.
  const [tabElegida, setTab] = useState<Tab | null>(null);
  const tab =
    tabElegida && visibles.includes(tabElegida) ? tabElegida : inicio;
  const conComida = visibles.includes("hoy");

  const {
    authLoading,
    grupos,
    reintentar,
    user,
    foods,
    drinks,
    exercises,
    messages,
    memories,
    weights,
    metrics,
    measures,
    supplements,
    supplementLogs,
    strengthSets,
    planSwaps,
    planPicks,
    routineDays,
    customExercises,
    saveRoutineDay,
    resetRoutineDay,
    saveCustomExercise,
    removeCustomExercise,
    vacations,
    customGoals,
    favorites,
    recipes,
    photos,
    targetWeight,
    profile,
    saveProfile,
    addFood,
    removeFood,
    addDrink,
    removeDrink,
    addFavorite,
    removeFavorite,
    addRecipe,
    removeRecipe,
    addExercise,
    removeExercise,
    addMessage,
    addMemory,
    removeMemory,
    addWeight,
    setTargetWeight,
    setMetric,
    addMeasure,
    addSupplement,
    removeSupplement,
    toggleSupplement,
    setSupplementQty,
    pushSubs,
    savePushSub,
    removePushSub,
    addSet,
    removeSet,
    updateSet,
    swapExercise,
    undoSwap,
    pickPlanDay,
    clearPlanPick,
    startVacation,
    endVacation,
    extendVacation,
    removeVacation,
    addGoal,
    removeGoal,
    addPhoto,
    removePhoto,
  } = useNutta({
    // Lo que no se ve no se trae: para quien entrena sin anotar comidas, el
    // chat y la alimentación eran buena parte de lo que se pedía al abrir. El
    // Historial las suma porque los logros y la exportación las cuentan.
    comida: conComida || visibles.includes("chat") || tab === "historial",
    chat: visibles.includes("chat"),
  });

  // Posición de scroll de cada tab. Como cada pantalla se desmonta al cambiar,
  // sin esto volver a un tab te dejaba arriba de todo, perdiendo dónde estabas.
  const scrollByTab = useRef<Partial<Record<Tab, number>>>({});

  const changeTab = (next: Tab) => {
    if (next === tab) return;
    scrollByTab.current[tab] = window.scrollY;
    setTab(next);
  };

  useEffect(() => {
    // El chat se auto-scrollea al último mensaje; restaurarle la posición
    // pelearía con eso y lo dejaría a mitad de la conversación.
    if (tab === "chat") return;
    window.scrollTo(0, scrollByTab.current[tab] ?? 0);
  }, [tab]);

  const [sending, setSending] = useState(false);
  const [editProfile, setEditProfile] = useState(false);
  const [memoryOpen, setMemoryOpen] = useState(false);
  const [ajustesOpen, setAjustesOpen] = useState(false);
  const [vacationOpen, setVacationOpen] = useState(false);
  // Último lote registrado por el chat (para el botón "Deshacer").
  const [lastBatch, setLastBatch] = useState<ChatBatch | null>(null);
  // Día que se está mirando en el tab Hoy (hoy por defecto; se puede navegar).
  const [viewDate, setViewDate] = useState(today);

  // Metas del plan de agosto activas por defecto (pisan a las calculadas del
  // perfil). Preferencia local, como el descarte de sugerencia de rutina: no
  // hace falta sincronizarla entre dispositivos para un solo usuario.
  const [planActive, setPlanActive] = useState(() =>
    typeof window === "undefined"
      ? true
      : localStorage.getItem("nutta.planActive") !== "0",
  );
  const togglePlan = () =>
    setPlanActive((p) => {
      const next = !p;
      try {
        localStorage.setItem("nutta.planActive", next ? "1" : "0");
      } catch {
        // sin localStorage: la preferencia no persiste, pero no rompe nada
      }
      return next;
    });

  // --- Derivados del día ---
  // El día de un registro se toma del createdAt LOCAL (con fallback a date):
  // así se corrigen registros viejos mal-fechados por el bug de UTC.
  const dayOf = (e: { date: string; createdAt?: number }) =>
    e.createdAt ? localDateFromMs(e.createdAt) : e.date;
  // Registros del día VISTO (tab Hoy).
  const viewFoods = foods.filter((f) => dayOf(f) === viewDate);
  const viewDrinks = drinks.filter((d) => dayOf(d) === viewDate);
  const viewEx = exercises.filter((e) => dayOf(e) === viewDate);
  const viewMetrics = metrics.find((m) => m.date === viewDate);
  // HOY real: el chat siempre registra en el día de hoy.
  const todayMetrics = metrics.find((m) => m.date === today);

  // El peso que manda es el de la BALANZA, no el del formulario del onboarding
  // (que se completa una vez y queda viejo). De él dependen las metas, el agua
  // y las calorías de todo el ejercicio.
  const bodyWeight = effectiveWeight(profile?.weight ?? 0, weights, today);
  // La rutina de la semana: el plan fijo con los días que editaste encima. Sin
  // plan propio se arranca de una semana vacía (ver `lib/routine.ts`).
  // Con plan, las ediciones hechas antes de que arrancara el plan vigente no
  // cuentan: eran sobre el anterior (ver `PLAN_SINCE`).
  const basePlan = hasPlan ? WEEKLY_PLAN : NO_PLAN;
  const editedDays = useMemo(
    () => freshRoutineDays(routineDays, hasPlan ? PLAN_SINCE : undefined),
    [routineDays, hasPlan],
  );
  const plan = useMemo(
    () => buildWeeklyPlan(editedDays, basePlan),
    [editedDays, basePlan],
  );
  const savedDows = useMemo(
    () => new Set(editedDays.map((d) => d.dow)),
    [editedDays],
  );
  const hasRoutine = hasPlan || routineDays.length > 0;

  // Cómo se mide cada ejercicio y el peso corporal de cada día: con eso una
  // asistida suma tu peso menos la ayuda, y una plancha no suma kg.
  const kindOf = useMemo(() => kindResolver(customExercises), [customExercises]);
  const profileWeight = profile?.weight ?? 0;
  const bodyweightOn = useMemo(
    () => bodyweightResolver(profileWeight, weights),
    [profileWeight, weights],
  );
  const loadedSets = useMemo(
    () => loadSets(strengthSets, kindOf, bodyweightOn),
    [strengthSets, kindOf, bodyweightOn],
  );

  // Las de siempre: las del plan del mes o las calculadas del perfil.
  const baseGoals = !profile
    ? DEFAULT_GOALS
    : planActive && hasPlan
      ? PLAN_GOALS
      : computeGoals({ ...profile, weight: bodyWeight });

  // Vacaciones. El tramo que importa para las metas es el de HOY: el día visto
  // puede ser uno pasado, y el estado de cada día ya resuelve el suyo por su
  // cuenta a partir del set de días (ver `buildAthleteState`).
  const vacationDaySet = useMemo(() => vacationDays(vacations), [vacations]);
  const todayVacation = vacationOn(vacations, today);
  const viewVacation = vacationOn(vacations, viewDate);
  const goals = todayVacation ? vacationGoals(baseGoals) : baseGoals;

  const waterGoal = bodyWeight > 0 ? waterGoalL(bodyWeight) : undefined;

  // Semilla única de la meta de peso del plan: solo si el usuario todavía no
  // cargó una propia (no la pisa si ya la eligió en Progreso).
  useEffect(() => {
    if (planOwner === true && profile && targetWeight == null)
      setTargetWeight(PLAN_TARGET_WEIGHT);
  }, [planOwner, profile, targetWeight, setTargetWeight]);

  // --- Estado del atleta ---
  // Todo lo que se sabe del usuario, cruzado en un solo lugar (lib/athlete.ts).
  // De acá salen el score, el panel de estado, las metas dinámicas y la
  // recomendación pre-entreno: antes cada módulo veía su rebanada y por eso el
  // score ignoraba las series de fuerza y la rutina ignoraba el sueño.
  // Hora local, para que la capa pura (que no mira el reloj) sepa si el día
  // sigue abierto: a las 15 h "faltan 1.100 kcal" no es un déficit, es un día
  // sin terminar. Se recalcula en cada render; solo cambia el estado al pasar
  // de hora.
  const hour = new Date().getHours();
  const objective = profile?.objective;
  const athleteBase = useMemo(
    () => ({
      foods,
      drinks,
      exercises,
      strengthSets: loadedSets,
      metrics,
      supplements,
      supplementLogs,
      goals,
      bodyWeight,
      today,
      objective,
      vacationDays: vacationDaySet,
      hour,
    }),
    [
      foods,
      drinks,
      exercises,
      metrics,
      supplements,
      supplementLogs,
      goals,
      bodyWeight,
      today,
      objective,
      vacationDaySet,
      hour,
      loadedSets,
    ],
  );
  // El estado de HOY manda la rutina del Gym; el del día VISTO, el tab Hoy.
  const todayState = useMemo(
    () => buildAthleteState({ ...athleteBase, date: today }),
    [athleteBase, today],
  );
  const viewState = useMemo(
    () =>
      viewDate === today
        ? todayState
        : buildAthleteState({
            ...athleteBase,
            // Un día pasado de vacaciones se juzga con las metas que regían ESE
            // día: mirarlo contra las del plan sería reprocharle en retrospectiva
            // un déficit que el modo justamente había suspendido.
            goals: vacationOn(vacations, viewDate)
              ? vacationGoals(baseGoals)
              : baseGoals,
            date: viewDate,
          }),
    [athleteBase, todayState, viewDate, today, vacations, baseGoals],
  );

  // Avisos del plan: se calculan siempre sobre HOY (no el día que se está
  // navegando en el tab Hoy), y el hook decide cuándo dispararlos de verdad.
  const push = usePlanReminders(pushSubs, savePushSub, removePushSub);

  const score = useMemo(
    () => dailyScore(viewState, viewFoods),
    [viewState, viewFoods],
  );
  const insights = useMemo(() => {
    const all = buildInsights({
      foods,
      exercises,
      strengthSets,
      metrics,
      supplements,
      supplementLogs,
      goals,
      today,
      waterGoal,
      profile,
    });
    // De vacaciones el panel se queda solo con lo bueno. Audita una semana que
    // el modo suspendió a propósito, así que reprocharle el volumen o los días
    // sin gimnasio es justo lo que el modo viene a evitar. Un PR, en cambio,
    // sigue siendo un PR.
    return todayVacation ? all.filter((i) => i.tone === "good") : all;
  }, [
    foods,
    exercises,
    strengthSets,
    metrics,
    supplements,
    supplementLogs,
    goals,
    today,
    waterGoal,
    profile,
    todayVacation,
  ]);
  // Racha de constancia para la chip 🔥 (ver `WeekLoad.habitStreak`): cuenta
  // días entrenados, y los días ligeros o de descanso ni suman ni la cortan.
  const trainStreak = todayState.week.habitStreak;

  // --- Coach IA ---

  // Envía un mensaje al coach, persiste los registros que detecta y responde.
  const sendChat = async (text: string) => {
    if (!profile) return;
    // Turnos previos (sin el que se está mandando). Del resumen "Registrado" se
    // manda solo la respuesta: las líneas de lo cargado ya están en la base y
    // repetírselas al modelo lo tienta a registrarlas de nuevo.
    const history = messages.slice(-10).map((m) => ({
      role: m.role,
      text: m.role === "assistant" ? splitLog(m.text).reply.trim() : m.text,
    }));
    addMessage("user", text);
    setLastBatch(null); // el lote anterior deja de ser "deshacible"
    setSending(true);
    try {
      const res = await aiFetch("/api/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          message: text,
          weight: bodyWeight,
          hour: new Date().getHours(),
          memories: memories.map((m) => ({ kind: m.kind, text: m.text })),
          frequent: frequentFoodsSummary(foods),
          // El estado de hoy: sin esto el coach no puede sugerir con datos
          // reales, solo confirmar lo que registró.
          brief: athleteBrief({
            state: todayState,
            foods,
            metrics,
            objective: profile.objective,
            bodyWeight,
            hour,
            hasPlan,
            plan: hasRoutine ? plan : undefined,
          }),
          history,
        }),
      });
      const data = (await res.json()) as {
        reply?: string;
        foods?: FoodEntry[];
        exercises?: ExerciseEntry[];
        bodyweight?: number;
        water?: number;
        sleepHours?: number;
        steps?: number;
        strength?: {
          exercise: string;
          sets: number;
          reps: number;
          weight: number;
        }[];
        remember?: { kind: MemoryKind; text: string }[];
        error?: string;
      };
      if (!res.ok) throw new Error(data?.error ?? "error");
      const batch = emptyBatch();
      const logged: string[] = []; // líneas del resumen "Registrado"
      for (const f of data.foods ?? []) {
        const fid = addFood({
          id: uid(),
          date: today,
          meal: f.meal,
          name: f.name,
          qty: f.qty,
          calories: f.calories,
          protein: f.protein,
          carbs: f.carbs,
          fat: f.fat,
        });
        if (fid) batch.foods.push(fid);
        logged.push(
          `${emojiForFood(f.name)} ${f.name} · ${Math.round(f.calories)} kcal · ${Math.round(f.protein)} g P`,
        );
      }
      for (const e of data.exercises ?? []) {
        const eid = addExercise({
          id: uid(),
          date: today,
          name: e.name,
          minutes: e.minutes,
          caloriesBurned: e.caloriesBurned,
        });
        if (eid) batch.exercises.push(eid);
        logged.push(
          `${emojiForExercise(e.name)} ${e.name} · ${e.minutes} min · ${Math.round(e.caloriesBurned)} kcal`,
        );
      }
      if (typeof data.bodyweight === "number" && data.bodyweight > 0) {
        addWeight(data.bodyweight, today);
        logged.push(`⚖️ Peso · ${data.bodyweight} kg`);
      }
      for (const st of data.strength ?? []) {
        const n = Math.min(20, Math.max(1, Math.round(st.sets) || 1));
        for (let i = 0; i < n; i++) {
          const sid = addSet(st.exercise, st.reps, st.weight, today);
          if (sid) batch.sets.push(sid);
        }
        logged.push(
          `🏋️ ${st.exercise} · ${n}×${st.reps}${st.weight ? ` · ${st.weight} kg` : ""}`,
        );
      }
      // Métricas de bienestar en un solo upsert (evita filas duplicadas).
      const patch: { water?: number; sleepHours?: number; steps?: number } = {};
      if (data.water && data.water > 0) {
        patch.water = (todayMetrics?.water ?? 0) + data.water;
        logged.push(`💧 Agua · +${data.water} L`);
      }
      if (data.sleepHours && data.sleepHours > 0) {
        patch.sleepHours = data.sleepHours;
        logged.push(`😴 Sueño · ${data.sleepHours} h`);
      }
      if (data.steps && data.steps > 0) {
        patch.steps = data.steps;
        logged.push(`👣 Pasos · ${data.steps.toLocaleString("es-AR")}`);
      }
      if (Object.keys(patch).length) setMetric(today, patch);
      for (const r of data.remember ?? []) {
        if (r?.text?.trim()) addMemory(r.kind, r.text);
      }
      addMessage("assistant", formatLog(data.reply || "Listo ✅", logged));
      // Solo se puede deshacer lo que tiene id propio (comidas, cardio, series).
      setLastBatch(batchSize(batch) > 0 ? batch : null);
    } catch {
      addMessage(
        "assistant",
        "Uy, no pude procesar eso ahora 😅 Probá de nuevo en un momento.",
      );
    } finally {
      setSending(false);
    }
  };

  // Deshace el último lote que registró el chat.
  const undoLastBatch = () => {
    if (!lastBatch) return;
    for (const id of lastBatch.foods) removeFood(id);
    for (const id of lastBatch.exercises) removeExercise(id);
    for (const id of lastBatch.sets) removeSet(id);
    setLastBatch(null);
    addMessage("assistant", "Listo, deshice ese registro ↩️");
  };

  // Pide al coach un análisis de la última semana y lo publica en el chat.
  const runWeeklyAnalysis = async () => {
    if (!profile || sending) return;
    changeTab("chat");
    setLastBatch(null);
    addMessage("user", "📊 Analizá mi semana");
    setSending(true);
    try {
      const res = await aiFetch("/api/coach", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          summary: weeklySummary({
            foods,
            exercises,
            strengthSets,
            metrics,
            weights,
            measures,
            goals,
            objective: profile.objective,
            today,
          }),
          memories: memories.map((m) => ({ kind: m.kind, text: m.text })),
        }),
      });
      const data = (await res.json()) as { analysis?: string; error?: string };
      if (!res.ok) throw new Error(data?.error ?? "error");
      addMessage(
        "assistant",
        data.analysis || "No tengo suficientes datos aún.",
      );
    } catch {
      addMessage(
        "assistant",
        "Uy, no pude generar el análisis ahora 😅 Probá de nuevo en un momento.",
      );
    } finally {
      setSending(false);
    }
  };

  const splash = (
    <div className="flex flex-1 items-center justify-center">
      <div className="animate-pulse text-3xl font-bold">
        Nut<span className="text-primary">ta</span>
      </div>
    </div>
  );

  if (authLoading) return splash;
  if (!user) return <Login />;
  // Sin la base no se puede ni abrir. Si falló, va ANTES del onboarding a
  // propósito: sin perfil legible los dos casos son indistinguibles, y mandar
  // al onboarding a alguien que ya tiene cuenta le duplica el perfil sobre
  // datos que no se pudieron leer. Solo pasa cuando tampoco hay una copia en el
  // teléfono; habiéndola, se sigue con ella (ver `useConsulta`).
  if (!grupos.base.listo) {
    return grupos.base.error ? (
      <DataErrorScreen
        message={grupos.base.error}
        onRetry={() => window.location.reload()}
        onSignOut={() => db.auth.signOut()}
      />
    ) : (
      // Ya sabemos que hay sesión: en vez de texto pulsando, se dibuja la forma
      // de lo que viene, así la pantalla no salta cuando llegan los datos.
      <ScreenSkeleton />
    );
  }

  // Primera vez: sin perfil → onboarding a pantalla completa.
  if (!profile) return <Onboarding onDone={saveProfile} />;
  if (editProfile) {
    return (
      <Onboarding
        initial={profile}
        onDone={(p) => {
          saveProfile(p);
          setEditProfile(false);
        }}
        onCancel={() => setEditProfile(false)}
      />
    );
  }

  // Lo que le falta a ESTA pantalla. Las otras siguen andando con lo suyo.
  const necesita =
    tab === "historial" && conComida
      ? [...NECESITA.historial, "comida" as const]
      : NECESITA[tab];
  const faltan = necesita.map((g) => grupos[g]).filter((g) => !g.listo);
  const errorTab = faltan.find((g) => g.error)?.error;

  return (
    <AppProviders>
      <AvisoConexion grupos={grupos} onReintentar={reintentar} />
      <AbrirAjustes value={() => setAjustesOpen(true)}>
      {/* Crossfade al cambiar de tab. Se anima solo la opacidad, a propósito:
          un `transform` acá convertiría al contenedor en bloque contenedor de
          sus descendientes `fixed` y descolocaría la barra de entrada del chat.
          La dirección del movimiento la comunica la píldora de la nav. */}
      <motion.div
        key={tab}
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ duration: 0.21, ease: [0.32, 0.72, 0, 1] }}
        className="flex flex-1 flex-col"
      >
        {errorTab ? (
        <DataErrorScreen message={errorTab} onRetry={reintentar} />
      ) : faltan.length > 0 ? (
        <ScreenSkeleton />
      ) : tab === "chat" ? (
        <Chat
          messages={messages}
          onSend={sendChat}
          sending={sending}
          onOpenMemory={() => setMemoryOpen(true)}
          onAnalyze={runWeeklyAnalysis}
          canUndo={!!lastBatch}
          onUndo={undoLastBatch}
        />
      ) : tab === "gym" ? (
        <GymTab
          strengthSets={strengthSets}
          exercises={exercises}
          metrics={metrics}
          state={todayState}
          today={today}
          onAddSet={addSet}
          onRemoveSet={removeSet}
          onEditSet={updateSet}
          onAddExercise={addExercise}
          onRemoveExercise={removeExercise}
          onSetRestDay={(date, rest) => setMetric(date, { restDay: rest })}
          planSwaps={planSwaps}
          vacations={vacations}
          planPicks={planPicks}
          onPickPlanDay={pickPlanDay}
          // Elegir el día que ya tocaba es volver atrás: el Gym llama a esto en
          // vez de guardar una fila que diga "lo de siempre".
          onClearPlanPick={clearPlanPick}
          onSwapExercise={swapExercise}
          onUndoSwap={undoSwap}
          hasPlan={hasPlan}
          plan={plan}
          basePlan={basePlan}
          savedDows={savedDows}
          customExercises={customExercises}
          bodyweightOn={bodyweightOn}
          onSaveRoutineDay={saveRoutineDay}
          onResetRoutineDay={resetRoutineDay}
          onSaveExercise={saveCustomExercise}
          onRemoveCustomExercise={removeCustomExercise}
        />
      ) : tab === "progreso" ? (
        <ProgresoTab
          weights={weights}
          targetWeight={targetWeight}
          measures={measures}
          photos={photos}
          strengthSets={strengthSets}
          customGoals={customGoals}
          today={today}
          addWeight={addWeight}
          setTargetWeight={setTargetWeight}
          addMeasure={addMeasure}
          addPhoto={addPhoto}
          removePhoto={removePhoto}
          addGoal={addGoal}
          removeGoal={removeGoal}
        />
      ) : tab === "historial" ? (
        <History
          foods={foods}
          exercises={exercises}
          goals={goals}
          strengthSets={strengthSets}
          weights={weights}
          metrics={metrics}
          measures={measures}
          customGoals={customGoals}
          photos={photos}
          supplements={supplements}
          supplementLogs={supplementLogs}
          targetWeight={targetWeight}
          today={today}
          conComida={conComida}
        />
      ) : (
        <HoyTab
          weight={bodyWeight}
          state={viewState}
          score={score}
          todayMetrics={viewMetrics}
          todayFoods={viewFoods}
          todayEx={viewEx}
          todayDrinks={viewDrinks}
          foods={foods}
          drinks={drinks}
          favorites={favorites}
          recipes={recipes}
          supplements={supplements}
          supplementLogs={supplementLogs}
          insights={insights}
          streak={trainStreak}
          today={today}
          viewDate={viewDate}
          setViewDate={setViewDate}
          onEditProfile={() => setEditProfile(true)}
          onSignOut={() => db.auth.signOut()}
          addFood={addFood}
          removeFood={removeFood}
          addDrink={addDrink}
          removeDrink={removeDrink}
          addFavorite={addFavorite}
          removeFavorite={removeFavorite}
          addRecipe={addRecipe}
          removeRecipe={removeRecipe}
          addExercise={addExercise}
          removeExercise={removeExercise}
          setMetric={setMetric}
          addSupplement={addSupplement}
          removeSupplement={removeSupplement}
          toggleSupplement={toggleSupplement}
          setSupplementQty={setSupplementQty}
          planActive={planActive}
          hasPlan={hasPlan}
          email={user.email}
          memories={memories}
          onTogglePlan={togglePlan}
          vacation={viewVacation}
          vacationToday={!!todayVacation}
          baseGoals={baseGoals}
          onStartVacation={startVacation}
          onSaveVacation={extendVacation}
          onEndVacation={endVacation}
          onRemoveVacation={removeVacation}
          push={push}
        />
        )}
      </motion.div>
      </AbrirAjustes>
      {memoryOpen && (
        <MemorySheet
          memories={memories}
          onAdd={addMemory}
          onRemove={removeMemory}
          onClose={() => setMemoryOpen(false)}
        />
      )}
      {ajustesOpen && (
        <AjustesSheet
          inicio={inicio}
          visibles={visibles}
          onInicio={(t) => {
            // Cambiar dónde abre la app no mueve la pantalla que estás viendo.
            setTab(tab);
            secciones.setInicio(t);
          }}
          onAlternar={secciones.alternar}
          email={user.email}
          hasPlan={hasPlan}
          vacationActive={!!todayVacation}
          push={push}
          onEditProfile={() => setEditProfile(true)}
          onOpenVacation={() => setVacationOpen(true)}
          onSignOut={() => db.auth.signOut()}
          onClose={() => setAjustesOpen(false)}
        />
      )}
      {vacationOpen && (
        <VacationSheet
          today={today}
          goals={baseGoals}
          current={todayVacation ?? undefined}
          onStart={startVacation}
          onSave={(end) => todayVacation && extendVacation(todayVacation.id, end)}
          onEndNow={() => todayVacation && endVacation(todayVacation.id, today)}
          onRemove={() => todayVacation && removeVacation(todayVacation.id)}
          onClose={() => setVacationOpen(false)}
        />
      )}
      <BottomNav tab={tab} tabs={visibles} onChange={changeTab} />
    </AppProviders>
  );
}
