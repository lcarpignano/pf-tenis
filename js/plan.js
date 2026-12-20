// Plan de preparación física para tenis — 8 semanas (versión ajustada).
// Cualquier campo puede ser un valor fijo o un array de 8 valores (semana 1..8).
//
// track:
//   load     → kg (opcional) + reps + RPE por serie
//   reps     → reps + RPE por serie
//   check    → solo marcar la serie (inicia el descanso)
//   time     → serie cronometrada (work s, opcionalmente por lado) + marcar
//   distance → cm por serie (opcional) + marcar
//   session  → minutos + RPE (tenis, bici suave)
//   interval → intervalos trabajo/recuperación (Norwegian 4×4)

export const WEEKS = 8;
export const DELOAD_WEEK = 8;

export const DAYS = [
  { key: 'lun', name: 'Lunes', short: 'Lun' },
  { key: 'mar', name: 'Martes', short: 'Mar' },
  { key: 'mie', name: 'Miércoles', short: 'Mié' },
  { key: 'jue', name: 'Jueves', short: 'Jue' },
  { key: 'vie', name: 'Viernes', short: 'Vie' },
  { key: 'sab', name: 'Sábado', short: 'Sáb' },
  { key: 'dom', name: 'Domingo', short: 'Dom' },
];

const W = (...v) => v; // azúcar para arrays por semana

// Workouts del plan. No están atados a un día ni a una cantidad fija por semana:
// se eligen libremente cada día (2 o más por día, o el mismo varias veces en la semana).
// `day` es solo el día sugerido. `items` son los ejercicios; su explicación está en info.js.
export const SESSIONS = {
  inferior: {
    title: 'Fuerza tren inferior + potencia',
    short: 'Tren inferior',
    kind: 'gym',
    day: 'lun',
    intense: true,
    est: 65,
    desc: 'Pliometría combinada, clean & jerk, trap bar, bulgarian, Nordic y pantorrilla.',
    note: 'Primero lo explosivo, con descanso completo. Después superseries: hacé una serie de 1, pasá a 2 (y a 3 en el trío), descansá y repetí.',
    items: [
      {
        id: 'cal_lun',
        block: 'Calentamiento',
        name: 'Bici + movilidad tobillo/cadera + activación glúteos',
        track: 'check',
        sets: 1,
        work: 600,
        reps: '10 min',
        load: 'Suave',
        rest: 0,
        restLabel: '—',
        cue: 'Preparar, no fatigar.',
      },
      {
        id: 'salto_h',
        block: 'Pliometría combinada',
        name: 'Complejo 1: pogo + frontal + lateral',
        track: 'distance',
        unit: 'cm',
        sets: W(3, 3, 3, 3, 3, 3, 3, 2),
        reps: W('8 pogos + 2 frontales + 2 laterales por lado', '8 pogos + 2 frontales + 2 laterales por lado', '10 pogos + 3 frontales + 3 laterales por lado', '10 pogos + 3 frontales + 3 laterales por lado', '10 pogos + 3 frontales + 3 laterales por lado', '10 pogos + 3 frontales (el último con giro de 90°) + 3 laterales por lado', '10 pogos + 3 frontales (el último con giro de 90°) + 3 laterales por lado', '8 pogos + 2 frontales + 2 laterales por lado'),
        load: 'Peso corporal',
        rest: 90,
        restLabel: '90 s',
        cue: 'Todo en la misma serie, sin pausa: pogos → saltos frontales encadenados → saltos laterales de una pierna a la otra, frenando el último. Anotá el mejor salto frontal (cm).',
      },
      {
        id: 'plio2',
        block: 'Pliometría combinada',
        name: 'Complejo 2: lateral reactivo + frenada + aceleración',
        track: 'check',
        sets: W(2, 2, 3, 3, 3, 3, 3, 2),
        reps: W('4 rebotes + 1 frenada + 5 m, por lado', '4 rebotes + 1 frenada + 5 m, por lado', '6 rebotes + 1 frenada + 5 m, por lado', '6 rebotes + 1 frenada + 5 m, por lado', '6 rebotes + 1 frenada + 5 m, por lado', '6 rebotes + 1 frenada + 10 m, por lado', '6 rebotes + 1 frenada + 10 m, por lado', '4 rebotes + 1 frenada + 5 m, por lado'),
        load: 'Peso corporal',
        rest: 90,
        restLabel: '90 s',
        cue: 'Rebotes laterales cortos sobre una línea → salto lateral largo y frenada en una pierna → aceleración. Es el ciclo de un punto: rebotar, frenar, salir.',
      },
      {
        id: 'oly',
        block: 'Movimiento olímpico',
        name: 'Clean & jerk (desde colgado)',
        track: 'load',
        main: true,
        step: 2.5,
        unit: 'kg',
        sets: W(4, 4, 4, 4, 5, 5, 4, 3),
        reps: W('2 clean + 1 push press', '2 clean + 1 push press', '2 clean + 1 push press', '1 clean + 1 jerk', '1 clean + 1 jerk', '1 clean + 1 jerk', '1 clean + 1 jerk', '1 clean + 1 push press'),
        repsN: W(2, 2, 2, 1, 1, 1, 1, 1),
        load: W('RPE 6 · técnica', 'RPE 6 · técnica', 'RPE 6–7', 'RPE 7', 'RPE 7', 'RPE 7', 'RPE 7', 'liviano, ≈70% de la semana 7'),
        rest: 120,
        restLabel: '2 min',
        conditional: 'Hombro',
        cue: 'Velocidad y técnica antes que peso: si la barra se frena, bajá la carga. Semanas 1–3 con push press; desde la 4, jerk si el hombro está bien. Si molesta, hacé solo el clean.',
      },
      {
        id: 'trapbar',
        block: 'Superserie A · Trap bar + push ups',
        ss: 'A1',
        name: 'Trap bar deadlift',
        track: 'load',
        main: true,
        step: 5,
        unit: 'kg',
        sets: W(3, 3, 3, 3, 3, 3, 3, 2),
        reps: '5',
        repsN: 5,
        kg: W(120, 120, 125, 130, 130, 135, 135, 105),
        load: W('120 kg', '120 kg', '125 kg', '130 kg', '130 kg', '135 kg', '135 kg', '105–110 kg'),
        rest: 45,
        restLabel: '45 s → A2',
        cue: 'RPE 6–8: dejar 2–3 reps en reserva.',
      },
      {
        id: 'pushups',
        block: 'Superserie A · Trap bar + push ups',
        ss: 'A2',
        name: 'Push ups',
        track: 'reps',
        sets: W(3, 3, 3, 3, 3, 3, 3, 2),
        reps: W('10', '10', '12', '12', '12', '15', '15', '10'),
        load: 'Peso corporal (lastre si sobran reps)',
        rest: 120,
        restLabel: '2 min',
        cue: 'RPE 7: cuerpo en bloque, pecho al piso. Van en el descanso del trap bar, así que no las lleves al fallo. Después del descanso, volvé a A1.',
      },
      {
        id: 'bss',
        block: 'Superserie B · Bulgarian + pull ups',
        ss: 'B1',
        name: 'Bulgarian split squat',
        track: 'load',
        main: true,
        step: 2.5,
        unit: 'kg c/u',
        sets: 3,
        reps: '6 por lado',
        repsN: 6,
        kg: W(20, 20, 22.5, 22.5, 22.5, 25, 25, 15),
        load: W('20 kg c/u', '20 kg c/u', '22,5 kg c/u', '22,5 kg c/u', '22,5 kg c/u', '25 kg c/u', '25 kg c/u', '15–17,5 kg c/u'),
        rest: 45,
        restLabel: '45 s → B2',
        cue: 'Carga por mancuerna; control y equilibrio.',
      },
      {
        id: 'pullups',
        block: 'Superserie B · Bulgarian + pull ups',
        ss: 'B2',
        name: 'Pull ups',
        track: 'load',
        unit: 'kg',
        sets: W(3, 3, 3, 3, 3, 3, 3, 2),
        reps: W('6', '6', '7', '7', '8', '8', '8', '5'),
        load: 'Peso corporal (anotá lastre en kg si usás)',
        rest: 90,
        restLabel: '90 s',
        cue: 'RPE 7, recorrido completo y sin balanceo. Si sobran reps, sumá lastre. Después del descanso, volvé a B1.',
      },
      {
        id: 'nordic',
        block: 'Superserie C · Nordic + core',
        ss: 'C1',
        name: 'Nordic curl',
        track: 'reps',
        sets: W(2, 2, 3, 3, 3, 3, 3, 2),
        reps: W('4', '5', '4', '5', '5', '6', '6', '4'),
        load: 'Peso corporal (asistido con banda si hace falta)',
        rest: 0,
        restLabel: 'sin pausa → C2',
        cue: 'Bajada lo más lenta posible (3–5 s) y subí ayudándote con las manos. Reemplaza al peso muerto rumano: el trap bar ya cubre la bisagra pesada. Los primeros días da agujetas; por eso arranca con poco volumen.',
      },
      {
        id: 'core_lun',
        block: 'Superserie C · Nordic + core',
        ss: 'C2',
        name: 'Dead bug + Pallof press',
        track: 'check',
        sets: W(2, 2, 3, 3, 3, 3, 3, 2),
        reps: '10 por lado / 12',
        load: 'Liviano',
        rest: 90,
        restLabel: '90 s',
        cue: 'Control anti-extensión y anti-rotación. Después del descanso, volvé a C1.',
      },
      {
        id: 'gemelo',
        block: 'Trío D · Gemelos + Copenhagen + sóleo',
        ss: 'D1',
        name: 'Elevación de gemelos a una pierna',
        track: 'load',
        unit: 'kg',
        sets: W(3, 3, 3, 3, 3, 3, 3, 2),
        reps: W('12 por lado', '12 por lado', '15 por lado', '15 por lado', '15 por lado', '12 por lado', '12 por lado', '10 por lado'),
        load: W('Peso corporal', 'Peso corporal', 'Peso corporal', 'Peso corporal', 'Peso corporal', '+ mancuerna', '+ mancuerna', 'Peso corporal'),
        rest: 0,
        restLabel: 'sin pausa → D2',
        cue: 'RPE 7, recorrido completo y pausa arriba. Semanas 6–7: sumá una mancuerna en la mano del mismo lado.',
      },
      {
        id: 'copenhagen',
        block: 'Trío D · Gemelos + Copenhagen + sóleo',
        ss: 'D2',
        name: 'Copenhagen plank',
        track: 'time',
        sets: W(2, 2, 2, 2, 2, 3, 3, 2),
        work: W(20, 20, 25, 25, 30, 30, 30, 20),
        sides: 2,
        reps: W('20 s por lado', '20 s por lado', '25 s por lado', '25 s por lado', '30 s por lado', '30 s por lado', '30 s por lado', '20 s por lado'),
        load: 'Peso corporal',
        rest: 0,
        restLabel: 'sin pausa → D3',
        cue: 'Progresión conservadora: si molesta la ingle, apoyá la rodilla (palanca corta). Si el sóleo tiene una serie más, hacela sola.',
      },
      {
        id: 'soleo',
        block: 'Trío D · Gemelos + Copenhagen + sóleo',
        ss: 'D3',
        name: 'Sóleo: elevación de talones con rodilla flexionada',
        track: 'load',
        unit: 'kg',
        sets: W(2, 2, 3, 3, 3, 3, 3, 2),
        reps: '15',
        load: 'Ajustar (máquina sentado o mancuerna sobre las rodillas)',
        rest: 60,
        restLabel: '60 s',
        cue: 'Protege el tendón de Aquiles. Después del descanso, volvé a D1. Si a algún ejercicio le toca una serie menos, salteálo en esa vuelta.',
      },
    ],
  },

  superior: {
    title: 'Fuerza tren superior + core',
    short: 'Tren superior',
    kind: 'gym',
    day: 'mie',
    est: 50,
    desc: 'Balón medicinal, push press + chin ups, landmine press + remo, fondos y core. Sin bench ni poleas.',
    note: 'Cada superserie se hace en un solo lugar (rack, zona de mancuernas, paralelas): hacé una serie de 1, pasá a 2, descansá y repetí. Si el hombro quedó cargado del último tenis, bajá la carga del push press y los dips.',
    items: [
      {
        id: 'medball',
        block: 'Potencia + prehab',
        ss: 'P1',
        name: 'Lanzamiento rotacional de balón medicinal',
        track: 'load',
        unit: 'kg',
        sets: W(3, 3, 3, 3, 3, 3, 3, 2),
        reps: '5 por lado',
        kg: W(3, 3, 3, 4, 4, 4, 4, 3),
        load: W('3 kg', '3 kg', '3 kg', '4 kg', '4 kg', '4 kg', '4 kg', '3 kg'),
        rest: 0,
        restLabel: 'sin pausa → P2',
        cue: 'De perfil a la pared: cargá la cadera de atrás y lanzá rotando cadera y tronco, con los brazos casi extendidos. A la altura de la cadera, nunca por encima del hombro. Solo si el hombro está completamente indoloro.',
        conditional: 'Hombro',
      },
      {
        id: 'banda',
        block: 'Potencia + prehab',
        ss: 'P2',
        name: 'Rotación externa con banda + retracción escapular',
        track: 'reps',
        sets: W(3, 3, 3, 3, 3, 3, 3, 2),
        reps: '15 cada uno',
        load: 'Banda liviana',
        rest: 60,
        restLabel: '60 s',
        cue: 'Activa el manguito rotador antes de empujar. Después del descanso, volvé a P1.',
      },
      {
        id: 'pushpress',
        block: 'Superserie A · Push press + chin ups (rack)',
        ss: 'A1',
        name: 'Push press',
        track: 'load',
        main: true,
        step: 2.5,
        unit: 'kg',
        sets: W(3, 3, 4, 4, 4, 4, 4, 2),
        reps: '5',
        repsN: 5,
        load: W('RPE 7–8', 'RPE 7–8', 'RPE 7–8', 'RPE 8', 'RPE 8', 'RPE 8', 'RPE 8', '≈80% de la semana 7'),
        rest: 45,
        restLabel: '45 s → A2',
        cue: 'Impulso corto de piernas y bloqueo arriba. La semana 1 elegí una carga de RPE 7 y anotala; después la app sugiere la siguiente. Si molesta el hombro, volvé al press con mancuernas.',
      },
      {
        id: 'chinups',
        block: 'Superserie A · Push press + chin ups (rack)',
        ss: 'A2',
        name: 'Chin ups (agarre supino o neutro)',
        track: 'load',
        unit: 'kg',
        sets: W(3, 3, 4, 4, 4, 4, 4, 2),
        reps: W('6', '6', '6', '7', '7', '8', '8', '5'),
        load: 'Peso corporal (anotá lastre en kg si usás)',
        rest: 90,
        restLabel: '90 s',
        cue: 'En la barra del rack o la monkey bar, sin moverte del lugar. RPE 7, recorrido completo y sin balanceo. Si sobran reps, sumá lastre. Después del descanso, volvé a A1.',
      },
      {
        id: 'landmine',
        block: 'Superserie B · Landmine press + remo con mancuerna',
        ss: 'B1',
        name: 'Landmine press a un brazo',
        track: 'load',
        main: true,
        step: 2.5,
        unit: 'kg',
        sets: W(3, 3, 3, 3, 3, 3, 3, 2),
        reps: '8 por lado',
        repsN: 8,
        load: W('RPE 7', 'RPE 7', 'RPE 7–8', 'RPE 7–8', 'RPE 8', 'RPE 8', 'RPE 8', '≈80% de la semana 7'),
        rest: 45,
        restLabel: '45 s → B2',
        cue: 'Reemplaza al bench press: empuje en diagonal, mucho más amable con el hombro. Anotá los kg de discos en la punta de la barra. Semana 1: carga de RPE 7; después seguí la sugerencia de la app.',
      },
      {
        id: 'remo_mb',
        block: 'Superserie B · Landmine press + remo con mancuerna',
        ss: 'B2',
        name: 'Remo con mancuerna a un brazo',
        track: 'load',
        main: true,
        step: 2.5,
        unit: 'kg',
        sets: W(3, 3, 3, 3, 3, 3, 3, 2),
        reps: '10 por lado',
        repsN: 10,
        load: W('RPE 7', 'RPE 7', 'RPE 7–8', 'RPE 7–8', 'RPE 8', 'RPE 8', 'RPE 8', '≈80% de la semana 7'),
        rest: 90,
        restLabel: '90 s',
        cue: 'Mano y rodilla apoyadas en un banco, espalda plana. Sin girar el tronco. Después del descanso, volvé a B1.',
      },
      {
        id: 'dips',
        block: 'Superserie C · Dips + face pull con banda',
        ss: 'C1',
        name: 'Dips (fondos)',
        track: 'load',
        unit: 'kg',
        conditional: 'Hombro',
        sets: W(3, 3, 3, 3, 3, 3, 3, 2),
        reps: W('8', '8', '8', '10', '10', '10', '10', '6'),
        load: 'Peso corporal (anotá lastre en kg si usás)',
        rest: 0,
        restLabel: 'sin pausa → C2',
        cue: 'Bajá hasta que el hombro quede a la altura del codo, sin hundirte más. Si el hombro molestó con el bench, probá con poco recorrido; ante cualquier molestia, cambialos por push ups con manos juntas.',
      },
      {
        id: 'facepull',
        block: 'Superserie C · Dips + face pull con banda',
        ss: 'C2',
        name: 'Face pull con banda',
        track: 'reps',
        sets: W(3, 3, 3, 3, 3, 3, 3, 2),
        reps: '15',
        load: 'Banda liviana o media',
        rest: 60,
        restLabel: '60 s',
        cue: 'Banda atada a las paralelas, a la altura de la cara. Control escapular; equilibra todo el empuje del día. Después del descanso, volvé a C1.',
      },
      {
        id: 'core_mie',
        block: 'Core',
        name: 'Pallof press con banda + farmer walk + side plank',
        track: 'check',
        sets: 2,
        reps: '12/lado + 30 m + 30 s/lado',
        load: 'Moderado',
        rest: 45,
        restLabel: '45 s',
        cue: 'Tronco estable; sin provocar dolor lumbar.',
      },
    ],
  },

  tenis: {
    title: 'Tenis · entrenamiento',
    short: 'Tenis',
    kind: 'tennis',
    day: 'mar',
    intense: true,
    est: 90,
    desc: 'Clase, drills o peloteo. Solo duración, esfuerzo y notas.',
    items: [
      {
        id: 'tenis',
        block: 'Tenis',
        name: 'Entrenamiento de tenis',
        track: 'session',
        sets: 1,
        minutes: 90,
        reps: '90 min',
        load: '—',
        cue: 'Registrá los minutos y el RPE. En las notas podés anotar qué trabajaste.',
      },
    ],
  },

  partido: {
    title: 'Tenis · partido',
    short: 'Partido',
    kind: 'tennis',
    day: 'vie',
    intense: true,
    est: 100,
    desc: 'Resultado, duración y esfuerzo del partido.',
    items: [
      {
        id: 'act_partido',
        block: 'Antes del partido',
        name: 'Activación pre-partido',
        track: 'check',
        optional: true,
        sets: 1,
        work: 480,
        reps: '8 min',
        load: 'De suave a rápido',
        rest: 0,
        restLabel: '—',
        cue: 'Movilidad, split-step, desplazamientos laterales y 3–4 aceleraciones cortas. Llegás al primer game con las piernas despiertas.',
      },
      {
        id: 'partido',
        block: 'Partido',
        name: 'Partido',
        track: 'session',
        match: true,
        sets: 1,
        minutes: 90,
        reps: 'Resultado, minutos y RPE',
        load: '—',
        cue: 'Anotá el resultado apenas terminás. El RPE es del partido completo.',
      },
    ],
  },

  recup: {
    title: 'Recuperación activa (opcional)',
    short: 'Recuperación',
    kind: 'recovery',
    day: 'jue',
    optional: true,
    est: 25,
    desc: 'Bici suave o movilidad, para soltar las piernas.',
    items: [
      {
        id: 'bici_suave',
        block: 'Recuperación',
        name: 'Bici suave (zona 2) o movilidad',
        track: 'session',
        sets: 1,
        minutes: 25,
        reps: '20–30 min',
        load: 'Muy suave',
        cue: 'Tenés que poder hablar sin esfuerzo. Ideal el día antes de un tenis o después de dos días intensos; si estás cansado, descanso total.',
      },
    ],
  },

  cardio: {
    title: 'Acondicionamiento: Norwegian 4×4',
    short: '4×4',
    kind: 'cardio',
    day: 'sab',
    intense: true,
    est: 45,
    desc: 'Intervalos de 4 min en bici para la capacidad aeróbica.',
    note: 'Solo si recuperaste bien del tenis o del tren inferior anterior. Si no, hacé 30–40 min de zona 2 suave o descansá.',
    items: [
      {
        id: 'cal_sab',
        block: 'Acondicionamiento',
        name: 'Bicicleta: calentamiento',
        track: 'check',
        sets: 1,
        work: 600,
        reps: '10 min',
        load: 'Suave',
        rest: 0,
        restLabel: '—',
        cue: 'Subí la intensidad progresivamente.',
      },
      {
        id: 'n4x4',
        block: 'Acondicionamiento',
        name: 'Intervalos Norwegian 4×4',
        track: 'interval',
        sets: 1,
        rounds: W(3, 3, 4, 3, 4, 4, 4, 3),
        work: 240,
        recover: 180,
        reps: W('3 × 4 min', '3 × 4 min', '4 × 4 min', '3 × 4 min', '4 × 4 min', '4 × 4 min', '4 × 4 min', '3 × 4 min'),
        load: 'Bicicleta · RPE 8–9 controlado',
        restLabel: '3 min suaves entre intervalos',
        cue: 'Fuerte pero sostenible los 4 min (≈85–95% de tu FC máxima); recuperación activa suave (≈70%). No es un sprint.',
      },
      {
        id: 'calma_sab',
        block: 'Acondicionamiento',
        name: 'Vuelta a la calma',
        track: 'check',
        sets: 1,
        work: 300,
        reps: '5 min',
        load: 'Muy suave',
        rest: 0,
        restLabel: '—',
        cue: 'Hasta normalizar la respiración.',
      },
    ],
  },
};

// Orden sugerido dentro de la semana.
export const SESSION_ORDER = ['inferior', 'tenis', 'superior', 'recup', 'partido', 'cardio'];

// Meta semanal por tipo de workout. Es una guía: se puede hacer de más o de menos.
export const TARGETS = [
  { key: 'inferior', label: 'Tren inferior', sids: ['inferior'], n: 1 },
  { key: 'superior', label: 'Tren superior', sids: ['superior'], n: 1 },
  { key: 'tenis', label: 'Tenis', sids: ['tenis', 'partido'], n: 2 },
  { key: 'cardio', label: '4×4', sids: ['cardio'], n: 1 },
];

// Compatibilidad con registros de versiones anteriores (sesión = día fijo, y tenis 1 / tenis 2).
export const LEGACY_IDS = { lun: 'inferior', mar: 'tenis', mie: 'superior', jue: 'recup', vie: 'tenis', sab: 'cardio', tenis1: 'tenis', tenis2: 'tenis' };

// Ejercicios que salieron del plan: se conservan sus registros (historial y CSV).
export const LEGACY_ITEMS = {
  pogo: 'Pogo jumps',
  salto_l: 'Saltos laterales',
  acel: 'Aceleraciones',
  act_split: 'Split-step de reacción',
  act_lateral: 'Desplazamientos laterales + frenada',
  act_red: 'Aproximación a la red y recuperación',
  press: 'Press mancuernas agarre neutro',
  bench: 'Bench press',
  pulldown: 'Front lat pulldown en cable',
  remo: 'Remo con pecho apoyado',
};

export const MAIN_LIFTS = ['trapbar', 'oly', 'bss', 'pushpress', 'landmine', 'remo_mb'];

// Valor de un campo para una semana dada (1..8).
export function wv(value, week) {
  return Array.isArray(value) ? value[Math.min(Math.max(week, 1), WEEKS) - 1] : value;
}

// Ítem resuelto para una semana: todos los campos por semana pasan a valores simples.
export function resolveItem(item, week) {
  const out = {};
  for (const [k, v] of Object.entries(item)) out[k] = wv(v, week);
  return out;
}

export function sessionFor(sid, week) {
  const s = SESSIONS[sid];
  return { ...s, items: s.items.map((it) => resolveItem(it, week)) };
}

// Workout que contiene un ejercicio.
export function sessionOfItem(id) {
  return SESSION_ORDER.find((sid) => SESSIONS[sid].items.some((x) => x.id === id)) || null;
}

export function findItem(id) {
  for (const s of Object.values(SESSIONS)) {
    const it = s.items.find((x) => x.id === id);
    if (it) return it;
  }
  return null;
}

export const GUIDE = [
  ['Distribución semanal', 'Meta por semana: 1 tren inferior, 1 tren superior, 2 de tenis (entrenamiento o partido) y 1 de 4×4, más una recuperación opcional. Elegís libremente qué hacer cada día: podés hacer dos o más en un día, o repetir un workout en la semana.'],
  ['Cómo ordenarlos', 'Son intensos el tren inferior, el tenis y el 4×4. Evitá 3 días intensos seguidos (la app te avisa). Si hacés dos en un día, conviene tenis primero y gimnasio después, con varias horas en el medio, o sumar al tenis el tren superior en vez del inferior. Si repetís tren inferior o superior, dejá 48 h entre uno y otro. Guardá al menos un día de descanso completo.'],
  ['RPE / RIR', 'RPE 6 ≈ 4 repeticiones en reserva; RPE 7 ≈ 3; RPE 8 ≈ 2. Evitar el fallo muscular durante este bloque.'],
  ['Sugerencia de carga', 'La tabla es la meta. La app mira la última vez que hiciste cada ejercicio principal: si completaste todo con RPE ≤ 7, sugiere subir (trap bar +5 kg, el resto +2,5 kg); con RPE 8, repetir; con RPE ≥ 9, reps incompletas o dolor ≥ 4, bajar ≈5%. Si la última vez fue en la misma semana, sugiere repetir la carga y no subir dos veces.'],
  ['4×4 después de un día intenso', 'El 4×4 se hace solo si recuperaste bien de la sesión intensa anterior. Si estás fatigado, reemplazalo por 30–40 min de zona 2 suave o descanso.'],
  ['Norwegian 4×4', 'Calentamiento 10 min; intervalos fuertes pero controlados (RPE 8–9, ≈85–95% FC máx), con 3 min suaves entre ellos; vuelta a la calma 5 min. No es un sprint máximo.'],
  ['Activación antes del tenis', 'Antes de entrenar o jugar, 8–10 min de movilidad, split-step, desplazamientos laterales y 3–4 aceleraciones cortas.'],
  ['Pliometría', 'Va al principio, con descanso completo. Cortá la serie cuando el aterrizaje hace ruido o la distancia baja: cansado no entrenás potencia.'],
  ['Clean & jerk', 'Semanas 1–3: técnica, con push press. Desde la 4, jerk si el hombro está bien. Si molesta arriba de la cabeza, hacé solo el clean. El snatch no está incluido porque le exige más al hombro.'],
  ['Semana 8', 'Descarga: menos series en accesorios y cargas más livianas en los principales. Mantener algo de velocidad solo si estás fresco.'],
  ['Hombro', 'Antecedente de lesión, el bench press quedó afuera por dolor. Push press, landmine press y fondos solo sin dolor. Ante cualquier molestia, cortá la serie, bajá la carga o volvé al press con mancuernas agarre neutro, y consultá al kinesiólogo.'],
  ['Nordic curl', 'Bajada lenta y controlada. Si no llegás abajo controlando, usá una banda elástica de asistencia o acortá el recorrido. Detenerse ante un tirón o calambre en el isquio.'],
  ['Dolor', 'No entrenar atravesando dolor articular. Si aparece dolor, pérdida de fuerza o empeoran los síntomas, detener el ejercicio y consultar al profesional que lleva la rehabilitación.'],
  ['Autorregulación', 'La tabla es una progresión objetivo, no una obligación. Repetir o reducir la carga si la técnica se deteriora, el RPE supera 8 o el tenis está afectado.'],
  ['Bulgarian', 'Las cargas indicadas son por mancuerna (25 kg en cada mano = actual).'],
  ['Landmine', 'Anotá los kg de discos en la punta de la barra, sin contar la barra. Compará siempre con la misma barra y el mismo anclaje.'],
  ['Espalda baja', 'Si aparece dolor lumbar persistente o creciente, reducir carga/volumen y revisar técnica, recuperación y tolerancia con un profesional.'],
];

export const CHANGES = [
  ['Tren superior sin bench ni poleas', 'El bench press sale por dolor de hombro y entra el landmine press a un brazo. Cada superserie se hace en un solo lugar: push press + chin ups en el rack, landmine + remo con mancuerna, dips + face pull con banda en las paralelas.'],
  ['Workouts libres', 'Elegís qué hacer cada día: dos o más por día, o el mismo varias veces en la semana. Cada registro usa las cargas de la semana en que entrenás.'],
  ['Tenis: entrenamiento y partido', 'El entrenamiento registra minutos, esfuerzo y notas, sin detalle de drills. El partido suma el resultado.'],
  ['Pliometría combinada', 'Dos complejos en lugar de saltos sueltos: pogo + frontal + lateral, y lateral reactivo + frenada + aceleración. Más parecido a moverse en la cancha.'],
  ['Clean & jerk', 'Movimiento olímpico en el día de tren inferior, después de la pliometría. Para hacerle lugar, el trap bar y los push ups pasan de 4 a 3 series.'],
  ['Info en cada ejercicio', 'El botón ⓘ explica por qué está en el plan, qué buscamos y cómo hacerlo.'],
  ['Nordic curl en lugar de peso muerto rumano', 'El trap bar queda como única bisagra pesada, y el Nordic trabaja los isquios en excéntrico para prevenir desgarros.'],
  ['Balón medicinal rotacional', 'Potencia de rotación para el golpe, a la altura de la cadera. Solo si el hombro está sin dolor.'],
  ['Fuerza de empuje y superseries', 'Push press, landmine press y fondos en el tren superior; push ups y pull ups en el inferior. Los accesorios van en superseries para acortar las sesiones.'],
  ['Accesorios que progresan', 'Copenhagen de 20 a 30 s, gemelos a una pierna y sóleo con rodilla flexionada (tendón de Aquiles).'],
  ['Progresión guiada por RPE', 'La tabla queda como meta y la app sugiere la próxima carga según el RPE que registres.'],
];

// Valores de referencia informados al armar el plan.
export const BASELINE = { trapbar: 140, bss: 25, remo: 75, pulldown: 45, rdl: 120, press: 20 };
