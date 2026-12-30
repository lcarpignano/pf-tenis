// Alternativas para cambiar un ejercicio durante el entrenamiento (botón ⇄).
// Cada una dice para qué caso conviene: dolor, fatiga o falta de equipo.
// El cambio usa las mismas series, repeticiones y descansos; la carga se elige de nuevo.

export const REASONS = [
  { key: 'dolor', label: 'Dolor' },
  { key: 'fatiga', label: 'Fatiga' },
  { key: 'equipo', label: 'Equipo ocupado o no hay' },
  { key: 'otro', label: 'Otro' },
];

const A = (name, note) => ({ name, note });

export const ALTS = {
  // Calentamientos y cardio
  cal_lun: [A('Cinta, elíptico o remo + la misma movilidad', 'Bici ocupada')],
  cal_sab: [A('Calentamiento en cinta, remo o elíptico', 'Bici ocupada')],
  calma_sab: [A('Vuelta a la calma caminando o en elíptico', 'Bici ocupada')],
  bici_suave: [A('Caminata o elíptico suave', 'Sin bici'), A('Movilidad 20–30 min', 'Si preferís no hacer cardio')],
  n4x4: [
    A('Mismos intervalos en cinta con pendiente', 'Bici ocupada'),
    A('Mismos intervalos en remo', 'Bici ocupada'),
    A('Mismos intervalos en elíptico', 'Molestia de rodilla o sin impacto'),
    A('30–40 min en zona 2 suave', 'Fatiga: recuperar en vez de hacer intervalos'),
  ],

  // Pliometría
  salto_h: [
    A('Saltos frontales sin pogos', 'Molestia de tobillo o Aquiles'),
    A('Saltos al cajón', 'Menos impacto al caer'),
    A('Kettlebell swing', 'Molestia de rodilla: potencia de cadera sin saltar'),
  ],
  plio2: [
    A('Desplazamientos laterales sin salto + aceleración', 'Molestia de rodilla o tobillo'),
    A('Sprints cortos de 10 m', 'Sin espacio para moverte de costado'),
  ],

  // Tren inferior
  oly: [
    A('Solo el clean, sin la parte de arriba', 'Molestia de hombro'),
    A('High pull desde colgado', 'Técnica más simple, o fatiga'),
    A('Salto con trap bar liviana', 'Sin discos de goma o sin lugar para soltar la barra'),
    A('Kettlebell swing', 'Molestia de espalda baja'),
  ],
  trapbar: [
    A('Peso muerto con barra (10–15% menos)', 'Sin trap bar'),
    A('Peso muerto rumano con mancuernas', 'Barra o rack ocupados'),
    A('Sentadilla frontal', 'Molestia de espalda baja'),
    A('Hip thrust con barra', 'Molestia de espalda o de rodilla'),
  ],
  sentadilla: [
    A('Sentadilla frontal', 'Molestia de hombro o de espalda con la barra atrás'),
    A('Sentadilla goblet con talones elevados', 'Rack ocupado o molestia lumbar'),
    A('Bulgarian split squat', 'Molestia lumbar: menos carga en la espalda'),
    A('Prensa, si hay máquina', 'Molestia lumbar'),
  ],
  rdl: [
    A('Peso muerto rumano con mancuernas', 'Barra ocupada'),
    A('Peso muerto rumano a una pierna', 'Molestia lumbar: mucha menos carga'),
    A('Hip thrust con barra', 'Molestia lumbar fuerte'),
  ],
  bss: [
    A('Zancada hacia atrás con mancuernas', 'Molestia de rodilla o poco equilibrio'),
    A('Split squat sin elevar el pie de atrás', 'Fatiga o molestia de cadera'),
    A('Sentadilla goblet', 'Molestia en la cadera de atrás'),
  ],
  stepup: [
    A('Zancada hacia atrás con mancuernas', 'Sin banco o cajón libre'),
    A('Step-up a un banco más bajo', 'Molestia de rodilla'),
    A('Split squat con mancuernas', 'Fatiga'),
  ],
  goblet_talon: [
    A('Sentadilla frontal con talones elevados', 'Mancuernas ocupadas'),
    A('Zancada caminando con mancuernas', 'Sin disco para los talones'),
    A('Spanish squat con banda', 'Molestia de rodilla (tendón rotuliano)'),
  ],
  goblet: [A('Sentadilla con peso corporal', 'Mancuernas ocupadas'), A('Zancada hacia atrás', 'Molestia de rodilla')],
  hipthrust: [
    A('Puente de glúteos en el piso con barra o mancuerna', 'Sin banco'),
    A('Hip thrust a una pierna', 'Barra ocupada'),
    A('Kettlebell swing', 'Sin banco ni barra'),
  ],
  curl_fem: [
    A('Curl femoral con fitball', 'Sin máquina'),
    A('Curl femoral con deslizadores o una toalla', 'Sin máquina ni fitball'),
    A('Curl acostado en el banco con mancuerna', 'Sin máquina, con banco'),
    A('Nordic asistido con banda', 'Sin máquina'),
  ],
  nordic: [
    A('Nordic asistido con banda', 'Fatiga o agujetas fuertes'),
    A('Curl femoral con fitball o deslizadores', 'Molestia de rodilla o sin dónde trabar los pies'),
    A('Peso muerto rumano a una pierna', 'Calambre o tirón en el isquio: más suave'),
  ],
  copenhagen: [
    A('Copenhagen con la rodilla apoyada', 'Molestia de ingle o fatiga'),
    A('Aducción isométrica apretando una pelota', 'Dolor de ingle'),
    A('Aducción de pie con banda', 'Sin banco'),
  ],
  core_lun: [A('Plancha frontal + plancha lateral', 'Sin banda'), A('Bird dog', 'Molestia lumbar')],

  // Tren superior y core
  pushups: [A('Push ups con las manos elevadas', 'Fatiga o molestia de hombro'), A('Press en el piso con mancuernas', 'Molestia de muñeca')],
  pullups: [
    A('Chin ups (agarre supino o neutro)', 'Molestia de hombro con agarre prono'),
    A('Pull ups asistidas con banda', 'Fatiga'),
    A('Remo invertido en el rack', 'Molestia de codo u hombro'),
    A('Remo con mancuerna a un brazo', 'Barra ocupada'),
  ],
  chinups: [
    A('Pull ups (agarre prono)', 'Preferencia o barra sin agarre neutro'),
    A('Chin ups asistidas con banda', 'Fatiga'),
    A('Remo invertido en el rack', 'Molestia de codo u hombro'),
  ],
  medball: [
    A('Rotación explosiva con banda', 'Sin balón o sin pared'),
    A('Landmine rotacional', 'Sin balón'),
    A('Pallof press explosivo', 'Molestia de hombro'),
  ],
  banda: [A('Rotación externa con mancuerna, acostado de lado', 'Sin banda'), A('Y-T-W en banco inclinado', 'Sin banda')],
  pushpress: [
    A('Press con mancuernas agarre neutro', 'Molestia de hombro'),
    A('Landmine press a dos brazos', 'Molestia de hombro: más amable'),
    A('Press militar estricto liviano', 'Fatiga de piernas'),
  ],
  landmine: [
    A('Press con mancuerna a un brazo, de pie', 'Sin landmine'),
    A('Press en el piso con mancuernas', 'Molestia de hombro en el recorrido largo'),
    A('Push ups con las manos elevadas', 'Molestia de hombro'),
  ],
  remo_mb: [
    A('Remo invertido en el rack', 'Sin banco o mancuernas ocupadas'),
    A('Remo con barra inclinado', 'Mancuernas ocupadas'),
    A('Remo con banda', 'Molestia de espalda baja'),
  ],
  dips: [
    A('Push ups con las manos juntas', 'Molestia de hombro'),
    A('Press en el piso con mancuernas', 'Molestia de hombro'),
    A('Dips asistidos con banda', 'Fatiga'),
  ],
  facepull: [A('Pájaros con mancuernas (vuelos posteriores)', 'Sin banda'), A('Y-T-W en banco inclinado', 'Sin banda')],
  core_mie: [A('Plancha lateral + dead bug', 'Sin banda o sin espacio para caminar'), A('Suitcase carry (a un brazo)', 'Molestia de hombro')],

  // Hipertrofia: serie gigante y superseries alternadas
  gig_press: [A('Landmine press a un brazo', 'Molestia de hombro'), A('Press con mancuernas agarre neutro', 'Molestia de hombro o barra ocupada')],
  gig_push: [A('Landmine press a dos brazos', 'Molestia de hombro'), A('Push press con mancuernas', 'Barra ocupada')],
  gig_highpull: [A('Face pull con banda', 'Molestia de hombro'), A('High pull con kettlebell', 'Barra ocupada o molestia de muñeca'), A('Encogimientos con barra', 'Molestia de hombro: solo trapecio')],
  gig_lateral: [A('Vuelos laterales con banda', 'Mancuernas ocupadas'), A('Pájaros con mancuernas (vuelos posteriores)', 'Molestia de hombro')],
  lateral: [A('Vuelos laterales con banda', 'Mancuernas ocupadas'), A('Pájaros con mancuernas (vuelos posteriores)', 'Molestia de hombro')],
  alt_chin: [A('Chin ups asistidas con banda', 'Fatiga o no llegás a 8 reps'), A('Remo con mancuerna a un brazo', 'Molestia de codo u hombro')],
  alt_pulldown: [A('Pullover en polea', 'Si hay polea alta'), A('Remo con banda', 'Molestia de hombro')],
  alt_frontal: [A('Prensa', 'Si hay máquina, o molestia de espalda baja'), A('Sentadilla goblet con talones elevados', 'Rack ocupado o molestia de muñeca')],
  alt_spanish: [A('Extensión de cuádriceps en máquina', 'Si hay máquina'), A('Sentadilla con peso corporal, talones elevados', 'Sin banda')],
};
