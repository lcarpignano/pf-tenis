import { DAYS, WEEKS, DELOAD_WEEK, SESSIONS, SESSION_ORDER, CORE_SESSIONS, LEGACY_IDS, MAIN_LIFTS, GUIDE, CHANGES, BASELINE, sessionFor, findItem } from './plan.js';
import * as S from './store.js';
import { sound, voice } from './audio.js';
import { startTimer, stopTimer, onTimer, restoreTimer, active as activeTimer, wake, restPhases, workPhases, intervalPhases, stopwatchPhases } from './timer.js';
import { lineChart, barChart, wireCharts } from './charts.js';

const view = document.getElementById('view');
const VERSION = '1.2.1';

// ---------- Utilidades ----------

const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);
const dec = (v) => String(v).replace('.', ',');
const dayName = (k) => DAYS.find((d) => d.key === k).name;
const fmtDate = (d, opts = { weekday: 'short', day: 'numeric', month: 'short' }) => d.toLocaleDateString('es-AR', opts);
const fmtIso = (iso, opts) => fmtDate(S.parseDate(iso), opts);
const dayShort = (iso) => `${S.dayNameOf(iso).toLowerCase()} ${S.parseDate(iso).getDate()}`; // "martes 8"
const fmtClock = (ms) => {
  const s = Math.max(0, Math.floor(ms / 1000));
  const h = Math.floor(s / 3600);
  const m = Math.floor((s % 3600) / 60);
  const ss = String(s % 60).padStart(2, '0');
  return h ? `${h}:${String(m).padStart(2, '0')}:${ss}` : `${m}:${ss}`;
};
const fmtRest = (sec) => (sec >= 60 ? `${Math.floor(sec / 60)}:${String(sec % 60).padStart(2, '0')}` : `${sec} s`);
const parseNum = (v) => {
  const n = Number(String(v).replace(',', '.'));
  return Number.isFinite(n) && String(v).trim() !== '' ? n : null;
};

const KIND = {
  gym: { label: 'Gimnasio', icon: '<path d="M3 10v4M6 7v10M18 7v10M21 10v4M6 12h12"/>' },
  tennis: { label: 'Tenis', icon: '<circle cx="12" cy="12" r="8.5"/><path d="M5.2 6.5c3 2.2 3 8.8 0 11M18.8 6.5c-3 2.2-3 8.8 0 11"/>' },
  cardio: { label: 'Cardio', icon: '<path d="M3 12h4l2.5-6 5 12 2.5-6H21"/>' },
  recovery: { label: 'Recuperación', icon: '<path d="M12 20s-7-4.4-7-10a4 4 0 0 1 7-2.6A4 4 0 0 1 19 10c0 5.6-7 10-7 10z"/>' },
  rest: { label: 'Descanso', icon: '<path d="M20 14.5A8 8 0 1 1 9.5 4a6.5 6.5 0 0 0 10.5 10.5z"/>' },
};
const kindIcon = (k) => `<svg class="kind-ico" viewBox="0 0 24 24">${KIND[k].icon}</svg>`;

const CHECK = '<svg viewBox="0 0 24 24"><path d="M5 12.5l4.5 4.5L19 7.5"/></svg>';
const PLAY = '<svg viewBox="0 0 24 24"><path d="M8 5.5v13a1 1 0 0 0 1.5.86l10.2-6.5a1 1 0 0 0 0-1.72L9.5 4.64A1 1 0 0 0 8 5.5z"/></svg>';
const CLOCK = '<svg viewBox="0 0 24 24"><circle cx="12" cy="13" r="8"/><path d="M12 9v4l2.5 2.5M9.5 2.5h5"/></svg>';
const CAL = '<svg viewBox="0 0 24 24"><rect x="3.5" y="5" width="17" height="15" rx="3"/><path d="M3.5 10h17M8 3v4M16 3v4"/></svg>';
const CHEV = '<svg class="chev" viewBox="0 0 24 24"><path d="M9 5l7 7-7 7"/></svg>';
const BACK = '<svg viewBox="0 0 24 24"><path d="M15 5l-7 7 7 7"/></svg>';

const RPE_OPTS = ['', '5', '6', '6.5', '7', '7.5', '8', '8.5', '9', '9.5', '10'];
const rpeSelect = (attrs, value) =>
  `<select class="rpe" ${attrs} aria-label="RPE">${RPE_OPTS.map((o) => `<option value="${o}"${String(value ?? '') === o ? ' selected' : ''}>${o ? `RPE ${dec(o)}` : 'RPE'}</option>`).join('')}</select>`;

// ---------- Router ----------

let cur = null; // { week, sid } cuando la vista es una sesión
let clockId = null;

function route() {
  const parts = (location.hash.replace(/^#\/?/, '') || 'hoy').split('/');
  clearInterval(clockId);
  cur = null;
  const tab = parts[0];
  document.querySelectorAll('.tabbar a').forEach((a) => a.classList.toggle('on', a.dataset.tab === (tab === 's' ? 'plan' : tab === 'guia' ? 'mas' : tab)));
  if (tab === 'plan') renderPlan(Number(parts[1]) || S.position().week);
  else if (tab === 's') renderSession(Number(parts[1]), LEGACY_IDS[parts[2]] || parts[2]);
  else if (tab === 'progreso') renderProgress();
  else if (tab === 'mas') renderMore();
  else if (tab === 'guia') renderGuide();
  else renderToday();
  window.scrollTo(0, 0);
}
window.addEventListener('hashchange', route);

// ---------- Tarjetas de sesión ----------

function sessionState(week, sid) {
  const c = S.completion(week, sid);
  const log = S.getLog(week, sid);
  if (c.finished) return { cls: 'done', text: 'Hecha', date: log.date };
  if (c.started) return { cls: 'progress', text: `${Math.round(c.pct * 100)}%`, date: log.date };
  return { cls: '', text: '', date: null };
}

function sessionCard(week, sid, { big = false, label = null, cta = null } = {}) {
  const s = SESSIONS[sid];
  const st = sessionState(week, sid);
  const n = s.items.length;
  const meta = `${n} ${n === 1 ? 'bloque' : 'ejercicios'} · ~${s.est} min${s.optional ? ' · opcional' : ''}`;
  const when =
    label ??
    (st.cls === 'done' ? `Hecha · ${dayShort(st.date)}` : st.cls === 'progress' ? `En curso · ${dayShort(st.date)}` : `Sugerida: ${dayName(s.day).toLowerCase()}`);
  const ctaText = cta ?? (st.cls === 'done' ? 'Ver registro' : st.cls === 'progress' ? 'Continuar' : 'Empezar');
  return `
  <a class="day-card kind-${s.kind}${big ? ' big' : ''} ${st.cls}" href="#/s/${week}/${sid}">
    ${kindIcon(s.kind)}
    <div class="dc-body">
      <span class="dc-label">${esc(when)}</span>
      <h3>${esc(s.title)}</h3>
      <p>${esc(meta)}</p>
    </div>
    ${st.cls === 'progress' ? `<span class="pill progress">${esc(st.text)}</span>` : ''}
    ${big ? `<span class="cta">${esc(ctaText)}</span>` : CHEV}
  </a>`;
}

// Calendario de la semana con lo que entrenaste cada día (fecha real).
function weekStrip(week) {
  const t = S.today();
  return `<div class="week-strip">${S.weekDates(week)
    .map((iso, i) => {
      const logs = S.logsOn(iso);
      const dots = logs.length ? logs.map((l) => `<i class="k-${SESSIONS[l.sid].kind}"></i>`).join('') : '<i class="none"></i>';
      const intense = logs.some((l) => SESSIONS[l.sid].intense);
      const title = logs.map((l) => SESSIONS[l.sid].short).join(' + ') || 'Sin entrenamiento';
      const inner = `<span class="ws-name">${DAYS[i].short}</span><span class="ws-num">${S.parseDate(iso).getDate()}</span><span class="ws-dots">${dots}</span>`;
      const cls = `ws-day${iso === t ? ' today' : ''}${logs.length ? ' has' : ''}${intense ? ' intense' : ''}`;
      return logs.length
        ? `<a class="${cls}" href="#/s/${logs[0].week}/${logs[0].sid}" title="${esc(title)}">${inner}</a>`
        : `<span class="${cls}" title="${esc(title)}">${inner}</span>`;
    })
    .join('')}</div>
    <div class="ws-legend"><span><i class="k-gym"></i>Gimnasio</span><span><i class="k-tennis"></i>Tenis</span><span><i class="k-cardio"></i>4×4</span><span><i class="k-recovery"></i>Suave</span></div>`;
}

function pendingOf(week) {
  return SESSION_ORDER.filter((sid) => !S.completion(week, sid).finished);
}

function inProgressLogs() {
  return S.allLogs().filter((l) => l.startedAt && !l.finishedAt);
}

function quickTimers() {
  return `<div class="quick">
    ${[30, 60, 90, 120, 180].map((s) => `<button data-a="qt" data-sec="${s}">${fmtRest(s)}</button>`).join('')}
    <button data-a="sw">${CLOCK}Cronómetro</button>
  </div>`;
}

// Consejo para hoy si ayer y anteayer fueron días intensos.
function todayLoadHint() {
  const t = S.today();
  const intenseDay = (iso) => S.logsOn(iso).filter((l) => SESSIONS[l.sid].intense);
  const y1 = intenseDay(S.addDays(t, -1));
  const y2 = intenseDay(S.addDays(t, -2));
  if (y1.length && y2.length) {
    return `<div class="tip-box warn">Ayer (${y1.map((l) => SESSIONS[l.sid].short).join(' + ')}) y anteayer (${y2.map((l) => SESSIONS[l.sid].short).join(' + ')}) fueron intensos: hoy conviene tren superior, bici suave o descanso.</div>`;
  }
  return '';
}

// ---------- Hoy ----------

function renderToday() {
  const pos = S.position();
  const now = new Date();
  let html = `<header class="masthead"><img class="logo" src="icons/icon-192.png" alt=""><div><h1>PF Tenis</h1><p>${fmtDate(now, { weekday: 'long', day: 'numeric', month: 'long' })}</p></div></header>`;

  // Sesión en curso (de cualquier semana): siempre arriba.
  const running = inProgressLogs();
  for (const l of running) html += sessionCard(l.week, l.sid, { big: true, label: `En curso · Semana ${l.week}`, cta: 'Continuar' });

  if (pos.status === 'before') {
    const start = S.parseDate(S.settings().startDate);
    html += `<div class="banner"><b>El plan empieza el ${fmtDate(start, { weekday: 'long', day: 'numeric', month: 'long' })}</b>
      <span>${pos.daysToStart === 1 ? 'Falta 1 día' : `Faltan ${pos.daysToStart} días`}. Podés cambiar la fecha en Ajustes.</span></div>`;
    html += `<h2 class="section-title">Semana 1 · cada sesión el día que puedas</h2><div class="cards">${SESSION_ORDER.map((sid) => sessionCard(1, sid)).join('')}</div>`;
  } else if (pos.status === 'after') {
    html += `<div class="banner good"><b>Plan de 8 semanas completado</b><span>Revisá tu progreso y, si querés arrancar otro bloque, cambiá la fecha de inicio en Ajustes.</span></div>
      <a class="btn primary block" href="#/progreso">Ver progreso</a>`;
  } else {
    const w = pos.week;
    const { from, to } = S.weekRange(w);
    html += `<div class="week-head"><span class="wk">Semana ${w} de ${WEEKS}</span><span class="muted">${fmtIso(from, { day: 'numeric', month: 'short' })} – ${fmtIso(to, { day: 'numeric', month: 'short' })}</span>${w === DELOAD_WEEK ? '<span class="tag deload">Descarga</span>' : ''}</div>`;
    html += weekStrip(w);
    html += todayLoadHint();

    const doneToday = S.logsOn(S.today()).filter((l) => l.finishedAt);
    if (doneToday.length) html += `<h2 class="section-title">Hoy entrenaste</h2><div class="cards">${doneToday.map((l) => sessionCard(l.week, l.sid)).join('')}</div>`;

    const pending = pendingOf(w).filter((sid) => !running.some((l) => l.week === w && l.sid === sid));
    if (pending.length) {
      html += `<h2 class="section-title">Pendientes de la semana · elegí cuál hacer hoy</h2><div class="cards">${pending.map((sid) => sessionCard(w, sid)).join('')}</div>`;
    } else {
      html += `<div class="banner good"><b>Semana ${w} completa</b><span>Hiciste todas las sesiones de la semana.</span></div>`;
    }

    const done = SESSION_ORDER.filter((sid) => S.completion(w, sid).finished && !doneToday.some((l) => l.week === w && l.sid === sid));
    if (done.length) html += `<h2 class="section-title">Hechas esta semana</h2><div class="cards">${done.map((sid) => sessionCard(w, sid)).join('')}</div>`;

    if (w > 1) {
      const prev = pendingOf(w - 1).filter((sid) => CORE_SESSIONS.includes(sid));
      if (prev.length) html += `<a class="link-row" href="#/plan/${w - 1}"><span>Semana ${w - 1}: ${prev.length} ${prev.length === 1 ? 'sesión' : 'sesiones'} sin registrar</span>${CHEV}</a>`;
    }
  }
  html += `<h2 class="section-title">Timer rápido</h2>${quickTimers()}`;
  view.innerHTML = `<div class="page">${html}</div>`;
}

// ---------- Plan ----------

function renderPlan(week) {
  week = Math.min(Math.max(week || 1, 1), WEEKS);
  const pos = S.position();
  const { from, to } = S.weekRange(week);
  const chips = Array.from({ length: WEEKS }, (_, i) => {
    const w = i + 1;
    const done = CORE_SESSIONS.filter((sid) => S.completion(w, sid).finished).length;
    return `<a href="#/plan/${w}" class="wchip${w === week ? ' on' : ''}${pos.status === 'active' && w === pos.week ? ' now' : ''}">
      <b>S${w}</b><span>${w === DELOAD_WEEK ? 'Descarga' : `${done}/${CORE_SESSIONS.length}`}</span></a>`;
  }).join('');
  view.innerHTML = `<div class="page">
    <header class="masthead plain"><div><h1>Plan</h1><p>8 semanas · fuerza, potencia, velocidad y aeróbico</p></div></header>
    <nav class="wchips">${chips}</nav>
    <div class="week-head"><span class="wk">Semana ${week}</span><span class="muted">${fmtIso(from, { day: 'numeric', month: 'short' })} – ${fmtIso(to, { day: 'numeric', month: 'short' })}</span>${week === DELOAD_WEEK ? '<span class="tag deload">Descarga</span>' : ''}</div>
    ${weekStrip(week)}
    <p class="hint">${CAL} Cada sesión se hace el día que puedas: la fecha se elige dentro de la sesión. El día que figura es solo el sugerido.</p>
    <div class="cards">${SESSION_ORDER.map((sid) => sessionCard(week, sid)).join('')}</div>
    <a class="link-row" href="#/guia">Guía del plan y cambios aplicados ${CHEV}</a>
  </div>`;
  view.querySelector('.wchip.on')?.scrollIntoView({ inline: 'center', block: 'nearest' });
}

// ---------- Sesión ----------

function rxLine(it) {
  if (it.track === 'session') return [it.reps, it.load !== '—' ? it.load : ''].filter(Boolean).join(' · ');
  if (it.track === 'interval') return `${it.reps} fuerte + 3 min suave · ${it.load}`;
  const parts = [`${it.sets} × ${it.reps}`];
  if (it.load && it.load !== '—') parts.push(it.load);
  if (it.restLabel && it.restLabel !== '—') parts.push(`desc. ${it.restLabel}`);
  return parts.join(' · ');
}

function tags(it, week) {
  let t = '';
  if (it.ss) t += `<span class="tag ss">${esc(it.ss)}</span>`;
  if (it.isNew) t += '<span class="tag new">Ajuste</span>';
  if (it.conditional) t += `<span class="tag cond">Si ${esc(it.conditional.toLowerCase())} OK</span>`;
  if (it.optional) t += '<span class="tag opt">Opcional</span>';
  if (it.main && week === DELOAD_WEEK) t += '<span class="tag deload">Descarga</span>';
  return t;
}

function setRow(it, i, set) {
  const done = !!set?.done;
  const attrs = (f) => `data-f="${f}" data-item="${it.id}" data-i="${i}"`;
  let fields = '';
  if (it.track === 'load') {
    fields = `<label class="num"><input ${attrs('kg')} inputmode="decimal" value="${esc(set?.kg ?? '')}" placeholder="${it.kg != null ? dec(it.kg) : '—'}"><span>${it.unit === 'kg c/u' ? 'kg' : esc(it.unit || 'kg')}</span></label>
      <label class="num sm"><input ${attrs('reps')} inputmode="numeric" value="${esc(set?.reps ?? '')}" placeholder="${esc(it.repsN ?? String(it.reps).match(/\d+/)?.[0] ?? '')}"><span>reps</span></label>
      ${rpeSelect(attrs('rpe'), set?.rpe)}`;
  } else if (it.track === 'reps') {
    fields = `<label class="num sm"><input ${attrs('reps')} inputmode="numeric" value="${esc(set?.reps ?? '')}" placeholder="${esc(String(it.reps).match(/\d+/)?.[0] ?? '')}"><span>reps</span></label>
      ${rpeSelect(attrs('rpe'), set?.rpe)}`;
  } else if (it.track === 'distance') {
    fields = `<label class="num"><input ${attrs('cm')} inputmode="numeric" value="${esc(set?.cm ?? '')}" placeholder="mejor"><span>cm</span></label>`;
  } else if (it.track === 'time' || it.work) {
    const sec = it.work;
    const label = it.sides === 2 ? `${sec} s × 2 lados` : fmtRest(sec);
    fields = `<button class="play" data-a="play" data-item="${it.id}" data-i="${i}">${PLAY}${label}</button>`;
  } else {
    fields = `<span class="muted">${esc(it.reps)}</span>`;
  }
  return `<div class="set${done ? ' done' : ''}">
    <span class="n">${i + 1}</span>
    <div class="fields">${fields}</div>
    <button class="chk" data-a="set" data-item="${it.id}" data-i="${i}" aria-label="Marcar serie ${i + 1}" aria-pressed="${done}">${CHECK}</button>
  </div>`;
}

function itemCard(it, week, sid, log) {
  const e = log?.entries[it.id];
  let body = '';
  if (it.track === 'session') {
    const done = !!e?.done;
    body = `<div class="set session${done ? ' done' : ''}">
      <div class="fields">
        <label class="num"><input data-ef="min" data-item="${it.id}" inputmode="numeric" value="${esc(e?.min ?? '')}" placeholder="${it.minutes}"><span>min</span></label>
        ${rpeSelect(`data-ef="rpe" data-item="${it.id}"`, e?.rpe)}
      </div>
      <button class="chk" data-a="entry" data-item="${it.id}" aria-label="Registrar" aria-pressed="${done}">${CHECK}</button>
    </div>`;
  } else if (it.track === 'interval') {
    const done = !!e?.done;
    body = `<button class="btn primary block play-big" data-a="interval" data-item="${it.id}">${PLAY} Iniciar ${it.rounds} × 4 min</button>
    <div class="set session${done ? ' done' : ''}">
      <div class="fields">
        <label class="num sm"><input data-ef="rounds" data-item="${it.id}" inputmode="numeric" value="${esc(e?.rounds ?? '')}" placeholder="${it.rounds}"><span>interv.</span></label>
        <label class="num sm"><input data-ef="hr" data-item="${it.id}" inputmode="numeric" value="${esc(e?.hr ?? '')}" placeholder="—"><span>FC</span></label>
        ${rpeSelect(`data-ef="rpe" data-item="${it.id}"`, e?.rpe)}
      </div>
      <button class="chk" data-a="entry" data-item="${it.id}" aria-label="Registrar" aria-pressed="${done}">${CHECK}</button>
    </div>`;
  } else {
    const n = Math.max(it.sets, e?.sets?.length || 0);
    body = `<div class="sets">${Array.from({ length: n }, (_, i) => setRow(it, i, e?.sets?.[i])).join('')}</div>`;
  }

  let sug = '';
  if (it.main) {
    const sg = S.suggestion(it.id, week);
    if (sg && week !== DELOAD_WEEK) {
      const arrow = sg.dir > 0 ? '↑' : sg.dir < 0 ? '↓' : '=';
      const differs = it.kg == null || Math.abs(sg.kg - it.kg) > 0.01;
      sug = `<button class="sugg dir${sg.dir}" data-a="sugg" data-item="${it.id}" data-kg="${sg.kg}">
        <b>${arrow} Sugerido ${dec(sg.kg)} kg</b><span>${esc(sg.why)}${differs && it.kg != null ? ` · plan ${dec(it.kg)} kg` : ''}</span></button>`;
    }
  }

  const doneSets = (e?.sets || []).filter((x) => x.done).length;
  const complete = it.track === 'session' || it.track === 'interval' ? !!e?.done : doneSets >= it.sets;
  const restBtn = it.rest > 0 ? `<button class="ghost-btn" data-a="rest" data-item="${it.id}">${CLOCK}Descanso ${fmtRest(it.rest)}</button>` : '';
  const addBtn = (it.rest > 0 || it.ss) && it.track !== 'session' && it.track !== 'interval' ? `<button class="ghost-btn" data-a="addset" data-item="${it.id}">+ Serie</button>` : '';
  const foot = restBtn || addBtn ? `<div class="ex-foot">${restBtn}${addBtn}</div>` : '';

  return `<article class="ex${complete ? ' complete' : ''}${it.optional ? ' optional' : ''}" data-item="${it.id}">
    <header><h3>${esc(it.name)}</h3><div class="tags">${tags(it, week)}</div></header>
    <p class="rx">${esc(rxLine(it))}</p>
    ${it.cue ? `<p class="cue">${esc(it.cue)}</p>` : ''}
    ${sug}
    ${body}
    ${foot}
  </article>`;
}

function chipRow(field, from, to, value, labels) {
  let h = '';
  for (let v = from; v <= to; v++) h += `<button class="chip${String(value) === String(v) ? ' on' : ''}" data-a="lf" data-f="${field}" data-v="${v}">${labels ? labels[v - from] : v}</button>`;
  return `<div class="chips c${to - from + 1}">${h}</div>`;
}

function closingCard(week, sid, log) {
  const finished = !!log?.finishedAt;
  const mins = log ? S.sessionMinutes(log) : 0;
  return `<section class="closing">
    <h2>Cierre de la sesión</h2>
    <label class="lbl">RPE de la sesión <small>¿qué tan dura fue? 1 = muy fácil · 10 = máximo</small></label>
    ${chipRow('rpe', 1, 10, log?.rpe)}
    <label class="lbl">Dolor <small>0 = nada · 10 = máximo (hombro, lumbar, etc.)</small></label>
    ${chipRow('pain', 0, 10, log?.pain)}
    <label class="lbl">Sueño de anoche</label>
    ${chipRow('sleep', 1, 5, log?.sleep, ['Malo', 'Regular', 'Ok', 'Bueno', 'Muy bueno'])}
    <label class="lbl" for="mins">Duración <small>${S.realMinutes(log || {}) != null ? `cronometrado: ${S.realMinutes(log)} min · ` : ''}corregila si registraste después</small></label>
    <label class="num wide"><input id="mins" data-lf="minutes" inputmode="numeric" value="${esc(log?.minutes ?? '')}" placeholder="${log ? S.sessionMinutes({ ...log, minutes: null, finishedAt: log.finishedAt || Date.now() }) : SESSIONS[sid].est}"><span>min</span></label>
    <label class="lbl" for="notes">Notas <small>fatiga, molestias, cómo salió el tenis</small></label>
    <textarea id="notes" data-lf="notes" rows="3" placeholder="Opcional">${esc(log?.notes || '')}</textarea>
    ${
      finished
        ? `<p class="summary">${CHECK} Terminada${mins ? ` · ${mins} min` : ''}${log.rpe && mins ? ` · carga ${Math.round(log.rpe * mins)} UA` : ''}</p>
           <div class="row2"><button class="btn" data-a="reopen">Reabrir</button><button class="btn danger" data-a="dellog">Borrar registro</button></div>`
        : `<button class="btn primary block" data-a="finish">Terminar sesión</button>`
    }
  </section>`;
}

// Fecha real de la sesión: hoy por defecto, editable (para registrar otro día o corregir).
function dateBlock(week, sid, log) {
  const iso = log?.date && (log.dateSet || log.startedAt) ? log.date : S.today();
  const sug = S.suggestedDate(week, sid);
  const { from, to } = S.weekRange(week);
  const out = !S.inWeek(iso, week);
  const hint = S.intensityHint(iso, week, sid);
  return `<div class="date-block">
    <label class="date-row">
      <span>${CAL}<b>Fecha</b><small>${iso === S.today() ? 'hoy · ' : ''}sugerida: ${dayShort(sug)}</small></span>
      <input type="date" data-a-date value="${iso}">
    </label>
    ${out ? `<p class="date-note">Esa fecha cae fuera de la semana ${week} (${fmtIso(from, { day: 'numeric', month: 'short' })} – ${fmtIso(to, { day: 'numeric', month: 'short' })}). Igual cuenta para la semana ${week} del plan.</p>` : ''}
    ${hint ? `<div class="tip-box ${hint.level}">${esc(hint.text)}</div>` : ''}
  </div>`;
}

function renderSession(week, sid) {
  if (!SESSIONS[sid] || !(week >= 1 && week <= WEEKS)) return (location.hash = '#/hoy');
  cur = { week, sid };
  const s = sessionFor(sid, week);
  const log = S.getLog(week, sid);
  const running = log?.startedAt && !log.finishedAt;

  const blocks = [];
  for (const it of s.items) {
    let b = blocks.find((x) => x.name === it.block);
    if (!b) blocks.push((b = { name: it.block, items: [] }));
    b.items.push(it);
  }

  const idx = SESSION_ORDER.indexOf(sid);
  const prev = idx > 0 ? [week, SESSION_ORDER[idx - 1]] : week > 1 ? [week - 1, SESSION_ORDER.at(-1)] : null;
  const next = idx < SESSION_ORDER.length - 1 ? [week, SESSION_ORDER[idx + 1]] : week < WEEKS ? [week + 1, SESSION_ORDER[0]] : null;

  let status = '';
  if (log?.finishedAt) status = `<div class="status done">${CHECK} Sesión terminada · ${dayShort(log.date)}</div>`;
  // Barra fija arriba mientras la sesión está en curso: tiempo total y cronómetro siempre a mano.
  else if (running)
    status = `<div class="status live">
      <span class="dot"></span>
      <span class="live-txt"><b>${esc(s.short || s.title)}</b>En curso</span>
      <b class="elapsed">${fmtClock(Date.now() - log.startedAt)}</b>
      <button class="mini-btn" data-a="sw" aria-label="Abrir cronómetro">${CLOCK}</button>
    </div>`;
  else status = `<button class="btn primary block start" data-a="start">${PLAY} Empezar sesión</button>`;

  view.innerHTML = `<div class="page session-page">
    <nav class="navbar">
      <a class="back" href="#/plan/${week}">${BACK}Semana ${week}</a>
      <span class="pn">
        ${prev ? `<a href="#/s/${prev[0]}/${prev[1]}" aria-label="Sesión anterior">${BACK}</a>` : ''}
        ${next ? `<a href="#/s/${next[0]}/${next[1]}" aria-label="Sesión siguiente" class="fwd">${BACK}</a>` : ''}
      </span>
    </nav>
    <header class="hero kind-${s.kind}">
      <span class="eyebrow">${kindIcon(s.kind)}Semana ${week}${week === DELOAD_WEEK ? ' · Descarga' : ''}${s.optional ? ' · Opcional' : ''}</span>
      <h1>${esc(s.title)}</h1>
      <div class="progress"><i style="transform:scaleX(${S.completion(week, sid).pct})"></i></div>
    </header>
    ${dateBlock(week, sid, log)}
    ${status}
    ${s.note ? `<div class="tip-box">${esc(s.note)}</div>` : ''}
    ${blocks.map((b) => `<h2 class="section-title">${esc(b.name)}</h2>${b.items.map((it) => itemCard(it, week, sid, log)).join('')}`).join('')}
    ${closingCard(week, sid, log)}
  </div>`;

  if (running) {
    wake(true);
    clockId = setInterval(() => {
      const el = view.querySelector('.elapsed');
      const l = S.getLog(week, sid);
      if (el && l?.startedAt) el.textContent = fmtClock(Date.now() - l.startedAt);
    }, 1000);
  }
}

function refreshCard(itemId) {
  if (!cur) return;
  const el = view.querySelector(`article.ex[data-item="${itemId}"]`);
  if (!el) return;
  const it = sessionFor(cur.sid, cur.week).items.find((x) => x.id === itemId);
  const tmp = document.createElement('div');
  tmp.innerHTML = itemCard(it, cur.week, cur.sid, S.getLog(cur.week, cur.sid));
  el.replaceWith(tmp.firstElementChild);
  const bar = view.querySelector('.hero .progress i');
  if (bar) bar.style.transform = `scaleX(${S.completion(cur.week, cur.sid).pct})`;
}

function itemNow(itemId) {
  return sessionFor(cur.sid, cur.week).items.find((x) => x.id === itemId);
}

// Marca una serie con los valores por defecto (los placeholders) si no se escribió nada.
function markSet(week, sid, it, i, done) {
  if (done && it.track === 'load') {
    const set = S.getLog(week, sid)?.entries[it.id]?.sets?.[i] || {};
    if ((set.kg == null || set.kg === '') && it.kg != null) S.setField(week, sid, it.id, i, 'kg', it.kg);
    if ((set.reps == null || set.reps === '') && it.repsN) S.setField(week, sid, it.id, i, 'reps', it.repsN);
  }
  if (done && it.track === 'reps') {
    const set = S.getLog(week, sid)?.entries[it.id]?.sets?.[i] || {};
    const n = Number(String(it.reps).match(/\d+/)?.[0]);
    if ((set.reps == null || set.reps === '') && n) S.setField(week, sid, it.id, i, 'reps', n);
  }
  S.toggleSet(week, sid, it.id, i, done);
}

function ensureStarted() {
  const log = S.getLog(cur.week, cur.sid);
  if (!log?.startedAt) {
    S.startSession(cur.week, cur.sid);
    renderSession(cur.week, cur.sid);
  }
}

// ---------- Progreso ----------

function weeklyBest(itemId, field, onlyDone = false) {
  return Array.from({ length: WEEKS }, (_, i) => {
    let best = null;
    for (const sid of SESSION_ORDER) {
      const sets = S.getLog(i + 1, sid)?.entries[itemId]?.sets || [];
      for (const x of sets) if ((!onlyDone || x.done) && parseNum(x[field]) != null) best = Math.max(best ?? 0, parseNum(x[field]));
    }
    return best;
  });
}

function renderProgress() {
  const pos = S.position();
  const curWeek = pos.status === 'active' ? pos.week : null;
  const logs = S.allLogs();

  // Adherencia: sesiones clave terminadas sobre el total del plan.
  let done = 0;
  for (let w = 1; w <= WEEKS; w++) for (const sid of CORE_SESSIONS) if (S.completion(w, sid).finished) done++;
  const load = Array.from({ length: WEEKS }, (_, i) =>
    logs.filter((l) => l.week === i + 1).reduce((acc, l) => acc + (S.sessionRpe(l) || 0) * S.sessionMinutes(l), 0)
  );
  const jumps = weeklyBest('salto_h', 'cm');
  const bestJump = Math.max(0, ...jumps.filter((v) => v != null));
  const pains = logs.filter((l) => l.pain != null && l.pain !== '').map((l) => Number(l.pain));

  const tiles = `<div class="tiles">
    <div class="tile"><span>Sesiones clave hechas</span><b>${done}<small>/${CORE_SESSIONS.length * WEEKS}</small></b></div>
    <div class="tile"><span>Semana</span><b>${curWeek || (pos.status === 'after' ? WEEKS : '—')}<small>/${WEEKS}</small></b></div>
    <div class="tile"><span>Mejor salto</span><b>${bestJump ? `${bestJump}<small> cm</small>` : '—'}</b></div>
    <div class="tile"><span>Dolor promedio</span><b>${pains.length ? dec(Math.round((pains.reduce((a, b) => a + b, 0) / pains.length) * 10) / 10) : '—'}<small>/10</small></b></div>
  </div>`;

  const lifts = MAIN_LIFTS.map((id) => {
    const it = findItem(id);
    const sid = SESSION_ORDER.find((k) => SESSIONS[k].items.some((x) => x.id === id));
    const plan = Array.from({ length: WEEKS }, (_, i) => sessionFor(sid, i + 1).items.find((x) => x.id === id).kg);
    return lineChart({ id: `ch-${id}`, title: it.name, unit: it.unit === 'kg c/u' ? 'kg c/u' : 'kg', plan, real: weeklyBest(id, 'kg', true), current: curWeek });
  }).join('');

  const hist = logs
    .filter((l) => l.startedAt || Object.keys(l.entries).length)
    .sort((a, b) => (b.date || '').localeCompare(a.date || '') || (b.startedAt || 0) - (a.startedAt || 0))
    .map((l) => {
      const c = S.completion(l.week, l.sid);
      const mins = S.sessionMinutes(l);
      const rpe = S.sessionRpe(l);
      return `<a class="hist-row" href="#/s/${l.week}/${l.sid}">
        <div class="hr-top"><b>${esc(SESSIONS[l.sid].title)}</b><span>Semana ${l.week}</span></div>
        <span class="hr-title">${l.date ? esc(fmtIso(l.date, { weekday: 'long', day: 'numeric', month: 'short' })) : ''}</span>
        <span class="hr-meta">${c.finished ? 'Hecha' : `${Math.round(c.pct * 100)}%`}${mins ? ` · ${mins} min` : ''}${rpe ? ` · RPE ${dec(rpe)}` : ''}${l.pain != null && l.pain !== '' ? ` · dolor ${l.pain}/10` : ''}</span>
      </a>`;
    })
    .join('');

  view.innerHTML = `<div class="page">
    <header class="masthead plain"><div><h1>Progreso</h1><p>Lo que registraste contra la meta del plan</p></div></header>
    ${tiles}
    <h2 class="section-title">Ejercicios principales</h2>
    <div class="charts">${lifts}</div>
    <h2 class="section-title">Potencia y carga</h2>
    <div class="charts">
      ${lineChart({ id: 'ch-jump', title: 'Salto horizontal (mejor del día)', unit: 'cm', real: jumps, current: curWeek, minSpan: 20, empty: 'Anotá los cm en Saltos horizontales (tren inferior)' })}
      ${barChart({ id: 'ch-load', title: 'Carga semanal (RPE × minutos)', unit: 'UA', values: load, current: curWeek, tipFmt: (v, i) => `Semana ${i + 1} · ${Math.round(v || 0)} UA`, empty: 'Se calcula con el RPE y los minutos de cada sesión' })}
    </div>
    <h2 class="section-title">Historial</h2>
    <div class="hist">${hist || '<p class="muted pad">Todavía no registraste sesiones.</p>'}</div>
  </div>`;
  wireCharts(view);
}

// ---------- Guía ----------

function renderGuide() {
  view.innerHTML = `<div class="page">
    <nav class="navbar"><a class="back" href="#/mas">${BACK}Ajustes</a></nav>
    <header class="masthead plain"><div><h1>Guía del plan</h1><p>Objetivo: fuerza, potencia, velocidad/agilidad y capacidad aeróbica, compatible con 2 sesiones de tenis intenso por semana.</p></div></header>
    <h2 class="section-title">Cambios respecto del plan original</h2>
    <div class="guide">${CHANGES.map(([t, d]) => `<div class="g-item new"><b>${esc(t)}</b><p>${esc(d)}</p></div>`).join('')}</div>
    <h2 class="section-title">Indicaciones</h2>
    <div class="guide">${GUIDE.map(([t, d]) => `<div class="g-item"><b>${esc(t)}</b><p>${esc(d)}</p></div>`).join('')}</div>
    <h2 class="section-title">Valores actuales informados</h2>
    <div class="guide"><div class="g-item"><p>Trap bar ${BASELINE.trapbar} kg · Bulgarian ${BASELINE.bss} kg c/u · Peso muerto rumano ${BASELINE.rdl} kg · Remo ${BASELINE.remo} kg · Pulldown ${BASELINE.pulldown} kg · Press mancuernas ${BASELINE.press} kg c/u.</p></div></div>
    <p class="muted pad small">Este plan no reemplaza la indicación de tu kinesiólogo: ante dolor o dudas sobre el hombro, manda su criterio.</p>
  </div>`;
}

// ---------- Ajustes ----------

function toggle(key, label, hint = '') {
  const on = !!S.settings()[key];
  return `<label class="switch-row"><span>${esc(label)}${hint ? `<small>${esc(hint)}</small>` : ''}</span>
    <input type="checkbox" data-s="${key}"${on ? ' checked' : ''}><i></i></label>`;
}

function renderMore() {
  const st = S.settings();
  view.innerHTML = `<div class="page">
    <header class="masthead plain"><div><h1>Ajustes</h1><p>Fecha de inicio, sonido y backup</p></div></header>
    <h2 class="section-title">Plan</h2>
    <div class="group">
      <label class="field-row"><span>Lunes de inicio<small>Semana 1 arranca ese lunes</small></span><input type="date" data-s="startDate" value="${st.startDate}"></label>
      <a class="field-row" href="#/guia"><span>Guía del plan y cambios</span>${CHEV}</a>
    </div>
    <h2 class="section-title">Timer</h2>
    <div class="group">
      ${toggle('autoRest', 'Descanso automático', 'Al marcar una serie arranca el descanso del ejercicio')}
      ${toggle('sound', 'Sonido', 'Pitidos en los últimos 3 s y al terminar; suena aunque el iPhone esté en silencio')}
      ${toggle('voice', 'Voz', 'Anuncia fases: “Fuerte”, “Suave”, “Cambio de lado”')}
      ${toggle('vibrate', 'Vibración', 'Solo Android; el iPhone no la permite desde la web')}
      <button class="field-row" data-a="test-sound"><span>Probar sonido</span>${CHEV}</button>
    </div>
    <h2 class="section-title">Datos</h2>
    <div class="group">
      <button class="field-row" data-a="export-csv"><span>Exportar registro (CSV)<small>Mismas columnas que la hoja “Registro”</small></span>${CHEV}</button>
      <button class="field-row" data-a="export-json"><span>Exportar backup (JSON)</span>${CHEV}</button>
      <button class="field-row" data-a="import"><span>Importar backup</span>${CHEV}</button>
      <button class="field-row danger" data-a="reset"><span>Borrar todos los registros</span></button>
    </div>
    <p class="muted pad small">Los datos se guardan solo en este dispositivo. Exportá un backup de vez en cuando. · v${VERSION}</p>
    <input type="file" id="import-file" accept="application/json,.json" hidden>
  </div>`;
}

async function shareOrDownload(name, text, type) {
  const file = new File([text], name, { type });
  try {
    if (navigator.canShare?.({ files: [file] })) {
      await navigator.share({ files: [file], title: name });
      return;
    }
  } catch (e) {
    if (e?.name === 'AbortError') return;
  }
  const url = URL.createObjectURL(file);
  const a = document.createElement('a');
  a.href = url;
  a.download = name;
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 2000);
}

// ---------- Eventos ----------

view.addEventListener('click', (e) => {
  const b = e.target.closest('[data-a]');
  if (!b) return;
  sound.ensure();
  const a = b.dataset.a;
  const id = b.dataset.item;
  const i = Number(b.dataset.i);

  if (a === 'qt') {
    startTimer({ title: 'Timer', phases: restPhases(Number(b.dataset.sec), 'Timer rápido').map((p) => ({ ...p, label: 'Timer' })) });
    return;
  }
  if (a === 'sw') {
    startTimer({ title: 'Cronómetro', phases: stopwatchPhases() });
    return;
  }
  if (a === 'test-sound') {
    voice.unlock();
    sound.play('count');
    setTimeout(() => sound.play('go'), 400);
    if (S.settings().voice) setTimeout(() => voice.say('Vamos'), 900);
    return;
  }
  if (a === 'export-csv') return shareOrDownload(`pf-tenis-registro-${S.today()}.csv`, '﻿' + S.exportCSV(), 'text/csv');
  if (a === 'export-json') return shareOrDownload(`pf-tenis-backup-${S.today()}.json`, S.exportJSON(), 'application/json');
  if (a === 'import') return document.getElementById('import-file')?.click();
  if (a === 'reset') {
    if (confirm('¿Borrar todos los registros de sesiones? No se puede deshacer (salvo que tengas un backup).')) {
      S.resetAll();
      route();
    }
    return;
  }

  if (!cur) return;
  const { week, sid } = cur;

  if (a === 'start') {
    voice.unlock();
    // La fecha elegida en el selector (si la cambiaste antes de empezar) se respeta.
    const picked = view.querySelector('[data-a-date]')?.value;
    if (picked && picked !== S.today()) S.setDate(week, sid, picked);
    S.startSession(week, sid);
    wake(true);
    renderSession(week, sid);
  } else if (a === 'set') {
    const it = itemNow(id);
    const was = !!S.getLog(week, sid)?.entries[id]?.sets?.[i]?.done;
    ensureStarted();
    markSet(week, sid, it, i, !was);
    refreshCard(id);
    if (!was && S.settings().autoRest && it.rest > 0) {
      const total = Math.max(it.sets, S.getLog(week, sid).entries[id].sets.length);
      startTimer({ title: it.name, phases: restPhases(it.rest, `${it.name} · serie ${i + 1}/${total} hecha`), ctx: { kind: 'rest', week, sid, itemId: id } });
    }
  } else if (a === 'play') {
    const it = itemNow(id);
    ensureStarted();
    voice.unlock();
    startTimer({
      title: it.name,
      phases: workPhases({ name: it.name, sec: it.work, sides: it.sides || 1, rest: S.settings().autoRest ? it.rest || 0 : 0, setNo: i + 1, sets: it.sets }),
      ctx: { kind: 'work', week, sid, itemId: id, setIdx: i },
    });
  } else if (a === 'interval') {
    const it = itemNow(id);
    ensureStarted();
    voice.unlock();
    startTimer({ title: it.name, phases: intervalPhases({ rounds: it.rounds, work: it.work, recover: it.recover }), ctx: { kind: 'interval', week, sid, itemId: id, rounds: 0 } });
  } else if (a === 'rest') {
    const it = itemNow(id);
    startTimer({ title: it.name, phases: restPhases(it.rest, it.name), ctx: { kind: 'rest', week, sid, itemId: id } });
  } else if (a === 'addset') {
    const it = itemNow(id);
    const log = S.ensureLog(week, sid);
    const e = S.entry(log, id);
    const n = Math.max(it.sets, e.sets.length);
    S.setField(week, sid, id, n, 'extra', true);
    refreshCard(id);
  } else if (a === 'sugg') {
    const kg = Number(b.dataset.kg);
    const it = itemNow(id);
    const sets = S.getLog(week, sid)?.entries[id]?.sets || [];
    for (let k = 0; k < it.sets; k++) if (!sets[k]?.done) S.setField(week, sid, id, k, 'kg', kg);
    refreshCard(id);
  } else if (a === 'entry') {
    const it = itemNow(id);
    const e = S.getLog(week, sid)?.entries[id];
    const now = !e?.done;
    if (now && it.track === 'session' && !e?.min) S.setEntryField(week, sid, id, 'min', it.minutes);
    if (now && it.track === 'interval' && !e?.rounds) S.setEntryField(week, sid, id, 'rounds', it.rounds);
    S.setEntryField(week, sid, id, 'done', now);
    if (now && !S.getLog(week, sid).startedAt) S.setLogField(week, sid, 'startedAt', Date.now());
    refreshCard(id);
  } else if (a === 'lf') {
    const f = b.dataset.f;
    const v = Number(b.dataset.v);
    const log = S.getLog(week, sid);
    const same = log && String(log[f]) === String(v);
    S.setLogField(week, sid, f, same ? null : v);
    b.parentElement.querySelectorAll('.chip').forEach((c) => c.classList.toggle('on', !same && c === b));
  } else if (a === 'finish') {
    S.finishSession(week, sid);
    if (activeTimer()?.ctx?.week === week && activeTimer()?.ctx?.sid === sid) stopTimer();
    wake(false);
    renderSession(week, sid);
    view.querySelector('.closing')?.scrollIntoView({ block: 'center' });
  } else if (a === 'reopen') {
    S.reopenSession(week, sid);
    renderSession(week, sid);
  } else if (a === 'dellog') {
    if (confirm('¿Borrar el registro de esta sesión?')) {
      S.deleteLog(week, sid);
      renderSession(week, sid);
    }
  }
});

view.addEventListener('input', (e) => {
  const el = e.target;
  if (cur && el.dataset.f && el.dataset.item) {
    const v = el.tagName === 'SELECT' ? el.value : el.value.replace(',', '.');
    S.setField(cur.week, cur.sid, el.dataset.item, Number(el.dataset.i), el.dataset.f, v === '' ? null : v);
  } else if (cur && el.dataset.ef && el.dataset.item) {
    S.setEntryField(cur.week, cur.sid, el.dataset.item, el.dataset.ef, el.value === '' ? null : el.value);
  } else if (cur && el.dataset.lf) {
    S.setLogField(cur.week, cur.sid, el.dataset.lf, el.value);
  }
});

view.addEventListener('change', (e) => {
  const el = e.target;
  if (cur && el.hasAttribute('data-a-date')) {
    if (!el.value) return;
    S.setDate(cur.week, cur.sid, el.value);
    const y = window.scrollY;
    renderSession(cur.week, cur.sid);
    window.scrollTo(0, y);
    return;
  }
  if (el.dataset.s) {
    const key = el.dataset.s;
    if (key === 'startDate') {
      if (!el.value) return;
      const mon = S.isoDate(S.mondayOf(S.parseDate(el.value)));
      el.value = mon;
      S.updateSettings({ startDate: mon });
    } else S.updateSettings({ [key]: el.checked });
  }
  if (el.id === 'import-file' && el.files?.[0]) {
    el.files[0].text().then((txt) => {
      try {
        S.importJSON(txt);
        alert('Backup importado.');
        route();
      } catch (err) {
        alert(err.message || 'No se pudo importar el archivo.');
      }
    });
    el.value = '';
  }
});

// Eventos del timer: marcar series cronometradas e intervalos al completarse.
onTimer((type, { phase, ctx } = {}) => {
  if (!ctx) return;
  const { week, itemId } = ctx;
  const sid = ctx.sid || LEGACY_IDS[ctx.dayKey];
  if (!SESSIONS[sid]) return;
  const it = sessionFor(sid, week).items.find((x) => x.id === itemId);
  if (!it) return;
  const here = cur?.week === week && cur?.sid === sid;
  if (ctx.kind === 'work') {
    const isDone = () => !!S.getLog(week, sid)?.entries[itemId]?.sets?.[ctx.setIdx]?.done;
    if ((type === 'phase' && phase.kind === 'rest') || type === 'done') {
      if (!isDone()) {
        markSet(week, sid, it, ctx.setIdx, true);
        if (here) refreshCard(itemId);
      }
    }
  } else if (ctx.kind === 'interval') {
    if (type === 'phase-end' && phase.kind === 'work') {
      ctx.rounds = (ctx.rounds || 0) + 1;
      S.setEntryField(week, sid, itemId, 'rounds', ctx.rounds);
    }
    if (type === 'done') {
      S.setEntryField(week, sid, itemId, 'done', true);
      if (here) refreshCard(itemId);
    }
  }
});

// ---------- Arranque ----------

restoreTimer();
route();

if ('serviceWorker' in navigator && location.protocol === 'https:') {
  navigator.serviceWorker.register('sw.js').catch(() => {});
}
navigator.storage?.persist?.().catch(() => {});
