// Información de cada ejercicio (botón ⓘ).
//   why   → por qué está en el plan
//   goal  → qué buscamos
//   how   → cómo hacerlo, paso a paso
//   avoid → errores comunes y cuándo cortar
//   alt   → alternativa si falta equipo o hay molestia

export const INFO = {
  // ---------- Tren inferior + potencia ----------
  cal_lun: {
    why: 'La sesión arranca con saltos y un levantamiento explosivo: tobillos, cadera y glúteos tienen que estar calientes y móviles.',
    goal: 'Llegar a la pliometría con el cuerpo caliente y sin fatiga.',
    how: [
      '5 min de bici suave, subiendo el ritmo en el último minuto.',
      'Tobillo: rodilla hacia la pared sin despegar el talón, 10 por lado.',
      'Cadera: 90/90 y zancada con rotación, 5 por lado.',
      'Glúteos: puente a una pierna, 10 por lado.',
      'Cerrá con 2 series de 5 saltos suaves.',
    ],
    avoid: 'No la uses como cardio: si llegás cansado a los saltos, baja la potencia.',
  },
  salto_h: {
    why: 'En la cancha nunca te movés en una sola dirección. Combinar rebote, salto hacia adelante y salto lateral en la misma serie se parece más a un punto que los saltos por separado.',
    goal: 'Rigidez de tobillo (contactos cortos) y fuerza rápida hacia adelante y hacia el costado.',
    how: [
      'Pogos: rebotes en el lugar con las rodillas casi extendidas, solo tobillo, como si el piso quemara.',
      'Sin pausa, saltos frontales a dos piernas, encadenados. Brazos atrás y adelante; caé suave, con la cadera atrás.',
      'Sin pausa, saltos laterales de una pierna a la otra (patinador). En el último de cada lado, frená y sostené 1 s.',
      'Semanas 6–7: en el último salto frontal, girá 90° en el aire y caé estable.',
      'Anotá la distancia del mejor salto frontal (de la punta del pie a la marca del talón).',
    ],
    avoid: 'Cortá la serie si el aterrizaje hace ruido, la rodilla se mete hacia adentro o la distancia baja.',
    alt: 'Si molesta la rodilla: pogos y saltos frontales más cortos, y en lugar del lateral, un paso lateral rápido sin vuelo.',
  },
  plio2: {
    why: 'Es el ciclo que se repite en cada pelota: rebotar, frenar y salir. Las lesiones de tobillo y rodilla aparecen sobre todo en la frenada.',
    goal: 'Frenar con control en una pierna y salir rápido desde ahí.',
    how: [
      'Poné una línea o una cinta en el piso. Saltos cortos y rápidos a un lado y al otro, con los pies juntos.',
      'En el último, salto lateral largo y frenada en una pierna: cadera atrás, rodilla sobre el pie, 1–2 s de equilibrio.',
      'Desde esa posición, acelerá 5–10 m.',
      'Volvé caminando y repetí hacia el otro lado. Eso es una serie.',
    ],
    avoid: 'Que la rodilla se meta hacia adentro o el tronco se caiga de costado al frenar. Si pasa, hacé el salto lateral más corto.',
    alt: 'Sin espacio para correr: cambiá la aceleración por 5 s de pasos rápidos en el lugar.',
  },
  oly: {
    why: 'Es el ejercicio que más enseña a producir fuerza rápido con todo el cuerpo: piernas y cadera generan, el tronco transmite y los brazos terminan. Es la misma secuencia del saque y la derecha.',
    goal: 'Potencia y coordinación. La barra se tiene que mover rápido: el peso es secundario.',
    how: [
      'Entrada: con la barra vacía, 5 rumanos + 5 tirones altos + 5 cleans + 5 push press.',
      'Salida desde colgado: barra pegada al muslo, justo arriba de la rodilla, espalda larga y brazos rectos.',
      'Extendé con fuerza tobillo, rodilla y cadera, y recién ahí tirá con los codos hacia arriba.',
      'Recibí la barra sobre los hombros, codos altos y una sentadilla corta. Parate.',
      'Push press (semanas 1–3): bajada corta y derecha, empujá con las piernas y bloqueá los brazos arriba.',
      'Jerk (desde la semana 4): igual, pero te metés debajo de la barra con las rodillas flexionadas y los brazos ya bloqueados. Parate antes de bajarla.',
    ],
    avoid: 'Tirar con los brazos antes de extender la cadera, recibir con los codos bajos o arquear la zona lumbar al empujar. Si te pasa, bajá el peso.',
    alt: 'Si molesta el hombro, hacé solo el clean. Sin discos de goma o sin espacio: salto con trap bar liviana (3×3) o swing con kettlebell. Si nunca lo hiciste, pedile a un entrenador que te mire las primeras sesiones.',
  },
  trapbar: {
    why: 'Es el principal estímulo de fuerza de piernas y cadera. La barra hexagonal deja la carga más centrada y exige menos a la zona lumbar que el peso muerto con barra recta.',
    goal: 'Fuerza máxima: la base de la aceleración, el salto y la frenada.',
    how: [
      'Pies al ancho de la cadera, en el centro de la barra.',
      'Cadera atrás, pecho arriba, hombros sobre las manos. Tomá aire y apretá el abdomen.',
      'Empujá el piso con todo el pie hasta quedar derecho, con los glúteos apretados.',
      'Bajá con control, siguiendo el mismo recorrido.',
    ],
    avoid: 'Redondear la espalda o dar un tirón al arrancar. Si la última repetición se frena mucho, la carga es demasiada.',
    alt: 'Sin trap bar: peso muerto con barra recta con un 10–15% menos, o sentadilla frontal.',
  },
  pushups: {
    why: 'Suma empuje de pecho y hombro entre series del bulgarian, sin alargar la sesión: no comparte músculos ni agarre con las piernas. Como la escápula se mueve libre, es amable con el hombro.',
    goal: 'Resistencia de empuje y estabilidad de escápula y tronco.',
    how: [
      'Manos un poco más abiertas que los hombros, cuerpo en bloque de la cabeza a los talones.',
      'Bajá con los codos a unos 45° del torso, hasta que el pecho casi toque el piso.',
      'Empujá y, arriba, separá las escápulas como si quisieras alejarte del piso.',
    ],
    avoid: 'Dejar caer la cadera o llegar al fallo: después viene otra serie de bulgarian.',
    alt: 'Si son fáciles, sumá lastre. Si cuesta llegar a las reps, manos sobre un banco.',
  },
  bss: {
    why: 'En el tenis casi todo pasa sobre una pierna. El bulgarian carga cada lado por separado y corrige diferencias entre los dos.',
    goal: 'Fuerza de cuádriceps y glúteo a una pierna, y estabilidad de cadera.',
    how: [
      'Empeine de atrás sobre un banco y el pie de adelante a un paso largo.',
      'Bajá vertical hasta que el muslo de adelante quede paralelo al piso, con el tronco apenas inclinado.',
      'Empujá con el talón de adelante. La pierna de atrás solo acompaña.',
      'Hacé todas las reps de un lado y después del otro.',
    ],
    avoid: 'Empujar con la pierna de atrás o que la rodilla de adelante se meta hacia adentro.',
    alt: 'Si molesta la rodilla: dá un paso más largo o usá una zancada hacia atrás con las mismas mancuernas.',
  },
  pullups: {
    why: 'Espalda fuerte para frenar el brazo después del saque y el golpe: es la contraparte de todo el empuje del plan.',
    goal: 'Fuerza de dorsales y control de escápula.',
    how: [
      'Colgate con los brazos extendidos y las escápulas activas, lejos de las orejas.',
      'Tirá con los codos hacia las costillas hasta pasar el mentón.',
      'Bajá en 2 s hasta extender los brazos.',
    ],
    avoid: 'Balancearte o bajar a medias.',
    alt: 'Si no llegás a las reps: banda de asistencia o jalón al pecho en polea.',
  },
  nordic: {
    why: 'El trap bar trabaja los isquios desde la cadera; el Nordic, desde la rodilla, que es donde frenan cuando corrés y estirás la pierna. Es de los ejercicios con más evidencia para prevenir desgarros.',
    goal: 'Fuerza excéntrica de isquios.',
    how: [
      'De rodillas sobre algo blando, con los tobillos trabados (barra, banco o un compañero).',
      'Cuerpo en línea de rodilla a hombro, con los glúteos apretados.',
      'Caé hacia adelante lo más lento que puedas, de 3 a 5 s.',
      'Cuando no aguantes más, frená con las manos y volvé ayudándote con los brazos.',
    ],
    avoid: 'Doblar la cadera para hacerlo más fácil. Cortá si sentís un tirón o un calambre en el isquio.',
    alt: 'Banda elástica sostenida desde atrás, o curl de isquios en el piso con una toalla.',
  },
  core_lun: {
    why: 'El tronco transmite la fuerza de las piernas al brazo. Si se mueve, se pierde potencia y sufre la zona lumbar.',
    goal: 'Resistir la extensión (dead bug) y la rotación (Pallof).',
    how: [
      'Dead bug: boca arriba, lumbar apoyada en el piso. Bajá brazo y pierna contrarios, soltando el aire, 10 por lado.',
      'Pallof: de costado a la polea o banda, llevá las manos al pecho y empujalas hacia adelante sin girar, 12 por lado.',
      'Sostené 1–2 s con los brazos extendidos.',
    ],
    avoid: 'Que la lumbar se despegue del piso o que el cuerpo gire hacia la polea.',
  },
  copenhagen: {
    why: 'Los aductores frenan cada desplazamiento lateral y cada apoyo abierto. Este ejercicio reduce las lesiones de ingle.',
    goal: 'Fuerza de aductores y estabilidad lateral de la cadera.',
    how: [
      'De costado, con el antebrazo apoyado y la pierna de arriba sobre un banco.',
      'Levantá la cadera hasta quedar en línea recta; la pierna de abajo queda en el aire.',
      'Sostené el tiempo indicado respirando normal y cambiá de lado.',
    ],
    avoid: 'Dejar caer la cadera. Si duele la ingle, cortá.',
    alt: 'Más fácil: apoyá la rodilla de arriba en el banco en lugar del pie.',
  },

  sentadilla: {
    why: 'Es el ejercicio que más cuádriceps y glúteo mueve a la vez, con carga alta. En hipertrofia va con más repeticiones que en fuerza: 8–10.',
    goal: 'Volumen de cuádriceps y glúteos con un ejercicio que se puede progresar semana a semana.',
    how: [
      'Antes, 2–3 series subiendo el peso (8 con barra, 5 al 60%, 3 al 80%).',
      'Barra sobre los trapecios, pies al ancho de los hombros, abdomen firme.',
      'Bajá en 2–3 s dejando que las rodillas vayan hacia adelante, hasta la profundidad que tu rodilla tolere bien.',
      'Subí empujando con todo el pie, sin que el pecho se caiga.',
    ],
    avoid: 'Rebotar abajo, que las rodillas se cierren o redondear la espalda. Nunca más de RPE 8,5: la próxima serie y el tenis importan más.',
    alt: 'Sentadilla frontal o goblet, si la espalda o el hombro no toleran la barra atrás.',
  },
  rdl: {
    why: 'Trabaja los isquios y glúteos desde la cadera, con el músculo estirado, que es donde más crece. Es el ejercicio de cadera del día A.',
    goal: 'Volumen de isquios y glúteos, y una cadera fuerte para frenar y cambiar de dirección.',
    how: [
      'De pie con la barra en las manos, rodillas apenas flexionadas.',
      'Llevá la cadera atrás con la barra pegada a las piernas y la espalda larga.',
      'Bajá hasta sentir el estiramiento del isquio (suele ser por debajo de la rodilla) y volvé apretando glúteos.',
    ],
    avoid: 'Redondear la espalda o convertirlo en sentadilla. RPE 7 a 8,5, nunca más: la espalda manda.',
    alt: 'Peso muerto rumano con mancuernas, o a una pierna si querés menos carga en la espalda.',
  },
  stepup: {
    why: 'Fuerza de una pierna con un recorrido largo y poco castigo para la rodilla. Es el patrón de subir y empujar que se repite en la cancha.',
    goal: 'Volumen de cuádriceps y glúteo a una pierna, y estabilidad de rodilla.',
    how: [
      'Banco a la altura de la rodilla, una mancuerna en cada mano.',
      'Apoyá todo el pie arriba y subí empujando con esa pierna, sin impulsarte con la de abajo.',
      'Bajá en 2 s, controlando. Todas las reps de un lado y después del otro.',
    ],
    avoid: 'Rebotar con la pierna de abajo o que la rodilla de arriba se meta hacia adentro.',
    alt: 'Banco más bajo si molesta la rodilla, o zancada hacia atrás.',
  },
  hipthrust: {
    why: 'Es el ejercicio que más carga los glúteos en la posición de cadera extendida, la que usás al empujar el piso en cada aceleración.',
    goal: 'Volumen y fuerza de glúteos con poca carga en la espalda.',
    how: [
      'Espalda alta apoyada en el banco, barra sobre la cadera (con almohadilla) y pies al ancho de la cadera.',
      'Mentón al pecho, empujá con los talones hasta que el tronco quede paralelo al piso.',
      'Pausa de 1 s arriba apretando glúteos y bajá controlando.',
    ],
    avoid: 'Arquear la zona lumbar arriba en lugar de extender la cadera.',
    alt: 'Puente de glúteos en el piso, o a una pierna con mancuerna.',
  },
  goblet_talon: {
    why: 'Con los talones elevados la rodilla avanza más y el cuádriceps trabaja estirado en el fondo, que es donde más crece. La mancuerna adelante mantiene el tronco derecho sin cargar la espalda, así que se puede llegar más cerca del fallo que con barra.',
    goal: 'Volumen extra de cuádriceps, amable con la espalda y la rodilla.',
    how: [
      'Talones sobre un disco de 5–10 kg o una cuña, pies al ancho de la cadera.',
      'Mancuerna vertical pegada al pecho, codos adentro.',
      'Bajá en 3 s, con las rodillas hacia adelante, hasta que los muslos pasen la horizontal.',
      'Subí sin rebotar, empujando con todo el pie.',
    ],
    avoid: 'Que los talones se despeguen o las rodillas se cierren. Si molesta la rodilla, bajá menos o usá menos peso.',
    alt: 'Sentadilla frontal con talones elevados, o hack squat si tu gimnasio tiene máquina.',
  },
  curl_fem: {
    why: 'El peso muerto rumano trabaja los isquios desde la cadera; el curl, desde la rodilla. Para que crezcan hacen falta los dos, y así los isquios se entrenan dos veces por semana. Sentado en máquina el músculo trabaja más estirado y crece más que acostado.',
    goal: 'Volumen de isquios y fuerza de flexión de rodilla, que protege de desgarros al correr y frenar.',
    how: [
      'En máquina sentado: rodillas alineadas con el eje, cadera bien atrás. Llevá los talones abajo y atrás, y volvé en 3 s.',
      'Con fitball o deslizadores: boca arriba, cadera levantada, traé los talones hacia los glúteos sin bajar la cadera y volvé lento.',
      'Acostado en el banco con mancuerna: la mancuerna entre los pies y las puntas estiradas, para que no ayuden los gemelos.',
    ],
    avoid: 'Levantar la cadera en la máquina o tirar con impulso. Cortá ante un calambre o un tirón en el isquio.',
    alt: 'Nordic asistido con banda o glute-ham raise, si tenés dónde trabar los pies.',
  },
  goblet: {
    why: 'Sentadilla liviana con la carga adelante: mantiene el patrón y la movilidad sin cansar, ideal para la semana de transición.',
    goal: 'Moverse bien y llegar fresco al bloque siguiente.',
    how: ['Mancuerna pegada al pecho, pies al ancho de los hombros.', 'Bajá en 2–3 s hasta donde la técnica sea perfecta y subí sin apurarte.'],
    avoid: 'Que se convierta en un esfuerzo: en transición nada va cerca del fallo.',
  },
  // ---------- Tren superior + core ----------
  medball: {
    why: 'El golpe es una rotación explosiva que nace en la cadera. Este es el ejercicio más parecido a una derecha o un revés que podés hacer en el gimnasio.',
    goal: 'Potencia de rotación, transmitida de la cadera al tronco.',
    how: [
      'De costado a la pared, a 1 m, con el balón a la altura de la cadera.',
      'Cargá el peso en la pierna de atrás.',
      'Girá cadera, después tronco, y soltá el balón con los brazos casi extendidos.',
      'Agarralo en el rebote o levantalo, y volvé a cargar. Todas las reps de un lado y después del otro.',
    ],
    avoid: 'Lanzar solo con los brazos o por encima del hombro. Solo si el hombro está sin dolor.',
    alt: 'Sin pared para rebotar: rotación explosiva en polea o banda, con la carga liviana.',
  },
  banda: {
    why: 'Activa el manguito rotador, que mantiene centrado el hombro cuando empujás y sacás.',
    goal: 'Preparar el hombro antes del push press y cuidarlo a largo plazo.',
    how: [
      'Rotación externa: codo pegado al cuerpo a 90°, llevá la mano hacia afuera sin separar el codo, 15 por lado.',
      'Retracción: banda al frente con los brazos extendidos, juntá las escápulas y separá la banda, 15.',
      'Lento y sin llegar al cansancio.',
    ],
    avoid: 'Usar una banda que te haga compensar con el tronco. Sin dolor, siempre.',
  },
  pushpress: {
    why: 'Empuje por encima de la cabeza con ayuda de las piernas: se parece a la fase final del saque y permite más carga que el press estricto.',
    goal: 'Fuerza y potencia de hombro, con transferencia desde las piernas.',
    how: [
      'Barra sobre los hombros, codos apenas adelante, abdomen firme.',
      'Bajada corta y derecha, de unos 10 cm, con los talones apoyados.',
      'Extendé fuerte las piernas y aprovechá ese impulso para llevar la barra arriba.',
      'Bloqueá los brazos con la cabeza entre ellos y bajá con control.',
    ],
    avoid: 'Arquear la lumbar o empujar la barra hacia adelante. Cortá ante cualquier molestia en el hombro.',
    alt: 'Si molesta el hombro: press con mancuernas y agarre neutro.',
  },
  chinups: {
    why: 'Tirón vertical con el peso del cuerpo, en la barra del mismo rack del push press: equilibra el empuje por encima de la cabeza sin cambiar de lugar.',
    goal: 'Dorsales, bíceps y control de escápula.',
    how: [
      'Agarre supino (palmas hacia vos) o neutro, al ancho de los hombros.',
      'Primero bajá las escápulas y después tirá hasta pasar el mentón por encima de la barra.',
      'Bajá en 2 s hasta extender los brazos, sin colgarte flojo.',
    ],
    avoid: 'Balancearte o cortar el recorrido. El agarre supino carga más el codo: si molesta, pasá a neutro.',
    alt: 'Si no llegás a las reps: con banda de asistencia o solo la bajada lenta. Con lastre si sobran.',
  },
  landmine: {
    why: 'Empuje en diagonal, entre el press horizontal y el vertical. El hombro trabaja con más espacio que en el bench y la escápula se mueve libre, por eso suele tolerarse con hombros sensibles.',
    goal: 'Fuerza de empuje sin irritar el hombro, con el tronco estable.',
    how: [
      'Barra con una punta en el landmine (o en un rincón con una toalla) y los discos en la otra.',
      'Semiarrodillado o de pie, la punta de la barra a la altura del hombro.',
      'Empujá hacia arriba y adelante, dejando que la escápula acompañe al final.',
      'Bajá con control. Todas las reps de un lado y después del otro.',
    ],
    avoid: 'Arquear la lumbar o rotar el tronco para empujar. Sin dolor, siempre.',
    alt: 'Press con mancuerna a un brazo y agarre neutro, en banco inclinado.',
  },
  remo_mb: {
    why: 'Compensa el empuje y fortalece la espalda que frena el brazo después del golpe. Con mancuernas se hace al lado del landmine, sin buscar una máquina.',
    goal: 'Fuerza de espalda media y escápulas, un lado a la vez.',
    how: [
      'Mano y rodilla del mismo lado apoyadas en un banco, espalda plana.',
      'Llevá el codo hacia la cadera, cerca del cuerpo, y juntá la escápula.',
      'Pausa de 1 s arriba y bajá con control.',
    ],
    avoid: 'Girar el tronco para subir la mancuerna o usar impulso.',
    alt: 'Remo invertido en la barra del rack o anillas, o remo landmine (Meadows).',
  },
  dips: {
    why: 'Empuje profundo de pecho y tríceps con el peso del cuerpo.',
    goal: 'Fuerza de empuje y estabilidad de hombro.',
    how: [
      'Brazos extendidos, hombros abajo y el tronco apenas inclinado hacia adelante.',
      'Bajá hasta que el hombro quede a la altura del codo, no más.',
      'Empujá hasta extender los codos.',
    ],
    avoid: 'Hundirte más de lo indicado: es la posición que más estresa el hombro. Cortá ante cualquier molestia.',
    alt: 'Fondos en máquina asistida, o push ups con las manos juntas.',
  },
  facepull: {
    why: 'Trabaja la parte posterior del hombro y las escápulas, que suelen quedar débiles frente al volumen de saque y empuje.',
    goal: 'Equilibrio entre la parte de adelante y la de atrás del hombro.',
    how: [
      'Banda atada a las paralelas (o a un poste) a la altura de la cara.',
      'Tirá hacia la cara, separando las manos, con los codos altos.',
      'Terminá con los nudillos mirando hacia atrás y pausa de 1 s.',
    ],
    avoid: 'Usar una banda tan dura que arquees la espalda.',
    alt: 'Pull aparts con banda, o face pull en polea si está libre.',
  },
  core_mie: {
    why: 'Combina las tres formas en que el tronco se defiende: evitar girar, cargar peso caminando y sostenerse de costado.',
    goal: 'Tronco estable en los apoyos y los golpes.',
    how: [
      'Pallof con banda: 12 por lado, empujando las manos hacia adelante sin girar.',
      'Farmer walk: 30 m con una mancuerna pesada en cada mano, erguido y con pasos cortos.',
      'Side plank: 30 s por lado, con la cadera alta.',
      'Las tres seguidas son una vuelta.',
    ],
    avoid: 'Inclinarte en el farmer walk. Si molesta la lumbar, dejalo.',
  },

  // ---------- Tenis ----------
  tenis: {
    why: 'Es el objetivo de todo el plan: la preparación física se acomoda alrededor de la cancha.',
    goal: 'Registrar la carga real de tu semana (minutos × esfuerzo), para balancear el gimnasio.',
    how: [
      'Antes, 8–10 min de activación: movilidad, split-step, desplazamientos laterales y aceleraciones cortas.',
      'Al terminar, anotá los minutos y el RPE del entrenamiento completo.',
      'En las notas, si querés, qué trabajaste y cómo te sentiste.',
    ],
    avoid: 'Si el RPE fue 9 o 10, al día siguiente elegí algo suave.',
  },
  tecnico: {
    why: 'En los bloques de más gimnasio, uno de los tenis pasa a ser técnico: mantiene el golpe sin sumar la carga de puntos y desplazamientos al límite.',
    goal: 'Mejorar la técnica sin cargar las piernas el día después de un entrenamiento pesado.',
    how: ['60–90 min de clase o drills técnicos, con intensidad baja a moderada.', 'Anotá los minutos, el RPE y, en las notas, qué trabajaste.'],
    avoid: 'Que termine siendo un partido: si sube mucho la intensidad, ya no es el tenis liviano del bloque.',
  },
  act_partido: {
    why: 'La mayoría de los partidos empiezan con el cuerpo frío. Unos minutos de activación mejoran los primeros games y bajan el riesgo de lesión.',
    goal: 'Entrar a la cancha con las piernas despiertas.',
    how: [
      '2 min de trote suave y movilidad de tobillo, cadera y hombro.',
      'Split-step: 2 × 15 s reaccionando a una señal.',
      'Desplazamientos laterales con frenada: 2 × 10 s.',
      '3–4 aceleraciones de 5–10 m, con recuperación completa.',
    ],
    avoid: 'No llegues cansado: si transpirás mucho, es demasiado.',
  },
  partido: {
    why: 'Un partido exige más que un entrenamiento: hay más intensidad, más tensión y otra distribución de esfuerzos. Conviene registrarlo aparte.',
    goal: 'Llevar tus resultados y la carga que te deja cada partido.',
    how: [
      'Anotá el resultado (por ejemplo 6-4 3-6 10-7) y si ganaste o perdiste.',
      'Cargá los minutos reales de juego y el RPE del partido completo.',
      'En las notas: el rival, la superficie o qué funcionó.',
    ],
    avoid: 'El día anterior no hagas tren inferior ni 4×4: conviene bici suave o descanso.',
  },

  // ---------- Recuperación y acondicionamiento ----------
  bici_suave: {
    why: 'Mueve la sangre y acelera la recuperación sin sumar carga real.',
    goal: 'Llegar más fresco a la próxima sesión intensa.',
    how: [
      '20–30 min a un ritmo en el que puedas conversar en frases completas.',
      'O movilidad suave: tobillo, cadera, columna torácica y hombro.',
    ],
    avoid: 'Que se convierta en un entrenamiento: si se te corta la respiración, es demasiado.',
  },
  cal_sab: {
    why: 'Los intervalos exigen mucho desde el primer minuto: el calentamiento evita que el primero salga flojo.',
    goal: 'Llegar al primer intervalo con el pulso ya alto.',
    how: ['5 min muy suaves.', '3 min a ritmo medio.', '2 min subiendo hasta casi el ritmo de los intervalos.'],
  },
  n4x4: {
    why: 'Es uno de los protocolos con mejor evidencia para subir el VO2máx. Aguantás más puntos largos y te recuperás más rápido entre uno y otro.',
    goal: 'Pasar el mayor tiempo posible cerca del 90% de tu frecuencia cardíaca máxima.',
    how: [
      '4 min fuerte: un ritmo que podrías sostener solo unos 6–8 min. Deberías terminar con RPE 8–9.',
      '3 min suave, pedaleando.',
      'El primero se siente fácil y el último, duro: eso es ritmo bien elegido.',
      'Si tenés pulsómetro, buscá 85–95% de tu FC máxima desde el minuto 2.',
    ],
    avoid: 'Arrancar como un sprint. Si en el tercero bajás mucho, el ritmo era demasiado alto.',
    alt: 'Cinta con pendiente, remo o elíptico, con los mismos tiempos.',
  },
  calma_sab: {
    why: 'Baja el pulso de a poco y evita mareos al frenar de golpe.',
    goal: 'Terminar respirando normal.',
    how: ['5 min muy suaves, hasta poder hablar sin esfuerzo.', 'Si te queda tiempo, 2–3 min de movilidad de cadera y tobillo.'],
  },

  // ---------- Hipertrofia: serie gigante y superseries alternadas ----------
  gig_press: {
    why: 'Abre la serie gigante: es lo más pesado y va con el hombro fresco.',
    goal: 'Cansar el hombro con carga, sin acercarte al fallo.',
    how: ['Barra en la base del cuello, manos apenas más anchas que los hombros.', 'Glúteos y abdomen firmes, sin ayuda de las piernas.', 'Pará con 3 reps en reserva y seguí con el push press sin soltar la barra. Este peso define toda la serie.'],
    avoid: 'Arquear la lumbar o llegar al fallo. Ante dolor de hombro, no sigas con la serie gigante.',
    alt: 'Landmine press a un brazo, o press con mancuernas y agarre neutro.',
  },
  gig_push: {
    why: 'Cuando el press estricto ya no sale, las piernas permiten unas reps más con la misma barra.',
    goal: 'Que el hombro siga trabajando con peso.',
    how: ['Bajada corta de unos 10 cm y empuje fuerte del piso.', 'Terminá de extender los brazos.', 'Bajá la barra en 2 s.'],
    avoid: 'Arquear la espalda por el cansancio. Si pasa, terminó la serie.',
    alt: 'Landmine press a dos brazos.',
  },
  gig_highpull: {
    why: 'Los tríceps ya están cansados: el tirón los saca de juego y sigue cargando hombros y trapecio, con ayuda de la cadera.',
    goal: 'Más trabajo de hombro y trapecio con la misma barra.',
    how: ['Barra a mitad del muslo, manos más anchas que los hombros, espalda firme.', 'Extendé la cadera con fuerza y dejá que la barra suba pegada al cuerpo.', 'Codos altos y hacia afuera, hasta la altura del hombro; la barra llega a la parte baja del pecho.', 'Bajá con control hasta el muslo.'],
    avoid: 'Agarre angosto, tirar solo con los brazos o subir los codos por encima del hombro. Ante cualquier molestia, se cambia.',
    alt: 'Face pull con banda, o high pull con kettlebell.',
  },
  gig_lateral: {
    why: 'Cierra la serie: aísla el hombro lateral cuando ya no podés mover más peso.',
    goal: 'Terminar cerca del fallo con poca carga.',
    how: ['Mancuernas más livianas que las de siempre.', 'Subí con el codo guiando hasta la altura del hombro.', 'Bajá en 2 s y descansá 2–3 min.'],
    avoid: 'Balancear el cuerpo o encoger los hombros hacia las orejas.',
    alt: 'Vuelos laterales con banda.',
  },
  lateral: {
    why: 'El hombro lateral casi no trabaja en los press y es lo que da ancho.',
    goal: 'Volumen para el hombro con muy poca carga en la articulación.',
    how: ['Mancuernas al costado, apenas inclinado hacia adelante.', 'Subí con el codo guiando hasta la altura del hombro.', 'Bajá en 2 s.'],
    avoid: 'Usar impulso o pasar la altura del hombro.',
    alt: 'Vuelos laterales con banda.',
  },
  alt_chin: {
    why: 'Es la parte pesada de la superserie alternada: pocas reps, con margen, repetidas en cada vuelta.',
    goal: 'Sostener carga en la espalda aunque se acumule fatiga.',
    how: ['Elegí lastre o banda para que 5 reps te dejen 3 en reserva.', 'Recorrido completo, sin balanceo.', 'Pasá enseguida al pulldown con banda.'],
    avoid: 'Balancearte para completar las 5: terminá ahí.',
    alt: 'Remo con mancuerna a un brazo, si molesta el hombro o el codo.',
  },
  alt_pulldown: {
    why: 'Trabaja el dorsal sin que los bíceps ni el agarre sean el límite.',
    goal: 'Muchas reps livianas para sumar trabajo a la espalda.',
    how: ['Banda atada arriba, un paso atrás, tronco apenas inclinado.', 'Brazos casi estirados, de la altura de la cara a los muslos.', 'Volvé en 2 s, sin que la banda te tire.'],
    avoid: 'Doblar los codos o empezar con los brazos muy por encima de la cabeza si molesta el hombro.',
    alt: 'Pullover en polea, si tu gimnasio tiene.',
  },
  alt_frontal: {
    why: 'Es la parte pesada de la superserie alternada. Carga más el cuádriceps y menos la espalda que la trasera.',
    goal: 'Sostener carga en el cuádriceps vuelta tras vuelta.',
    how: ['Barra sobre los hombros, codos altos; brazos cruzados si molesta la muñeca o el hombro.', 'Bajá en 2–3 s con el tronco vertical.', 'Hacé 5 con margen, dejá la barra y pasá a la banda.'],
    avoid: 'Seguir cuando el tronco se inclina: la espalda se cansa antes que las piernas.',
    alt: 'Prensa, si tu gimnasio tiene.',
  },
  alt_spanish: {
    why: 'Aísla el cuádriceps sin máquina y suele ser amable con el tendón rotuliano.',
    goal: 'Muchas reps sin peso para terminar cada vuelta con el cuádriceps cargado.',
    how: ['Banda gruesa atada al rack y por detrás de las rodillas.', 'Caminá hacia atrás hasta que tire fuerte.', 'Sentate con las tibias verticales y el tronco derecho; subí sin trabar.'],
    avoid: 'Que las rodillas se vayan hacia adentro. Si duele la rodilla, cortá.',
    alt: 'Extensión de cuádriceps en máquina, muy liviana.',
  },
};
