import { dailySupplementProtein } from "./supplements";
import { weekStartISO } from "./week";
import type { ExerciseEntry, FoodEntry, Supplement, SupplementLog } from "./types";

export type DayStats = {
  date: string; // YYYY-MM-DD
  label: string; // Lun, Mar...
  dm: string; // d/m (para vistas largas)
  calories: number; // consumidas
  protein: number;
  carbs: number;
  fat: number;
  burned: number;
  net: number; // consumidas - quemadas
};

const DOW = ["Dom", "Lun", "Mar", "Mié", "Jue", "Vie", "Sáb"];

function isoOf(d: Date): string {
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(
    d.getDate(),
  ).padStart(2, "0")}`;
}

/** Estadísticas por día para los últimos `days` días (incluye hoy). */
export function lastNDays(
  foods: FoodEntry[],
  exercises: ExerciseEntry[],
  days = 7,
  supplements: Supplement[] = [],
  supplementLogs: SupplementLog[] = [],
): DayStats[] {
  const out: DayStats[] = [];
  const today = new Date();

  for (let i = days - 1; i >= 0; i--) {
    const d = new Date(today);
    d.setDate(today.getDate() - i);
    const date = isoOf(d);

    const dayFoods = foods.filter((f) => f.date === date);
    const dayEx = exercises.filter((e) => e.date === date);

    const calories = dayFoods.reduce((s, f) => s + f.calories, 0);
    const protein =
      dayFoods.reduce((s, f) => s + f.protein, 0) +
      dailySupplementProtein(supplements, supplementLogs, date);
    const carbs = dayFoods.reduce((s, f) => s + f.carbs, 0);
    const fat = dayFoods.reduce((s, f) => s + f.fat, 0);
    const burned = dayEx.reduce((s, e) => s + e.caloriesBurned, 0);

    out.push({
      date,
      label: DOW[d.getDay()],
      dm: `${d.getDate()}/${d.getMonth() + 1}`,
      calories: Math.round(calories),
      protein: Math.round(protein),
      carbs: Math.round(carbs),
      fat: Math.round(fat),
      burned: Math.round(burned),
      net: Math.round(calories - burned),
    });
  }
  return out;
}

/**
 * Promedios del período.
 *
 * Cada promedio se calcula SOLO sobre los días que tienen ese dato. Antes el
 * denominador era "días con actividad", así que un día en el que registraste el
 * entrenamiento pero no la comida entraba como 0 kcal comidas y hundía el
 * promedio: mostraba 1383 kcal/día a alguien que los días que registró comió
 * 2500. Un promedio que mezcla "comí poco" con "no anoté" no dice nada.
 */
export function averages(stats: DayStats[]) {
  const withFood = stats.filter((s) => s.calories > 0);
  const withTraining = stats.filter((s) => s.burned > 0);
  const active = stats.filter((s) => s.calories > 0 || s.burned > 0);
  const avg = (rows: DayStats[], k: keyof DayStats) =>
    rows.length
      ? Math.round(rows.reduce((acc, s) => acc + (s[k] as number), 0) / rows.length)
      : 0;
  return {
    daysLogged: active.length,
    /** Días con comida registrada: es la base de `calories` y `protein`. */
    daysWithFood: withFood.length,
    calories: avg(withFood, "calories"),
    protein: avg(withFood, "protein"),
    burned: avg(withTraining, "burned"),
  };
}

/**
 * Los mismos días, agrupados por semana (lunes a domingo).
 *
 * En ventanas largas el gráfico diario deja de servir: 90 puntos en un
 * teléfono son una mancha, y 140 peor. Por semana se ve lo que importa a esa
 * escala —si el promedio sube o baja— sin el ruido del día a día.
 *
 * Cada promedio se saca solo de los días CON ese dato, igual que `averages`:
 * una semana con cinco días cargados no debería leerse como si hubiera comido
 * cero los otros dos.
 */
export type WeekStats = {
  /** Lunes de la semana (YYYY-MM-DD). */
  date: string;
  label: string; // "d/m" del lunes
  dm: string;
  calories: number;
  protein: number;
  carbs: number;
  fat: number;
  burned: number;
  net: number;
  /** Días con comida registrada en esa semana (para no leer huecos como ceros). */
  daysWithFood: number;
};

export function byWeek(stats: DayStats[]): WeekStats[] {
  const semanas = new Map<string, DayStats[]>();
  for (const s of stats) {
    const k = weekStartISO(s.date);
    semanas.set(k, [...(semanas.get(k) ?? []), s]);
  }
  return [...semanas.entries()]
    .sort((a, b) => a[0].localeCompare(b[0]))
    .map(([date, dias]) => {
      const conComida = dias.filter((d) => d.calories > 0);
      const conEntreno = dias.filter((d) => d.burned > 0);
      const prom = (rows: DayStats[], k: keyof DayStats) =>
        rows.length
          ? Math.round(
              rows.reduce((a, d) => a + (d[k] as number), 0) / rows.length,
            )
          : 0;
      const [, m, d] = date.split("-");
      const label = `${Number(d)}/${Number(m)}`;
      return {
        date,
        label,
        dm: label,
        calories: prom(conComida, "calories"),
        protein: prom(conComida, "protein"),
        carbs: prom(conComida, "carbs"),
        fat: prom(conComida, "fat"),
        burned: prom(conEntreno, "burned"),
        net: prom(conComida, "net"),
        daysWithFood: conComida.length,
      };
    });
}
