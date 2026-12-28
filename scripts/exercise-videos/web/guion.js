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
  pendlay: {
    titulo: "Remo Pendlay",
    musculos: "ESPALDA · HOMBRO POSTERIOR · BÍCEPS",
    m: { uLat: 1, uTra: 0.95, uDpos: 0.75, uBic: 0.6 },
    ini: 0,
    s1: {
      h: "Torso paralelo al piso",
      d: "Espalda recta, rodillas apenas flexionadas",
      cam: [
        [104, 6, 5.0, [0, 0.62, -0.05]],
        [92, 5, 4.8, [0, 0.62, -0.05]],
      ],
      p: [0, 0],
      marcas: "pendlay1",
    },
    s2: {
      h: "Barra a las costillas bajas",
      d: "Codos hacia el techo, sin levantar el torso",
      cam: [
        [142, 32, 5.0, [0, 0.84, -0.02]],
        [152, 35, 4.9, [0, 0.84, -0.02]],
      ],
      p: [0, 1],
      marcas: "pendlay2",
    },
    s3: {
      fases: [
        ["a", "Tirá", "explosivo, sin mover el torso", 1],
        ["b", "Bajá", "controlando la barra", 2],
        ["c", "Pausa", "cada repetición sale del piso", 1],
      ],
      cam: [
        [112, 8, 5.5, [0, 0.66, 0.02]],
        [124, 10, 5.5, [0, 0.66, 0.02]],
      ],
    },
    s4: {
      series: "4",
      reps: "5-7",
      datos: [
        ["Descanso", "2-3 min"],
        ["Reserva", "1-2 reps"],
        ["Tempo", "1-2-1"],
      ],
      cam: [
        [132, 12, 6.0, [0, 0.42, 0]],
        [144, 14, 6.0, [0, 0.42, 0]],
      ],
    },
  },
  dominadas: {
    titulo: "Dominadas en agarre neutro",
    musculos: "DORSALES · BÍCEPS",
    m: { uLat: 1, uBic: 0.8, uTra: 0.55, uDpos: 0.4 },
    ini: 0,
    s1: {
      h: "Primero bajá los hombros",
      d: "Lejos de las orejas, antes de doblar los codos",
      cam: [
        [160, 4, 5.6, [0, 1.82, -0.05]],
        [170, 3, 5.4, [0, 1.82, -0.05]],
      ],
      p: [0, 0.16],
      marcas: "dominadas1",
    },
    s2: {
      h: "Codos hacia las costillas",
      d: "Pensá en bajar los codos, no en subir el cuerpo",
      cam: [
        [150, 6, 5.8, [0, 1.98, -0.1]],
        [162, 6, 5.7, [0, 1.98, -0.1]],
      ],
      p: [0.16, 1],
      marcas: "dominadas2",
    },
    s3: {
      fases: [
        ["a", "Subí", "hasta pasar el mentón", 1],
        ["b", "Bajá", "hasta estirar los brazos", 3],
      ],
      cam: [
        [136, 4, 7.2, [0, 1.72, 0]],
        [148, 5, 7.2, [0, 1.72, 0]],
      ],
    },
    s4: {
      series: "3",
      reps: "6-8",
      datos: [
        ["Descanso", "2-3 min"],
        ["Reserva", "1-2 reps"],
        ["Si no llegás", "asistidas"],
      ],
      cam: [
        [156, 6, 8.4, [0, 1.42, 0]],
        [168, 6, 8.4, [0, 1.42, 0]],
      ],
    },
  },
  remot: {
    titulo: "Remo en T",
    musculos: "ESPALDA · TRAPECIO · BÍCEPS",
    m: { uLat: 1, uTra: 1, uDpos: 0.6, uBic: 0.6 },
    ini: 0,
    s1: {
      h: "Torso a unos 45°",
      d: "Cadera atrás, rodillas flojas y espalda recta",
      cam: [
        [104, 6, 5.6, [0, 0.84, -0.02]],
        [92, 5, 5.4, [0, 0.84, -0.02]],
      ],
      p: [0, 0],
      marcas: "remot1",
    },
    s2: {
      h: "Codos pegados, escápulas juntas",
      d: "Llevá el agarre al abdomen",
      cam: [
        [150, 26, 4.6, [0, 0.98, -0.05]],
        [160, 30, 4.5, [0, 0.98, -0.05]],
      ],
      p: [0, 1],
      marcas: "remot2",
    },
    s3: {
      fases: [
        ["a", "Tirá", "sin levantar el torso", 1],
        ["c", "Apretá", "la espalda, un segundo", 1],
        ["b", "Bajá", "dejá que la espalda se estire", 3],
      ],
      cam: [
        [118, 12, 5.8, [0, 0.8, -0.05]],
        [130, 14, 5.8, [0, 0.8, -0.05]],
      ],
    },
    s4: {
      series: "3",
      reps: "8-10",
      datos: [
        ["Descanso", "90 s - 2 min"],
        ["Última serie", "casi al fallo"],
        ["Tempo", "1-1-3"],
      ],
      cam: [
        [138, 16, 6.4, [0, 0.58, -0.05]],
        [150, 18, 6.4, [0, 0.58, -0.05]],
      ],
    },
  },
  pajaro: {
    titulo: "Pájaro invertido con mancuernas",
    musculos: "HOMBRO POSTERIOR · TRAPECIO",
    m: { uDpos: 1, uTra: 0.7 },
    ini: 0,
    s1: {
      h: "Torso casi paralelo al piso",
      d: "Rodillas flojas y espalda recta",
      cam: [
        [104, 6, 5.0, [0, 0.76, 0]],
        [92, 5, 4.8, [0, 0.76, 0]],
      ],
      p: [0, 0],
      marcas: "pajaro1",
    },
    s2: {
      h: "Abrí hasta la línea del hombro",
      d: "Codos apenas flexionados, siempre igual",
      cam: [
        [172, 30, 7.2, [0, 0.9, 0.1]],
        [180, 34, 7.1, [0, 0.9, 0.1]],
      ],
      p: [0, 1],
      marcas: "pajaro2",
    },
    s3: {
      fases: [
        ["a", "Abrí", "sin envión ni tirones", 1],
        ["b", "Bajá", "frenando el peso", 3],
      ],
      cam: [
        [146, 18, 7.1, [0, 0.74, 0.02]],
        [158, 20, 7.1, [0, 0.74, 0.02]],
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
        [160, 22, 6.4, [0, 0.52, 0.02]],
        [172, 24, 6.4, [0, 0.52, 0.02]],
      ],
    },
  },
  predicador: {
    titulo: "Curl predicador con barra",
    musculos: "BÍCEPS",
    m: { uBic: 1 },
    ini: 0,
    s1: {
      h: "Brazos apoyados hasta el codo",
      d: "Axilas contra el borde, manos al ancho de hombros",
      cam: [
        [58, 14, 4.7, [0, 0.98, 0.14]],
        [70, 12, 4.5, [0, 0.98, 0.14]],
      ],
      p: [0, 0],
      marcas: "predicador1",
    },
    s2: {
      h: "Subí hasta casi la vertical",
      d: "Más arriba, el bíceps deja de hacer fuerza",
      cam: [
        [54, 10, 4.5, [0, 0.98, 0.16]],
        [46, 11, 4.4, [0, 0.98, 0.16]],
      ],
      p: [0, 1],
      marcas: "predicador2",
    },
    s3: {
      fases: [
        ["a", "Subí", "sin despegar los codos", 1],
        ["b", "Bajá", "frenando todo el recorrido", 3],
        ["c", "Estirá", "casi del todo, sin trabar", 1],
      ],
      cam: [
        [46, 14, 5.2, [0, 0.92, 0.12]],
        [34, 15, 5.2, [0, 0.92, 0.12]],
      ],
    },
    s4: {
      series: "3",
      reps: "8-10",
      datos: [
        ["Descanso", "90 s"],
        ["Última serie", "casi al fallo"],
        ["Tempo", "1-3-1"],
      ],
      cam: [
        [28, 16, 5.9, [0, 0.76, 0.1]],
        [14, 17, 5.9, [0, 0.76, 0.1]],
      ],
    },
  },
  silla: {
    titulo: "Elevación de rodillas en silla romana",
    musculos: "ABDOMEN · OBLICUOS",
    m: { uAbs: 1, uObl: 0.75 },
    ini: 0,
    s1: {
      h: "Espalda contra el respaldo",
      d: "Empujá los apoyos: hombros lejos de las orejas",
      cam: [
        [58, 4, 5.6, [0, 1.46, 0.05]],
        [72, 3, 5.4, [0, 1.46, 0.05]],
      ],
      p: [0, 0],
      marcas: "silla1",
    },
    s2: {
      h: "Enrollá la cadera al final",
      d: "Si solo subís las piernas, el abdomen casi no trabaja",
      cam: [
        [66, -4, 5.4, [0, 1.45, 0.1]],
        [54, -5, 5.2, [0, 1.45, 0.1]],
      ],
      p: [0, 1],
      marcas: "silla2",
    },
    s3: {
      fases: [
        ["a", "Subí", "las rodillas al pecho", 1],
        ["c", "Apretá", "el abdomen, un segundo", 1],
        ["b", "Bajá", "lento, sin balancearte", 3],
      ],
      cam: [
        [48, 4, 6.6, [0, 1.36, 0.05]],
        [36, 5, 6.6, [0, 1.36, 0.05]],
      ],
    },
    s4: {
      series: "3",
      reps: "10-15",
      datos: [
        ["Descanso", "60-90 s"],
        ["Reserva", "1-2 reps"],
        ["Tempo", "1-1-3"],
      ],
      cam: [
        [30, 7, 7.4, [0, 1.16, 0.05]],
        [16, 8, 7.4, [0, 1.16, 0.05]],
      ],
    },
  },
  hack: {
    titulo: "Hack squat",
    musculos: "CUÁDRICEPS · GLÚTEO",
    m: { uQua: 1, uGlu: 0.75 },
    ini: 0,
    s1: {
      h: "Espalda y cadera pegadas",
      d: "Pies al ancho de los hombros, puntas apenas afuera",
      cam: [
        [52, 10, 6.0, [0, 0.98, -0.12]],
        [64, 8, 5.8, [0, 0.98, -0.12]],
      ],
      p: [0, 0],
      marcas: "hack1",
    },
    s2: {
      h: "Bajá hasta la paralela",
      d: "Rodillas hacia la punta de los pies, talones apoyados",
      cam: [
        [74, 5, 5.0, [0, 0.8, 0.06]],
        [82, 4, 4.9, [0, 0.8, 0.06]],
      ],
      p: [0, 1],
      marcas: "hack2",
    },
    s3: {
      fases: [
        ["b", "Bajá", "lento, sin rebotar abajo", 3],
        ["a", "Empujá", "sin trabar las rodillas", 1],
      ],
      cam: [
        [56, 9, 5.9, [0, 0.89, -0.1]],
        [42, 11, 5.9, [0, 0.89, -0.1]],
      ],
    },
    s4: {
      series: "4",
      reps: "6-8",
      datos: [
        ["Descanso", "2-3 min"],
        ["Reserva", "1-2 reps"],
        ["Tempo", "3-1"],
      ],
      cam: [
        [34, 12, 6.5, [0, 0.8, -0.12]],
        [20, 13, 6.5, [0, 0.8, -0.12]],
      ],
    },
  },
  zancada: {
    titulo: "Zancada caminando",
    musculos: "GLÚTEO · CUÁDRICEPS",
    m: { uGlu: 1, uQua: 1 },
    // Tres pasos seguidos: uno en s1 y s2, otro en s3 y el último en s4.
    ini: 0,
    s1: {
      h: "Paso largo, torso firme",
      d: "Más largo, más glúteo; más corto, más cuádriceps",
      cam: [
        [66, 8, 6.1, [0, 0.9, 0.3]],
        [76, 6, 5.8, [0, 0.76, 0.52]],
      ],
      p: [0, 1 / 6],
      marcas: "zancada1",
    },
    s2: {
      h: "Rodilla de atrás casi al piso",
      d: "El peso va en el pie de adelante, entero apoyado",
      cam: [
        [98, 6, 5.6, [0, 0.68, 0.55]],
        [108, 7, 5.6, [0, 0.72, 0.6]],
      ],
      p: [1 / 6, 1 / 6],
      marcas: "zancada2",
    },
    s3: {
      p0: 1 / 3,
      fases: [
        ["b", "Paso y bajá", "derecho, con control", 3, 1 / 2],
        ["a", "Subí", "empujando con la de adelante", 1, 2 / 3],
      ],
      cam: [
        [50, 8, 5.9, [0, 0.88, 1.1]],
        [38, 8, 5.9, [0, 0.86, 1.9]],
      ],
    },
    s4: {
      p0: 2 / 3,
      series: "3",
      reps: "10-12",
      serl: "series × repeticiones por pierna",
      datos: [
        ["Descanso", "90 s - 2 min"],
        ["Última serie", "casi al fallo"],
        ["Tempo", "3-1"],
      ],
      cam: [
        [30, 9, 6.6, [0, 0.84, 2.1]],
        [42, 9, 6.6, [0, 0.84, 2.8]],
      ],
    },
  },
  rumano: {
    titulo: "Peso muerto rumano",
    musculos: "ISQUIOS · GLÚTEO",
    m: { uHam: 1, uGlu: 0.9, uLum: 0.45 },
    ini: 0,
    s1: {
      h: "Cadera atrás, espalda recta",
      d: "Rodillas apenas flexionadas todo el tiempo",
      cam: [
        [66, 6, 5.4, [0, 0.98, -0.02]],
        [78, 5, 5.2, [0, 0.96, -0.02]],
      ],
      p: [0.2, 0.6],
      marcas: "rumano1",
    },
    s2: {
      h: "Barra pegada a las piernas",
      d: "Hasta donde llegues sin redondear la espalda",
      cam: [
        [60, 6, 4.8, [0, 0.84, 0.02]],
        [70, 5, 4.7, [0, 0.84, 0.02]],
      ],
      p: [0.6, 1],
      marcas: "rumano2",
    },
    s3: {
      fases: [
        ["b", "Bajá", "la cadera va para atrás", 3],
        ["a", "Subí", "empujá la cadera adelante", 1],
      ],
      cam: [
        [112, 9, 5.6, [0, 0.98, 0]],
        [126, 10, 5.6, [0, 0.98, 0]],
      ],
    },
    s4: {
      series: "3",
      reps: "8-10",
      datos: [
        ["Descanso", "2-3 min"],
        ["Reserva", "1-2 reps"],
        ["Tempo", "3-1"],
      ],
      cam: [
        [134, 11, 6.2, [0, 0.95, 0]],
        [146, 11, 6.2, [0, 0.95, 0]],
      ],
    },
  },
  curlpierna: {
    titulo: "Curl de pierna tumbado, a una pierna",
    musculos: "ISQUIOS",
    m: { uHam: 1, uGas: 0.35 },
    ini: 0,
    s1: {
      h: "Rodilla en el eje de la máquina",
      d: "El rodillo va justo arriba del talón",
      cam: [
        [112, 14, 5.7, [0, 0.78, -0.34]],
        [104, 12, 5.5, [0, 0.78, -0.34]],
      ],
      p: [0, 0],
      marcas: "curlpierna1",
    },
    s2: {
      h: "Cadera pegada al banco",
      d: "Si se levanta, bajá el peso",
      cam: [
        [98, 12, 5.5, [0, 0.8, -0.2]],
        [106, 13, 5.4, [0, 0.8, -0.2]],
      ],
      p: [0, 1],
      marcas: "curlpierna2",
    },
    s3: {
      fases: [
        ["a", "Subí", "el talón hacia el glúteo", 1],
        ["c", "Apretá", "arriba, sin envión", 1],
        ["b", "Bajá", "hasta casi estirar la pierna", 3],
      ],
      cam: [
        [128, 24, 5.9, [0, 0.72, -0.14]],
        [140, 26, 5.9, [0, 0.72, -0.14]],
      ],
    },
    s4: {
      series: "3",
      reps: "10-12",
      serl: "series × repeticiones por pierna",
      datos: [
        ["Descanso", "60-90 s"],
        ["Última serie", "casi al fallo"],
        ["Tempo", "1-1-3"],
      ],
      cam: [
        [144, 24, 6.2, [0, 0.76, -0.1]],
        [154, 25, 6.2, [0, 0.76, -0.1]],
      ],
    },
  },
  aduccion: {
    titulo: "Aducción de cadera",
    musculos: "ADUCTORES",
    m: { uAdd: 1 },
    ini: 0,
    s1: {
      h: "Arrancá bien abierto",
      d: "Regulá la máquina hasta donde estire sin que duela",
      cam: [
        [14, 24, 5.2, [0, 0.84, 0.1]],
        [4, 26, 5.1, [0, 0.84, 0.1]],
      ],
      p: [0, 0],
      marcas: "aduccion1",
    },
    s2: {
      h: "Empujá con las rodillas",
      d: "Los pies solo acompañan, no hacen fuerza",
      cam: [
        [-14, 16, 5.1, [0, 0.8, 0.14]],
        [-22, 15, 5.0, [0, 0.8, 0.14]],
      ],
      p: [0, 0.8],
      marcas: "aduccion2",
    },
    s3: {
      fases: [
        ["a", "Cerrá", "sin envión", 1],
        ["c", "Apretá", "las piernas juntas", 1],
        ["b", "Abrí", "sentí cómo estira", 3],
      ],
      cam: [
        [30, 15, 5.4, [0, 0.86, 0.06]],
        [18, 16, 5.4, [0, 0.86, 0.06]],
      ],
    },
    s4: {
      series: "2",
      reps: "12-20",
      datos: [
        ["Miércoles", "12-15"],
        ["Sábado", "15-20"],
        ["Tempo", "1-1-3"],
      ],
      cam: [
        [10, 15, 6.0, [0, 0.84, 0.06]],
        [-4, 15, 6.0, [0, 0.84, 0.06]],
      ],
    },
  },
  abduccion: {
    titulo: "Abducción de cadera en máquina",
    musculos: "GLÚTEO MEDIO",
    m: { uAbd: 1, uGlu: 0.45 },
    ini: 0,
    s1: {
      h: "Cadera y espalda apoyadas",
      d: "Agarrate de las manijas para no despegarte",
      cam: [
        [58, 14, 5.0, [0, 0.84, 0.06]],
        [68, 12, 4.8, [0, 0.84, 0.06]],
      ],
      p: [0, 0],
      marcas: "abduccion1",
    },
    s2: {
      h: "Abrí desde la cadera",
      d: "Hasta donde llegues sin balancear el torso",
      cam: [
        [20, 20, 5.4, [0, 0.86, 0.14]],
        [10, 22, 5.3, [0, 0.86, 0.14]],
      ],
      p: [0, 1],
      marcas: "abduccion2",
    },
    s3: {
      fases: [
        ["a", "Abrí", "fuerte, sin envión", 1],
        ["c", "Aguantá", "bien abierto", 1],
        ["b", "Volvé", "sin que choquen las pesas", 3],
      ],
      cam: [
        [60, 14, 5.4, [0, 0.86, 0.06]],
        [72, 13, 5.4, [0, 0.86, 0.06]],
      ],
    },
    s4: {
      series: "2",
      reps: "12-20",
      datos: [
        ["Miércoles", "12-15"],
        ["Sábado", "15-20"],
        ["Tempo", "1-1-3"],
      ],
      cam: [
        [56, 15, 6.0, [0, 0.84, 0.02]],
        [44, 15, 6.0, [0, 0.84, 0.02]],
      ],
    },
  },
  talones: {
    titulo: "Elevación de talones sentado",
    musculos: "SÓLEO · GEMELO",
    m: { uSol: 1, uGas: 0.5 },
    ini: 0,
    s1: {
      h: "Solo la punta del pie apoyada",
      d: "Con la rodilla doblada trabaja más el sóleo",
      cam: [
        [64, 8, 5.5, [0, 0.82, 0.32]],
        [76, 6, 5.4, [0, 0.82, 0.32]],
      ],
      p: [0.38, 0.38],
      marcas: "talones1",
    },
    s2: {
      h: "Bajá bien el talón",
      d: "Abajo es donde más estira el músculo",
      cam: [
        [86, 5, 5.1, [0, 0.82, 0.32]],
        [96, 5, 5.0, [0, 0.82, 0.32]],
      ],
      p: [0.38, 0],
      marcas: "talones2",
    },
    s3: {
      fases: [
        ["a", "Subí", "lo más alto que puedas", 1],
        ["c", "Apretá", "arriba, sin rebotar", 1],
        ["b", "Bajá", "hasta sentir que estira", 3],
      ],
      cam: [
        [112, 9, 5.5, [0, 0.84, 0.26]],
        [126, 10, 5.5, [0, 0.84, 0.26]],
      ],
    },
    s4: {
      series: "3",
      reps: "12-15",
      datos: [
        ["Descanso", "60-90 s"],
        ["Última serie", "casi al fallo"],
        ["Tempo", "1-1-3"],
      ],
      cam: [
        [74, 10, 5.9, [0, 0.8, 0.3]],
        [58, 11, 5.9, [0, 0.8, 0.3]],
      ],
    },
  },
  inclinado: {
    titulo: "Press inclinado con mancuernas",
    musculos: "PECHO SUPERIOR · HOMBRO · TRÍCEPS",
    m: { uPec: 1, uAlto: 1, uDant: 0.7, uTri: 0.6 },
    ini: 0,
    s1: {
      h: "Banco a unos 30°",
      d: "Más parado trabaja más el hombro que el pecho",
      cam: [
        [74, 8, 5.4, [0, 0.82, -0.14]],
        [86, 6, 5.2, [0, 0.82, -0.14]],
      ],
      p: [0, 0],
      marcas: "inclinado1",
    },
    s2: {
      h: "Bajá al costado del pecho",
      d: "Antebrazos verticales, codos a 45-60° del torso",
      cam: [
        [10, 24, 4.7, [0, 0.86, -0.12]],
        [2, 26, 4.6, [0, 0.86, -0.12]],
      ],
      p: [0, 1],
      marcas: "inclinado2",
    },
    s3: {
      fases: [
        ["b", "Bajá", "hasta sentir que estira", 3],
        ["a", "Empujá", "sin chocar las mancuernas", 1],
      ],
      cam: [
        [48, 14, 5.3, [0, 0.82, -0.1]],
        [36, 16, 5.3, [0, 0.82, -0.1]],
      ],
    },
    s4: {
      series: "4",
      reps: "8-10",
      datos: [
        ["Descanso", "2 min"],
        ["Reserva", "1-2 reps"],
        ["Tempo", "3-1"],
      ],
      cam: [
        [30, 18, 5.9, [0, 0.66, -0.08]],
        [16, 20, 5.9, [0, 0.66, -0.08]],
      ],
    },
  },
  aperturas: {
    titulo: "Aperturas con cable",
    musculos: "PECHO",
    m: { uPec: 1, uDant: 0.35 },
    ini: 0,
    s1: {
      h: "Un pie adelante, pecho arriba",
      d: "Poleas un poco más altas que los hombros",
      cam: [
        [16, 6, 9.0, [0, 1.12, 0.0]],
        [6, 6, 8.8, [0, 1.12, 0.0]],
      ],
      p: [0, 0],
      marcas: "aperturas1",
    },
    s2: {
      h: "Cerrá como en un abrazo",
      d: "El codo queda siempre igual, apenas doblado",
      cam: [
        [18, 34, 5.6, [0, 1.2, 0.14]],
        [8, 38, 5.5, [0, 1.2, 0.14]],
      ],
      p: [0, 1],
      marcas: "aperturas2",
    },
    s3: {
      fases: [
        ["a", "Cerrá", "hasta juntar las manos", 1],
        ["c", "Apretá", "el pecho, un segundo", 1],
        ["b", "Abrí", "hasta sentir que estira", 3],
      ],
      cam: [
        [34, 10, 6.8, [0, 1.14, 0.04]],
        [22, 12, 6.8, [0, 1.14, 0.04]],
      ],
    },
    s4: {
      series: "3",
      reps: "12-15",
      datos: [
        ["Descanso", "60-90 s"],
        ["Última serie", "casi al fallo"],
        ["Tempo", "1-1-3"],
      ],
      cam: [
        [16, 12, 7.4, [0, 0.92, 0.0]],
        [4, 14, 7.4, [0, 0.92, 0.0]],
      ],
    },
  },
  arnold: {
    titulo: "Press Arnold",
    musculos: "HOMBRO · TRÍCEPS",
    m: { uDant: 1, uDlat: 0.9, uTri: 0.6 },
    ini: 0,
    off: 40,
    s1: {
      h: "Palmas hacia vos",
      d: "Mancuernas a la altura del mentón",
      cam: [
        [48, 6, 4.7, [0, 1.0, 0.06]],
        [62, 5, 4.6, [0, 1.0, 0.06]],
      ],
      p: [0, 0],
      marcas: "arnold1",
    },
    s2: {
      h: "Girá mientras subís",
      d: "Arriba, las palmas miran al frente",
      cam: [
        [24, 5, 5.8, [0, 1.3, 0.0]],
        [12, 5, 5.7, [0, 1.3, 0.0]],
      ],
      p: [0, 1],
      marcas: "arnold2",
    },
    s3: {
      fases: [
        ["a", "Subí", "girando las palmas", 2],
        ["b", "Bajá", "deshacé el giro", 3],
      ],
      cam: [
        [38, 7, 6.0, [0, 1.24, 0.0]],
        [26, 8, 6.0, [0, 1.24, 0.0]],
      ],
    },
    s4: {
      series: "3",
      reps: "8-10",
      datos: [
        ["Descanso", "90 s - 2 min"],
        ["Última serie", "casi al fallo"],
        ["Tempo", "2-3"],
      ],
      cam: [
        [22, 10, 6.9, [0, 1.04, 0.0]],
        [8, 11, 6.9, [0, 1.04, 0.0]],
      ],
    },
  },
  latpolea: {
    titulo: "Elevación lateral en polea",
    musculos: "HOMBRO · CABEZA LATERAL",
    m: { uDlat: 1, uDant: 0.35 },
    ini: 0,
    off: 30,
    s1: {
      h: "Polea abajo, cable por delante",
      d: "Agarrate de la torre con la otra mano",
      cam: [
        [-14, 6, 6.4, [0.1, 1.02, 0.1]],
        [-24, 6, 6.2, [0.1, 1.02, 0.1]],
      ],
      p: [0, 0],
      marcas: "latpolea1",
    },
    s2: {
      h: "Subí hasta la altura del hombro",
      d: "Codo apenas doblado, hombro lejos de la oreja",
      cam: [
        [-14, 6, 6.6, [-0.12, 1.14, 0.1]],
        [-6, 6, 6.4, [-0.12, 1.14, 0.1]],
      ],
      p: [0, 1],
      marcas: "latpolea2",
    },
    s3: {
      fases: [
        ["a", "Subí", "sin balancear el cuerpo", 1],
        ["b", "Bajá", "dejá que el brazo cruce", 3],
      ],
      cam: [
        [-30, 9, 6.4, [-0.06, 1.12, 0.1]],
        [-20, 9, 6.4, [-0.06, 1.12, 0.1]],
      ],
    },
    s4: {
      series: "3",
      reps: "12-15",
      serl: "series × repeticiones por brazo",
      datos: [
        ["Descanso", "60-90 s"],
        ["Última serie", "casi al fallo"],
        ["Tempo", "1-3"],
      ],
      cam: [
        [-22, 10, 7.0, [-0.04, 0.96, 0.1]],
        [-10, 11, 7.0, [-0.04, 0.96, 0.1]],
      ],
    },
  },
  frances: {
    titulo: "Skull crusher con barra Z",
    musculos: "TRÍCEPS",
    m: { uTri: 1 },
    ini: 0,
    s1: {
      h: "Brazos apenas hacia atrás",
      d: "El codo queda quieto: solo se mueve el antebrazo",
      cam: [
        [76, 8, 5.2, [0, 0.8, -0.46]],
        [88, 6, 5.0, [0, 0.8, -0.46]],
      ],
      p: [0, 0],
      marcas: "frances1",
    },
    s2: {
      h: "Barra detrás de la cabeza",
      d: "El tríceps se estira más que bajando a la frente",
      cam: [
        [58, 26, 4.8, [0, 0.72, -0.5]],
        [50, 30, 4.7, [0, 0.72, -0.5]],
      ],
      p: [0, 1],
      marcas: "frances2",
    },
    s3: {
      fases: [
        ["b", "Bajá", "solo se dobla el codo", 3],
        ["a", "Subí", "sin abrir los codos", 1],
      ],
      cam: [
        [66, 14, 5.4, [0, 0.76, -0.42]],
        [54, 16, 5.4, [0, 0.76, -0.42]],
      ],
    },
    s4: {
      series: "3",
      reps: "8-10",
      datos: [
        ["Descanso", "90 s"],
        ["Reserva", "1-2 reps"],
        ["Tempo", "3-1"],
      ],
      cam: [
        [44, 22, 5.8, [0, 0.58, -0.4]],
        [30, 26, 5.8, [0, 0.58, -0.4]],
      ],
    },
  },
  jalontri: {
    titulo: "Jalón de tríceps con cuerda",
    musculos: "TRÍCEPS",
    m: { uTri: 1 },
    ini: 0,
    off: 30,
    s1: {
      h: "Codos pegados al cuerpo",
      d: "Torso apenas inclinado, hombros abajo",
      cam: [
        [84, 5, 5.4, [0, 1.16, 0.16]],
        [96, 4, 5.2, [0, 1.16, 0.16]],
      ],
      p: [0, 0],
      marcas: "jalontri1",
    },
    s2: {
      h: "Abajo, separá la cuerda",
      d: "Estirá el codo del todo sin mover el hombro",
      cam: [
        [54, 10, 5.0, [0, 1.06, 0.12]],
        [46, 12, 4.9, [0, 1.06, 0.12]],
      ],
      p: [0, 1],
      marcas: "jalontri2",
    },
    s3: {
      fases: [
        ["a", "Empujá", "hasta estirar el brazo", 1],
        ["c", "Apretá", "el tríceps, un segundo", 1],
        ["b", "Volvé", "sin despegar los codos", 3],
      ],
      cam: [
        [112, 8, 5.8, [0, 1.12, 0.14]],
        [124, 9, 5.8, [0, 1.12, 0.14]],
      ],
    },
    s4: {
      series: "3",
      reps: "10-12",
      datos: [
        ["Descanso", "60-90 s"],
        ["Última serie", "casi al fallo"],
        ["Tempo", "1-1-3"],
      ],
      cam: [
        [122, 10, 6.6, [0, 0.94, 0.12]],
        [136, 11, 6.6, [0, 0.94, 0.12]],
      ],
    },
  },
  jalonv: {
    titulo: "Jalón al pecho con barra en V",
    musculos: "ESPALDA · BÍCEPS",
    m: { uLat: 1, uTra: 0.6, uBic: 0.6 },
    ini: 0,
    off: 40,
    s1: {
      h: "Muslos trabados",
      d: "Brazos estirados y palmas enfrentadas",
      cam: [
        [52, 6, 6.6, [0, 1.24, 0.12]],
        [64, 5, 6.4, [0, 1.24, 0.12]],
      ],
      p: [0, 0],
      marcas: "jalonv1",
    },
    s2: {
      h: "Pensá en bajar los codos",
      d: "La barra llega a la parte alta del pecho",
      cam: [
        [100, 6, 6.0, [0, 1.16, 0.06]],
        [88, 6, 5.9, [0, 1.16, 0.06]],
      ],
      p: [0, 1],
      marcas: "jalonv2",
    },
    s3: {
      fases: [
        ["a", "Tirá", "sin tirarte para atrás", 1],
        ["c", "Apretá", "la espalda, un segundo", 1],
        ["b", "Subí", "hasta estirar los brazos", 3],
      ],
      cam: [
        [146, 9, 6.6, [0, 1.22, 0.08]],
        [158, 10, 6.6, [0, 1.22, 0.08]],
      ],
    },
    s4: {
      series: "3",
      reps: "8-10",
      datos: [
        ["Descanso", "2 min"],
        ["Reserva", "1-2 reps"],
        ["Tempo", "1-1-3"],
      ],
      cam: [
        [150, 10, 7.4, [0, 1.08, 0.08]],
        [164, 11, 7.4, [0, 1.08, 0.08]],
      ],
    },
  },
  remopecho: {
    titulo: "Remo con apoyo en el pecho",
    musculos: "ESPALDA · BÍCEPS",
    m: { uLat: 1, uTra: 0.85, uDpos: 0.5, uBic: 0.5 },
    ini: 0,
    s1: {
      h: "Pecho apoyado en el banco",
      d: "Entre 30 y 45°: la zona lumbar descansa",
      cam: [
        [76, 8, 5.7, [0, 0.8, -0.06]],
        [88, 7, 5.5, [0, 0.8, -0.06]],
      ],
      p: [0, 0],
      marcas: "remopecho1",
    },
    s2: {
      h: "Codo hacia la cadera",
      d: "Cerca del cuerpo, sin encoger los hombros",
      cam: [
        [96, 12, 5.2, [0, 0.86, -0.12]],
        [106, 16, 5.1, [0, 0.86, -0.12]],
      ],
      p: [0, 1],
      marcas: "remopecho2",
    },
    s3: {
      fases: [
        ["a", "Tirá", "sin despegar el pecho", 1],
        ["c", "Apretá", "juntá las escápulas", 1],
        ["b", "Bajá", "hasta estirar los brazos", 3],
      ],
      cam: [
        [128, 24, 5.7, [0, 0.8, -0.04]],
        [142, 28, 5.7, [0, 0.8, -0.04]],
      ],
    },
    s4: {
      series: "3",
      reps: "8-10",
      datos: [
        ["Descanso", "2 min"],
        ["Reserva", "1-2 reps"],
        ["Tempo", "1-1-3"],
      ],
      cam: [
        [138, 26, 6.3, [0, 0.7, -0.08]],
        [154, 30, 6.3, [0, 0.7, -0.08]],
      ],
    },
  },
  pullover: {
    titulo: "Pullover con mancuerna",
    musculos: "ESPALDA · PECHO",
    m: { uLat: 1, uPec: 0.6 },
    ini: 0,
    s1: {
      h: "Palmas contra el disco",
      d: "Una sola mancuerna, arriba del pecho",
      cam: [
        [58, 14, 5.0, [0, 0.74, -0.5]],
        [70, 12, 4.9, [0, 0.74, -0.5]],
      ],
      p: [0, 0],
      marcas: "pullover1",
    },
    s2: {
      h: "Llevala detrás de la cabeza",
      d: "El codo queda siempre igual, apenas doblado",
      cam: [
        [80, 9, 5.6, [0, 0.64, -0.62]],
        [90, 8, 5.5, [0, 0.64, -0.62]],
      ],
      p: [0, 1],
      marcas: "pullover2",
    },
    s3: {
      fases: [
        ["b", "Bajá", "hasta sentir que estira", 3],
        ["a", "Subí", "sin arquear la espalda", 1],
      ],
      cam: [
        [70, 12, 5.8, [0, 0.66, -0.56]],
        [60, 14, 5.8, [0, 0.66, -0.56]],
      ],
    },
    s4: {
      series: "3",
      reps: "10-12",
      datos: [
        ["Descanso", "90 s"],
        ["Reserva", "1-2 reps"],
        ["Tempo", "3-1"],
      ],
      cam: [
        [56, 20, 6.2, [0, 0.52, -0.5]],
        [42, 23, 6.2, [0, 0.52, -0.5]],
      ],
    },
  },
  facepull: {
    titulo: "Face pull en polea",
    musculos: "HOMBRO POSTERIOR · ESPALDA",
    m: { uDpos: 1, uTra: 0.8, uDlat: 0.25 },
    ini: 0,
    off: 30,
    s1: {
      h: "Polea a la altura de la cara",
      d: "Agarrá la cuerda con los pulgares para arriba",
      cam: [
        [66, 6, 7.4, [0, 1.24, 0.6]],
        [78, 5, 7.2, [0, 1.24, 0.6]],
      ],
      p: [0, 0],
      marcas: "facepull1",
    },
    s2: {
      h: "Abrí la cuerda hacia la cara",
      d: "Codos altos y manos al lado de las orejas",
      cam: [
        [154, 10, 5.6, [0, 1.34, 0.0]],
        [164, 12, 5.5, [0, 1.34, 0.0]],
      ],
      p: [0, 1],
      marcas: "facepull2",
    },
    s3: {
      fases: [
        ["a", "Tirá", "separando las manos", 1],
        ["c", "Apretá", "atrás del hombro", 1],
        ["b", "Volvé", "hasta estirar los brazos", 3],
      ],
      cam: [
        [134, 9, 6.2, [0, 1.3, 0.14]],
        [146, 11, 6.2, [0, 1.3, 0.14]],
      ],
    },
    s4: {
      series: "3",
      reps: "12-15",
      datos: [
        ["Descanso", "60-90 s"],
        ["Última serie", "casi al fallo"],
        ["Tempo", "1-1-3"],
      ],
      cam: [
        [146, 11, 6.9, [0, 1.06, 0.1]],
        [160, 13, 6.9, [0, 1.06, 0.1]],
      ],
    },
  },
  curlcable: {
    titulo: "Curl con cable",
    musculos: "BÍCEPS",
    m: { uBic: 1 },
    ini: 0,
    off: 30,
    s1: {
      h: "Codos al costado, quietos",
      d: "Polea abajo y un paso atrás de la torre",
      cam: [
        [60, 6, 5.8, [0, 0.94, 0.22]],
        [72, 5, 5.6, [0, 0.94, 0.22]],
      ],
      p: [0, 0],
      marcas: "curlcable1",
    },
    s2: {
      h: "Subí doblando solo el codo",
      d: "El cable sigue tirando arriba: no aflojes",
      cam: [
        [72, 7, 4.9, [0, 1.14, 0.12]],
        [62, 8, 4.8, [0, 1.14, 0.12]],
      ],
      p: [0, 1],
      marcas: "curlcable2",
    },
    s3: {
      fases: [
        ["a", "Subí", "sin balancear el cuerpo", 1],
        ["c", "Apretá", "el bíceps, un segundo", 1],
        ["b", "Bajá", "hasta estirar el brazo", 3],
      ],
      cam: [
        [56, 9, 5.6, [0, 1.1, 0.16]],
        [46, 11, 5.6, [0, 1.1, 0.16]],
      ],
    },
    s4: {
      series: "3",
      reps: "10-12",
      datos: [
        ["Descanso", "60-90 s"],
        ["Última serie", "casi al fallo"],
        ["Tempo", "1-1-3"],
      ],
      cam: [
        [50, 11, 6.5, [0, 0.92, 0.16]],
        [38, 12, 6.5, [0, 0.92, 0.16]],
      ],
    },
  },
  cruzado: {
    titulo: "Curl martillo cruzado",
    musculos: "BRAQUIAL · ANTEBRAZO · BÍCEPS",
    m: { uAnt: 1, uBic: 0.8 },
    ini: 0,
    s1: {
      h: "Palma mirando al cuerpo",
      d: "Agarre martillo, con el codo pegado",
      cam: [
        [-56, 6, 4.9, [0, 1.17, 0.02]],
        [-44, 5, 4.8, [0, 1.17, 0.02]],
      ],
      p: [0, 0],
      marcas: "cruzado1",
    },
    s2: {
      h: "Subí hacia el otro hombro",
      d: "El pulgar va adelante: la muñeca no gira",
      cam: [
        [-20, 8, 4.6, [0, 1.25, 0.04]],
        [-10, 9, 4.5, [0, 1.25, 0.04]],
      ],
      p: [0, 1],
      marcas: "cruzado2",
    },
    s3: {
      fases: [
        ["a", "Subí", "cruzando por delante", 1],
        ["b", "Bajá", "hasta estirar el brazo", 3],
      ],
      cam: [
        [-36, 8, 5.1, [0, 1.16, 0.02]],
        [-26, 9, 5.1, [0, 1.16, 0.02]],
      ],
    },
    s4: {
      series: "3",
      reps: "10-12",
      serl: "series × repeticiones por brazo",
      datos: [
        ["Descanso", "60-90 s"],
        ["Última serie", "casi al fallo"],
        ["Tempo", "1-3"],
      ],
      cam: [
        [-24, 10, 6.0, [0, 0.98, 0.02]],
        [-10, 11, 6.0, [0, 0.98, 0.02]],
      ],
    },
  },
  puente: {
    titulo: "Puente de glúteos con barra",
    musculos: "GLÚTEO · ISQUIOS",
    m: { uGlu: 1, uHam: 0.6 },
    ini: 0,
    s1: {
      h: "Barra sobre la cadera",
      d: "Con almohadilla, y la espalda alta apoyada en el piso",
      cam: [
        [132, 20, 5.2, [0, 0.34, -0.1]],
        [120, 22, 5.0, [0, 0.34, -0.1]],
      ],
      p: [0, 0],
      marcas: "puente1",
    },
    s2: {
      h: "Hombros, cadera y rodillas en línea",
      d: "Subí con el glúteo, sin arquear la cintura",
      cam: [
        [60, 5, 5.2, [0, 0.36, -0.1]],
        [66, 4, 5.1, [0, 0.36, -0.1]],
      ],
      p: [0, 1],
      marcas: "puente2",
    },
    s3: {
      fases: [
        ["a", "Subí", "empujando con los talones", 1],
        ["c", "Apretá", "el glúteo, arriba", 1],
        ["b", "Bajá", "sin descansar en el piso", 3],
      ],
      cam: [
        [50, 6, 5.4, [0, 0.4, -0.1]],
        [38, 7, 5.4, [0, 0.4, -0.1]],
      ],
    },
    s4: {
      series: "4",
      reps: "8-12",
      datos: [
        ["Descanso", "2 min"],
        ["Reserva", "1-2 reps"],
        ["Tempo", "1-1-3"],
      ],
      cam: [
        [32, 9, 6.0, [0, 0.24, -0.1]],
        [44, 9, 6.0, [0, 0.24, -0.1]],
      ],
    },
  },
  stepup: {
    titulo: "Step ups",
    musculos: "GLÚTEO · CUÁDRICEPS",
    m: { uGlu: 1, uQua: 1 },
    ini: 0,
    s1: {
      h: "El pie entero sobre el cajón",
      d: "Alto como tu rodilla, o un poco menos",
      cam: [
        [62, 8, 6.4, [0, 0.92, 0.2]],
        [74, 6, 6.1, [0, 0.9, 0.2]],
      ],
      p: [0, 0],
      marcas: "stepup1",
    },
    s2: {
      h: "Trabaja la pierna de arriba",
      d: "La otra acompaña, sin empujar",
      cam: [
        [80, 5, 7.0, [0, 1.12, 0.16]],
        [88, 5, 7.0, [0, 1.12, 0.16]],
      ],
      p: [0, 1],
      marcas: "stepup2",
    },
    s3: {
      fases: [
        ["a", "Subí", "el torso apenas inclinado", 1],
        ["b", "Bajá", "frenando, sin dejarte caer", 3],
      ],
      cam: [
        [112, 8, 7.5, [0, 1.09, 0.16]],
        [126, 9, 7.5, [0, 1.09, 0.16]],
      ],
    },
    s4: {
      series: "3",
      reps: "8-10",
      serl: "series × repeticiones por pierna",
      datos: [
        ["Descanso", "90 s - 2 min"],
        ["Reserva", "1-2 reps"],
        ["Tempo", "1-3"],
      ],
      cam: [
        [54, 9, 8.0, [0, 1.03, 0.16]],
        [42, 9, 8.0, [0, 1.03, 0.16]],
      ],
    },
  },
  curlsentado: {
    titulo: "Curl de piernas sentado",
    musculos: "ISQUIOS",
    m: { uHam: 1, uGas: 0.35 },
    ini: 0,
    s1: {
      h: "Rodilla en el eje de la máquina",
      d: "El rodillo de arriba, firme sobre los muslos",
      cam: [
        [58, 5, 6.1, [0, 0.82, 0.36]],
        [68, 3, 5.9, [0, 0.82, 0.38]],
      ],
      p: [0, 0],
      marcas: "curlsentado1",
    },
    s2: {
      h: "Talones bien atrás",
      d: "Sin despegar la cadera ni la espalda",
      cam: [
        [78, 0, 5.5, [0, 0.82, 0.3]],
        [84, -2, 5.3, [0, 0.82, 0.28]],
      ],
      p: [0, 1],
      marcas: "curlsentado2",
    },
    s3: {
      fases: [
        ["a", "Bajá", "los talones, sin envión", 1],
        ["c", "Apretá", "con los talones atrás", 1],
        ["b", "Volvé", "hasta casi estirar las piernas", 3],
      ],
      cam: [
        [72, -3, 5.8, [0, 0.86, 0.3]],
        [58, -4, 5.8, [0, 0.86, 0.3]],
      ],
    },
    s4: {
      series: "3",
      reps: "10-12",
      datos: [
        ["Descanso", "60-90 s"],
        ["Última serie", "casi al fallo"],
        ["Tempo", "1-1-3"],
      ],
      cam: [
        [70, 0, 6.4, [0, 0.76, 0.34]],
        [58, 0, 6.4, [0, 0.76, 0.34]],
      ],
    },
  },
  talonhack: {
    titulo: "Elevación de talones en hack",
    musculos: "GEMELO · SÓLEO",
    m: { uGas: 1, uSol: 0.6 },
    ini: 0,
    s1: {
      h: "La punta del pie en el borde",
      d: "Con la rodilla casi estirada trabaja más el gemelo",
      cam: [
        [82, 5, 6.3, [0, 1.04, -0.02]],
        [92, 4, 5.6, [0, 0.94, 0.1]],
      ],
      p: [0.36, 0.36],
      marcas: "talonhack1",
    },
    s2: {
      h: "Dejá caer el talón",
      d: "Abajo del borde es donde más estira",
      cam: [
        [98, 3, 4.0, [0, 0.62, 0.34]],
        [106, 3, 3.8, [0, 0.6, 0.36]],
      ],
      p: [0.36, 0],
      marcas: "talonhack2",
    },
    s3: {
      fases: [
        ["a", "Subí", "lo más alto que puedas", 1],
        ["c", "Apretá", "arriba, sin rebotar", 1],
        ["b", "Bajá", "hasta sentir que estira", 3],
      ],
      cam: [
        [118, 5, 4.6, [0, 0.78, 0.2]],
        [130, 6, 4.6, [0, 0.78, 0.2]],
      ],
    },
    s4: {
      series: "3",
      reps: "10-12",
      datos: [
        ["Descanso", "60-90 s"],
        ["Última serie", "casi al fallo"],
        ["Tempo", "1-1-3"],
      ],
      cam: [
        [72, 8, 7.0, [0, 1.0, -0.06]],
        [58, 9, 7.0, [0, 1.0, -0.06]],
      ],
    },
  },
  plancha: {
    titulo: "Plancha lateral",
    musculos: "OBLICUOS · ABDOMEN",
    m: { uObl: 1, uAbs: 0.45, uAbd: 0.7 },
    ini: 0,
    s1: {
      h: "Codo debajo del hombro",
      d: "Un pie arriba del otro, piernas estiradas",
      cam: [
        [44, 8, 6.0, [0.05, 0.5, 0.95]],
        [54, 6, 5.9, [0.05, 0.5, 0.95]],
      ],
      p: [0, 0],
      marcas: "plancha1",
    },
    s2: {
      h: "Subí la cadera hasta quedar en línea",
      d: "Ni hundida, ni rotada hacia adelante",
      cam: [
        [66, 5, 7.0, [0.05, 0.56, 0.85]],
        [74, 4, 7.0, [0.05, 0.56, 0.85]],
      ],
      p: [0, 1],
      marcas: "plancha2",
    },
    // Acá no hay repeticiones: sube una vez y se queda arriba hasta el final.
    s3: {
      fases: [
        ["a", "Subí", "la cadera, sin envión", 1, 1],
        [
          ...["c", "Aguantá", "respirando, sin que caiga la cadera", 4, null],
          { hasta: 45, txt: "30-45 s" },
        ],
      ],
      cam: [
        [54, 6, 6.4, [0.05, 0.58, 0.9]],
        [40, 7, 6.2, [0.05, 0.58, 0.95]],
      ],
    },
    s4: {
      p0: 1,
      series: "3",
      reps: "30-45",
      serl: "series × segundos por lado",
      datos: [
        ["Descanso", "60 s"],
        ["Cortá si", "se cae la cadera"],
      ],
      cam: [
        [46, 8, 6.9, [0.05, 0.42, 0.9]],
        [60, 8, 6.9, [0.05, 0.42, 0.9]],
      ],
    },
  },
  hiperlateral: {
    titulo: "Hiperextensión lateral",
    musculos: "OBLICUOS · CUADRADO LUMBAR",
    m: { uObl: 1, uAbs: 0.25, uLum: 0.7 },
    ini: 0,
    s1: {
      h: "Cadera en la almohadilla",
      d: "La cintura queda libre; un pie adelante del otro",
      cam: [
        [62, 8, 6.4, [0, 0.82, -0.02]],
        [72, 7, 6.2, [0, 0.82, -0.02]],
      ],
      p: [0, 0],
      marcas: "hiperlateral1",
    },
    s2: {
      h: "Bajá de costado, sin girar",
      d: "Hasta sentir que estira la cintura de arriba",
      cam: [
        [84, 5, 6.6, [0, 0.8, 0.04]],
        [92, 5, 6.5, [0, 0.8, 0.04]],
      ],
      p: [0, 1],
      marcas: "hiperlateral2",
    },
    s3: {
      fases: [
        ["b", "Bajá", "lento, sin dejarte caer", 3],
        ["c", "Estirá", "un segundo abajo, sin rebotar", 1],
        ["a", "Subí", "hasta quedar en línea, no más", 1],
      ],
      cam: [
        [74, 8, 6.4, [0, 0.82, 0.02]],
        [58, 10, 6.3, [0, 0.82, 0.02]],
      ],
    },
    s4: {
      series: "3",
      reps: "12-15",
      serl: "series × repeticiones por lado",
      datos: [
        ["Descanso", "60 s"],
        ["Peso", "arrancá liviano"],
        ["Tempo", "3-1-1"],
      ],
      cam: [
        [60, 9, 6.9, [0, 0.72, 0]],
        [76, 9, 6.9, [0, 0.72, 0]],
      ],
    },
  },
};

// Un solo video para varios movimientos seguidos (lo muestra circuito.html).
// ritmo: [segundos, p de llegada]; arranca en p0 y se repite hasta que termina la frase.
// `ciclos` en cambio reparte esas vueltas enteras (p de 0 a 1) en lo que dura la escena, a
// velocidad pareja: son las poses que ya traen adentro sus frenadas.
export const CIRCUITO = {
  core: {
    titulo: "Core en rondas",
    musculos: "ABDOMEN · OBLICUOS",
    intro: {
      de: "vuelta",
      h: "Cinco movimientos, uno atrás del otro",
      off: 90,
      cam: [
        [-52, 12, 4.7, [0, 0.66, 0]],
        [-14, 12, 4.4, [0, 0.66, 0]],
      ],
      p0: 0,
      ritmo: [[2.5, 1]],
      suave: false,
    },
    fin: {
      de: "plancha_frente",
      h: "3 rondas",
      off: 420,
      cam: [
        [58, 10, 7.0, [0, 0.26, -0.13]],
        [46, 12, 6.8, [0, 0.26, -0.13]],
      ],
      p0: 1,
      ritmo: [[30, 1]],
      datos: [
        ["Entre rondas", "60 s"],
        ["En total", "~18 min"],
      ],
    },
    pasos: [
      {
        n: "arrastre",
        titulo: "Arrastres en plancha",
        musculos: "OBLICUOS · ABDOMEN",
        m: { uObl: 1, uAbs: 1 },
        dosis: ["5", "por lado"],
        h: "Que la cadera no se mueva",
        d: "Pies bien abiertos; la mano cruza por debajo",
        cam: [
          [52, 15, 5.5, [0, 0.3, -0.06]],
          [36, 17, 5.2, [0, 0.3, 0.0]],
        ],
        ciclos: 1,
      },
      {
        n: "lenador",
        titulo: "Leñador",
        musculos: "OBLICUOS",
        m: { uObl: 1, uAbs: 0.6 },
        dosis: ["10", "por lado"],
        h: "Gira el torso, no la cadera",
        d: "Subí rápido en diagonal y bajá lento",
        cam: [
          [22, 9, 5.2, [0, 0.72, 0.08]],
          [38, 9, 5.0, [0, 0.72, 0.08]],
        ],
        p0: 0,
        ritmo: [
          [0.35, 0],
          [0.95, 1],
          [0.3, 1],
          [1.6, 0],
        ],
      },
      {
        n: "deadbug",
        titulo: "Dead bug",
        musculos: "ABDOMEN PROFUNDO",
        m: { uObl: 0.5, uAbs: 1 },
        dosis: ["8", "por lado"],
        h: "Cintura pegada al piso",
        d: "Si se despega, estirá menos la pierna",
        cam: [
          [58, 20, 6.8, [0, 0.36, 0.04]],
          [46, 24, 6.8, [0, 0.36, 0.02]],
        ],
        ciclos: 1,
      },
      {
        n: "vuelta",
        titulo: "Around the world",
        musculos: "OBLICUOS · ABDOMEN",
        m: { uObl: 1, uAbs: 0.7 },
        dosis: ["8", "para cada lado"],
        h: "El torso no se sacude",
        d: "Elegí una pesa liviana: manda el control",
        cam: [
          [28, 13, 5.0, [0, 0.7, 0]],
          [44, 15, 4.8, [0, 0.7, 0]],
        ],
        p0: 0,
        ritmo: [
          [2.95, 1],
          [0.15, 1],
          [2.95, 0],
          [0.15, 0],
        ],
      },
      {
        n: "plancha_frente",
        titulo: "Plancha",
        musculos: "ABDOMEN · GLÚTEOS",
        m: { uObl: 0.6, uAbs: 1, uGlu: 0.6 },
        dosis: ["30-45", "segundos"],
        h: "Apretá glúteos y abdomen",
        d: "Cuando se cae la cadera, cortá ahí",
        cam: [
          [62, 9, 6.9, [0, 0.26, -0.13]],
          [50, 11, 6.6, [0, 0.26, -0.13]],
        ],
        p0: 0,
        ritmo: [
          [1.7, 0],
          [0.8, 1],
          [30, 1],
        ],
      },
    ],
  },
};
