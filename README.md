# PF Tenis · Plan de 8 semanas

Web app instalable (PWA) para seguir un plan de preparación física para tenis: registro de sesiones, progreso y timer por serie.
Sin dependencias ni build: HTML + CSS + JavaScript (módulos ES). Pensada para usarse en el iPhone durante el entrenamiento.

## Qué hace

- **Plan completo de 8 semanas**: 5 sesiones por semana más una recuperación opcional, con series, repeticiones, carga objetivo, descanso e indicaciones por ejercicio. La semana 8 es de descarga.
- **Sesiones sin día fijo**: cada sesión tiene un día sugerido, pero se registra en la fecha real en que entrenás. Por defecto es hoy y se puede cambiar, también para cargar una sesión pasada. Así el tren inferior puede ir un lunes una semana y un martes la siguiente.
- **Hoy**: muestra la semana del plan, un calendario con lo que entrenaste cada día y las sesiones pendientes para elegir cuál hacer.
- **Aviso de carga**: si una sesión intensa (tren inferior, tenis o 4×4) deja 3 días intensos seguidos, o cae el mismo día que otra intensa, la app lo avisa y sugiere algo liviano.
- **Registro por serie**: kg, reps y RPE (✓ guarda la carga objetivo si no escribiste nada). Minutos y RPE para tenis y bici; intervalos y FC para el 4×4; cm para el salto horizontal. Al cerrar la sesión: RPE, dolor (0–10), sueño, duración y notas.
- **Timer integrado**:
  - descanso automático al marcar una serie, con el tiempo de ese ejercicio;
  - series cronometradas, también por lado (Copenhagen: lado 1 → cambio → lado 2 → descanso);
  - intervalos Norwegian 4×4 con fases fuerte/suave anunciadas por voz;
  - timer rápido y cronómetro.

  Tiene pitidos en los últimos 3 s, ±15 s, pausa, saltar fase y una vista a pantalla completa para verlo de lejos. Mantiene la pantalla encendida durante la sesión y sigue exacto aunque recargues la app.
- **Sugerencia de carga por RPE** en los ejercicios principales (trap bar, bulgarian, bench press, push press, remo y pulldown). Usa la última semana registrada:
  - si todas las series quedaron en RPE ≤ 7, sube (trap bar +5 kg, el resto +2,5 kg);
  - con RPE 8, repite la carga;
  - con RPE ≥ 9, reps incompletas o dolor ≥ 4, baja (≈5%, como mínimo un escalón).
- **Progreso**:
  - meta del plan contra carga real por semana;
  - mejor salto horizontal;
  - carga semanal (RPE × minutos);
  - adherencia;
  - historial.
- **Datos**: se guardan en el dispositivo. Exportar a CSV (con las columnas de la hoja “Registro” original) y backup/restauración en JSON.
- Funciona **sin conexión** (service worker).

## El plan (versión ajustada)

| Sesión | Día sugerido | Contenido |
|---|---|---|
| Fuerza tren inferior + potencia | Lunes | Pogo jumps, saltos (alternados), aceleraciones y superseries: trap bar 4×5 + push ups, bulgarian 3×6 + pull ups, **Nordic curl** + core, trío gemelos + Copenhagen + sóleo (≈60 min) |
| Tenis · sesión 1 | Martes | Activación pre-tenis (split-step, desplazamientos, red) + tenis intenso 90 min |
| Fuerza tren superior + core | Miércoles | **Balón medicinal rotacional** + rotación externa, superseries push press + pulldown, bench press 4×5 + remo, dips + face pull, core (≈50 min) |
| Recuperación activa (opcional) | Jueves | Bici suave zona 2 o movilidad |
| Tenis · sesión 2 | Viernes | Activación pre-tenis + tenis intenso 90 min |
| Norwegian 4×4 | Sábado | 4×4 en bici (3–4 intervalos según la semana) |

El domingo es de descanso. Si cambiás los días, conviene evitar 3 días intensos seguidos, dejar el tren superior o la bici suave para el día siguiente a un día intenso y mantener un día de descanso completo por semana.

Cambios respecto del plan original:

1. **Nordic curl en lugar de peso muerto rumano**: una sola bisagra pesada el día antes del tenis y trabajo excéntrico de isquios.
2. **Lanzamiento rotacional de balón medicinal**: potencia rotacional del tenis, a la altura de la cadera y solo si el hombro está indoloro.
3. **Semana reordenada y flexible**: el orden sugerido evita 3 días intensos seguidos, y cada sesión se puede hacer el día que puedas. La agilidad del sábado pasa a la activación pre-tenis.
4. **Accesorios que progresan**: Copenhagen 20 → 30 s, gemelos a una pierna + sóleo, pogo jumps.
5. **Progresión por RPE**: la tabla de cargas queda como meta y la app sugiere el ajuste semanal.

El plan está en `js/plan.js`: cada campo puede ser un valor fijo o un array de 8 valores (uno por semana). Cada registro guarda la sesión (`sid`), la semana del plan (`week`) y la fecha real (`date`).

## Instalar en el iPhone

1. Abrí la URL publicada en **Safari**.
2. **Compartir → Agregar a inicio**.
3. Abrila desde el ícono (pantalla completa, offline).

## Desarrollo local

```bash
python3 -m http.server 5288 --directory .
```

Abrí http://localhost:5288. El service worker solo se registra en HTTPS, así que en local siempre ves los archivos actuales.

Íconos: `python3 tools/make_icons.py icons` (sin dependencias).

## Notas

- Si agregás o renombrás archivos, actualizá `ASSETS` y subí la versión de `CACHE` en `sw.js`. Con un cambio de contenido alcanza con subir `CACHE`.
- En el iPhone, el sonido del timer funciona con la app en primer plano. iOS suspende la web con la pantalla bloqueada, por eso la app la mantiene encendida durante la sesión.
- La vibración solo funciona en Android.
