export type MealType = "desayuno" | "almuerzo" | "merienda" | "cena" | "snack";

export const MEALS: { key: MealType; label: string }[] = [
  { key: "desayuno", label: "Desayuno" },
  { key: "almuerzo", label: "Almuerzo" },
  { key: "merienda", label: "Merienda" },
  { key: "cena", label: "Cena" },
  { key: "snack", label: "Snack" },
];

export type FoodEntry = {
  id: string;
  date: string; // YYYY-MM-DD
  meal: MealType;
  name: string;
  qty: number; // gramos o unidades
  calories: number; // por la cantidad indicada
  protein: number; // g
  carbs: number; // g
  fat: number; // g
  createdAt?: number; // epoch ms (para el timeline)
};

export type ExerciseEntry = {
  id: string;
  date: string;
  name: string;
  minutes: number;
  caloriesBurned: number;
  createdAt?: number; // epoch ms (para el timeline)
  // Métricas opcionales del reloj/smartband (ej. Xiaomi/Mi Fitness).
  avgHeartRate?: number; // LPM promedio
  maxHeartRate?: number; // LPM máximo
  trainingEffect?: number; // "Efecto del entrenamiento" (0-5)
  // Origen: ausente = tipeado a mano; "reloj" = leído de una captura del reloj.
  source?: string;
  kg?: number | null; // la pesa rusa, en el circuito de core
};

export type DrinkEntry = {
  id: string;
  date: string; // YYYY-MM-DD
  catalogId: string; // id en lib/drinks.ts (para el ranking por consumo)
  name: string;
  brand: string;
  category: "cerveza" | "trago";
  ml: number;
  calories: number;
  emoji: string;
  createdAt?: number; // epoch ms (para el timeline)
};

export type ChatRole = "user" | "assistant";

export type ChatMessage = {
  id: string;
  role: ChatRole;
  text: string;
  createdAt: number; // epoch ms
};

export type WeightEntry = {
  id: string;
  date: string; // YYYY-MM-DD
  kg: number;
  createdAt: number;
};

export type BodyPart =
  | "cintura"
  | "pecho"
  | "brazo"
  | "muslo"
  | "pantorrilla";

export const MEASURE_PARTS: { key: BodyPart; label: string; emoji: string }[] =
  [
    { key: "cintura", label: "Cintura", emoji: "📏" },
    { key: "pecho", label: "Pecho", emoji: "🫀" },
    { key: "brazo", label: "Brazo", emoji: "💪" },
    { key: "muslo", label: "Muslo", emoji: "🦵" },
    { key: "pantorrilla", label: "Pantorrilla", emoji: "🦶" },
  ];

export type MeasureEntry = {
  id: string;
  date: string; // YYYY-MM-DD
  part: BodyPart;
  cm: number;
  createdAt: number;
};

export type GoalKind = "peso" | "levantamiento" | "medida";

export const GOAL_KINDS: { key: GoalKind; label: string; unit: string }[] = [
  { key: "peso", label: "Peso corporal", unit: "kg" },
  { key: "levantamiento", label: "Levantamiento (PR)", unit: "kg" },
  { key: "medida", label: "Medida corporal", unit: "cm" },
];

export type CustomGoal = {
  id: string;
  kind: GoalKind;
  label: string;
  target: number;
  ref?: string;
  createdAt: number;
};

export type PhotoEntry = {
  id: string;
  date: string; // YYYY-MM-DD
  path: string;
  fileId: string;
  createdAt: number;
};

export type StrengthSet = {
  id: string;
  date: string; // YYYY-MM-DD
  exercise: string;
  reps: number;
  weight: number; // kg
  /**
   * En qué máquina se hizo, cuando el gimnasio tiene más de una para el mismo
   * ejercicio. No es un detalle cosmético: cada torre tiene su propia escala
   * de placas —el mismo remo son 52 kg en una y 18 en la otra—, así que el
   * peso sugerido y la progresión se llevan POR MÁQUINA. Ausente = la de
   * siempre (todo el historial viejo).
   */
  machine?: string;
  createdAt: number;
};

/**
 * Un tramo de vacaciones: los días en que la app pasa a modo flexible (ver
 * `lib/vacation.ts`). Vive en la base y no en el dispositivo porque el cron de
 * los avisos también lo tiene que saber: nada arruina más un viaje que el
 * teléfono reclamándote el día de pierna.
 */
export type Vacation = {
  id: string;
  start: string; // YYYY-MM-DD (incluido)
  end: string; // YYYY-MM-DD (incluido)
  label?: string; // "Brasil", "Casamiento de mi hermano"…
  createdAt: number;
};

/**
 * El día del plan que elegiste hacer en una fecha concreta.
 *
 * Existe para el modo vacaciones: ahí no hay calendario que respetar —no
 * estás siguiendo el split— pero sí puede haber gimnasio, y entonces la
 * pregunta "¿qué hago hoy?" pasa a ser tuya. `dow` es el día del plan
 * (0 = domingo … 6 = sábado); `VACATION_PICK` (-1) es la rutina corta de viaje.
 */
export type PlanPick = {
  id: string;
  date: string; // YYYY-MM-DD
  dow: number; // 0-6 = día del plan · -1 = rutina de vacaciones
  createdAt: number;
};

/** Un ejercicio de la rutina reemplazado por otro, un día puntual. */
export type PlanSwap = {
  id: string;
  date: string; // YYYY-MM-DD
  from: string; // el del plan
  to: string; // el que se hizo en su lugar
  createdAt: number;
};

/**
 * Cómo se mide un ejercicio. Decide qué significan `reps` y `weight` de sus
 * series, que son las mismas columnas para todos:
 * - `peso`: reps × kg, lo de siempre.
 * - `asistido`: `weight` es la AYUDA de la máquina. Menos es más difícil.
 * - `reps`: peso corporal, cuenta la cantidad (flexiones, abdominales).
 * - `tiempo`: `reps` guarda SEGUNDOS (plancha, isométricos).
 */
export type ExerciseKind = "peso" | "asistido" | "reps" | "tiempo";

/**
 * Un ejercicio del usuario: uno propio que no está en el catálogo, o uno del
 * catálogo al que le cambió la medición o la foto (mismo nombre = lo pisa).
 */
export type CustomExercise = {
  id: string;
  name: string;
  kind: ExerciseKind;
  /** Archivo de /public/exercises (catálogo RepDB). "" = sin foto. */
  image: string;
  /** Grupo muscular principal (pecho, espalda…). "" = sin definir. */
  group: string;
  createdAt: number;
};

/** Un día de la rutina editado por el usuario: pisa al del plan fijo. */
export type RoutineDayRecord = {
  id: string;
  dow: number; // 0 = domingo … 6 = sábado
  label: string;
  emoji: string;
  exercises: { name: string; sets: string; weight?: string }[];
  cardio?: string;
  rest?: boolean;
  updatedAt: number;
};

/** Ejercicios de fuerza comunes para alta rápida. */
export const COMMON_LIFTS = [
  "Press banca",
  "Sentadilla",
  "Peso muerto",
  "Press militar",
  "Remo con barra",
  "Dominadas",
  "Jalón al pecho",
  "Curl de bíceps",
  "Extensión de tríceps",
  "Press inclinado",
  "Hip thrust",
  "Prensa",
];

export type Supplement = {
  id: string;
  name: string;
  dose?: string;
  time?: string; // "HH:MM"
  defaultQty?: number; // cantidad habitual por toma (ej. 5, 30, 2)
  unit?: string; // ej. "g", "cápsulas"
  protein?: number; // g de proteína que aporta `defaultQty` unidades
  createdAt: number;
};

export type SupplementLog = {
  id: string;
  supId: string;
  date: string;
  qty?: number; // cantidad real tomada ese día (default: defaultQty del suplemento)
  createdAt?: number; // epoch ms
};

/** Suplementos comunes para alta rápida. */
export const COMMON_SUPPLEMENTS = [
  "Creatina",
  "Proteína",
  "Omega 3",
  "Colágeno",
  "Cafeína",
  "Multivitamínico",
  "Vitamina D",
  "Magnesio",
];

export type DailyMetrics = {
  id: string;
  date: string; // YYYY-MM-DD
  water?: number; // litros
  sleepHours?: number;
  sleepQuality?: number; // 1-5
  steps?: number;
  /**
   * Descanso declarado por el usuario. Es un dato que no se puede deducir de la
   * ausencia de registros: no cargar series puede ser "descansé" o "me olvidé
   * de cargar", y la app venía tratando todo como lo segundo (te avisaba de 8
   * días seguidos entrenando aunque hubieras parado el domingo).
   */
  restDay?: boolean;
  createdAt?: number; // epoch ms
};

/** Meta diaria de hidratación (litros). */
export const WATER_GOAL_L = 2.5;

/** Meta diaria de pasos (9.000 según el plan de agosto; venía en 7.257). */
export const STEPS_GOAL = 9000;

export type MemoryKind =
  | "habito"
  | "alimento"
  | "suplemento"
  | "lesion"
  | "objetivo"
  | "rutina"
  | "nota";

export const MEMORY_KINDS: {
  key: MemoryKind;
  label: string;
  emoji: string;
}[] = [
  { key: "habito", label: "Hábito", emoji: "🔁" },
  { key: "alimento", label: "Alimento frecuente", emoji: "🍽️" },
  { key: "suplemento", label: "Suplemento", emoji: "💊" },
  { key: "lesion", label: "Lesión", emoji: "🩹" },
  { key: "objetivo", label: "Objetivo", emoji: "🎯" },
  { key: "rutina", label: "Rutina", emoji: "📅" },
  { key: "nota", label: "Nota", emoji: "📝" },
];

export type MemoryFact = {
  id: string;
  kind: MemoryKind;
  text: string;
  createdAt: number;
};

export type RecipeItem = {
  name: string;
  qty: number;
  calories: number;
  protein: number;
  carbs: number;
  fat: number;
};

export type Recipe = {
  id: string;
  name: string;
  items: RecipeItem[];
  createdAt: number;
};

export type FavoriteFood = {
  id: string;
  name: string;
  qty: number;
  calories: number;
  protein: number;
  carbs: number;
  fat: number;
  createdAt: number;
};

export type Goals = {
  calories: number;
  protein: number;
  carbs: number;
  fat: number;
};

export const DEFAULT_GOALS: Goals = {
  calories: 2000,
  protein: 130,
  carbs: 220,
  fat: 65,
};

/** Fecha (YYYY-MM-DD) de un instante en la zona horaria LOCAL del usuario. */
export function localDateFromMs(ms: number): string {
  const d = new Date(ms);
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, "0");
  const day = String(d.getDate()).padStart(2, "0");
  return `${y}-${m}-${day}`;
}

/**
 * Fecha de hoy en LOCAL (no UTC). Ojo: `toISOString()` devuelve UTC, lo que
 * a la noche adelantaba el día y mezclaba registros de días distintos.
 */
export function todayISO(): string {
  return localDateFromMs(Date.now());
}

/**
 * Timestamp (epoch ms) anclado al MEDIODÍA local de una fecha YYYY-MM-DD.
 * Se usa al dar de alta registros en un día distinto de hoy: como el `date`
 * efectivo se deriva de `localDateFromMs(createdAt)`, un `createdAt` de mediodía
 * garantiza que el registro caiga en el día pretendido (sin cruzar husos).
 */
export function startOfLocalDayMs(iso: string): number {
  return new Date(`${iso}T12:00:00`).getTime();
}

/**
 * Corre una fecha YYYY-MM-DD `delta` días, en LOCAL. El `T00:00:00` es lo que
 * fuerza a parsear en la zona del usuario: sin él, `new Date("2026-08-02")` se
 * interpreta como UTC y en Argentina cae el día anterior.
 */
export function shiftISO(iso: string, delta: number): string {
  const d = new Date(`${iso}T00:00:00`);
  d.setDate(d.getDate() + delta);
  return localDateFromMs(d.getTime());
}

/** Etiqueta corta y legible de un día: "sáb, 2 ago". */
export function dayLabel(iso: string): string {
  return new Date(`${iso}T00:00:00`).toLocaleDateString("es-AR", {
    weekday: "short",
    day: "numeric",
    month: "short",
  });
}
