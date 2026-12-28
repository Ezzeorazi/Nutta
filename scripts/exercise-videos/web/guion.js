// Qué dice y qué muestra cada video. p=0 y p=1 son los extremos del recorrido (ver ex.py).
// cam: [azimut°, elevación°, distancia, centro xyz]; de → a dentro de la escena.
export const VIDEOS = {
  banca: {
    titulo: "Press de banca con pausa",
    musculos: "PECHO · TRÍCEPS · HOMBRO",
    m: { uPec: 1, uTri: 0.75, uDant: 0.75 },
    ini: 0,
    s1: {
      h: "Escápulas juntas, pies clavados",
      d: "Agarre apenas más ancho que los hombros",
      cam: [
        [40, 20, 5.6, [0, 0.72, -0.12]],
        [56, 16, 5.4, [0, 0.72, -0.12]],
      ],
      p: [0, 0],
      marcas: "banca1",
    },
    s2: {
      h: "Codos a 45-60° del torso",
      d: "Abiertos a 90° cargan el hombro",
      cam: [
        [2, 70, 4.0, [0, 0.6, -0.3]],
        [-4, 72, 3.8, [0, 0.6, -0.3]],
      ],
      p: [0, 0.93],
      marcas: "banca2",
    },
    s3: {
      fases: [
        ["b", "Bajá", "lento y con control", 3],
        ["c", "Pausa", "quieto, sin rebotar", 1],
        ["a", "Empujá", "con toda la fuerza", 1],
      ],
      cam: [
        [60, 13, 5.3, [0, 0.76, -0.16]],
        [48, 15, 5.2, [0, 0.76, -0.16]],
      ],
    },
    s4: {
      series: "4",
      reps: "5-7",
      datos: [
        ["Descanso", "2-3 min"],
        ["Reserva", "1-2 reps"],
        ["Tempo", "3-1-1"],
      ],
      cam: [
        [34, 20, 5.4, [0, 0.7, -0.15]],
        [20, 22, 5.4, [0, 0.7, -0.15]],
      ],
    },
  },
  maquina: {
    titulo: "Press de pecho en máquina",
    musculos: "PECHO · TRÍCEPS · HOMBRO",
    m: { uPec: 1, uTri: 0.75, uDant: 0.75 },
    ini: 1,
    s1: {
      h: "Manijas a mitad del pecho",
      d: "Regulá la altura del asiento y pegá la espalda",
      cam: [
        [52, 8, 4.7, [0, 0.98, 0.1]],
        [66, 6, 4.5, [0, 0.98, 0.1]],
      ],
      p: [1, 1],
      marcas: "maquina1",
    },
    s2: {
      h: "Codos un poco debajo del hombro",
      d: "Muñecas rectas, hombros abajo y atrás",
      cam: [
        [12, 8, 3.7, [0, 1.06, 0.1]],
        [2, 8, 3.6, [0, 1.06, 0.1]],
      ],
      p: [1, 0.86],
      marcas: "maquina2",
    },
    s3: {
      fases: [
        ["a", "Empujá", "sin trabar los codos", 1],
        ["b", "Volvé", "frenando el peso", 3],
        ["c", "Estirá", "sentí el pecho", 1],
      ],
      cam: [
        [50, 10, 4.4, [0, 0.98, 0.12]],
        [38, 12, 4.4, [0, 0.98, 0.12]],
      ],
    },
    s4: {
      series: "3",
      reps: "8-10",
      datos: [
        ["Descanso", "90 s - 2 min"],
        ["Última serie", "casi al fallo"],
        ["Tempo", "1-3-1"],
      ],
      cam: [
        [30, 14, 5.0, [0, 0.92, 0.08]],
        [16, 14, 5.0, [0, 0.92, 0.08]],
      ],
    },
  },
  militar: {
    titulo: "Press militar con barra",
    musculos: "HOMBRO · TRÍCEPS",
    m: { uDant: 1, uDlat: 0.85, uTri: 0.75 },
    ini: 1,
    off: 20,
    s1: {
      h: "Glúteos y abdomen apretados",
      d: "Costillas abajo: la espalda no se arquea",
      cam: [
        [48, 6, 5.6, [0, 1.08, 0]],
        [62, 5, 5.4, [0, 1.08, 0]],
      ],
      p: [1, 1],
      marcas: "militar1",
    },
    s2: {
      h: "Antebrazos verticales",
      d: "Manos justo por fuera de los hombros",
      cam: [
        [2, 2, 3.7, [0, 1.36, 0]],
        [-2, 2, 3.6, [0, 1.36, 0]],
      ],
      p: [1, 1],
      marcas: "militar2",
    },
    s3: {
      fases: [
        ["a", "Empujá", "barra pegada a la cara", 1],
        ["b", "Bajá", "lento, hasta la clavícula", 3],
      ],
      cam: [
        [32, 4, 6.0, [0, 1.42, 0]],
        [44, 5, 6.0, [0, 1.42, 0]],
      ],
    },
    s4: {
      series: "3",
      reps: "6-8",
      datos: [
        ["Descanso", "2-3 min"],
        ["Reserva", "1-2 reps"],
        ["Tempo", "1-3"],
      ],
      cam: [
        [22, 7, 7.2, [0, 1.24, 0]],
        [10, 7, 7.2, [0, 1.24, 0]],
      ],
    },
  },
  fondos: {
    titulo: "Fondos para pecho",
    musculos: "PECHO · TRÍCEPS",
    m: { uPec: 1, uTri: 0.8, uDant: 0.6 },
    ini: 0,
    off: 40,
    s1: {
      h: "Torso inclinado unos 30°",
      d: "Derecho trabaja más el tríceps que el pecho",
      cam: [
        [80, 4, 5.2, [0, 1.4, -0.06]],
        [90, 3, 5.0, [0, 1.4, -0.06]],
      ],
      p: [0, 0.72],
      marcas: "fondos1",
    },
    s2: {
      h: "Codos en diagonal, hombros abajo",
      d: "Ni pegados al cuerpo ni abiertos a los costados",
      cam: [
        [28, 30, 3.9, [0, 1.42, 0.05]],
        [16, 34, 3.8, [0, 1.42, 0.05]],
      ],
      p: [0.72, 0.8],
      marcas: "fondos2",
    },
    s3: {
      fases: [
        ["b", "Bajá", "hasta el brazo paralelo al piso", 3],
        ["a", "Subí", "sin envión", 1],
      ],
      cam: [
        [52, 6, 5.4, [0, 1.44, 0.0]],
        [40, 8, 5.4, [0, 1.44, 0.0]],
      ],
    },
    s4: {
      series: "3",
      reps: "6-10",
      datos: [
        ["Descanso", "2 min"],
        ["Reserva", "1-2 reps"],
        ["Carga", "asistencia o lastre"],
      ],
      cam: [
        [30, 10, 6.2, [0, 1.26, 0]],
        [16, 10, 6.2, [0, 1.26, 0]],
      ],
    },
  },
  lateral: {
    titulo: "Elevación lateral con mancuernas",
    musculos: "HOMBRO · CABEZA LATERAL",
    m: { uDlat: 1, uDant: 0.3 },
    ini: 0,
    off: 20,
    s1: {
      h: "Codos apenas flexionados",
      d: "Y brazos un poco adelante del cuerpo",
      cam: [
        [36, 6, 4.9, [0, 1.22, 0.03]],
        [50, 5, 4.7, [0, 1.22, 0.03]],
      ],
      p: [0, 0.12],
      marcas: "lateral1",
    },
    s2: {
      h: "Frená a la altura del hombro",
      d: "Subí el codo, no la mano",
      cam: [
        [10, 5, 6.8, [0, 1.32, 0]],
        [2, 5, 6.6, [0, 1.32, 0]],
      ],
      p: [0.12, 1],
      marcas: "lateral2",
    },
    s3: {
      fases: [
        ["a", "Subí", "sin balancear el cuerpo", 1],
        ["b", "Bajá", "frenando el peso", 3],
      ],
      cam: [
        [26, 7, 5.8, [0, 1.24, 0]],
        [36, 7, 5.8, [0, 1.24, 0]],
      ],
    },
    s4: {
      series: "3",
      reps: "12-15",
      datos: [
        ["Descanso", "60-90 s"],
        ["Última serie", "casi al fallo"],
        ["Tempo", "1-3"],
      ],
      cam: [
        [16, 8, 6.2, [0, 1.16, 0]],
        [4, 8, 6.2, [0, 1.16, 0]],
      ],
    },
  },
  rueda: {
    titulo: "Rueda abdominal",
    musculos: "ABDOMEN · OBLICUOS",
    m: { uAbs: 1, uObl: 0.8 },
    ini: 0,
    off: 10,
    s1: {
      h: "Cola adentro, abdomen apretado",
      d: "Rodillas sobre una colchoneta",
      cam: [
        [58, 3, 5.0, [0, 0.48, 0.2]],
        [70, 2, 4.9, [0, 0.48, 0.2]],
      ],
      p: [0, 0],
      marcas: "rueda1",
    },
    s2: {
      h: "Brazos estirados, espalda firme",
      d: "Si la zona lumbar se hunde, llegaste lejos",
      cam: [
        [60, 4, 7.2, [0, 0.46, 0.62]],
        [66, 3, 7.0, [0, 0.46, 0.62]],
      ],
      p: [0, 0.86],
      marcas: "rueda2",
    },
    s3: {
      fases: [
        ["b", "Alejate", "hasta donde no te arquees", 3],
        ["a", "Volvé", "tirando con el abdomen", 2],
      ],
      cam: [
        [50, 3, 6.3, [0, 0.46, 0.56]],
        [40, 4, 6.3, [0, 0.46, 0.56]],
      ],
    },
    s4: {
      series: "3",
      reps: "8-12",
      datos: [
        ["Descanso", "60-90 s"],
        ["Reserva", "1-2 reps"],
        ["Tempo", "3-2"],
      ],
      cam: [
        [32, 9, 6.6, [0, 0.16, 0.55]],
        [22, 11, 6.6, [0, 0.16, 0.55]],
      ],
    },
  },
};
