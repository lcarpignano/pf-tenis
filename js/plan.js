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

// Activación antes del tenis (lo que antes era el sábado opcional de agilidad).
const ACTIVACION = [
  {
    id: 'act_split',
    block: 'Activación pre-tenis',
    name: 'Split-step de reacción',
    track: 'time',
    sets: 3,
    work: 15,
    reps: '15 s',
    load: 'Peso corporal',
    rest: 30,
    restLabel: '30 s',
    cue: 'Split-step y primer paso explosivo ante un estímulo visual o de voz (podés usar SplitStep). Calidad, no volumen.',
  },
  {
    id: 'act_lateral',
    block: 'Activación pre-tenis',
    name: 'Desplazamientos laterales + frenada',
    track: 'time',
    sets: 2,
    work: 10,
    reps: '10 s + 5 m',
    load: 'Peso corporal',
    rest: 45,
    restLabel: '45 s',
    cue: '10 s de desplazamiento lateral y aceleración de 5 m con frenada controlada.',
  },
  {
    id: 'act_red',
    block: 'Activación pre-tenis',
    name: 'Aproximación a la red y recuperación',
    track: 'check',
    sets: 2,
    reps: '1 repetición',
    load: 'Peso corporal',
    rest: 45,
    restLabel: '45 s',
    cue: 'Técnica fluida, sin dolor.',
  },
];

const TENIS = {
  id: 'tenis',
  block: 'Tenis',
  name: 'Tenis alta intensidad',
  track: 'session',
  sets: 1,
  minutes: 90,
  reps: '90 min',
  load: '—',
  cue: 'Registrá el esfuerzo de la sesión (RPE) y cómo terminaste.',
};

// Sesiones de cada semana. No están atadas a un día: `day` es solo el día sugerido.
// Cada sesión se registra en la fecha real en que entrenás.
export const SESSIONS = {
  inferior: {
    title: 'Fuerza tren inferior + potencia',
    short: 'Tren inferior',
    kind: 'gym',
    day: 'lun',
    intense: true,
    est: 70,
    note: 'Accesorios en superseries: hacé una serie de 1, pasá sin pausa a 2, descansá y repetí.',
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
        id: 'pogo',
        block: 'Potencia',
        name: 'Pogo jumps (saltos de tobillo)',
        track: 'check',
        sets: 2,
        reps: W('10', '10', '15', '15', '15', '15', '15', '10'),
        load: 'Peso corporal',
        rest: 45,
        restLabel: '45 s',
        cue: 'Rebotes cortos y rígidos de tobillo, mínimo tiempo de contacto. Es la base elástica del split-step.',
        isNew: true,
      },
      {
        id: 'salto_h',
        block: 'Potencia',
        name: 'Saltos horizontales',
        track: 'distance',
        unit: 'cm',
        sets: 3,
        reps: '3 reps',
        load: 'Peso corporal',
        rest: 90,
        restLabel: '60–90 s',
        cue: 'Máxima calidad; cortar si cae la distancia. Anotá el mejor salto de cada serie (cm) para seguir tu potencia.',
      },
      {
        id: 'salto_l',
        block: 'Potencia',
        name: 'Saltos laterales',
        track: 'check',
        sets: 3,
        reps: '4 por lado',
        load: 'Peso corporal',
        rest: 90,
        restLabel: '60–90 s',
        cue: 'Aterrizaje estable.',
      },
      {
        id: 'acel',
        block: 'Potencia',
        name: 'Aceleraciones',
        track: 'check',
        sets: 3,
        reps: '2 × 5–10 m',
        load: 'Peso corporal',
        rest: 90,
        restLabel: '60–120 s',
        cue: 'Rápidas, técnica limpia.',
      },
      {
        id: 'trapbar',
        block: 'Fuerza',
        name: 'Trap bar deadlift',
        track: 'load',
        main: true,
        step: 5,
        unit: 'kg',
        sets: 4,
        reps: '5',
        repsN: 5,
        kg: W(120, 120, 125, 130, 130, 135, 135, 105),
        load: W('120 kg', '120 kg', '125 kg', '130 kg', '130 kg', '135 kg', '135 kg', '105–110 kg'),
        rest: 150,
        restLabel: '2–3 min',
        cue: 'RPE 6–8: dejar 2–3 reps en reserva.',
      },
      {
        id: 'bss',
        block: 'Fuerza',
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
        rest: 120,
        restLabel: '90–120 s',
        cue: 'Carga por mancuerna; control y equilibrio.',
      },
      {
        id: 'nordic',
        block: 'Fuerza',
        name: 'Nordic curl',
        track: 'reps',
        sets: W(2, 2, 3, 3, 3, 3, 3, 2),
        reps: W('4', '5', '4', '5', '5', '6', '6', '4'),
        load: 'Peso corporal (asistido con banda si hace falta)',
        rest: 120,
        restLabel: '90–120 s',
        cue: 'Bajada lo más lenta posible (3–5 s) y subí ayudándote con las manos. Reemplaza al peso muerto rumano: el trap bar ya cubre la bisagra pesada. Los primeros días da agujetas; por eso arranca con poco volumen.',
        isNew: true,
      },
      {
        id: 'gemelo',
        block: 'Superserie A · Gemelos + core',
        ss: 'A1',
        name: 'Elevación de gemelos a una pierna',
        track: 'load',
        unit: 'kg',
        sets: W(3, 3, 3, 3, 3, 3, 3, 2),
        reps: W('12 por lado', '12 por lado', '15 por lado', '15 por lado', '15 por lado', '12 por lado', '12 por lado', '10 por lado'),
        load: W('Peso corporal', 'Peso corporal', 'Peso corporal', 'Peso corporal', 'Peso corporal', '+ mancuerna', '+ mancuerna', 'Peso corporal'),
        rest: 0,
        restLabel: 'sin pausa → A2',
        cue: 'RPE 7, recorrido completo y pausa arriba. Semanas 6–7: sumá una mancuerna en la mano del mismo lado.',
        isNew: true,
      },
      {
        id: 'core_lun',
        block: 'Superserie A · Gemelos + core',
        ss: 'A2',
        name: 'Dead bug + Pallof press',
        track: 'check',
        sets: W(3, 3, 3, 3, 3, 3, 3, 2),
        reps: '10 por lado / 12',
        load: 'Liviano',
        rest: 75,
        restLabel: '60–75 s',
        cue: 'Control anti-extensión y anti-rotación. Después del descanso, volvé a A1.',
      },
      {
        id: 'soleo',
        block: 'Superserie B · Sóleo + Copenhagen',
        ss: 'B1',
        name: 'Sóleo: elevación de talones con rodilla flexionada',
        track: 'load',
        unit: 'kg',
        sets: W(2, 2, 3, 3, 3, 3, 3, 2),
        reps: '15',
        load: 'Ajustar (máquina sentado o mancuerna sobre las rodillas)',
        rest: 0,
        restLabel: 'sin pausa → B2',
        cue: 'Protege el tendón de Aquiles, que en el tenis recibe cada arranque y frenada.',
        isNew: true,
      },
      {
        id: 'copenhagen',
        block: 'Superserie B · Sóleo + Copenhagen',
        ss: 'B2',
        name: 'Copenhagen plank',
        track: 'time',
        sets: W(2, 2, 2, 2, 2, 3, 3, 2),
        work: W(20, 20, 25, 25, 30, 30, 30, 20),
        sides: 2,
        reps: W('20 s por lado', '20 s por lado', '25 s por lado', '25 s por lado', '30 s por lado', '30 s por lado', '30 s por lado', '20 s por lado'),
        load: 'Peso corporal',
        rest: 60,
        restLabel: '45–60 s',
        cue: 'Progresión conservadora: si molesta la ingle, apoyá la rodilla (palanca corta). Después del descanso, volvé a B1. Si el sóleo tiene una serie más, hacela sola.',
      },
    ],
  },

  tenis1: {
    title: 'Tenis · sesión 1',
    short: 'Tenis 1',
    kind: 'tennis',
    day: 'mar',
    intense: true,
    est: 100,
    items: [...ACTIVACION, TENIS],
  },

  superior: {
    title: 'Tren superior + core',
    short: 'Tren superior',
    kind: 'gym',
    day: 'mie',
    est: 60,
    note: 'Si el hombro quedó cargado del último tenis, bajá el volumen o salteá el press.',
    items: [
      {
        id: 'medball',
        block: 'Potencia',
        name: 'Lanzamiento rotacional de balón medicinal',
        track: 'load',
        unit: 'kg',
        sets: W(3, 3, 3, 3, 3, 3, 3, 2),
        reps: '5 por lado',
        kg: W(3, 3, 3, 4, 4, 4, 4, 3),
        load: W('3 kg', '3 kg', '3 kg', '4 kg', '4 kg', '4 kg', '4 kg', '3 kg'),
        rest: 90,
        restLabel: '60–90 s',
        cue: 'De perfil a la pared: cargá la cadera de atrás y lanzá rotando cadera y tronco, con los brazos casi extendidos. A la altura de la cadera, nunca por encima del hombro. Solo si el hombro está completamente indoloro.',
        conditional: 'Hombro',
        isNew: true,
      },
      {
        id: 'remo',
        block: 'Tren superior',
        name: 'Remo con pecho apoyado',
        track: 'load',
        main: true,
        step: 2.5,
        unit: 'kg',
        sets: 3,
        reps: '10',
        repsN: 10,
        kg: W(65, 65, 67.5, 70, 70, 72.5, 75, 57.5),
        load: W('65 kg', '65 kg', '67,5 kg', '70 kg', '70 kg', '72,5 kg', '75 kg', '55–60 kg'),
        rest: 90,
        restLabel: '75–90 s',
        cue: 'Sin balanceo. El peso depende de la máquina: compará siempre en el mismo equipo.',
      },
      {
        id: 'pulldown',
        block: 'Tren superior',
        name: 'Front lat pulldown en cable',
        track: 'load',
        main: true,
        step: 2.5,
        unit: 'kg',
        sets: 3,
        reps: '10',
        repsN: 10,
        kg: W(40, 40, 42.5, 45, 45, 47.5, 47.5, 32.5),
        load: W('40 kg', '40 kg', '42,5 kg', '45 kg', '45 kg', '47,5 kg', '47,5 kg', '30–35 kg'),
        rest: 90,
        restLabel: '75–90 s',
        cue: 'Agarre cómodo; sin dolor de hombro.',
      },
      {
        id: 'press',
        block: 'Tren superior',
        name: 'Press mancuernas agarre neutro',
        track: 'load',
        unit: 'kg c/u',
        optional: true,
        conditional: 'Hombro',
        sets: 2,
        reps: '10',
        kg: W(12, 12, 12, 12, 12, 12, 12, null),
        load: W('12–15 kg c/u', '12–15 kg c/u', '12–15 kg c/u', '12–15 kg c/u', '12–15 kg c/u', '12–15 kg c/u', '12–15 kg c/u', 'Omitir o muy liviano'),
        rest: 90,
        restLabel: '90 s',
        cue: 'Solo si es completamente indoloro y está autorizado por el kinesiólogo. No progresar automáticamente.',
      },
      {
        id: 'facepull',
        block: 'Tren superior',
        name: 'Face pull liviano',
        track: 'load',
        unit: 'kg',
        sets: 2,
        reps: '15',
        load: 'Liviano',
        rest: 60,
        restLabel: '60 s',
        cue: 'Sin dolor; control escapular.',
      },
      {
        id: 'banda',
        block: 'Tren superior',
        name: 'Rotación externa con banda + retracción escapular',
        track: 'reps',
        sets: 2,
        reps: '15 cada uno',
        load: 'Banda liviana',
        rest: 60,
        restLabel: '45–60 s',
        cue: 'Prehabilitación sin dolor; respetar lo que indique el kinesiólogo.',
      },
      {
        id: 'core_mie',
        block: 'Core',
        name: 'Pallof press + farmer walk + side plank',
        track: 'check',
        sets: 2,
        reps: '12/lado + 30 m + 30 s/lado',
        load: 'Moderado',
        rest: 60,
        restLabel: '45–60 s',
        cue: 'Tronco estable; sin provocar dolor lumbar.',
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

  tenis2: {
    title: 'Tenis · sesión 2',
    short: 'Tenis 2',
    kind: 'tennis',
    day: 'vie',
    intense: true,
    est: 100,
    items: [...ACTIVACION.map((x) => ({ ...x })), { ...TENIS }],
  },

  cardio: {
    title: 'Acondicionamiento: Norwegian 4×4',
    short: '4×4',
    kind: 'cardio',
    day: 'sab',
    intense: true,
    est: 45,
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

// Orden sugerido dentro de la semana y sesiones que cuentan para la adherencia (la recuperación es opcional).
export const SESSION_ORDER = ['inferior', 'tenis1', 'superior', 'recup', 'tenis2', 'cardio'];
export const CORE_SESSIONS = ['inferior', 'tenis1', 'superior', 'tenis2', 'cardio'];

// Compatibilidad con registros guardados con la versión anterior (sesión = día fijo).
export const LEGACY_IDS = { lun: 'inferior', mar: 'tenis1', mie: 'superior', jue: 'recup', vie: 'tenis2', sab: 'cardio' };

export const MAIN_LIFTS = ['trapbar', 'bss', 'remo', 'pulldown'];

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

export function sessionFor(dayKey, week) {
  const s = SESSIONS[dayKey];
  return { ...s, items: s.items.map((it) => resolveItem(it, week)) };
}

export function findItem(id) {
  for (const s of Object.values(SESSIONS)) {
    const it = s.items.find((x) => x.id === id);
    if (it) return it;
  }
  return null;
}

export const GUIDE = [
  ['Distribución semanal', 'Cada semana tiene 5 sesiones (tren inferior, tenis ×2, tren superior y 4×4) más una recuperación opcional. Se hacen el día que puedas; el orden sugerido es lunes tren inferior · martes tenis · miércoles tren superior · jueves libre o bici suave · viernes tenis · sábado 4×4 · domingo descanso.'],
  ['Cómo ordenarlas si cambiás los días', 'Sesiones intensas: tren inferior, tenis y 4×4. Evitá 3 días intensos seguidos (la app te avisa). El tren superior y la bici suave van bien al día siguiente de un día intenso. Dejá al menos un día de descanso completo por semana. Si podés, no hagas el tren inferior el día antes de un partido o tenis importante.'],
  ['RPE / RIR', 'RPE 6 ≈ 4 repeticiones en reserva; RPE 7 ≈ 3; RPE 8 ≈ 2. Evitar el fallo muscular durante este bloque.'],
  ['Sugerencia de carga', 'La tabla es la meta. La app mira tu semana anterior en cada ejercicio principal: si completaste todo con RPE ≤ 7, sugiere subir (trap bar +5 kg, el resto +2,5 kg); con RPE 8, repetir; con RPE ≥ 9, reps incompletas o dolor ≥ 4, bajar ≈5%.'],
  ['4×4 después de un día intenso', 'El 4×4 se hace solo si recuperaste bien de la sesión intensa anterior. Si estás fatigado, reemplazalo por 30–40 min de zona 2 suave o descanso.'],
  ['Norwegian 4×4', 'Calentamiento 10 min; intervalos fuertes pero controlados (RPE 8–9, ≈85–95% FC máx), con 3 min suaves entre ellos; vuelta a la calma 5 min. No es un sprint máximo.'],
  ['Activación pre-tenis', 'Los ejercicios de split-step, desplazamientos y red van en los 8–10 min previos a cada sesión de tenis, en lugar de un día extra de agilidad.'],
  ['Semana 8', 'Descarga: menos series en accesorios y cargas más livianas en los principales. Mantener algo de velocidad solo si estás fresco.'],
  ['Hombro', 'Antecedente de lesión: press con mancuernas y balón medicinal solo si son completamente indoloros y autorizados por el kinesiólogo. Evitar press militar, fondos y lanzamientos por encima de la cabeza si generan molestias.'],
  ['Nordic curl', 'Bajada lenta y controlada. Si no llegás abajo controlando, usá una banda elástica de asistencia o acortá el recorrido. Detenerse ante un tirón o calambre en el isquio.'],
  ['Dolor', 'No entrenar atravesando dolor articular. Si aparece dolor, pérdida de fuerza o empeoran los síntomas, detener el ejercicio y consultar al profesional que lleva la rehabilitación.'],
  ['Autorregulación', 'La tabla es una progresión objetivo, no una obligación. Repetir o reducir la carga si la técnica se deteriora, el RPE supera 8 o el tenis está afectado.'],
  ['Bulgarian', 'Las cargas indicadas son por mancuerna (25 kg en cada mano = actual).'],
  ['Máquinas', 'Los pesos de remo y poleas dependen de la máquina; usar los valores como referencia dentro del mismo equipo.'],
  ['Espalda baja', 'Si aparece dolor lumbar persistente o creciente, reducir carga/volumen y revisar técnica, recuperación y tolerancia con un profesional.'],
];

export const CHANGES = [
  ['Lunes: Nordic curl en lugar de peso muerto rumano', 'El trap bar queda como única bisagra pesada: menos carga lumbar el día antes del tenis y trabajo excéntrico de isquios (prevención de desgarros).'],
  ['Miércoles: lanzamiento rotacional de balón medicinal', 'Potencia rotacional específica del tenis, a la altura de la cadera. Condicionado a que el hombro esté indoloro.'],
  ['Semana reordenada y flexible', 'Orden sugerido: tren superior el miércoles, 4×4 el sábado y jueves libre, para no encadenar tres días intensos. Cada sesión se puede hacer el día que puedas y la app avisa si quedan tres días intensos seguidos. Los ejercicios de split-step pasan al calentamiento previo al tenis.'],
  ['Accesorios que progresan', 'Copenhagen 20 → 30 s, gemelos a una pierna y sóleo con rodilla flexionada (tendón de Aquiles), pogo jumps para la base elástica del split-step.'],
  ['Progresión guiada por RPE', 'La tabla queda como meta y la app sugiere la carga de la semana siguiente según el RPE que registres.'],
];

// Valores de referencia informados al armar el plan.
export const BASELINE = { trapbar: 140, bss: 25, remo: 75, pulldown: 45, rdl: 120, press: 20 };
