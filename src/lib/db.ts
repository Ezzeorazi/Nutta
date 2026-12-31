import { i, id, init } from "@instantdb/react";
import { APP_ID } from "@/lib/appId";

const schema = i.schema({
  entities: {
    profiles: i.entity({
      owner: i.string().indexed(),
      sex: i.string(),
      age: i.number(),
      weight: i.number(),
      height: i.number(),
      activity: i.string(),
      objective: i.string(),
      targetWeight: i.number().optional(), // meta de peso (kg)
    }),
    foods: i.entity({
      owner: i.string().indexed(),
      date: i.string().indexed(),
      meal: i.string(),
      name: i.string(),
      qty: i.number(),
      calories: i.number(),
      protein: i.number(),
      carbs: i.number(),
      fat: i.number(),
      createdAt: i.number().optional(), // epoch ms — para el timeline
    }),
    exercises: i.entity({
      owner: i.string().indexed(),
      date: i.string().indexed(),
      name: i.string(),
      minutes: i.number(),
      caloriesBurned: i.number(),
      createdAt: i.number().optional(), // epoch ms — para el timeline
      // Métricas opcionales del reloj/smartband (Xiaomi/Mi Fitness, etc.).
      avgHeartRate: i.number().optional(), // LPM promedio
      maxHeartRate: i.number().optional(), // LPM máximo
      trainingEffect: i.number().optional(), // "Efecto del entrenamiento" (0-5)
      source: i.string().optional(), // "reloj" si salió de una captura
      kg: i.number().optional(), // la pesa rusa del circuito de core
    }),
    // Historial del chat conversacional (estilo WhatsApp).
    messages: i.entity({
      owner: i.string().indexed(),
      role: i.string(), // "user" | "assistant"
      text: i.string(),
      createdAt: i.number().indexed(), // Date.now() — para ordenar
    }),
    // Memoria del usuario: hábitos, alimentos frecuentes, lesiones, objetivos…
    // La IA la lee ("lo de siempre") y la escribe (aprende sola).
    memories: i.entity({
      owner: i.string().indexed(),
      kind: i.string(), // habito | alimento | suplemento | lesion | objetivo | rutina | nota
      text: i.string(),
      createdAt: i.number(),
    }),
    // Registro de peso corporal (un valor por día; el último gana).
    weights: i.entity({
      owner: i.string().indexed(),
      date: i.string().indexed(), // YYYY-MM-DD
      kg: i.number(),
      createdAt: i.number(),
    }),
    // Medidas corporales (una fila por parte y día): cintura, pecho, brazo…
    measures: i.entity({
      owner: i.string().indexed(),
      date: i.string().indexed(), // YYYY-MM-DD
      part: i.string(), // cintura | pecho | brazo | muslo | pantorrilla
      cm: i.number(),
      createdAt: i.number(),
    }),
    // Métricas diarias de bienestar (una fila por día): agua, sueño, pasos.
    metrics: i.entity({
      owner: i.string().indexed(),
      date: i.string().indexed(), // YYYY-MM-DD
      water: i.number().optional(), // litros
      sleepHours: i.number().optional(),
      sleepQuality: i.number().optional(), // 1-5
      steps: i.number().optional(),
      restDay: i.boolean().optional(), // día de descanso declarado por el usuario
      createdAt: i.number().optional(), // epoch ms (para derivar el día local)
    }),
    // Metas personalizadas del usuario (peso, levantamiento, medida).
    customGoals: i.entity({
      owner: i.string().indexed(),
      kind: i.string(), // peso | levantamiento | medida
      label: i.string(),
      target: i.number(),
      ref: i.string().optional(), // ejercicio (levantamiento) o parte (medida)
      createdAt: i.number(),
    }),
    // Fotos de progreso (la imagen vive en storage; acá va la metadata).
    photos: i.entity({
      owner: i.string().indexed(),
      date: i.string().indexed(), // YYYY-MM-DD
      path: i.string(),
      fileId: i.string(), // id en $files (para resolver url y borrar)
      createdAt: i.number(),
    }),
    // Series de entrenamiento de fuerza (una fila por serie).
    strengthSets: i.entity({
      owner: i.string().indexed(),
      date: i.string().indexed(), // YYYY-MM-DD
      exercise: i.string(),
      reps: i.number(),
      weight: i.number(), // kg
      // En qué máquina. El mismo ejercicio en dos torres distintas no comparte
      // escala de placas: 52 kg en una son 18 en la otra, y sin esto las dos
      // caían en la misma progresión.
      machine: i.string().optional(),
      createdAt: i.number(),
    }),
    // Ejercicios de la rutina cambiados por otro un día puntual: la máquina
    // estaba ocupada, la lesión molestaba, lo que sea. Es por DÍA a propósito
    // —el plan del mes no se toca— y por eso alcanza con guardar el cambio,
    // no una rutina entera.
    planSwaps: i.entity({
      owner: i.string().indexed(),
      date: i.string().indexed(), // YYYY-MM-DD
      from: i.string(), // ejercicio del plan que se reemplaza
      to: i.string(), // el que se hizo en su lugar
      createdAt: i.number(),
    }),
    // El día del plan elegido a mano para una fecha (modo vacaciones). Es por
    // DÍA, como los cambios de ejercicio: elegir hoy "Tirón A" no reescribe el
    // plan del mes ni compromete al día de mañana.
    planPicks: i.entity({
      owner: i.string().indexed(),
      date: i.string().indexed(), // YYYY-MM-DD
      dow: i.number(), // 0-6 = día del plan · -1 = rutina de vacaciones
      createdAt: i.number(),
    }),
    // La rutina editada por el usuario, un registro por día de la semana. Un
    // día sin registro sigue con el plan fijo de `lib/plan.ts`: editar el
    // lunes no obliga a reescribir la semana entera.
    routineDays: i.entity({
      owner: i.string().indexed(),
      dow: i.number().indexed(), // 0 = domingo … 6 = sábado
      label: i.string(),
      emoji: i.string(),
      exercises: i.string(), // JSON: [{name, sets, weight?}]
      cardio: i.string().optional(),
      rest: i.boolean().optional(),
      updatedAt: i.number(),
    }),
    // Ejercicios del usuario: propios, o del catálogo con otra medición/foto.
    // Las series siguen guardando el NOMBRE; esto dice cómo leerlas.
    customExercises: i.entity({
      owner: i.string().indexed(),
      name: i.string(),
      kind: i.string(), // peso | asistido | reps | tiempo
      image: i.string(), // archivo del catálogo en /public/exercises, "" = sin foto
      group: i.string(), // pecho | espalda | … | "" = sin definir
      createdAt: i.number(),
    }),
    // Tramos de vacaciones: los días en que la app pasa a modo flexible.
    // Van en la base (y no en localStorage, como la preferencia del plan)
    // porque el cron de los avisos también los tiene que leer: si no, el
    // teléfono te sigue reclamando el día de pierna desde la playa.
    vacations: i.entity({
      owner: i.string().indexed(),
      start: i.string().indexed(), // YYYY-MM-DD (incluido)
      end: i.string().indexed(), // YYYY-MM-DD (incluido)
      label: i.string().optional(), // "Brasil", "Casamiento de mi hermano"…
      createdAt: i.number(),
    }),
    // Recetas: combos de alimentos que se agregan de una.
    recipes: i.entity({
      owner: i.string().indexed(),
      name: i.string(),
      items: i.string(), // JSON: [{name, qty, calories, protein, carbs, fat}]
      createdAt: i.number(),
    }),
    // Alimentos favoritos (guardados para re-cargar en un toque).
    favorites: i.entity({
      owner: i.string().indexed(),
      name: i.string(),
      qty: i.number(),
      calories: i.number(),
      protein: i.number(),
      carbs: i.number(),
      fat: i.number(),
      createdAt: i.number(),
    }),
    // Suplementos que toma el usuario (su lista).
    supplements: i.entity({
      owner: i.string().indexed(),
      name: i.string(),
      dose: i.string().optional(),
      time: i.string().optional(), // "HH:MM" para recordatorio
      defaultQty: i.number().optional(), // cantidad habitual por toma (ej. 5, 30, 2)
      unit: i.string().optional(), // ej. "g", "cápsulas"
      protein: i.number().optional(), // g de proteína que aporta `defaultQty` unidades
      createdAt: i.number(),
    }),
    // Registro de tragos y cervezas tomados (una fila por trago cargado).
    drinks: i.entity({
      owner: i.string().indexed(),
      date: i.string().indexed(),
      catalogId: i.string(), // id en lib/drinks.ts (para el ranking por consumo)
      name: i.string(),
      brand: i.string(),
      category: i.string(), // cerveza | trago
      ml: i.number(),
      calories: i.number(),
      emoji: i.string(),
      createdAt: i.number().optional(), // epoch ms (para el timeline)
    }),
    // Registro de toma de un suplemento en un día (presencia = tomado).
    supplementLogs: i.entity({
      owner: i.string().indexed(),
      supId: i.string().indexed(),
      date: i.string().indexed(),
      qty: i.number().optional(), // cantidad real tomada ese día (si difiere de defaultQty)
      createdAt: i.number().optional(), // epoch ms (para derivar el día local)
    }),
    // Suscripciones Web Push (una por dispositivo). Es lo que permite avisar
    // con la app CERRADA: el cron del servidor las recorre y empuja el aviso.
    pushSubs: i.entity({
      owner: i.string().indexed(),
      // Endpoint único del navegador: hace de identidad del dispositivo.
      endpoint: i.string().indexed(),
      p256dh: i.string(), // clave pública del cliente (cifrado del payload)
      auth: i.string(), // secreto de autenticación del cliente
      // Minutos de desfase respecto de UTC (getTimezoneOffset invertido), para
      // que el servidor sepa qué hora es allá antes de mandar nada.
      tzOffset: i.number(),
      createdAt: i.number(),
    }),
  },
});

export type Tabla = keyof typeof schema.entities;
export const db = init({ appId: APP_ID, schema });
export { id };

const alFallar = new Set<() => void>();

/** Avisa cada vez que un guardado no llegó a la base. Devuelve cómo cortar. */
export function alFallarGuardado(cb: () => void) {
  alFallar.add(cb);
  return () => {
    alFallar.delete(cb);
  };
}

/**
 * Guarda en la base y avisa si no se pudo.
 *
 * Sin conexión no falla: el cambio queda en el teléfono y sale después. Pero si
 * hay conexión y la base no contesta a tiempo, InstantDB lo DESCARTA, y la
 * serie recién cargada desaparecía de la pantalla sin decir nada.
 */
export function guardar(cambios: Parameters<typeof db.transact>[0]) {
  db.transact(cambios).catch(() => alFallar.forEach((cb) => cb()));
}
