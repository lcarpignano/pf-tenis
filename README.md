# PF Tenis · Temporada por bloques

Web app instalable (PWA) para seguir un plan de preparación física para tenis: registro de sesiones, progreso y timer por serie.
Sin dependencias ni build: HTML + CSS + JavaScript (módulos ES). Pensada para usarse en el iPhone durante el entrenamiento.

## Qué hace

- **Temporada por bloques**: hipertrofia inferior, fuerza y potencia (el plan de 8 semanas), mantenimiento en torneos y transición. Cada bloque tiene sus workouts y metas semanales. Se editan en **Plan → Editar temporada**: orden, semanas, tipo, y un año sugerido de 52 semanas que empieza a mediados de diciembre. Cada registro queda en su bloque y semana; las sugerencias de carga comparan solo con bloques del mismo tipo.

- **Plan de 8 semanas** con series, repeticiones, carga objetivo, descanso e indicaciones por ejercicio. La semana 8 es de descarga.
- **Workouts libres**: cada día elegís qué hacer. Puede haber dos o más en un día, o el mismo varias veces en la semana. Se pueden planificar para más adelante o cargar días pasados. Cada registro usa las cargas de la semana de su fecha; desde **Plan** también se puede usar otra semana.
- **Metas semanales**: 1 tren inferior, 1 tren superior, 2 de tenis (entrenamiento o partido) y 1 de 4×4. Son una guía.
- **Aviso de carga**: si un workout intenso (tren inferior, tenis o 4×4) deja 3 días intensos seguidos, o cae el mismo día que otro intenso, la app lo avisa.
- **Info por ejercicio** (botón ⓘ): por qué está en el plan, qué buscamos, cómo hacerlo, qué evitar y alternativas.
- **Registro por serie**: kg, reps y RPE (✓ guarda la carga objetivo si no escribiste nada). Tenis: minutos y RPE; los partidos suman resultado y ganado/perdido. 4×4: intervalos y FC. Pliometría: cm del mejor salto. Al cerrar: RPE, dolor (0–10), sueño, duración y notas.
- **Timer integrado**:
  - descanso automático al marcar una serie, con el tiempo de ese ejercicio;
  - series cronometradas, también por lado (Copenhagen: lado 1 → cambio → lado 2 → descanso);
  - intervalos Norwegian 4×4 con fases fuerte/suave anunciadas por voz;
  - timer rápido y cronómetro.

  Tiene pitidos en los últimos 3 s, ±15 s, pausa, saltar fase y una vista a pantalla completa para verlo de lejos. Mantiene la pantalla encendida durante la sesión y sigue exacto aunque recargues la app.
- **Sugerencia de carga por RPE** en los ejercicios principales (trap bar, clean & jerk, bulgarian, push press, landmine press y remo con mancuerna). Mira la última vez que lo hiciste:
  - si todas las series quedaron en RPE ≤ 7, sube (trap bar +5 kg, el resto +2,5 kg);
  - con RPE 8, repite la carga;
  - con RPE ≥ 9, reps incompletas o dolor ≥ 4, baja (≈5%, como mínimo un escalón);
  - si la última vez fue en la misma semana, repite la carga.
- **Progreso**:
  - meta del plan contra carga real por semana;
  - mejor salto horizontal;
  - carga semanal (RPE × minutos);
  - metas cumplidas y partidos;
  - historial.
- **Datos**: se guardan en el dispositivo. Exportar a CSV (columnas de la hoja “Registro” original, más el workout) y backup/restauración en JSON.
- Funciona **sin conexión** (service worker).

## El plan (versión ajustada)

| Workout | Día sugerido | Contenido |
|---|---|---|
| Fuerza tren inferior + potencia | Lunes | Dos complejos pliométricos, **clean & jerk** desde colgado, y superseries: trap bar 3×5 + push ups, bulgarian 3×6 + pull ups, Nordic curl + core, trío gemelos + Copenhagen + sóleo (≈65 min) |
| Tenis · entrenamiento | Martes | Minutos, RPE y notas |
| Fuerza tren superior + core | Miércoles | Balón medicinal rotacional + rotación externa, superseries por estación: push press + chin ups (rack), landmine press + remo con mancuerna, dips + face pull con banda (paralelas), core. Sin bench ni poleas (≈50 min) |
| Recuperación activa (opcional) | Jueves | Bici suave zona 2 o movilidad |
| Tenis · partido | Viernes | Activación de 8 min (opcional), resultado, minutos y RPE |
| Norwegian 4×4 | Sábado | 4×4 en bici (3–4 intervalos según la semana) |

**Pliometría combinada**

- Complejo 1: pogos → saltos frontales → saltos laterales, sin pausa.
- Complejo 2: rebotes laterales → salto lateral y frenada en una pierna → aceleración.

**Clean & jerk**: semanas 1–3 de técnica (2 clean + 1 push press); desde la 4, 1 clean + 1 jerk. Para hacerle lugar, el trap bar y los push ups pasaron de 4 a 3 series.

Los cambios respecto del plan original están en la app, en **Ajustes → Guía del plan y cambios**.

## Estructura

- `js/plan.js`: workouts, ejercicios, tipos de bloque (`BLOCK_TYPES`, con sus workouts y metas), año sugerido y guía. Cada campo puede ser un valor fijo o un array de 8 valores; el último es la semana de descarga (ver `wv`).
- La temporada se guarda en `settings.startDate` + `settings.blocks` (`[{ id, type, weeks }]`); cada registro guarda `bid`, `btype` y `week`.
- `js/info.js`: el contenido del botón ⓘ, por id de ejercicio. Si agregás un ejercicio, sumá su info acá.
- `js/store.js`: datos. Cada registro es `{ id, sid, week, date, entries, … }` en `localStorage` (`pftenis.v2`). Los datos de la versión anterior (`pftenis.v1`) se convierten la primera vez y esa clave queda como respaldo.
- `js/app.js`: pantallas y eventos. `js/timer.js`, `js/audio.js` y `js/charts.js`: timer, sonido y gráficos.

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

- **Para publicar cualquier cambio, subí la versión de `CACHE` en `sw.js`**; si no, los teléfonos siguen con la versión anterior. Si agregás o renombrás archivos, actualizá también `ASSETS`.
- En el iPhone, el sonido del timer funciona con la app en primer plano. iOS suspende la web con la pantalla bloqueada, por eso la app la mantiene encendida durante la sesión.
- La vibración solo funciona en Android.
