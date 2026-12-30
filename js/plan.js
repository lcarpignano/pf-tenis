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

// ---------- Partes que cambian según la semana ----------
// Ejercicios seguidos del mismo músculo (serie gigante o superserie alternada). Se descansa después del último.
const seguidos = (block, L, items) =>
  items.map((it, i) => {
    const ultimo = i === items.length - 1;
    return { track: 'load', unit: 'kg', ...it, block, ss: `${L}${i + 1}`, ...(ultimo ? { cue: `${it.cue} Después del descanso, volvé a ${L}1.` } : { rest: 0, restLabel: `sin pausa → ${L}${i + 2}` }) };
  });
// En las semanas `weeks` del ciclo de 8 va `special`; en las demás, `normal`.
const segun = (slot, weeks, special, normal) => [
  ...special.map((it) => ({ ...it, variant: { slot, weeks, special: true } })),
  ...normal.map((it) => ({ ...it, variant: { slot, weeks, special: false } })),
];
const GIGANTE = [3, 4, 5, 6, 7];
const ALTERNADA = [4, 7];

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
    desc: 'Pliometría combinada, clean & jerk, trap bar, bulgarian, Nordic y Copenhagen.',
    note: 'Primero lo explosivo y el trap bar, solos y con descanso completo. Después, superseries de ejercicios que no compiten entre sí: hacé una serie de 1, pasá a 2, descansá y repetí.',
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
        cue: 'Velocidad y técnica antes que peso: si la barra se frena, bajá la carga. Semanas 1–3 con push press; desde la 4, jerk si el hombro está bien. Si molesta, hacé solo el clean.',
      },
      {
        id: 'trapbar',
        block: 'Trap bar',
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
        rest: 180,
        restLabel: '3 min',
        cue: 'RPE 6–8: dejar 2–3 reps en reserva. Va solo y con descanso completo: es el ejercicio que más importa del día, y exige piernas, agarre y tronco a la vez.',
      },
      {
        id: 'bss',
        block: 'Superserie A · Bulgarian + push ups',
        ss: 'A1',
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
        restLabel: '45 s → A2',
        cue: 'Carga por mancuerna; control y equilibrio.',
      },
      {
        id: 'pushups',
        block: 'Superserie A · Bulgarian + push ups',
        ss: 'A2',
        name: 'Push ups',
        track: 'reps',
        sets: W(3, 3, 3, 3, 3, 3, 3, 2),
        reps: W('10', '10', '12', '12', '12', '15', '15', '10'),
        load: 'Peso corporal (lastre si sobran reps)',
        rest: 90,
        restLabel: '90 s',
        cue: 'RPE 7: cuerpo en bloque, pecho al piso. Van entre series del bulgarian, así que no las lleves al fallo. Después del descanso, volvé a A1.',
      },
      {
        id: 'nordic',
        block: 'Superserie B · Nordic + pull ups',
        ss: 'B1',
        name: 'Nordic curl',
        track: 'reps',
        sets: W(2, 2, 3, 3, 3, 3, 3, 2),
        reps: W('4', '5', '4', '5', '5', '6', '6', '4'),
        load: 'Peso corporal (asistido con banda si hace falta)',
        rest: 0,
        restLabel: 'sin pausa → B2',
        cue: 'Bajada lo más lenta posible (3–5 s) y subí ayudándote con las manos. Reemplaza al peso muerto rumano: el trap bar ya cubre la bisagra pesada. Los primeros días da agujetas; por eso arranca con poco volumen.',
      },
      {
        id: 'pullups',
        block: 'Superserie B · Nordic + pull ups',
        ss: 'B2',
        name: 'Pull ups',
        track: 'load',
        unit: 'kg',
        sets: W(3, 3, 3, 3, 3, 3, 3, 2),
        reps: W('6', '6', '7', '7', '8', '8', '8', '5'),
        load: 'Peso corporal (anotá lastre en kg si usás)',
        rest: 120,
        restLabel: '2 min',
        cue: 'RPE 7, recorrido completo y sin balanceo. Si sobran reps, sumá lastre. Las semanas con 2 series de Nordic, la tercera de pull ups va sola. Después del descanso, volvé a B1.',
      },
      {
        id: 'copenhagen',
        block: 'Superserie C · Copenhagen + core',
        ss: 'C1',
        name: 'Copenhagen plank',
        track: 'time',
        sets: W(2, 2, 2, 2, 2, 3, 3, 2),
        work: W(20, 20, 25, 25, 30, 30, 30, 20),
        sides: 2,
        reps: W('20 s por lado', '20 s por lado', '25 s por lado', '25 s por lado', '30 s por lado', '30 s por lado', '30 s por lado', '20 s por lado'),
        load: 'Peso corporal',
        rest: 0,
        restLabel: 'sin pausa → C2',
        cue: 'Progresión conservadora: si molesta la ingle, apoyá la rodilla (palanca corta).',
      },
      {
        id: 'core_lun',
        block: 'Superserie C · Copenhagen + core',
        ss: 'C2',
        name: 'Dead bug + Pallof press',
        track: 'check',
        sets: W(2, 2, 2, 2, 2, 3, 3, 2),
        reps: '10 por lado / 12',
        load: 'Liviano',
        rest: 60,
        restLabel: '60 s',
        cue: 'Control anti-extensión y anti-rotación. Va al final, cuando ya no queda nada pesado que sostener con el tronco. Después del descanso, volvé a C1.',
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
  // ---------- Tenis técnico (cualquier bloque) ----------
  tecnico: {
    title: 'Tenis · clase técnica',
    short: 'Técnico',
    kind: 'tennis',
    day: 'mie',
    est: 90,
    desc: 'Clase o peloteo de baja a moderada intensidad, enfocado en técnica.',
    items: [
      {
        id: 'tecnico',
        block: 'Tenis',
        name: 'Clase técnica',
        track: 'session',
        sets: 1,
        minutes: 90,
        reps: '60–90 min',
        load: 'Intensidad baja a moderada',
        cue: 'Sin puntos ni desplazamientos al límite. Es el tenis que encaja al día siguiente de piernas pesadas. Anotá en las notas qué trabajaste.',
      },
    ],
  },

  // ---------- Bloque de hipertrofia ----------
  hip_a: {
    title: 'Hipertrofia inferior A · bilateral',
    short: 'Hipertrofia A',
    kind: 'gym',
    day: 'mie',
    intense: true,
    est: 65,
    desc: 'Sentadilla, peso muerto rumano, Nordic y goblet con talones elevados, con un complejo pliométrico corto.',
    note: 'Más volumen y más reps que en fuerza. El esfuerzo sube en olas: semanas 1–4 de RPE 7 a 8,5 y semanas 5–7 de 7,5 a 9 (sentadilla y rumano, nunca más de 8,5). Primero el complejo pliométrico, corto y fresco. La sentadilla y el rumano van solos, con descanso completo; la superserie y el core, al final.',
    items: [
      { id: 'cal_lun', block: 'Calentamiento', name: 'Bici + movilidad tobillo/cadera + activación glúteos', track: 'check', sets: 1, work: 600, reps: '10 min', load: 'Suave', rest: 0, restLabel: '—', cue: 'Preparar, no fatigar.' },
      {
        id: 'salto_h',
        block: 'Mantener la chispa',
        name: 'Complejo 1: pogo + frontal + lateral',
        track: 'distance',
        unit: 'cm',
        sets: 2,
        reps: '8 pogos + 2 frontales + 2 laterales por lado',
        load: 'Peso corporal',
        rest: 90,
        restLabel: '90 s',
        cue: 'Solo 2 series para no perder velocidad durante el bloque. Anotá el mejor salto frontal (cm).',
      },
      {
        id: 'sentadilla',
        block: 'Sentadilla',
        name: 'Sentadilla trasera',
        track: 'load',
        main: true,
        step: 2.5,
        unit: 'kg',
        sets: W(3, 3, 4, 4, 4, 4, 4, 2),
        reps: W('10', '10', '10', '10', '8', '8', '8', '8'),
        repsN: W(10, 10, 10, 10, 8, 8, 8, 8),
        load: W('RPE 7', 'RPE 7,5', 'RPE 8', 'RPE 8,5', 'RPE 7,5', 'RPE 8', 'RPE 8,5', '≈70% · descarga'),
        rest: 150,
        restLabel: '2–3 min',
        cue: 'Va sola y con descanso completo: con 8–10 reps pesadas, el tronco tiene que llegar fresco a cada serie. Antes, 2–3 series subiendo el peso (por ejemplo 8 reps con barra, 5 al 60%, 3 al 80%). Bajada controlada en 2–3 s, rodillas hacia adelante y profundidad cómoda para la rodilla. La semana 1 elegí una carga de RPE 7; después la app sugiere la siguiente.',
      },
      {
        id: 'rdl',
        block: 'Peso muerto rumano',
        name: 'Peso muerto rumano',
        track: 'load',
        main: true,
        step: 2.5,
        unit: 'kg',
        sets: W(3, 3, 3, 3, 4, 4, 4, 2),
        reps: '10',
        repsN: 10,
        kg: W(90, 90, 92.5, 95, 95, 97.5, 100, 75),
        load: W('90 kg', '90 kg', '92,5 kg', '95 kg', '95 kg', '97,5 kg', '100 kg', '≈75 kg'),
        rest: 120,
        restLabel: '2 min',
        cue: 'Va solo: agarre, espalda e isquios tienen que llegar frescos. Cadera atrás y barra pegada a las piernas, hasta sentir el estiramiento del isquio. RPE 7 a 8,5 según la semana, nunca más: la espalda manda.',
      },
      { id: 'nordic', block: 'Superserie A · Nordic + goblet con talones elevados', ss: 'A1', name: 'Nordic curl', track: 'reps', sets: W(2, 3, 3, 3, 3, 3, 3, 2), reps: W('5', '5', '5', '6', '6', '6', '6', '4'), load: 'Peso corporal (asistido con banda si hace falta)', rest: 0, restLabel: 'sin pausa → A2', cue: 'Bajada lo más lenta posible (3–5 s). Es el ejercicio que más agujetas deja: respetá la progresión.' },
      {
        id: 'goblet_talon',
        block: 'Superserie A · Nordic + goblet con talones elevados',
        ss: 'A2',
        name: 'Sentadilla goblet con talones elevados',
        track: 'load',
        unit: 'kg',
        sets: W(2, 2, 3, 3, 3, 3, 3, 2),
        reps: '12–15',
        repsN: 12,
        load: W('RPE 8', 'RPE 8', 'RPE 8,5', 'RPE 8,5', 'RPE 8,5', 'RPE 9', 'RPE 9', 'RPE 6 · descarga'),
        rest: 90,
        restLabel: '90 s',
        cue: 'Talones sobre un disco de 5–10 kg y la mancuerna pegada al pecho. Bajá en 3 s hasta abajo, con las rodillas hacia adelante. Cuádriceps después de isquios: no compiten. Después del descanso, volvé a A1.',
      },
      { id: 'core_lun', block: 'Core', name: 'Dead bug + Pallof press', track: 'check', sets: W(2, 2, 3, 3, 3, 3, 3, 2), reps: '10 por lado / 12', load: 'Liviano', rest: 45, restLabel: '45 s', cue: 'Control anti-extensión y anti-rotación. Al final, cuando ya no queda nada pesado que sostener con el tronco.' },
    ],
  },

  hip_b: {
    title: 'Hipertrofia inferior B · unilateral',
    short: 'Hipertrofia B',
    kind: 'gym',
    day: 'sab',
    intense: true,
    est: 60,
    desc: 'Bulgarian, step-up, hip thrust, curl femoral y Copenhagen, con un complejo pliométrico corto. Semanas 4 y 7: superserie alternada de cuádriceps.',
    note: 'Va el sábado, lejos de la clase del martes. Si el tenis del viernes te dejó cansado, sacá una serie por ejercicio. El trabajo a una pierna es el más parecido a la cancha. El bulgarian y el hip thrust van solos, con descanso completo. Las superseries juntan ejercicios que no compiten: step-up + Copenhagen en el mismo banco, y curl femoral + pull ups.',
    items: [
      { id: 'cal_lun', block: 'Calentamiento', name: 'Bici + movilidad tobillo/cadera + activación glúteos', track: 'check', sets: 1, work: 600, reps: '10 min', load: 'Suave', rest: 0, restLabel: '—', cue: 'Preparar, no fatigar.' },
      { id: 'plio2', block: 'Mantener la chispa', name: 'Complejo 2: lateral reactivo + frenada + aceleración', track: 'check', sets: 2, reps: '4 rebotes + 1 frenada + 5 m, por lado', load: 'Peso corporal', rest: 90, restLabel: '90 s', cue: 'Solo 2 series, con calidad. Rebotar, frenar, salir.' },
      {
        id: 'bss',
        block: 'Bulgarian split squat',
        name: 'Bulgarian split squat',
        track: 'load',
        main: true,
        step: 2.5,
        unit: 'kg c/u',
        sets: W(3, 3, 3, 4, 4, 4, 4, 2),
        reps: '10 por lado',
        repsN: 10,
        kg: W(17.5, 17.5, 17.5, 20, 20, 20, 22.5, 15),
        load: W('17,5 kg c/u', '17,5 kg c/u', '17,5 kg c/u', '20 kg c/u', '20 kg c/u', '20 kg c/u', '22,5 kg c/u', '15 kg c/u'),
        rest: 120,
        restLabel: '2 min',
        cue: 'Va solo: es el principal del día y las mancuernas cansan el agarre. Más reps y menos peso que en fuerza. Bajada en 2 s. Hacé las dos piernas y después descansá. La última serie puede llegar a RPE 8–9 (1–2 reps en reserva).',
      },
      ...segun(
        'cuadriceps',
        ALTERNADA,
        [
          ...seguidos('Superserie alternada · Cuádriceps (rack)', 'C', [
            { id: 'alt_frontal', name: 'Sentadilla frontal', sets: 4, reps: '5', repsN: 5, load: 'RPE 7 · un peso con el que harías 8', cue: 'Topes del rack puestos. Arrancá con cerca del 65% de lo que usás en la trasera. Si el tronco se va hacia adelante, terminó: no hagas más vueltas.' },
            { id: 'alt_spanish', name: 'Spanish squat con banda', track: 'reps', sets: 4, reps: '25–30', load: 'RPE 8 · sin peso', rest: 60, restLabel: '60 s', cue: 'Banda gruesa atada al rack, detrás de las rodillas. Tibias verticales, tronco derecho, sin parar.' },
          ]),
          { id: 'copenhagen', block: 'Aductores', name: 'Copenhagen plank', track: 'time', sets: W(2, 2, 3, 3, 3, 3, 3, 2), work: W(20, 25, 25, 30, 30, 30, 30, 20), sides: 2, reps: W('20 s por lado', '25 s por lado', '25 s por lado', '30 s por lado', '30 s por lado', '30 s por lado', '30 s por lado', '20 s por lado'), load: 'Peso corporal', rest: 45, restLabel: '45 s', cue: 'Si molesta la ingle, apoyá la rodilla.' },
        ],
        [
          {
            id: 'stepup',
            block: 'Superserie A · Step-up + Copenhagen (banco)',
            ss: 'A1',
            name: 'Step-up alto con mancuernas',
            track: 'load',
            main: true,
            step: 2.5,
            unit: 'kg c/u',
            sets: W(3, 3, 3, 3, 3, 3, 3, 2),
            reps: '10 por lado',
            repsN: 10,
            load: W('RPE 7', 'RPE 7,5', 'RPE 8', 'RPE 8,5', 'RPE 8', 'RPE 8,5', 'RPE 9', '≈70% · descarga'),
            rest: 0,
            restLabel: 'sin pausa → A2',
            cue: 'Banco a la altura de la rodilla. Subí empujando con la pierna de arriba, sin impulsarte con la de abajo, y bajá en 2 s.',
          },
          { id: 'copenhagen', block: 'Superserie A · Step-up + Copenhagen (banco)', ss: 'A2', name: 'Copenhagen plank', track: 'time', sets: W(2, 2, 3, 3, 3, 3, 3, 2), work: W(20, 25, 25, 30, 30, 30, 30, 20), sides: 2, reps: W('20 s por lado', '25 s por lado', '25 s por lado', '30 s por lado', '30 s por lado', '30 s por lado', '30 s por lado', '20 s por lado'), load: 'Peso corporal', rest: 75, restLabel: '75 s', cue: 'En el mismo banco del step-up. Si molesta la ingle, apoyá la rodilla. Después del descanso, volvé a A1.' },
        ]
      ),
      {
        id: 'hipthrust',
        block: 'Hip thrust',
        name: 'Hip thrust con barra',
        track: 'load',
        main: true,
        step: 5,
        unit: 'kg',
        sets: W(3, 3, 3, 3, 3, 3, 3, 2),
        reps: '12',
        repsN: 12,
        load: W('RPE 7', 'RPE 7,5', 'RPE 8', 'RPE 8,5', 'RPE 8', 'RPE 8,5', 'RPE 9', '≈70% · descarga'),
        rest: 120,
        restLabel: '2 min',
        cue: 'Va solo, con descanso completo, para llegar fresco al RPE alto. Espalda alta en el banco, mentón al pecho. Pausa de 1 s arriba apretando glúteos, sin arquear la lumbar.',
      },
      {
        id: 'curl_fem',
        block: 'Superserie B · Curl femoral + pull ups',
        ss: 'B1',
        name: 'Curl femoral',
        track: 'load',
        unit: 'kg',
        sets: W(3, 3, 3, 3, 4, 4, 4, 2),
        reps: '10–15',
        repsN: 10,
        load: W('RPE 8', 'RPE 8', 'RPE 8,5', 'RPE 8,5', 'RPE 8,5', 'RPE 9', 'RPE 9', 'RPE 6 · descarga'),
        rest: 0,
        restLabel: 'sin pausa → B2',
        cue: 'Sentado en máquina si tu gimnasio la tiene. Si no: con fitball o deslizadores, o acostado en el banco con una mancuerna entre los pies y las puntas estiradas, para que no ayuden los gemelos. Bajá en 3 s.',
      },
      { id: 'pullups', block: 'Superserie B · Curl femoral + pull ups', ss: 'B2', name: 'Pull ups', track: 'load', unit: 'kg', sets: W(3, 3, 3, 3, 4, 4, 4, 2), reps: W('6', '6', '7', '7', '8', '8', '8', '5'), load: 'Peso corporal (anotá lastre en kg si usás)', rest: 90, restLabel: '90 s', cue: 'RPE 7, sin balanceo. Isquios y dorsales no compiten, y el curl no usa el agarre. Después del descanso, volvé a B1.' },
    ],
  },

  // ---------- Bloque de mantenimiento (temporada de torneos) ----------
  mant: {
    title: 'Fuerza de mantenimiento',
    short: 'Mantenimiento',
    kind: 'gym',
    day: 'mar',
    intense: true,
    est: 45,
    desc: 'Poco volumen y cargas altas: sostener fuerza y potencia sin llegar cansado a los partidos.',
    note: 'Pocas series, pesadas y rápidas, lejos del fallo. Dejá 48 h (ideal 72 h) antes de un partido de torneo. Si la semana viene cargada de tenis, hacé solo el trap bar, la superserie B y el Copenhagen.',
    items: [
      { id: 'cal_lun', block: 'Calentamiento', name: 'Bici + movilidad tobillo/cadera + activación glúteos', track: 'check', sets: 1, work: 480, reps: '8 min', load: 'Suave', rest: 0, restLabel: '—', cue: 'Preparar, no fatigar.' },
      { id: 'salto_h', block: 'Potencia', name: 'Complejo 1: pogo + frontal + lateral', track: 'distance', unit: 'cm', sets: 2, reps: '8 pogos + 2 frontales + 2 laterales por lado', load: 'Peso corporal', rest: 90, restLabel: '90 s', cue: 'Corto y explosivo. Anotá el mejor salto frontal (cm).' },
      { id: 'trapbar', block: 'Trap bar', name: 'Trap bar deadlift', track: 'load', main: true, step: 5, unit: 'kg', sets: 2, reps: '3', repsN: 3, load: 'RPE 7 · cerca de tu carga de 5 reps', rest: 150, restLabel: '2–3 min', cue: 'Pocas reps, rápidas y con técnica impecable. Va solo y con descanso completo.' },
      { id: 'bss', block: 'Superserie A · Bulgarian + landmine press', ss: 'A1', name: 'Bulgarian split squat', track: 'load', main: true, step: 2.5, unit: 'kg c/u', sets: 2, reps: '5 por lado', repsN: 5, load: 'RPE 7', rest: 45, restLabel: '45 s → A2', cue: 'Carga por mancuerna; control y equilibrio.' },
      { id: 'landmine', block: 'Superserie A · Bulgarian + landmine press', ss: 'A2', name: 'Landmine press a un brazo', track: 'load', main: true, step: 2.5, unit: 'kg', sets: 2, reps: '6 por lado', repsN: 6, load: 'RPE 7', rest: 90, restLabel: '90 s', cue: 'Empuje en diagonal, amable con el hombro. Piernas y empuje no compiten. Después del descanso, volvé a A1.' },
      { id: 'nordic', block: 'Superserie B · Nordic + pull ups', ss: 'B1', name: 'Nordic curl', track: 'reps', sets: 2, reps: '4', load: 'Peso corporal', rest: 0, restLabel: 'sin pausa → B2', cue: 'Dosis mínima para mantener la protección del isquio.' },
      { id: 'pullups', block: 'Superserie B · Nordic + pull ups', ss: 'B2', name: 'Pull ups', track: 'load', unit: 'kg', sets: 2, reps: '5', load: 'Peso corporal (anotá lastre en kg si usás)', rest: 120, restLabel: '2 min', cue: 'RPE 7. Después del descanso, volvé a B1.' },
      { id: 'copenhagen', block: 'Aductores', name: 'Copenhagen plank', track: 'time', sets: 2, work: 25, sides: 2, reps: '25 s por lado', load: 'Peso corporal', rest: 45, restLabel: '45 s', cue: 'Si molesta la ingle, apoyá la rodilla.' },
    ],
  },

  // ---------- Bloque de transición / descarga ----------
  circuito: {
    title: 'Gimnasio liviano (transición)',
    short: 'Liviano',
    kind: 'recovery',
    day: 'mie',
    est: 35,
    desc: 'Circuito suave de cuerpo completo para moverse sin acumular fatiga.',
    note: 'Dos vueltas a RPE 5–6. La idea es recuperar: terminás con ganas de hacer más.',
    items: [
      { id: 'goblet', block: 'Circuito', name: 'Sentadilla goblet', track: 'reps', sets: 2, reps: '10', load: 'Mancuerna moderada', rest: 0, restLabel: 'sin pausa', cue: 'Movimiento limpio, sin buscar peso.' },
      { id: 'pushups', block: 'Circuito', name: 'Push ups', track: 'reps', sets: 2, reps: '10', load: 'Peso corporal', rest: 0, restLabel: 'sin pausa', cue: 'Lejos del fallo.' },
      { id: 'remo_mb', block: 'Circuito', name: 'Remo con mancuerna a un brazo', track: 'load', unit: 'kg', sets: 2, reps: '10 por lado', load: 'Liviano', rest: 0, restLabel: 'sin pausa', cue: 'Control escapular.' },
      { id: 'core_mie', block: 'Circuito', name: 'Pallof press con banda + farmer walk + side plank', track: 'check', sets: 2, reps: '12/lado + 30 m + 30 s/lado', load: 'Moderado', rest: 90, restLabel: '90 s', cue: 'Al terminar, descansá y hacé la segunda vuelta.' },
    ],
  },

};

// ---------- Tren superior del bloque de hipertrofia ----------
// Comparte ejercicios con otros workouts (mismo id, mismo historial). Los de la serie gigante y la superserie
// alternada llevan id propio: se hacen con fatiga y no tienen que mezclarse con la sugerencia de carga normal.
const de = (sid, id, cambios = {}) => {
  const { ss, ...it } = SESSIONS[sid].items.find((x) => x.id === id);
  return { ...it, ...cambios };
};
const S_GIG = W(2, 2, 2, 2, 2, 3, 3, 2);
SESSIONS.hip_sup = {
  title: 'Hipertrofia superior · hombros y espalda',
  short: 'Hipertrofia sup.',
  kind: 'gym',
  day: 'lun',
  est: 60,
  desc: 'Hombros (en serie gigante de la semana 3 a la 7), chin ups, landmine press + remo y push ups + face pull. Semanas 4 y 7: superserie alternada de espalda.',
  note: 'Va el lunes, lo más lejos posible del tenis del viernes. Si el hombro está cargado o molesta, hacé los hombros de la semana 1 en lugar de la serie gigante, y en la clase del martes sacá menos.',
  items: [
    { ...de('superior', 'medball'), ss: 'P1' },
    { ...de('superior', 'banda'), ss: 'P2' },
    ...segun(
      'hombros',
      GIGANTE,
      seguidos('Serie gigante · Hombros', 'G', [
        { id: 'gig_press', name: 'Barbell shoulder press', sets: S_GIG, reps: '6–8', repsN: 6, load: 'RPE 7', cue: 'De pie y estricto, sin piernas. Pará con 3 reps en reserva: faltan tres ejercicios. Solo sin dolor.' },
        { id: 'gig_push', name: 'BB push press', sets: S_GIG, reps: '4–6', repsN: 4, load: 'RPE 8 · la misma barra', cue: 'Sin soltar la barra: ahora ayudan las piernas. Cortá cuando la barra se frene.' },
        { id: 'gig_highpull', name: 'BB high pull', sets: S_GIG, reps: '6–8', repsN: 6, load: 'RPE 7–8 · la misma barra', cue: 'Desde colgado, agarre más ancho que los hombros. La fuerza sale de la cadera; los codos suben hasta la altura del hombro, no más. Si molesta, cambialo por face pull.' },
        { id: 'gig_lateral', name: 'Dumbbell lateral raise', unit: 'kg c/u', sets: S_GIG, reps: '12–15', repsN: 12, load: 'RPE 8', rest: 150, restLabel: '2–3 min', cue: 'Livianos, sin impulso y hasta la altura del hombro. La tercera vuelta (semanas 6 y 7), solo si no hubo molestias ni en el gimnasio ni en el saque.' },
      ]),
      [
        de('superior', 'pushpress', { block: 'Hombros', rest: 120, restLabel: '2 min' }),
        { id: 'lateral', block: 'Hombros', name: 'Vuelos laterales con mancuernas', track: 'load', unit: 'kg c/u', sets: W(3, 3, 3, 3, 3, 3, 3, 2), reps: '12–15', repsN: 12, load: W('RPE 8', 'RPE 8', 'RPE 8', 'RPE 8', 'RPE 8', 'RPE 8', 'RPE 8', 'RPE 6 · descarga'), rest: 60, restLabel: '60 s', cue: 'Hasta la altura del hombro, bajando en 2 s y sin impulso.' },
      ]
    ),
    ...segun(
      'espalda',
      ALTERNADA,
      seguidos('Superserie alternada · Espalda (rack)', 'E', [
        { id: 'alt_chin', name: 'Chin ups', sets: 4, reps: '5', repsN: 5, load: 'RPE 7 · con lastre si te sobran reps', cue: 'Tienen que quedarte 3 reps. Si hacés menos de 8 seguidas, usá banda. Si no salen las 5, terminá ahí.' },
        { id: 'alt_pulldown', name: 'Pulldown con banda, brazos estirados', track: 'reps', sets: 4, reps: '25–30', load: 'RPE 8 · banda liviana', rest: 60, restLabel: '60 s', cue: 'Banda en la barra del rack. De la altura de la cara a los muslos, sin parar y sin doblar los codos.' },
      ]),
      [de('superior', 'chinups', { block: 'Espalda', rest: 120, restLabel: '2 min', cue: 'RPE 7–8, recorrido completo y sin balanceo. Si sobran reps, sumá lastre.' })]
    ),
    { ...de('superior', 'landmine', { block: 'Superserie A · Landmine press + remo con mancuerna', restLabel: '45 s → A2' }), ss: 'A1' },
    { ...de('superior', 'remo_mb', { block: 'Superserie A · Landmine press + remo con mancuerna', cue: 'Mano y rodilla apoyadas en un banco, espalda plana. Sin girar el tronco. Después del descanso, volvé a A1.' }), ss: 'A2' },
    { ...de('inferior', 'pushups', { block: 'Superserie B · Push ups + face pull', rest: 0, restLabel: 'sin pausa → B2', cue: 'RPE 8, con las escápulas libres. Si molesta el hombro, manos elevadas.' }), ss: 'B1' },
    { ...de('superior', 'facepull', { block: 'Superserie B · Push ups + face pull', cue: 'Banda a la altura de la cara, codos altos. Después del descanso, volvé a B1.' }), ss: 'B2' },
  ],
};

// Orden de todos los workouts (para ordenar listas).
export const SESSION_ORDER = ['inferior', 'hip_a', 'mant', 'tenis', 'tecnico', 'superior', 'hip_sup', 'hip_b', 'circuito', 'recup', 'partido', 'cardio'];

// ---------- Bloques del año ----------
// Cada bloque tiene sus workouts y sus metas semanales. Los ejercicios con progresión usan arrays de 8
// valores; el último es la descarga (ver wv). La temporada es una lista de bloques seguidos (store.js).
export const BLOCK_TYPES = {
  hipertrofia: {
    name: 'Hipertrofia',
    short: 'Hipertrofia',
    color: '#c58cff',
    weeks: 8,
    suggest: '6–8 semanas; la 8 es de descarga.',
    deload: true,
    desc: 'Masa muscular: dos días de piernas y uno de hombros y espalda, alrededor de la clase del martes y el tenis del viernes.',
    sessions: ['hip_sup', 'tecnico', 'hip_a', 'tenis', 'hip_b', 'partido', 'recup'],
    days: { tecnico: 'mar', tenis: 'vie' }, // día sugerido, si en este bloque es otro
    targets: [
      { key: 'inferior', label: 'Tren inferior', sids: ['hip_a', 'hip_b'], n: 2 },
      { key: 'superior', label: 'Tren superior', sids: ['hip_sup', 'superior'], n: 1 },
      { key: 'tecnico', label: 'Tenis técnico', sids: ['tecnico'], n: 1 },
      { key: 'tenis', label: 'Tenis intenso', sids: ['tenis', 'partido'], n: 1 },
    ],
    tips: [
      'Lunes tren superior, martes clase, miércoles piernas A, viernes tenis y sábado piernas B. Jueves y domingo, libres o bici suave. Así quedan 48 h entre piernas A y el tenis del viernes, y 72 h entre piernas B y la clase.',
      'Semanas 3 a 7: serie gigante de hombros. Semanas 4 y 7: superseries alternadas de espalda y de cuádriceps. Si llegás muy cansado, son lo primero que se saca.',
      'Las 2 primeras semanas dan agujetas fuertes: si llegás muy cargado, sacá una serie por ejercicio.',
      'Sin 4×4 en este bloque: con dos días de piernas y dos de tenis ya hay bastante. Si querés hacer uno, está en "Otros workouts".',
      'Esfuerzo en olas: semanas 1–4 de RPE 7 a 8,5 y semanas 5–7 de 7,5 a 9; la 8 es descarga. Sentadilla y rumano nunca pasan de 8,5.',
      'Para crecer: proteína 1,6–2,2 g por kilo por día, en comidas de 30–40 g; creatina 3–5 g por día; un superávit chico (a esta edad se gana grasa más fácil que músculo) y 7–9 h de sueño.',
    ],
  },
  fuerza: {
    name: 'Fuerza y potencia',
    short: 'Fuerza',
    color: '#d6f23d',
    weeks: 8,
    suggest: '8 semanas; la 8 es de descarga.',
    deload: true,
    desc: 'El plan de 8 semanas: pliometría, clean & jerk, trap bar y superseries, con 4×4.',
    sessions: ['inferior', 'tenis', 'tecnico', 'superior', 'recup', 'partido', 'cardio'],
    targets: [
      { key: 'inferior', label: 'Tren inferior', sids: ['inferior'], n: 1 },
      { key: 'superior', label: 'Tren superior', sids: ['superior'], n: 1 },
      { key: 'tenis', label: 'Tenis', sids: ['tenis', 'tecnico', 'partido'], n: 2 },
      { key: 'cardio', label: '4×4', sids: ['cardio'], n: 1 },
    ],
    tips: ['Convierte la masa del bloque de hipertrofia en fuerza y velocidad. Ideal antes de la temporada de torneos.'],
  },
  mantenimiento: {
    name: 'Mantenimiento en torneos',
    short: 'Torneos',
    color: '#f2a23d',
    weeks: 8,
    suggest: 'Mientras duren los torneos.',
    deload: false,
    desc: 'Prioridad cancha: una sesión corta y pesada por semana para no perder lo ganado.',
    sessions: ['mant', 'tenis', 'tecnico', 'partido', 'superior', 'recup', 'cardio'],
    targets: [
      { key: 'mant', label: 'Fuerza', sids: ['mant'], n: 1 },
      { key: 'tenis', label: 'Tenis y partidos', sids: ['tenis', 'tecnico', 'partido'], n: 3 },
    ],
    tips: [
      'La sesión de fuerza va lejos del partido: 72 h antes si podés, o el día después de un partido.',
      'Semana sin torneo: podés sumar el tren superior o una segunda de mantenimiento.',
    ],
  },
  transicion: {
    name: 'Transición / descarga',
    short: 'Transición',
    color: '#5ec8f2',
    weeks: 1,
    suggest: '1–2 semanas, entre bloques.',
    deload: false,
    desc: 'Una o dos semanas suaves entre bloques: recuperar y llegar fresco al siguiente.',
    sessions: ['circuito', 'recup', 'tecnico', 'tenis', 'partido'],
    targets: [
      { key: 'suave', label: 'Liviano o bici', sids: ['circuito', 'recup'], n: 2 },
      { key: 'tenis', label: 'Tenis', sids: ['tenis', 'tecnico', 'partido'], n: 1 },
    ],
    tips: ['Nada pesado ni al fallo. Si algo molesta (hombro, tendones), es la semana para consultarlo.'],
  },
};
export const BLOCK_ORDER = ['hipertrofia', 'fuerza', 'mantenimiento', 'transicion'];
export const DEFAULT_BLOCK = 'fuerza';

// Año sugerido, empezando a mediados de diciembre (pocos torneos hasta mediados de febrero): 52 semanas.
export const SEASON_TEMPLATE = [
  { type: 'hipertrofia', weeks: 8 },
  { type: 'fuerza', weeks: 8 },
  { type: 'mantenimiento', weeks: 12 },
  { type: 'transicion', weeks: 1 },
  { type: 'fuerza', weeks: 8 },
  { type: 'mantenimiento', weeks: 13 },
  { type: 'transicion', weeks: 2 },
];

// Compatibilidad: metas del plan de 8 semanas original.
export const TARGETS = BLOCK_TYPES.fuerza.targets;

// Semana de descarga: cada `weeks` semanas (8) en hipertrofia y fuerza. Sin bloque, la 8 (plan original).
export const isDeload = (blk, week) => {
  const t = blk ? BLOCK_TYPES[blk.type] : { deload: true, weeks: WEEKS };
  return !!(t?.deload && week >= 1 && week % (t.weeks || WEEKS) === 0);
};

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
  gemelo: 'Elevación de gemelos a una pierna',
  soleo: 'Sóleo: elevación de talones con rodilla flexionada',
  bench: 'Bench press',
  pulldown: 'Front lat pulldown en cable',
  remo: 'Remo con pecho apoyado',
};

export const MAIN_LIFTS = ['trapbar', 'oly', 'bss', 'pushpress', 'landmine', 'remo_mb'];

// Ejercicios principales de un tipo de bloque, en el orden de sus workouts.
export function mainLiftsOf(type) {
  const out = [];
  for (const sid of BLOCK_TYPES[type].sessions) for (const it of SESSIONS[sid].items) if (it.main && !out.some((x) => x.id === it.id)) out.push({ id: it.id, sid });
  return out;
}

// Valor de un campo para una semana. Los arrays tienen 8 valores y el último es la descarga.
// Los bloques no tienen largo fijo: duran hasta que los terminás. La semana 1..7 avanza por los valores
// 1..7; después se queda en la 7 (la carga la sigue marcando el RPE). En bloques con descarga, cada
// `weeks` semanas del tipo (8) toca una semana de descarga. blk = { type } del bloque.
export function wv(value, week, blk = null) {
  if (!Array.isArray(value)) return value;
  const n = value.length;
  const w = Math.max(week || 1, 1);
  if (isDeload(blk, w)) return value[n - 1];
  return value[Math.min(w, n - 1) - 1];
}

// Ítem resuelto para una semana: todos los campos por semana pasan a valores simples.
export function resolveItem(item, week, blk = null) {
  const out = {};
  for (const [k, v] of Object.entries(item)) out[k] = wv(v, week, blk);
  return out;
}

// Con un registro, si ya hay algo anotado en una de las variantes, se muestra esa aunque la semana cambie
// (por mover la fecha, corregir el inicio del bloque o venir de una versión anterior del plan).
export function sessionFor(sid, week, blk = null, log = null) {
  const s = SESSIONS[sid];
  const enCiclo = ((Math.max(week || 1, 1) - 1) % WEEKS) + 1;
  const used = (id) => !!log?.entries?.[id]?.sets?.some((x) => x.done || x.kg || x.reps);
  const elegida = {};
  for (const { variant } of s.items) {
    if (!variant || variant.slot in elegida) continue;
    const ids = (sp) => s.items.filter((x) => x.variant?.slot === variant.slot && x.variant.special === sp).map((x) => x.id);
    const hecho = (sp) => ids(sp).some((id) => !ids(!sp).includes(id) && used(id));
    const toca = variant.weeks.includes(enCiclo);
    elegida[variant.slot] = !hecho(toca) && hecho(!toca) ? !toca : toca;
  }
  return { ...s, items: s.items.filter((it) => !it.variant || it.variant.special === elegida[it.variant.slot]).map((it) => resolveItem(it, week, blk)) };
}

// Workout que contiene un ejercicio (el primero, si está en varios).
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
  ['Bloques', 'Elegís qué bloque hacer y desde qué día (Plan → Bloques). Dura hasta que lo termines o empieces otro. Orden sugerido para el año: hipertrofia (6–8 semanas, cuando hay pocos torneos) → fuerza y potencia (8) → mantenimiento durante los torneos, con 1–2 semanas de transición entre medio.'],
  ['Semanas dentro de un bloque', 'Se cuentan desde el día en que lo empezaste. En hipertrofia y fuerza la semana 8 es de descarga. Si seguís más allá, se mantiene la estructura de la semana 7, la carga la sigue sugiriendo el RPE y la descarga vuelve cada 8 semanas.'],
  ['Hipertrofia', 'Un día de hombros y espalda, y dos sesiones de piernas (A bilateral, B unilateral) con 8–15 reps. Cada sesión tiene un ejercicio de cadera y uno de rodilla para los isquios. El esfuerzo sube en olas de RPE 7 a 9, sin llegar al fallo. Uno de los tenis pasa a clase técnica. Mantené 2 series de pliometría para no perder velocidad.'],
  ['Torneos', 'Una sesión de fuerza corta y pesada por semana, lejos del partido (ideal 72 h). Si llegás cargado, recortá el gimnasio, no el tenis.'],
  ['Distribución semanal', 'Las metas por semana dependen del bloque (se ven arriba de cada semana). En fuerza y potencia: 1 tren inferior, 1 tren superior, 2 de tenis y 1 de 4×4, más una recuperación opcional. Elegís libremente qué hacer cada día: podés hacer dos o más en un día, o repetir un workout en la semana.'],
  ['Cómo ordenarlos', 'Son intensos el tren inferior, el tenis y el 4×4. Evitá 3 días intensos seguidos (la app te avisa). Si hacés dos en un día, conviene tenis primero y gimnasio después, con varias horas en el medio, o sumar al tenis el tren superior en vez del inferior. Si repetís tren inferior o superior, dejá 48 h entre uno y otro. Guardá al menos un día de descanso completo.'],
  ['RPE / RIR', 'RPE 6 ≈ 4 repeticiones en reserva; RPE 7 ≈ 3; RPE 8 ≈ 2. Evitar el fallo muscular durante este bloque.'],
  ['Sugerencia de carga', 'La tabla es la meta. La app mira la última vez que hiciste cada ejercicio principal: si completaste todo con RPE ≤ 7, sugiere subir (trap bar +5 kg, el resto +2,5 kg); con RPE 8, repetir; con RPE ≥ 9, reps incompletas o dolor ≥ 4, bajar ≈5%. Si la última vez fue en la misma semana, sugiere repetir la carga y no subir dos veces.'],
  ['4×4 después de un día intenso', 'El 4×4 se hace solo si recuperaste bien de la sesión intensa anterior. Si estás fatigado, reemplazalo por 30–40 min de zona 2 suave o descanso.'],
  ['Norwegian 4×4', 'Calentamiento 10 min; intervalos fuertes pero controlados (RPE 8–9, ≈85–95% FC máx), con 3 min suaves entre ellos; vuelta a la calma 5 min. No es un sprint máximo.'],
  ['Activación antes del tenis', 'Antes de entrenar o jugar, 8–10 min de movilidad, split-step, desplazamientos laterales y 3–4 aceleraciones cortas.'],
  ['Superseries', 'El ejercicio que manda en cada día va solo, con 2–3 min de descanso: clean & jerk, trap bar, sentadilla, rumano y, en hipertrofia B, bulgarian y hip thrust. Las superseries juntan ejercicios que no compiten: ni los mismos músculos, ni el agarre, ni el tronco que sostiene la carga. En el tren superior se combinan empuje y tirón, que mantienen el rendimiento de los dos.'],
  ['Serie gigante de hombros', 'En hipertrofia, semanas 3 a 7: barbell shoulder press, push press, high pull y dumbbell lateral raise sin descansar; después, 2–3 min de pausa. Son 2 vueltas, y 3 en las semanas 6 y 7 solo si el hombro no molestó. Los tres primeros van con la misma barra, sin cambiar discos: el peso lo define el shoulder press. Dejá las mancuernas al lado. Si aparece dolor, se corta ese día; si se repite, consultá al kinesiólogo antes de seguir.'],
  ['Superseries alternadas', 'En hipertrofia, semanas 4 y 7: 5 reps pesadas y 25–30 muy livianas del mismo músculo, 4 vueltas con 1 minuto entre ellas. Una es de espalda (chin ups + pulldown con banda) y otra de cuádriceps (sentadilla frontal + Spanish squat). Son duras: si llegás cansado o dolorido, hacé 2 o 3 vueltas. Si tu gimnasio tiene prensa y extensión de cuádriceps, son buenas alternativas: están en ⇄.'],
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
  ['Hipertrofia con serie gigante y superseries alternadas', 'Nuevo tren superior del bloque, con serie gigante de hombros (semanas 3 a 7). En las semanas 4 y 7 se suman superseries alternadas de espalda y de cuádriceps. La semana se ordena alrededor de la clase del martes y el tenis del viernes, sin 4×4. Las piernas del lunes pasan al miércoles y las del jueves, al sábado.'],
  ['Superseries con criterio', 'Trap bar, sentadilla, rumano, bulgarian (hipertrofia B) y hip thrust van solos y con descanso completo. Las superseries quedan para ejercicios que no compiten: bulgarian + push ups y Nordic + pull ups en fuerza, Nordic + goblet y step-up + Copenhagen en hipertrofia, curl femoral + pull ups en el día B. El core va al final. Las sesiones duran casi lo mismo.'],
  ['Cambiar un ejercicio en el momento', 'Botón ⇄ en cada ejercicio: elegís el motivo (dolor, fatiga o equipo) y una alternativa, escribís otro o lo salteás. Los cambios de equipo se pueden recordar para las próximas veces. Lo hecho con un cambio no se mezcla con la progresión del ejercicio original.'],
  ['Hipertrofia: más isquios y cuádriceps', 'Curl femoral en el día B (isquios dos veces por semana) y goblet con talones elevados en el día A. El esfuerzo sube en olas de RPE 7 a 9. Basado en la evidencia actual y en artículos de T-Nation.'],
  ['Bloques a tu ritmo', 'Elegís cuándo empieza cada bloque y lo terminás cuando decidas. En Plan → Bloques ves cada tipo con sus workouts antes de empezarlo.'],
  ['Bloques del año', 'La temporada se arma con bloques: hipertrofia inferior, fuerza y potencia, mantenimiento en torneos y transición. Cada uno tiene sus workouts y sus metas semanales. Se editan en Ajustes → Temporada.'],
  ['Tenis técnico', 'Nuevo workout de tenis de baja intensidad, para el día después de piernas pesadas. Cuenta para las metas de tenis.'],
  ['Tren superior sin bench ni poleas', 'El bench press sale por dolor de hombro y entra el landmine press a un brazo. Cada superserie se hace en un solo lugar: push press + chin ups en el rack, landmine + remo con mancuerna, dips + face pull con banda en las paralelas.'],
  ['Workouts libres', 'Elegís qué hacer cada día: dos o más por día, o el mismo varias veces en la semana. Cada registro usa las cargas de la semana en que entrenás.'],
  ['Tenis: entrenamiento y partido', 'El entrenamiento registra minutos, esfuerzo y notas, sin detalle de drills. El partido suma el resultado.'],
  ['Pliometría combinada', 'Dos complejos en lugar de saltos sueltos: pogo + frontal + lateral, y lateral reactivo + frenada + aceleración. Más parecido a moverse en la cancha.'],
  ['Clean & jerk', 'Movimiento olímpico en el día de tren inferior, después de la pliometría. Para hacerle lugar, el trap bar y los push ups pasan de 4 a 3 series.'],
  ['Info en cada ejercicio', 'El botón ⓘ explica por qué está en el plan, qué buscamos y cómo hacerlo.'],
  ['Nordic curl en lugar de peso muerto rumano', 'El trap bar queda como única bisagra pesada, y el Nordic trabaja los isquios en excéntrico para prevenir desgarros.'],
  ['Balón medicinal rotacional', 'Potencia de rotación para el golpe, a la altura de la cadera. Solo si el hombro está sin dolor.'],
  ['Fuerza de empuje y superseries', 'Push press, landmine press y fondos en el tren superior; push ups y pull ups en el inferior. Los accesorios van en superseries para acortar las sesiones.'],
  ['Sin trabajo directo de gemelos', 'Los gemelos y el sóleo ya son grandes en proporción y se cargan en la pliometría y el tenis, así que no tienen ejercicios propios. El Copenhagen progresa de 20 a 30 s.'],
  ['Progresión guiada por RPE', 'La tabla queda como meta y la app sugiere la próxima carga según el RPE que registres.'],
];

// Valores de referencia informados al armar el plan.
export const BASELINE = { trapbar: 140, bss: 25, remo: 75, pulldown: 45, rdl: 120, press: 20 };
