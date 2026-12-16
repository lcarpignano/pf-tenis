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
    why: 'Suma empuje de pecho y hombro en el descanso del trap bar, sin alargar la sesión. Como la escápula se mueve libre, es amable con el hombro.',
    goal: 'Resistencia de empuje y estabilidad de escápula y tronco.',
    how: [
      'Manos un poco más abiertas que los hombros, cuerpo en bloque de la cabeza a los talones.',
      'Bajá con los codos a unos 45° del torso, hasta que el pecho casi toque el piso.',
      'Empujá y, arriba, separá las escápulas como si quisieras alejarte del piso.',
    ],
    avoid: 'Dejar caer la cadera o llegar al fallo: después viene otra serie de trap bar.',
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
  gemelo: {
    why: 'El gemelo amortigua y empuja en cada salto y arranque. En tenis es de los músculos que más se desgarran.',
    goal: 'Fuerza de pantorrilla a una pierna, con recorrido completo.',
    how: [
      'De pie sobre el borde de un escalón, en una pierna, sosteniéndote de algo para no perder el equilibrio.',
      'Subí lo más alto que puedas y hacé una pausa de 1 s.',
      'Bajá lento, hasta que el talón quede por debajo del escalón.',
    ],
    avoid: 'Rebotar abajo o hacer medio recorrido.',
    alt: 'Si hay molestia en el tendón, arrancá en el piso, sin bajar el talón.',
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
  soleo: {
    why: 'Con la rodilla flexionada trabaja el sóleo, que carga con la mayor parte del trabajo del tendón de Aquiles al correr y arrancar.',
    goal: 'Un tendón de Aquiles que aguante el volumen de cancha.',
    how: [
      'Sentado, con los pies apoyados y las rodillas a 90°; mancuerna sobre las rodillas o en la máquina.',
      'Subí los talones, hacé una pausa de 1 s arriba y bajá en 2–3 s.',
    ],
    avoid: 'Apurar la bajada. Si hay dolor en el tendón al día siguiente, bajá la carga.',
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
  pulldown: {
    why: 'Suma volumen de espalda sin la fatiga de las dominadas y se combina bien con el push press.',
    goal: 'Dorsales y control de escápula, para equilibrar el empuje.',
    how: [
      'Agarre al ancho de los hombros o un poco más, pecho arriba.',
      'Primero bajá las escápulas y después tirá de los codos hacia las costillas.',
      'Llevá la barra al pecho y volvé en 2 s.',
    ],
    avoid: 'Tirar por detrás de la nuca o balancear el torso.',
  },
  bench: {
    why: 'Fuerza general de empuje. No es lo más específico del tenis, pero da una base sólida de pecho, hombro y tríceps.',
    goal: 'Fuerza máxima de empuje sin irritar el hombro.',
    how: [
      'Escápulas juntas y hacia abajo, pies firmes en el piso.',
      'Bajá la barra a la mitad del pecho, con los codos a 45–60° del torso.',
      'Pausa mínima y empujá hacia arriba y apenas hacia atrás.',
    ],
    avoid: 'Codos abiertos a 90° o rebotar la barra en el pecho.',
    alt: 'Si molesta el hombro: press con mancuernas agarre neutro, o subí el punto de bajada con una tabla.',
  },
  remo: {
    why: 'Compensa el trabajo de empuje y fortalece la espalda que frena el brazo después del golpe.',
    goal: 'Fuerza de espalda media y escápulas, sin cargar la zona lumbar.',
    how: [
      'Pecho apoyado en el banco o la almohadilla, brazos extendidos.',
      'Juntá las escápulas y llevá los codos hacia atrás, cerca del cuerpo.',
      'Pausa de 1 s atrás y volvé con control.',
    ],
    avoid: 'Despegar el pecho o usar impulso. Anotá siempre los kilos de la misma máquina.',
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
      'Polea a la altura de la cara, cuerda o dos agarres.',
      'Tirá hacia la cara, separando las manos, con los codos altos.',
      'Terminá con los nudillos mirando hacia atrás y pausa de 1 s.',
    ],
    avoid: 'Usar mucho peso: si arqueás la espalda, bajalo.',
    alt: 'Con banda elástica, igual recorrido.',
  },
  core_mie: {
    why: 'Combina las tres formas en que el tronco se defiende: evitar girar, cargar peso caminando y sostenerse de costado.',
    goal: 'Tronco estable en los apoyos y los golpes.',
    how: [
      'Pallof: 12 por lado, empujando las manos hacia adelante sin girar.',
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
};
