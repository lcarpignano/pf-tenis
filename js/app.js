import { DAYS, SESSIONS, SESSION_ORDER, LEGACY_IDS, GUIDE, CHANGES, BASELINE, BLOCK_TYPES, BLOCK_ORDER, SEASON_TEMPLATE, isDeload, mainLiftsOf, sessionFor, findItem } from './plan.js';
import { INFO } from './info.js';
import { ALTS, REASONS } from './alts.js';
import * as S from './store.js';
import { sound, voice } from './audio.js';
import { startTimer, stopTimer, onTimer, restoreTimer, active as activeTimer, wake, restPhases, workPhases, intervalPhases, stopwatchPhases } from './timer.js';
import { lineChart, barChart, wireCharts } from './charts.js';

const view = document.getElementById('view');
const VERSION = '1.6.0';

// ---------- Utilidades ----------

const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);
const dec = (v) => String(v).replace('.', ',');
const dayName = (k) => DAYS.find((d) => d.key === k).name;
const fmtDate = (d, opts = { weekday: 'short', day: 'numeric', month: 'short' }) => d.toLocaleDateString('es-AR', opts);
const fmtIso = (iso, opts) => fmtDate(S.parseDate(iso), opts);
const cap = (t) => t.charAt(0).toUpperCase() + t.slice(1);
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
const PLUS = '<svg viewBox="0 0 24 24"><path d="M12 5v14M5 12h14"/></svg>';
const SWAP = '<svg viewBox="0 0 24 24"><path d="M7 7h12l-3.5-3.5M17 17H5l3.5 3.5"/></svg>';
const INFO_I = '<svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="9"/><path d="M12 11v5.5M12 7.6v.1"/></svg>';
const BACK = '<svg viewBox="0 0 24 24"><path d="M15 5l-7 7 7 7"/></svg>';

const RPE_OPTS = ['', '5', '6', '6.5', '7', '7.5', '8', '8.5', '9', '9.5', '10'];
const rpeSelect = (attrs, value) =>
  `<select class="rpe" ${attrs} aria-label="RPE">${RPE_OPTS.map((o) => `<option value="${o}"${String(value ?? '') === o ? ' selected' : ''}>${o ? `RPE ${dec(o)}` : 'RPE'}</option>`).join('')}</select>`;

// ---------- Router ----------
//   #/hoy              hoy
//   #/d/2026-12-16     un día
//   #/add/2026-12-16   elegir workout para ese día
//   #/l/<id>           un registro
//   #/plan/<bid>/3     semana 3 de un bloque (#/plan/3: del bloque actual)
//   #/s/<bid>/3/hip_a  vista previa de un workout con las cargas de la semana 3 de un bloque
//   #/bloques          tipos de bloque y tus bloques
//   #/bloque/hipertrofia  un tipo de bloque: sus workouts y empezarlo
//   #/s/t:hipertrofia/1/hip_a  vista previa de un workout de un tipo de bloque
//   #/progreso/<bid>   progreso de un bloque

let cur = null; // { id, block, week, sid, date } en la vista de un workout (id = null en la vista previa)
let clockId = null;

function route() {
  const parts = (location.hash.replace(/^#\/?/, '') || 'hoy').split('/');
  clearInterval(clockId);
  closeSheet();
  cur = null;
  const tab = parts[0];
  const tabOf = { s: 'plan', guia: 'mas', temporada: 'plan', bloques: 'plan', bloque: 'plan', l: 'hoy', d: 'hoy', add: 'hoy' };
  document.querySelectorAll('.tabbar a').forEach((a) => a.classList.toggle('on', a.dataset.tab === (tabOf[tab] || tab)));
  const now = S.position();
  if (tab === 'plan') {
    // #/plan/3 (versión anterior): semana 3 del bloque actual.
    if (/^\d+$/.test(parts[1] || '')) renderPlan(now.block?.id, Number(parts[1]));
    else renderPlan(parts[1] || now.block.id, Number(parts[2]) || null);
  } else if (tab === 's') {
    const old = /^\d+$/.test(parts[1] || '');
    const [bid, wk, sid] = old ? [now.block.id, parts[1], parts[2]] : [parts[1], parts[2], parts[3]];
    renderSession({ bid, week: Number(wk), sid: LEGACY_IDS[sid] || sid, date: S.today() });
  } else if (tab === 'temporada' || tab === 'bloques') renderBlocks();
  else if (tab === 'bloque') renderBlockType(parts[1]);
  else if (tab === 'l') renderSession({ id: parts[1] });
  else if (tab === 'd') renderDay(parts[1]);
  else if (tab === 'add') renderPicker(parts[1] || S.today());
  else if (tab === 'progreso') renderProgress(parts[1]);
  else if (tab === 'mas') renderMore();
  else if (tab === 'guia') renderGuide();
  else renderToday();
  window.scrollTo(0, 0);
}
window.addEventListener('hashchange', route);

const validIso = (iso) => /^\d{4}-\d{2}-\d{2}$/.test(iso || '') && !Number.isNaN(S.parseDate(iso).getTime());
const dayTitle = (iso) => (iso === S.today() ? 'Hoy' : cap(dayShort(iso)));
const countItems = (s) => `${s.items.length} ${s.items.length === 1 ? 'bloque' : 'ejercicios'} · ~${s.est} min`;
const btype = (b) => BLOCK_TYPES[b.type];
const weekLabel = (b, w) => `${btype(b).short} · semana ${w}`;
const weeksTxt = (n) => `${n} ${n === 1 ? 'semana' : 'semanas'}`;
const fmtShort = (iso) => fmtIso(iso, { day: 'numeric', month: 'short' });
const rangeOf = (b) => `${fmtShort(b.start)} – ${b.end ? fmtShort(b.end) : 'en curso'}`;
const targetsText = (t) => t.targets.map((x) => `${x.n} ${x.label.toLowerCase()}`).join(' · ');
// Un tipo de bloque sin empezar, para ver sus workouts (vista previa, semana 1).
const typeBlock = (type) => ({ id: `t:${type}`, type, start: S.today(), end: null, weeks: 1, virtual: true, preview: true });
// Semanas a partir de las cuales conviene pensar en cambiar de bloque.
const longAfter = (type) => ({ transicion: 2, mantenimiento: Infinity })[type] ?? BLOCK_TYPES[type].weeks;
const shortRange = (from, to) => `${fmtIso(from, { day: 'numeric', month: 'short' })} – ${fmtIso(to, { day: 'numeric', month: 'short' })}`;

// Línea de tiempo de tus bloques: un tramo por bloque, proporcional a sus semanas.
function seasonBar(selId = null) {
  const bl = S.blocks();
  if (!bl.length) return '';
  const segs = bl
    .map((b) => `<a class="sb-seg${b.id === selId ? ' on' : ''}${b.active ? ' live' : ''}" href="#/plan/${b.id}" style="flex:${b.weeks};--bc:${btype(b).color}" aria-label="${esc(`${btype(b).name}: ${rangeOf(b)}`)}"><span>${b.weeks >= 2 || bl.length < 4 ? esc(btype(b).short) : ''}</span></a>`)
    .join('');
  const last = bl[bl.length - 1];
  return `<div class="season-bar">${segs}</div>
    <div class="sb-dates"><span>${esc(fmtIso(bl[0].start, { day: 'numeric', month: 'short', year: '2-digit' }))}</span><span>${last.end ? esc(fmtIso(last.end, { day: 'numeric', month: 'short', year: '2-digit' })) : 'hoy'}</span></div>`;
}

// ---------- Tarjetas ----------

// Un registro: hecho, en curso o planificado.
function logCard(l, { big = false, showDate = false } = {}) {
  const s = SESSIONS[l.sid];
  const running = S.isRunning(l);
  const done = !running && S.isDone(l);
  const cls = running ? 'progress' : done ? 'done' : 'planned';
  const state = running ? 'En curso' : done ? 'Hecho' : 'Planificado';
  const own = S.where(l.date);
  const label = [state, showDate ? dayShort(l.date) : '', l.bid !== own.block.id || l.week !== own.week ? weekLabel(S.blockOfLog(l), l.week).toLowerCase() : ''].filter(Boolean).join(' · ');
  const mins = S.sessionMinutes(l);
  const rpe = S.sessionRpe(l);
  const meta = done ? [S.matchResult(l), mins ? `${mins} min` : '', rpe ? `RPE ${dec(rpe)}` : ''].filter(Boolean).join(' · ') || 'Sin detalles' : countItems(sessionFor(l.sid, l.week, S.blockOfLog(l), l));
  return `
  <a class="day-card kind-${s.kind}${big ? ' big' : ''} ${cls}" href="#/l/${l.id}">
    ${kindIcon(s.kind)}
    <div class="dc-body">
      <span class="dc-label">${esc(label)}</span>
      <h3>${esc(s.title)}</h3>
      <p>${esc(meta)}</p>
    </div>
    ${running ? `<span class="pill progress">${Math.round(S.completion(l).pct * 100)}%</span>` : ''}
    ${big ? `<span class="cta">${running ? 'Continuar' : done ? 'Ver registro' : 'Empezar'}</span>` : CHEV}
  </a>`;
}

// Un workout del plan con las cargas de una semana (vista previa).
function templateCard(block, week, sid) {
  const s = SESSIONS[sid];
  const times = S.allLogs().filter((l) => l.bid === block.id && l.week === week && l.sid === sid && S.isDone(l)).length;
  const label = times ? `Hecho ${times === 1 ? 'una vez' : `${times} veces`} esta semana` : `Sugerido: ${dayName(btype(block).days?.[sid] || s.day).toLowerCase()}`;
  return `
  <a class="day-card kind-${s.kind}${times ? ' done' : ''}" href="#/s/${block.id}/${week}/${sid}">
    ${kindIcon(s.kind)}
    <div class="dc-body">
      <span class="dc-label">${esc(label)}</span>
      <h3>${esc(s.title)}</h3>
      <p>${esc(countItems(sessionFor(sid, week, block)))}</p>
    </div>
    ${CHEV}
  </a>`;
}

// Calendario de la semana: cada día abre lo que hiciste o planificaste.
function weekStrip(block, week) {
  const t = S.today();
  return `<div class="week-strip">${S.weekDates(block, week)
    .map((iso, i) => {
      const logs = S.logsOn(iso);
      const dots = logs.length ? logs.map((l) => `<i class="k-${SESSIONS[l.sid].kind}${S.isDone(l) || S.isRunning(l) ? '' : ' plan'}"></i>`).join('') : '<i class="none"></i>';
      const title = logs.map((l) => SESSIONS[l.sid].short).join(' + ') || 'Sin workouts';
      return `<a class="ws-day${iso === t ? ' today' : ''}${logs.length ? ' has' : ''}" href="#/d/${iso}" aria-label="${esc(`${dayShort(iso)}: ${title}`)}">
        <span class="ws-name">${DAYS[i].short}</span><span class="ws-num">${S.parseDate(iso).getDate()}</span><span class="ws-dots">${dots}</span></a>`;
    })
    .join('')}</div>`;
}

const STRIP_LEGEND = `<div class="ws-legend"><span><i class="k-gym"></i>Gimnasio</span><span><i class="k-tennis"></i>Tenis</span><span><i class="k-cardio"></i>4×4</span><span><i class="k-recovery"></i>Suave</span></div>`;

function targetsRow(block, week) {
  return `<div class="targets">${S.weekTargets(block, week)
    .map((t) => `<span class="tgt${t.done >= t.n ? ' ok' : ''}">${t.done >= t.n ? CHECK : ''}${esc(t.label)} <b>${t.done}/${t.n}</b></span>`)
    .join('')}</div>`;
}

function quickTimers() {
  return `<div class="quick">
    ${[30, 60, 90, 120, 180].map((s) => `<button data-a="qt" data-sec="${s}">${fmtRest(s)}</button>`).join('')}
    <button data-a="sw">${CLOCK}Cronómetro</button>
  </div>`;
}

// Consejo para una fecha si los dos días anteriores fueron intensos.
function loadHint(iso) {
  const intense = (d) => S.logsOn(d).filter((l) => SESSIONS[l.sid].intense && S.isDone(l));
  const names = (d) => intense(d).map((l) => SESSIONS[l.sid].short).join(' + ');
  const d1 = S.addDays(iso, -1);
  const d2 = S.addDays(iso, -2);
  if (!intense(d1).length || !intense(d2).length) return '';
  const when = iso === S.today() ? ['Ayer', 'anteayer', 'hoy'] : [cap(dayShort(d1)), dayShort(d2), 'ese día'];
  return `<div class="tip-box warn">${when[0]} (${esc(names(d1))}) y ${when[1]} (${esc(names(d2))}) fueron intensos: ${when[2]} conviene tren superior, bici suave o descanso.</div>`;
}

const addButton = (iso) => `<a class="btn block add-btn" href="#/add/${iso}">${PLUS}Agregar workout</a>`;

function dayList(iso, { skipRunning = false } = {}) {
  const logs = S.logsOn(iso).filter((l) => !(skipRunning && S.isRunning(l)));
  if (!logs.length) return `<p class="muted pad">${iso === S.today() ? 'Todavía no agregaste nada para hoy.' : iso > S.today() ? 'Nada planificado.' : 'No registraste nada este día.'}</p>`;
  return `<div class="cards">${logs.map((l) => logCard(l)).join('')}</div>`;
}

// ---------- Hoy ----------

function renderToday() {
  const pos = S.position();
  const t = S.today();
  let html = `<header class="masthead"><img class="logo" src="icons/icon-192.png" alt=""><div><h1>PF Tenis</h1><p>${fmtDate(new Date(), { weekday: 'long', day: 'numeric', month: 'long' })}</p></div></header>`;

  const running = S.allLogs().filter(S.isRunning);
  html += running.map((l) => logCard(l, { big: true, showDate: l.date !== t })).join('');

  const b = pos.block;
  const t0 = btype(b);
  if (pos.status === 'none') {
    html += `<div class="banner"><b>Elegí un bloque para empezar</b><span>Cada bloque tiene sus workouts y sus metas por semana, y dura hasta que lo termines.</span></div>
      <a class="btn primary block" href="#/bloques">Ver bloques</a>`;
  } else if (pos.status === 'before') {
    html += `<div class="banner"><b>${esc(t0.name)} empieza el ${fmtIso(b.start, { weekday: 'long', day: 'numeric', month: 'long' })}</b>
      <span>${pos.daysToStart === 1 ? 'Falta 1 día' : `Faltan ${pos.daysToStart} días`}. Podés cambiar la fecha en Plan.</span></div>`;
  } else if (pos.status === 'gap') {
    html += `<div class="banner"><b>No tenés un bloque en curso</b><span>Terminaste ${esc(t0.name.toLowerCase())} el ${esc(dayShort(b.end))}. Lo que registres usa las cargas de su última semana.</span></div>
      <a class="btn primary block" href="#/bloques">Elegir el próximo bloque</a>`;
  } else {
    const { from, to } = S.weekRange(b, pos.week);
    html += `<a class="block-head" href="#/plan/${b.id}/${pos.week}" style="--bc:${t0.color}"><b>${esc(t0.name)}</b><span>semana ${pos.week} · ${b.end === t ? 'último día' : `desde el ${esc(dayShort(b.start))}`}</span>${CHEV}</a>`;
    if (pos.week > longAfter(b.type)) html += `<div class="tip-box info">Llevás ${weeksTxt(pos.week)} de ${esc(t0.short.toLowerCase())}; está pensado para ${esc(t0.suggest.toLowerCase())} Podés seguir o <a href="#/bloques"><u>pasar al siguiente</u></a>.</div>`;
    html += `<div class="week-head"><span class="wk">Semana ${pos.week}</span><span class="muted">${shortRange(from, to)}</span>${isDeload(b, pos.week) ? '<span class="tag deload">Descarga</span>' : ''}</div>`;
    html += weekStrip(b, pos.week) + targetsRow(b, pos.week);
  }
  html += loadHint(t);
  html += `<h2 class="section-title">Hoy</h2>${dayList(t, { skipRunning: true })}${addButton(t)}`;
  html += `<h2 class="section-title">Timer rápido</h2>${quickTimers()}`;
  view.innerHTML = `<div class="page">${html}</div>`;
}

// ---------- Un día ----------

function renderDay(iso) {
  if (!validIso(iso)) return (location.hash = '#/hoy');
  const w = S.where(iso);
  view.innerHTML = `<div class="page">
    <nav class="navbar">
      <a class="back" href="#/hoy">${BACK}Hoy</a>
      <span class="pn">
        <a href="#/d/${S.addDays(iso, -1)}" aria-label="Día anterior">${BACK}</a>
        <a href="#/d/${S.addDays(iso, 1)}" aria-label="Día siguiente" class="fwd">${BACK}</a>
      </span>
    </nav>
    <header class="masthead plain"><div><h1>${esc(dayTitle(iso))}</h1><p>${esc(fmtIso(iso, { weekday: 'long', day: 'numeric', month: 'long' }))}${w.status === 'active' ? ` · ${esc(weekLabel(w.block, w.week).toLowerCase())}` : ''}</p></div></header>
    ${weekStrip(w.block, w.week)}${STRIP_LEGEND}
    ${loadHint(iso)}
    <h2 class="section-title">${iso > S.today() ? 'Planificado' : 'Workouts'}</h2>
    ${dayList(iso)}
    ${addButton(iso)}
  </div>`;
}

// ---------- Elegir workout ----------

function renderPicker(iso) {
  if (!validIso(iso)) return (location.hash = '#/hoy');
  const { block, week } = S.where(iso);
  const targets = S.weekTargets(block, week);
  const same = S.logsOn(iso);
  const targetOf = (sid) => targets.find((t) => t.sids.includes(sid));
  const pending = (sid) => {
    const t = targetOf(sid);
    return t ? t.done + t.planned < t.n : false;
  };
  // Primero lo que falta para la meta; si venís de dos días intensos, primero lo liviano.
  const tired = !!loadHint(iso);
  const score = (sid) => (pending(sid) ? 1 : 0) + (tired && !SESSIONS[sid].intense ? 2 : 0);
  const mine = btype(block).sessions;
  const order = [...mine].sort((a, b) => score(b) - score(a) || mine.indexOf(a) - mine.indexOf(b));
  const others = SESSION_ORDER.filter((sid) => !mine.includes(sid));
  const card = (sid) => {
      const s = SESSIONS[sid];
      const t = targetOf(sid);
      const label = t ? `${t.label}: ${t.done} de ${t.n} esta semana${t.planned ? ` · ${t.planned} planificado${t.planned > 1 ? 's' : ''}` : ''}` : 'Opcional';
      return `
      <button class="day-card pick kind-${s.kind}" data-a="add" data-sid="${sid}" data-date="${iso}">
        ${kindIcon(s.kind)}
        <div class="dc-body">
          <span class="dc-label${pending(sid) ? ' due' : ''}">${esc(label)}</span>
          <h3>${esc(s.title)}</h3>
          <p>${esc(s.desc || countItems(s))}</p>
        </div>
        <span class="plus">${PLUS}</span>
      </button>`;
  };
  const cards = order.map(card).join('');
  view.innerHTML = `<div class="page">
    <nav class="navbar"><a class="back" href="${iso === S.today() ? '#/hoy' : `#/d/${iso}`}">${BACK}${esc(dayTitle(iso))}</a></nav>
    <header class="masthead plain"><div><h1>Agregar workout</h1><p>${iso === S.today() ? 'Para hoy' : `Para el ${esc(fmtIso(iso, { weekday: 'long', day: 'numeric', month: 'long' }))}`} · ${esc(weekLabel(block, week).toLowerCase())}</p></div></header>
    ${same.length ? `<div class="tip-box info">Ya tenés ${esc(same.map((l) => SESSIONS[l.sid].short).join(' + '))}. Podés sumar otro, incluso el mismo.</div>` : ''}
    ${loadHint(iso)}
    <div class="cards picks">${cards}</div>
    <details class="more-picks"><summary>Otros workouts</summary><div class="cards picks">${others.map(card).join('')}</div></details>
  </div>`;
}

// ---------- Plan ----------

function renderPlan(bid, week) {
  const pos = S.position();
  const bl = S.blocks();
  if (!bl.length) return (location.hash = '#/bloques');
  const block = S.blockById(bid) || (pos.block.virtual ? bl[bl.length - 1] : pos.block);
  const t = btype(block);
  const nowWeek = block.active && pos.status === 'active' && pos.block.id === block.id ? pos.week : null;
  // En curso: hasta la semana que viene, para planificar. Terminado: las que duró.
  const maxW = block.active ? (nowWeek || 1) + 1 : block.weeks;
  week = Math.min(Math.max(week || nowWeek || 1, 1), maxW);
  const { from, to } = S.weekRange(block, week);
  const chips = Array.from({ length: maxW }, (_, i) => {
    const w = i + 1;
    const p = S.weekProgress(block, w);
    return `<a href="#/plan/${block.id}/${w}" class="wchip${w === week ? ' on' : ''}${w === nowWeek ? ' now' : ''}">
      <b>S${w}</b><span>${isDeload(block, w) && !p.done ? 'Descarga' : `${p.done}/${p.total}`}</span></a>`;
  }).join('');
  const prev = bl[block.idx - 1];
  const next = bl[block.idx + 1];
  const last = block.idx === bl.length - 1;
  const state = block.active ? (block.future ? 'Próximo bloque' : 'Bloque en curso') : 'Bloque terminado';
  let actions = '';
  if (block.active) actions = `<button class="btn" data-a="blk-end" data-id="${block.id}">Terminar bloque</button><a class="btn primary" href="#/bloques">Cambiar de bloque</a>`;
  else if (last) actions = `<button class="btn" data-a="blk-resume" data-id="${block.id}">Reanudar</button><a class="btn primary" href="#/bloques">Elegir el próximo</a>`;
  view.innerHTML = `<div class="page">
    <header class="masthead plain"><div><h1>Plan</h1><p>Tus bloques · tocá un tramo para verlo</p></div></header>
    ${seasonBar(block.id)}
    <section class="block-card" style="--bc:${t.color}">
      <div class="bc-top">
        ${prev ? `<a class="bc-nav" href="#/plan/${prev.id}" aria-label="Bloque anterior">${BACK}</a>` : '<span class="bc-nav"></span>'}
        <div><span class="bc-n">${state}</span><h2>${esc(t.name)}</h2><span class="muted">${esc(rangeOf(block))} · ${weeksTxt(block.weeks)}</span></div>
        ${next ? `<a class="bc-nav fwd" href="#/plan/${next.id}" aria-label="Bloque siguiente">${BACK}</a>` : '<span class="bc-nav"></span>'}
      </div>
      <p>${esc(t.desc)}</p>
      ${t.tips?.length ? `<ul>${t.tips.map((x) => `<li>${esc(x)}</li>`).join('')}</ul>` : ''}
      ${actions ? `<div class="bc-actions">${actions}</div>` : ''}
      <label class="bc-start"><span>Empezó el</span><input type="date" data-bstart="${block.id}" value="${block.start}"></label>
      ${last && !S.logsInBlock(block.id).some(S.isDone) ? `<button class="bc-del" data-a="blk-del" data-id="${block.id}">Borrar este bloque (lo empecé por error)</button>` : ''}
    </section>
    ${nowWeek && nowWeek > longAfter(block.type) ? `<div class="tip-box info">Llevás ${weeksTxt(nowWeek)}; este bloque está pensado para ${esc(t.suggest.toLowerCase())} Desde la semana 8 se mantiene la estructura de la semana 7${t.deload ? ', con descarga cada 8 semanas' : ''}.</div>` : ''}
    <nav class="wchips">${chips}</nav>
    <div class="week-head"><span class="wk">Semana ${week}</span><span class="muted">${shortRange(from, to)}</span>${isDeload(block, week) ? '<span class="tag deload">Descarga</span>' : ''}${nowWeek && week > nowWeek ? '<span class="tag opt">Próxima</span>' : ''}</div>
    ${weekStrip(block, week)}${STRIP_LEGEND}
    ${targetsRow(block, week)}
    <p class="hint">${CAL} Tocá un día para agregar workouts: los que quieras, en el orden que quieras. Abajo ves los de este bloque con las cargas de esta semana.</p>
    <div class="cards">${t.sessions.map((sid) => templateCard(block, week, sid)).join('')}</div>
    <a class="link-row" href="#/bloques">Todos los bloques ${CHEV}</a>
    <a class="link-row" href="#/guia">Guía del plan y cambios aplicados ${CHEV}</a>
  </div>`;
  view.querySelector('.wchip.on')?.scrollIntoView({ inline: 'center', block: 'nearest' });
}

// ---------- Bloques ----------

function renderBlocks() {
  const pos = S.position();
  const act = S.activeBlock();
  const bl = S.blocks();
  const types = BLOCK_ORDER.map((k) => {
    const t = BLOCK_TYPES[k];
    const now = act?.type === k;
    return `<a class="type-card${now ? ' now' : ''}" href="#/bloque/${k}" style="--bc:${t.color}">
      <div class="tc-top"><h3>${esc(t.name)}</h3>${now ? `<span class="tag now">En curso${pos.status === 'active' ? ` · semana ${pos.week}` : ''}</span>` : ''}</div>
      <p>${esc(t.desc)}</p>
      <div class="tc-meta"><span><b>Duración:</b> ${esc(t.suggest)}</span><span><b>Por semana:</b> ${esc(targetsText(t))}</span></div>
      <span class="tc-cta">${now ? 'Ver sus workouts' : 'Ver workouts y empezar'}${CHEV}</span>
    </a>`;
  }).join('');
  const mine = [...bl]
    .reverse()
    .map((b) => {
      const n = S.logsInBlock(b.id).filter(S.isDone).length;
      return `<a class="hist-row blk-hist" href="#/plan/${b.id}" style="--bc:${btype(b).color}">
        <div class="hr-top"><b>${esc(btype(b).name)}</b><span>${b.active ? 'en curso' : weeksTxt(b.weeks)}</span></div>
        <span class="hr-title">${esc(rangeOf(b))}${b.active ? ` · semana ${b.weeks}` : ''}</span>
        <span class="hr-meta">${n ? `${n} workout${n > 1 ? 's' : ''}` : 'Sin workouts todavía'}</span>
      </a>`;
    })
    .join('');
  view.innerHTML = `<div class="page">
    <nav class="navbar"><a class="back" href="#/plan">${BACK}Plan</a></nav>
    <header class="masthead plain"><div><h1>Bloques</h1><p>Elegí qué bloque hacer y desde qué día. Dura hasta que lo termines.</p></div></header>
    ${act && !act.future ? `<a class="block-head" href="#/plan/${act.id}" style="--bc:${btype(act).color}"><b>${esc(btype(act).name)}</b><span>en curso desde el ${esc(dayShort(act.start))}</span>${CHEV}</a>` : pos.status === 'gap' ? '<div class="tip-box info">No tenés un bloque en curso. Elegí el próximo.</div>' : ''}
    <h2 class="section-title">Tipos de bloque</h2>
    <div class="types">${types}</div>
    ${mine ? `<h2 class="section-title">Tus bloques</h2>${seasonBar(act?.id)}<div class="hist">${mine}</div>` : ''}
    <h2 class="section-title">Orden sugerido para el año</h2>
    <div class="guide"><div class="g-item"><p>${SEASON_TEMPLATE.map((b) => `${esc(BLOCK_TYPES[b.type].short)} ${b.weeks}`).join(' → ')} semanas. Hipertrofia en la época de menos torneos y transición entre bloques. Es una guía: cada bloque dura lo que vos decidas.</p></div></div>
  </div>`;
}

let startDraft = null; // fecha elegida para empezar un bloque (se conserva mientras mirás sus workouts)

function startNote(type, iso) {
  const p = S.startPreview(type, iso);
  if (!p.ok) return { ok: false, text: p.why };
  if (p.replaces) {
    if (p.replaces.type === type) return { ok: false, text: `Ya empezaste ${BLOCK_TYPES[type].name.toLowerCase()} ese día.` };
    return { ok: true, text: `Reemplaza a ${BLOCK_TYPES[p.replaces.type].name.toLowerCase()}, que empezaba ese mismo día. Lo que ya registraste pasa a este bloque.` };
  }
  const ends = p.ends ? `${BLOCK_TYPES[p.ends.type].name} termina el ${dayShort(p.ends.end)}. ` : '';
  return { ok: true, text: `${ends}Dura hasta que lo termines o empieces otro.` };
}

function renderBlockType(type) {
  const t = BLOCK_TYPES[type];
  if (!t) return (location.hash = '#/bloques');
  const act = S.activeBlock();
  const iso = validIso(startDraft) ? startDraft : S.today();
  const note = startNote(type, iso);
  const vb = typeBlock(type);
  const running = act?.type === type && !act.future;
  view.innerHTML = `<div class="page">
    <nav class="navbar"><a class="back" href="#/bloques">${BACK}Bloques</a></nav>
    <section class="block-card" style="--bc:${t.color}">
      <div class="bc-top"><span class="bc-nav"></span><div><span class="bc-n">${running ? `En curso · semana ${S.position().week}` : 'Tipo de bloque'}</span><h2>${esc(t.name)}</h2><span class="muted">${esc(t.suggest)}</span></div><span class="bc-nav"></span></div>
      <p>${esc(t.desc)}</p>
      ${t.tips?.length ? `<ul>${t.tips.map((x) => `<li>${esc(x)}</li>`).join('')}</ul>` : ''}
      <div class="tc-meta"><span><b>Por semana:</b> ${esc(targetsText(t))}</span></div>
    </section>
    <section class="start-panel" style="--bc:${t.color}">
      <h2>${running ? `Empezar otro bloque de ${esc(t.short.toLowerCase())}` : `Empezar ${esc(t.name.toLowerCase())}`}</h2>
      <label class="date-row">
        <span>${CAL}<b>Desde</b><small>${iso === S.today() ? 'hoy' : esc(dayShort(iso))}</small></span>
        <input type="date" id="blk-date" value="${iso}">
      </label>
      <p class="start-note${note.ok ? '' : ' bad'}">${esc(note.text)}</p>
      <button class="btn primary block" data-a="blk-start" data-type="${type}" ${note.ok ? '' : 'disabled'}>Empezar ${esc(t.short.toLowerCase())}${iso === S.today() ? ' hoy' : ''}</button>
    </section>
    <h2 class="section-title">Workouts del bloque</h2>
    <p class="hint">${CAL} Cargas de la semana 1. Tocá uno para ver sus ejercicios.</p>
    <div class="cards">${t.sessions.map((sid) => templateCard(vb, 1, sid)).join('')}</div>
  </div>`;
}

// ---------- Workout ----------

// Se puede cambiar cualquier ejercicio salvo el tenis y el partido en sí.
const canSwap = (it) => it.track !== 'session' || !!ALTS[it.id];

function rxLine(it) {
  if (it.track === 'session') return [it.reps, it.load !== '—' ? it.load : ''].filter(Boolean).join(' · ');
  if (it.track === 'interval') return `${it.reps} fuerte + 3 min suave · ${it.load}`;
  // Combinados ("8 pogos + 2 frontales…"): "3 series: …" para que no se lea como 3 × 8.
  const combo = String(it.reps).includes(' + ');
  const parts = [combo ? `${it.sets} ${it.sets === 1 ? 'serie' : 'series'}: ${it.reps}` : `${it.sets} × ${it.reps}`];
  if (it.load && it.load !== '—') parts.push(it.load);
  if (it.restLabel && it.restLabel !== '—') parts.push(`desc. ${it.restLabel}`);
  return parts.join(' · ');
}

function tags(it, ctx) {
  let t = '';
  if (it.ss) t += `<span class="tag ss">${esc(it.ss)}</span>`;
  if (it.optional) t += '<span class="tag opt">Opcional</span>';
  if (it.main && isDeload(ctx.block, ctx.week)) t += '<span class="tag deload">Descarga</span>';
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
    fields = `<label class="num cm"><input ${attrs('cm')} inputmode="numeric" value="${esc(set?.cm ?? '')}" placeholder="mejor"><span>cm</span></label>`;
  } else if (it.track === 'time' || it.work) {
    const sec = it.work;
    const label = it.sides === 2 ? `${sec} s × 2 lados` : fmtRest(sec);
    fields = `<button class="play" data-a="play" data-item="${it.id}" data-i="${i}">${PLAY}${label}</button>`;
  } else {
    fields = `<span class="muted">${String(it.reps).length > 22 ? 'Vuelta completa' : esc(it.reps)}</span>`;
  }
  return `<div class="set${done ? ' done' : ''}">
    <span class="n">${i + 1}</span>
    <div class="fields">${fields}</div>
    <button class="chk" data-a="set" data-item="${it.id}" data-i="${i}" aria-label="Marcar serie ${i + 1}" aria-pressed="${done}">${CHECK}</button>
  </div>`;
}

// Cambio de un ejercicio: el del registro o, en la vista previa, el recordado.
function swapOf(itemId, log) {
  if (log) return S.subOf(log, itemId);
  const mem = S.rememberedSubs()[itemId];
  return mem ? { ...mem, remembered: true } : null;
}
const reasonLabel = (k) => REASONS.find((r) => r.key === k)?.label || '';

function skippedCard(it, sw) {
  return `<article class="ex skipped" data-item="${it.id}">
    <header><h3>${esc(it.name)}</h3><div class="tags"><span class="tag opt">Salteado</span></div></header>
    <p class="sub-line">${sw.reason ? `Motivo: ${esc(reasonLabel(sw.reason).toLowerCase())}` : 'Salteado en este workout'}</p>
    <div class="ex-foot"><button class="ghost-btn" data-a="sub-undo" data-item="${it.id}">Deshacer</button><button class="ghost-btn" data-a="exswap" data-item="${it.id}">${SWAP}Cambiar por otro</button></div>
  </article>`;
}

function itemCard(orig, ctx, log) {
  const sw = swapOf(orig.id, log);
  if (sw?.skip) return skippedCard(orig, sw);
  // Con un cambio: mismo esquema de series y reps, sin la carga del ejercicio original.
  const it = sw ? { ...orig, name: sw.name, kg: null, main: false, load: /kg/.test(String(orig.load)) ? '' : orig.load, cue: `${sw.note ? `${sw.note}. ` : ''}Mismas series, repeticiones y descansos; elegí una carga para llegar al RPE indicado.` } : orig;
  const e = log?.entries[it.id];
  let body = '';
  if (it.track === 'session') {
    const done = !!e?.done;
    const match = it.match
      ? `<div class="match">
          <div class="seg two">
            <button class="${e?.won === 'g' ? 'on good' : ''}" data-a="won" data-item="${it.id}" data-v="g">Gané</button>
            <button class="${e?.won === 'p' ? 'on bad' : ''}" data-a="won" data-item="${it.id}" data-v="p">Perdí</button>
          </div>
          <input class="score" data-ef="score" data-item="${it.id}" value="${esc(e?.score ?? '')}" placeholder="6-4 3-6 10-7" autocomplete="off" aria-label="Resultado">
        </div>`
      : '';
    body = `${match}<div class="set session${done ? ' done' : ''}">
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
    const sg = S.suggestion(it.id, ctx);
    if (sg && !isDeload(ctx.block, ctx.week)) {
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
    <header><h3>${esc(it.name)}</h3><div class="tags">${sw ? '<span class="tag cambio">Cambio</span>' : ''}${tags(it, ctx)}</div>${canSwap(orig) ? `<button class="info-btn" data-a="exswap" data-item="${it.id}" aria-label="Cambiar ${esc(it.name)}">${SWAP}</button>` : ''}${INFO[it.id] ? `<button class="info-btn" data-a="info" data-item="${it.id}" aria-label="Info de ${esc(orig.name)}">${INFO_I}</button>` : ''}</header>
    ${sw ? `<p class="sub-line">${SWAP}En lugar de ${esc(orig.name)}${sw.reason ? ` · ${esc(reasonLabel(sw.reason).toLowerCase())}` : ''}${sw.remembered ? ' · recordado' : ''}</p>` : ''}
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

function closingCard(log) {
  const finished = !!log.finishedAt;
  const mins = S.sessionMinutes(log);
  // Tenis y bici suave ya registran minutos y RPE en su tarjeta.
  const ownRpe = SESSIONS[log.sid].items.some((it) => it.track === 'session');
  return `<section class="closing">
    <h2>Cierre de la sesión</h2>
    ${ownRpe ? '' : `<label class="lbl">RPE de la sesión <small>¿qué tan dura fue? 1 = muy fácil · 10 = máximo</small></label>
    ${chipRow('rpe', 1, 10, log?.rpe)}`}
    <label class="lbl">Dolor <small>0 = nada · 10 = máximo (hombro, lumbar, etc.)</small></label>
    ${chipRow('pain', 0, 10, log?.pain)}
    <label class="lbl">Sueño de anoche</label>
    ${chipRow('sleep', 1, 5, log?.sleep, ['Malo', 'Regular', 'Ok', 'Bueno', 'Muy bueno'])}
    ${ownRpe ? '' : `<label class="lbl" for="mins">Duración <small>${S.realMinutes(log || {}) != null ? `cronometrado: ${S.realMinutes(log)} min · ` : ''}corregila si registraste después</small></label>
    <label class="num wide"><input id="mins" data-lf="minutes" inputmode="numeric" value="${esc(log?.minutes ?? '')}" placeholder="${S.sessionMinutes({ ...log, minutes: null, finishedAt: log.finishedAt || Date.now() }) || SESSIONS[log.sid].est}"><span>min</span></label>`}
    <label class="lbl" for="notes">Notas <small>fatiga, molestias, cómo salió el tenis</small></label>
    <textarea id="notes" data-lf="notes" rows="3" placeholder="Opcional">${esc(log?.notes || '')}</textarea>
    ${
      finished
        ? `<p class="summary">${CHECK} Terminada${mins ? ` · ${mins} min` : ''}${S.sessionRpe(log) && mins ? ` · carga ${Math.round(S.sessionRpe(log) * mins)} UA` : ''}</p>
           <div class="row2"><button class="btn" data-a="reopen">Reabrir</button><button class="btn danger" data-a="dellog">Borrar</button></div>`
        : `<button class="btn primary block" data-a="finish">Terminar sesión</button>
           <button class="btn danger block ghost" data-a="dellog">Borrar registro</button>`
    }
  </section>`;
}

// Fecha real del workout, editable. La semana (y sus cargas) acompaña a la fecha.
function dateBlock(log) {
  const iso = log?.date || cur.date;
  const hint = S.intensityHint(iso, cur.sid, log?.id || null);
  const own = S.where(iso);
  const same = own.block.id === cur.block.id && own.week === cur.week;
  return `<div class="date-block">
    <label class="date-row">
      <span>${CAL}<b>${iso === S.today() ? 'Hoy' : esc(cap(dayShort(iso)))}</b><small>cargas de ${esc(weekLabel(cur.block, cur.week).toLowerCase())}</small></span>
      <input type="date" data-a-date value="${iso}">
    </label>
    ${same ? '' : `<p class="date-note">Esa fecha es de ${esc(weekLabel(own.block, own.week).toLowerCase())}, pero usa las cargas de ${esc(weekLabel(cur.block, cur.week).toLowerCase())}.</p>`}
    ${hint ? `<div class="tip-box ${hint.level}">${esc(hint.text)}</div>` : ''}
  </div>`;
}

// target: { id } de un registro, o { bid, week, sid, date } para la vista previa.
function renderSession(target) {
  const log = target.id ? S.getLog(target.id) : null;
  if (target.id && !log) return (location.hash = '#/hoy');
  const isType = !log && String(target.bid).startsWith('t:');
  const block = log ? S.blockOfLog(log) : isType ? typeBlock(String(target.bid).slice(2)) : S.blockById(target.bid);
  if (!block || !BLOCK_TYPES[block.type]) return (location.hash = '#/hoy');
  cur = log ? { id: log.id, block, week: log.week, sid: log.sid, date: log.date } : { id: null, block, week: target.week, sid: target.sid, date: target.date };
  const { week, sid } = cur;
  if (!SESSIONS[sid] || !(week >= 1) || (block.end && !log && week > block.weeks)) return (location.hash = '#/hoy');
  clearInterval(clockId);
  const s = sessionFor(sid, week, block, log);
  const running = !!log && S.isRunning(log);
  const ctx = ctxNow();

  const blocks = [];
  for (const it of s.items) {
    let b = blocks.find((x) => x.name === it.block);
    if (!b) blocks.push((b = { name: it.block, items: [] }));
    b.items.push(it);
  }

  let status = '';
  if (log?.finishedAt) status = `<div class="status done">${CHECK} Terminado · ${dayShort(log.date)}</div>`;
  // Barra fija arriba mientras está en curso: tiempo total y cronómetro siempre a mano.
  else if (running)
    status = `<div class="status live">
      <span class="dot"></span>
      <span class="live-txt"><b>${esc(s.short || s.title)}</b>En curso</span>
      <b class="elapsed">${fmtClock(Date.now() - log.startedAt)}</b>
      <button class="mini-btn" data-a="sw" aria-label="Abrir cronómetro">${CLOCK}</button>
    </div>`;
  else if (log) status = `<div class="row2 start"><button class="btn primary" data-a="start">${PLAY} Empezar</button><button class="btn danger" data-a="dellog">Quitar</button></div>`;
  else if (block.preview) status = `<div class="tip-box info">Vista previa de ${esc(btype(block).name.toLowerCase())}. Para registrar este workout, primero <a href="#/bloque/${block.type}"><u>empezá el bloque</u></a>.</div>`;
  else status = `<div class="row2 start"><button class="btn primary" data-a="start">${PLAY} Empezar</button><button class="btn" data-a="plan">${CAL} Planificar</button></div>`;

  // Un registro de tenis puede pasar de entrenamiento a partido y al revés.
  const seg =
    log && s.kind === 'tennis'
      ? `<div class="seg three">${['tecnico', 'tenis', 'partido'].map((k) => `<button class="${k === sid ? 'on' : ''}" data-a="swap" data-sid="${k}">${{ tecnico: 'Técnico', tenis: 'Entrenamiento', partido: 'Partido' }[k]}</button>`).join('')}</div>`
      : '';

  const back = log ? (log.date === S.today() ? ['#/hoy', 'Hoy'] : [`#/d/${log.date}`, cap(dayShort(log.date))]) : block.preview ? [`#/bloque/${block.type}`, btype(block).short] : [`#/plan/${block.id}/${week}`, `Semana ${week}`];
  view.innerHTML = `<div class="page session-page">
    <nav class="navbar"><a class="back" href="${back[0]}">${BACK}${esc(back[1])}</a></nav>
    <header class="hero kind-${s.kind}">
      <span class="eyebrow">${kindIcon(s.kind)}${log ? '' : 'Vista previa · '}${esc(weekLabel(block, week))}${isDeload(block, week) ? ' · Descarga' : ''}</span>
      <h1>${esc(s.title)}</h1>
      ${log ? `<div class="progress"><i style="transform:scaleX(${S.completion(log).pct})"></i></div>` : ''}
    </header>
    ${seg}
    ${block.preview ? '' : dateBlock(log)}
    ${status}
    ${s.note ? `<div class="tip-box">${esc(s.note)}</div>` : ''}
    ${blocks.map((b) => `<h2 class="section-title">${esc(b.name)}</h2>${b.items.map((it) => itemCard(it, ctx, log)).join('')}`).join('')}
    ${log ? closingCard(log) : ''}
  </div>`;

  if (running) {
    wake(true);
    clockId = setInterval(() => {
      const el = view.querySelector('.elapsed');
      if (el) el.textContent = fmtClock(Date.now() - log.startedAt);
    }, 1000);
  }
}

function rerender() {
  const y = window.scrollY;
  renderSession(cur.id ? { id: cur.id } : { ...cur });
  window.scrollTo(0, y);
}

const itemNow = (itemId) => sessionFor(cur.sid, cur.week, cur.block, S.getLog(cur.id)).items.find((x) => x.id === itemId);
const ctxNow = () => ({ id: cur.id, sid: cur.sid, block: cur.block, week: cur.week, date: cur.date });

function refreshCard(itemId) {
  if (!cur) return;
  const el = view.querySelector(`article.ex[data-item="${itemId}"]`);
  const it = itemNow(itemId);
  if (!el || !it) return;
  const log = cur.id ? S.getLog(cur.id) : null;
  const tmp = document.createElement('div');
  tmp.innerHTML = itemCard(it, ctxNow(), log);
  el.replaceWith(tmp.firstElementChild);
  const bar = view.querySelector('.hero .progress i');
  if (bar && log) bar.style.transform = `scaleX(${S.completion(log).pct})`;
}

// Devuelve el registro de la vista actual. En la vista previa lo crea recién cuando registrás algo.
function ensureLog({ start = false } = {}) {
  let fresh = false;
  if (!cur.id) {
    const log = S.createLog({ sid: cur.sid, date: cur.date, bid: cur.block.id, week: cur.week });
    cur = { id: log.id, block: S.blockOfLog(log), week: log.week, sid: log.sid, date: log.date };
    history.replaceState(null, '', `#/l/${log.id}`);
    fresh = true;
  }
  const log = S.getLog(cur.id);
  if (start && !log.startedAt) {
    S.startSession(cur.id);
    rerender();
  } else if (fresh && start) rerender();
  return cur.id;
}

// Marca una serie con los valores por defecto (los placeholders) si no se escribió nada.
function markSet(logId, it, i, done) {
  if (done) {
    const set = S.getLog(logId)?.entries[it.id]?.sets?.[i] || {};
    const empty = (v) => v == null || v === '';
    if (it.track === 'load') {
      if (empty(set.kg) && it.kg != null && !S.subOf(S.getLog(logId), it.id)) S.setField(logId, it.id, i, 'kg', it.kg);
      if (empty(set.reps) && it.repsN) S.setField(logId, it.id, i, 'reps', it.repsN);
    } else if (it.track === 'reps') {
      const n = Number(String(it.reps).match(/\d+/)?.[0]);
      if (empty(set.reps) && n) S.setField(logId, it.id, i, 'reps', n);
    }
  }
  S.toggleSet(logId, it.id, i, done);
}

// ---------- Info de un ejercicio ----------

const sheet = document.getElementById('sheet');

function openInfo(itemId) {
  const info = INFO[itemId];
  const it = cur ? itemNow(itemId) : findItem(itemId);
  if (!info || !it) return;
  const block = (title, content) => (content ? `<section><h3>${title}</h3>${content}</section>` : '');
  const p = (t) => (t ? `<p>${esc(t)}</p>` : '');
  sheet.innerHTML = `<div class="sheet-inner">
    <header><h2>${esc(it.name)}</h2><button class="sheet-x" data-x aria-label="Cerrar"><svg viewBox="0 0 24 24"><path d="M6 6l12 12M18 6L6 18"/></svg></button></header>
    <p class="rx">${esc(rxLine(it))}</p>
    ${block('Por qué está en el plan', p(info.why))}
    ${block('Qué buscamos', p(info.goal))}
    ${block('Cómo hacerlo', info.how?.length ? `<ol>${info.how.map((x) => `<li>${esc(x)}</li>`).join('')}</ol>` : '')}
    ${block('Qué evitar', p(info.avoid))}
    ${block('Alternativa', p(info.alt))}
  </div>`;
  if (sheet.showModal) sheet.showModal();
  else sheet.setAttribute('open', '');
  sheet.scrollTop = 0;
}
let swapState = null; // { itemId, reason }

function openSwap(itemId) {
  const it = itemNow(itemId);
  if (!it) return;
  const log = cur.id ? S.getLog(cur.id) : null;
  const sw = swapOf(itemId, log);
  const alts = ALTS[itemId] || [];
  const mem = S.rememberedSubs()[itemId];
  swapState = { itemId, reason: sw?.reason && sw.reason !== 'equipo' ? sw.reason : null };
  sheet.innerHTML = `<div class="sheet-inner swap">
    <header><h2>Cambiar ejercicio</h2><button class="sheet-x" data-x aria-label="Cerrar"><svg viewBox="0 0 24 24"><path d="M6 6l12 12M18 6L6 18"/></svg></button></header>
    <p class="rx">${esc(it.name)} · ${esc(rxLine(it))}</p>
    ${sw && !sw.skip ? `<p class="sub-line">${SWAP}Ahora: ${esc(sw.name)}</p>` : ''}
    <section><h3>¿Por qué?</h3><div class="chips sw-reasons">${REASONS.map((r) => `<button class="chip${swapState.reason === r.key ? ' on' : ''}" data-sw="reason" data-v="${r.key}">${esc(r.label)}</button>`).join('')}</div>
      <div class="tip-box warn" id="sw-pain"${swapState.reason === 'dolor' ? '' : ' hidden'}>Con dolor articular, elegí algo que no lo reproduzca o salteá el ejercicio. Anotalo en el cierre de la sesión; si se repite, consultalo.</div>
      <div class="tip-box info" id="sw-fatiga"${swapState.reason === 'fatiga' ? '' : ' hidden'}>Con fatiga, una opción más liviana o una serie menos suele alcanzar. Si es general, cerrá antes la sesión.</div>
    </section>
    ${alts.length ? `<section><h3>Alternativas</h3><div class="sw-alts">${alts.map((a, i) => `<button class="sw-alt${sw?.name === a.name ? ' on' : ''}" data-sw="alt" data-i="${i}"><b>${esc(a.name)}</b><span>${esc(a.note)}</span></button>`).join('')}</div></section>` : ''}
    <section><h3>Otro ejercicio</h3><div class="sw-custom"><input id="sw-custom" type="text" placeholder="Nombre del ejercicio" autocomplete="off" value="${sw?.custom ? esc(sw.name) : ''}"><button class="btn" data-sw="custom">Usar</button></div></section>
    <label class="switch-row sw-remember"><span>Recordar para las próximas veces<small>Para un cambio de equipo que va a seguir: se aplica solo en los workouts nuevos</small></span><input type="checkbox" id="sw-remember"${mem ? ' checked' : ''}><i></i></label>
    <div class="sw-actions">
      ${sw && !sw.skip ? `<button class="btn" data-sw="undo">Volver a ${esc(it.name)}</button>` : ''}
      ${mem ? `<button class="btn ghost" data-sw="forget">Dejar de recordar ${esc(mem.name)}</button>` : ''}
      <button class="btn danger ghost" data-sw="skip">Saltear este ejercicio hoy</button>
    </div>
  </div>`;
  if (sheet.showModal) sheet.showModal();
  else sheet.setAttribute('open', '');
  sheet.scrollTop = 0;
}

function applySwap(sub) {
  const { itemId } = swapState;
  const logId = ensureLog();
  const remember = sheet.querySelector('#sw-remember')?.checked;
  if (sub && !sub.skip) {
    if (remember) S.rememberSub(itemId, sub);
    else if (S.rememberedSubs()[itemId]?.name === sub.name) S.rememberSub(itemId, null);
  }
  S.setSub(logId, itemId, sub);
  closeSheet();
  refreshCard(itemId);
}

sheet.addEventListener('click', (e) => {
  const b = e.target.closest('[data-sw]');
  if (!b || !swapState) return;
  const a = b.dataset.sw;
  const it = itemNow(swapState.itemId);
  if (a === 'reason') {
    swapState.reason = swapState.reason === b.dataset.v ? null : b.dataset.v;
    sheet.querySelectorAll('.sw-reasons .chip').forEach((c) => c.classList.toggle('on', c.dataset.v === swapState.reason));
    sheet.querySelector('#sw-pain').hidden = swapState.reason !== 'dolor';
    sheet.querySelector('#sw-fatiga').hidden = swapState.reason !== 'fatiga';
  } else if (a === 'alt') {
    const alt = (ALTS[swapState.itemId] || [])[Number(b.dataset.i)];
    if (alt) applySwap({ name: alt.name, note: alt.note, reason: swapState.reason });
  } else if (a === 'custom') {
    const name = sheet.querySelector('#sw-custom').value.trim();
    if (!name) return sheet.querySelector('#sw-custom').focus();
    applySwap({ name, note: '', reason: swapState.reason, custom: true });
  } else if (a === 'skip') {
    applySwap({ name: it.name, skip: true, reason: swapState.reason });
  } else if (a === 'undo') {
    applySwap(null);
  } else if (a === 'forget') {
    S.rememberSub(swapState.itemId, null);
    openSwap(swapState.itemId);
  }
});

function closeSheet() {
  if (sheet?.open) sheet.close ? sheet.close() : sheet.removeAttribute('open');
}
sheet.addEventListener('click', (e) => {
  if (e.target === sheet || e.target.closest('[data-x]')) closeSheet();
});

// ---------- Progreso ----------

function weeklyBest(block, itemId, field, onlyDone = false) {
  const best = Array(block.weeks).fill(null);
  for (const l of S.logsInBlock(block.id)) {
    if (l.week < 1 || l.week > block.weeks || l.subs?.[itemId]) continue;
    for (const x of l.entries[itemId]?.sets || []) {
      const v = parseNum(x[field]);
      if ((!onlyDone || x.done) && v != null) best[l.week - 1] = Math.max(best[l.week - 1] ?? 0, v);
    }
  }
  return best;
}

function renderProgress(bid) {
  const pos = S.position();
  // Bloques de la temporada más los borrados que tienen registros.
  const groups = [...S.blocks()];
  for (const l of S.allLogs()) if (!groups.some((g) => g.id === l.bid)) groups.push(S.blockOfLog(l));
  if (!groups.length) {
    view.innerHTML = `<div class="page"><header class="masthead plain"><div><h1>Progreso</h1><p>Lo que registraste contra la meta de cada bloque</p></div></header>
      <p class="muted pad">Todavía no empezaste ningún bloque.</p><a class="btn primary block" href="#/bloques">Ver bloques</a></div>`;
    return;
  }
  const block = groups.find((g) => g.id === bid) || (pos.block.virtual ? groups[0] : pos.block);
  const curWeek = pos.status === 'active' && pos.block.id === block.id ? pos.week : null;
  const blogs = S.logsInBlock(block.id).filter(S.isDone);
  const logs = S.allLogs().filter(S.isDone);
  const W = block.weeks;

  // Adherencia: lo hecho contra la meta semanal (lo que hagas de más no suma).
  let done = 0;
  let goal = 0;
  for (let w = 1; w <= W; w++) {
    const p = S.weekProgress(block, w);
    done += p.done;
    goal += p.total;
  }
  const load = Array.from({ length: W }, (_, i) =>
    blogs.filter((l) => l.week === i + 1).reduce((acc, l) => acc + (S.sessionRpe(l) || 0) * S.sessionMinutes(l), 0)
  );
  const won = logs.filter((l) => l.entries.partido?.won === 'g').length;
  const lost = logs.filter((l) => l.entries.partido?.won === 'p').length;
  const jumps = weeklyBest(block, 'salto_h', 'cm');
  const bestJump = Math.max(0, ...jumps.filter((v) => v != null));
  const pains = blogs.filter((l) => l.pain != null && l.pain !== '').map((l) => Number(l.pain));

  const chips = groups
    .filter((g) => !g.archived || S.logsInBlock(g.id).length)
    .map((g) => `<a href="#/progreso/${g.id}" class="bchip${g.id === block.id ? ' on' : ''}" style="--bc:${btype(g).color}"><b>${esc(btype(g).short)}</b><span>${g.archived ? 'archivado' : g.active ? 'en curso' : esc(fmtShort(g.start))}</span></a>`)
    .join('');

  const tiles = `<div class="tiles">
    <div class="tile"><span>Meta del bloque</span><b>${done}<small>/${goal} workouts</small></b></div>
    <div class="tile"><span>Semana</span><b>${curWeek || '—'}<small>/${W}</small></b></div>
    <div class="tile"><span>Mejor salto</span><b>${bestJump ? `${bestJump}<small> cm</small>` : '—'}</b></div>
    <div class="tile"><span>Dolor promedio</span><b>${pains.length ? dec(Math.round((pains.reduce((a, b) => a + b, 0) / pains.length) * 10) / 10) : '—'}<small>/10</small></b></div>
    ${won + lost ? `<div class="tile"><span>Partidos (total)</span><b>${won}–${lost}<small> ganados–perdidos</small></b></div>` : ''}
    <div class="tile"><span>Workouts registrados</span><b>${logs.length}<small> en total</small></b></div>
  </div>`;

  const lifts = mainLiftsOf(block.type)
    .map(({ id, sid }) => {
      const it = findItem(id);
      const goalKg = Array.from({ length: W }, (_, i) => sessionFor(sid, i + 1, block).items.find((x) => x.id === id)?.kg);
      return lineChart({ id: `ch-${id}`, title: it.name, unit: it.unit === 'kg c/u' ? 'kg c/u' : 'kg', plan: goalKg.some((v) => v != null) ? goalKg : null, real: weeklyBest(block, id, 'kg', true), current: curWeek });
    })
    .join('');

  const hist = S.allLogs()
    .filter((l) => S.isDone(l) || S.isRunning(l))
    .sort((a, b) => b.date.localeCompare(a.date) || (b.startedAt || 0) - (a.startedAt || 0))
    .map((l) => {
      const mins = S.sessionMinutes(l);
      const rpe = S.sessionRpe(l);
      const state = S.isRunning(l) ? 'En curso' : S.matchResult(l) || 'Hecho';
      return `<a class="hist-row" href="#/l/${l.id}">
        <div class="hr-top"><b>${esc(SESSIONS[l.sid].title)}</b><span>${esc(weekLabel(S.blockOfLog(l), l.week))}</span></div>
        <span class="hr-title">${esc(fmtIso(l.date, { weekday: 'long', day: 'numeric', month: 'short' }))}</span>
        <span class="hr-meta">${esc(state)}${mins ? ` · ${mins} min` : ''}${rpe ? ` · RPE ${dec(rpe)}` : ''}${l.pain != null && l.pain !== '' ? ` · dolor ${l.pain}/10` : ''}</span>
      </a>`;
    })
    .join('');

  view.innerHTML = `<div class="page">
    <header class="masthead plain"><div><h1>Progreso</h1><p>Lo que registraste contra la meta de cada bloque</p></div></header>
    <nav class="wchips bchips">${chips}</nav>
    <div class="week-head"><span class="wk">${esc(btype(block).name)}</span><span class="muted">${block.archived ? 'bloque borrado' : esc(rangeOf(block))}</span></div>
    ${tiles}
    <h2 class="section-title">Ejercicios principales</h2>
    <div class="charts">${lifts || '<p class="muted pad">Este bloque no tiene ejercicios con carga progresiva.</p>'}</div>
    <h2 class="section-title">Potencia y carga</h2>
    <div class="charts">
      ${lineChart({ id: 'ch-jump', title: 'Salto horizontal (mejor del día)', unit: 'cm', real: jumps, current: curWeek, minSpan: 20, empty: 'Anotá los cm en el Complejo 1' })}
      ${barChart({ id: 'ch-load', title: 'Carga semanal (RPE × minutos)', unit: 'UA', values: load, current: curWeek, tipFmt: (v, i) => `Semana ${i + 1} · ${Math.round(v || 0)} UA`, empty: 'Se calcula con el RPE y los minutos de cada sesión' })}
    </div>
    <h2 class="section-title">Historial completo</h2>
    <div class="hist">${hist || '<p class="muted pad">Todavía no registraste sesiones.</p>'}</div>
  </div>`;
  wireCharts(view);
}

// ---------- Guía ----------

function renderGuide() {
  view.innerHTML = `<div class="page">
    <nav class="navbar"><a class="back" href="#/mas">${BACK}Ajustes</a></nav>
    <header class="masthead plain"><div><h1>Guía del plan</h1><p>Objetivo: fuerza, potencia, velocidad/agilidad y capacidad aeróbica, compatible con dos días de tenis por semana.</p></div></header>
    <h2 class="section-title">Bloques</h2>
    <div class="guide">${BLOCK_ORDER.map((k) => `<div class="g-item"><b>${esc(BLOCK_TYPES[k].name)}</b><p>${esc(BLOCK_TYPES[k].desc)}</p></div>`).join('')}</div>
    <h2 class="section-title">Cambios respecto del plan original</h2>
    <div class="guide">${CHANGES.map(([t, d]) => `<div class="g-item new"><b>${esc(t)}</b><p>${esc(d)}</p></div>`).join('')}</div>
    <h2 class="section-title">Indicaciones</h2>
    <div class="guide">${GUIDE.map(([t, d]) => `<div class="g-item"><b>${esc(t)}</b><p>${esc(d)}</p></div>`).join('')}</div>
    <h2 class="section-title">Valores actuales informados</h2>
    <div class="guide"><div class="g-item"><p>Trap bar ${BASELINE.trapbar} kg · Bulgarian ${BASELINE.bss} kg c/u · Peso muerto rumano ${BASELINE.rdl} kg · Remo en máquina ${BASELINE.remo} kg · Pulldown ${BASELINE.pulldown} kg · Press mancuernas ${BASELINE.press} kg c/u.</p></div></div>
    <p class="muted pad small">Este plan no reemplaza la indicación de tu kinesiólogo: ante dolor o dudas sobre el hombro, manda su criterio.</p>
  </div>`;
}

// ---------- Ajustes ----------

function toggle(key, label, hint = '') {
  const on = !!S.settings()[key];
  return `<label class="switch-row"><span>${esc(label)}${hint ? `<small>${esc(hint)}</small>` : ''}</span>
    <input type="checkbox" data-s="${key}"${on ? ' checked' : ''}><i></i></label>`;
}

// Cambios de ejercicio que se aplican solos en los workouts nuevos.
function rememberedRows() {
  const mem = Object.entries(S.rememberedSubs());
  if (!mem.length) return '';
  const rows = mem
    .map(([id, sw]) => `<div class="field-row"><span>${esc(sw.name)}<small>en lugar de ${esc(findItem(id)?.name || id)}</small></span><button class="icon-btn danger" data-a="forget" data-item="${id}" aria-label="Dejar de recordar">✕</button></div>`)
    .join('');
  return `<h2 class="section-title">Cambios recordados</h2><div class="group">${rows}</div>`;
}

function renderMore() {
  const st = S.settings();
  view.innerHTML = `<div class="page">
    <header class="masthead plain"><div><h1>Ajustes</h1><p>Temporada, sonido y backup</p></div></header>
    <h2 class="section-title">Plan</h2>
    <div class="group">
      <a class="field-row" href="#/bloques"><span>Bloques<small>${S.activeBlock() ? `En curso: ${esc(btype(S.activeBlock()).name)} desde el ${esc(dayShort(S.activeBlock().start))}` : 'Ninguno en curso'}</small></span>${CHEV}</a>
      <a class="field-row" href="#/guia"><span>Guía del plan y cambios</span>${CHEV}</a>
    </div>
    ${rememberedRows()}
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
      <button class="field-row" data-a="export-csv"><span>Exportar registro (CSV)<small>Columnas de la hoja “Registro”, más el workout</small></span>${CHEV}</button>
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
    if (confirm('¿Borrar todos los registros? No se puede deshacer (salvo que tengas un backup).')) {
      S.resetAll();
      route();
    }
    return;
  }

  if (a === 'add') {
    const log = S.createLog({ sid: b.dataset.sid, date: b.dataset.date });
    // El selector no queda en el historial: "atrás" vuelve al día.
    history.replaceState(null, '', `#/l/${log.id}`);
    route();
    return;
  }
  if (a === 'info') return openInfo(id);
  if (a === 'forget') {
    S.rememberSub(id, null);
    return route();
  }

  if (a === 'blk-start') {
    const type = b.dataset.type;
    const iso = document.getElementById('blk-date')?.value || S.today();
    const p = S.startPreview(type, iso);
    if (!p.ok) return alert(p.why);
    const name = BLOCK_TYPES[type].name;
    const msg = p.replaces
      ? `¿Cambiar ${BLOCK_TYPES[p.replaces.type].name} por ${name} desde el ${dayShort(iso)}?`
      : `¿Empezar ${name} el ${dayShort(iso)}?${p.ends ? `\n${BLOCK_TYPES[p.ends.type].name} termina el ${dayShort(p.ends.end)}.` : ''}`;
    if (!confirm(msg)) return;
    const nid = S.startBlock(type, iso);
    startDraft = null;
    location.hash = `#/plan/${nid}`;
    return;
  }
  if (a === 'blk-end') {
    const bk = S.blockById(b.dataset.id);
    if (!bk || !confirm(`¿Terminar ${btype(bk).name} hoy?\nHasta que empieces otro bloque no vas a tener uno en curso. Si te equivocás, lo podés reanudar.`)) return;
    try {
      S.endBlock(bk.id, S.today() < bk.start ? bk.start : S.today());
    } catch (err) {
      return alert(err.message);
    }
    return route();
  }
  if (a === 'blk-resume') {
    S.resumeBlock(b.dataset.id);
    return route();
  }
  if (a === 'blk-del') {
    const bk = S.blockById(b.dataset.id);
    const n = S.logsInBlock(bk.id).filter(S.isDone).length;
    const msg = `¿Borrar este bloque de ${btype(bk).name}?\n${n ? `Sus ${n} workout${n > 1 ? 's' : ''} pasan al bloque anterior (si hay uno), o quedan en Progreso como bloque borrado. ` : ''}Si el bloque anterior terminaba justo antes, vuelve a quedar en curso.`;
    if (!confirm(msg)) return;
    S.deleteBlock(bk.id);
    location.hash = '#/plan';
    return route();
  }

  if (!cur) return;

  if (a === 'start') {
    voice.unlock();
    ensureLog({ start: true });
    wake(true);
  } else if (a === 'plan') {
    const log = S.createLog({ sid: cur.sid, date: cur.date, bid: cur.block.id, week: cur.week });
    location.hash = `#/d/${log.date}`;
  } else if (a === 'swap') {
    S.setWorkout(ensureLog(), b.dataset.sid);
    rerender();
  } else if (a === 'set') {
    const it = itemNow(id);
    const was = !!(cur.id && S.getLog(cur.id).entries[id]?.sets?.[i]?.done);
    const logId = ensureLog({ start: true });
    markSet(logId, it, i, !was);
    refreshCard(id);
    const log = S.getLog(logId);
    // Descanso automático solo si lo estás haciendo ahora, no al cargar un día pasado.
    if (!was && S.settings().autoRest && it.rest > 0 && S.isRunning(log) && log.date === S.today()) {
      const total = Math.max(it.sets, log.entries[id].sets.length);
      startTimer({ title: it.name, phases: restPhases(it.rest, `${it.name} · serie ${i + 1}/${total} hecha`), ctx: { kind: 'rest', logId, itemId: id } });
    }
  } else if (a === 'play') {
    const sw = cur.id ? S.subOf(S.getLog(cur.id), id) : null;
    const it = sw ? { ...itemNow(id), name: sw.name } : itemNow(id);
    const logId = ensureLog({ start: true });
    voice.unlock();
    startTimer({
      title: it.name,
      phases: workPhases({ name: it.name, sec: it.work, sides: it.sides || 1, rest: S.settings().autoRest ? it.rest || 0 : 0, setNo: i + 1, sets: it.sets }),
      ctx: { kind: 'work', logId, itemId: id, setIdx: i },
    });
  } else if (a === 'interval') {
    const it = itemNow(id);
    const logId = ensureLog({ start: true });
    voice.unlock();
    startTimer({ title: it.name, phases: intervalPhases({ rounds: it.rounds, work: it.work, recover: it.recover }), ctx: { kind: 'interval', logId, itemId: id, rounds: 0 } });
  } else if (a === 'exswap') {
    openSwap(id);
  } else if (a === 'sub-undo') {
    S.setSub(ensureLog(), id, null);
    refreshCard(id);
  } else if (a === 'rest') {
    const it = itemNow(id);
    startTimer({ title: it.name, phases: restPhases(it.rest, it.name), ctx: cur.id ? { kind: 'rest', logId: cur.id, itemId: id } : null });
  } else if (a === 'addset') {
    const it = itemNow(id);
    const logId = ensureLog();
    const n = Math.max(it.sets, S.getLog(logId).entries[id]?.sets?.length || 0);
    S.setField(logId, id, n, 'extra', true);
    refreshCard(id);
  } else if (a === 'sugg') {
    const it = itemNow(id);
    const logId = ensureLog();
    const sets = S.getLog(logId).entries[id]?.sets || [];
    for (let k = 0; k < it.sets; k++) if (!sets[k]?.done) S.setField(logId, id, k, 'kg', Number(b.dataset.kg));
    refreshCard(id);
  } else if (a === 'won') {
    const logId = ensureLog();
    const prev = S.getLog(logId).entries[id]?.won;
    S.setEntryField(logId, id, 'won', prev === b.dataset.v ? null : b.dataset.v);
    refreshCard(id);
  } else if (a === 'entry') {
    const it = itemNow(id);
    const logId = ensureLog({ start: true });
    const e = S.getLog(logId).entries[id];
    const now = !e?.done;
    if (now && it.track === 'session' && !e?.min) S.setEntryField(logId, id, 'min', it.minutes);
    if (now && it.track === 'interval' && !e?.rounds) S.setEntryField(logId, id, 'rounds', it.rounds);
    S.setEntryField(logId, id, 'done', now);
    refreshCard(id);
  } else if (a === 'lf') {
    const f = b.dataset.f;
    const v = Number(b.dataset.v);
    const logId = ensureLog();
    const same = String(S.getLog(logId)[f]) === String(v);
    S.setLogField(logId, f, same ? null : v);
    b.parentElement.querySelectorAll('.chip').forEach((c) => c.classList.toggle('on', !same && c === b));
  } else if (a === 'finish') {
    const logId = ensureLog();
    // Tenis y bici suave: terminar equivale a marcar la tarjeta.
    const one = sessionFor(cur.sid, cur.week, cur.block, S.getLog(cur.id)).items.find((x) => x.track === 'session');
    if (one && !S.getLog(logId).entries[one.id]?.done) {
      if (!S.getLog(logId).entries[one.id]?.min) S.setEntryField(logId, one.id, 'min', one.minutes);
      S.setEntryField(logId, one.id, 'done', true);
    }
    S.finishSession(logId);
    if (activeTimer()?.ctx?.logId === logId) stopTimer();
    wake(false);
    rerender();
    view.querySelector('.closing')?.scrollIntoView({ block: 'center' });
  } else if (a === 'reopen') {
    S.reopenSession(cur.id);
    rerender();
  } else if (a === 'dellog') {
    const log = S.getLog(cur.id);
    if (S.isDone(log) || S.isRunning(log) ? confirm('¿Borrar este registro? No se puede deshacer.') : true) {
      if (activeTimer()?.ctx?.logId === cur.id) stopTimer();
      S.deleteLog(cur.id);
      wake(false);
      location.hash = log.date === S.today() ? '#/hoy' : `#/d/${log.date}`;
    }
  }
});

view.addEventListener('input', (e) => {
  const el = e.target;
  if (!cur || !(el.dataset.f || el.dataset.ef || el.dataset.lf) || (!el.dataset.item && !el.dataset.lf)) return;
  const logId = ensureLog();
  const raw = el.value;
  if (el.dataset.lf) S.setLogField(logId, el.dataset.lf, raw);
  else if (el.dataset.ef) {
    S.setEntryField(logId, el.dataset.item, el.dataset.ef, raw === '' ? null : raw);
    // En tenis y bici suave manda la tarjeta sobre lo que se haya cargado al cerrar.
    if (itemNow(el.dataset.item)?.track === 'session') {
      if (el.dataset.ef === 'min') S.setLogField(logId, 'minutes', null);
      if (el.dataset.ef === 'rpe') S.setLogField(logId, 'rpe', null);
    }
  }
  else {
    const v = el.tagName === 'SELECT' ? raw : raw.replace(',', '.');
    S.setField(logId, el.dataset.item, Number(el.dataset.i), el.dataset.f, v === '' ? null : v);
  }
});

view.addEventListener('change', (e) => {
  const el = e.target;
  if (el.dataset.bstart) {
    if (!el.value) return;
    try {
      S.setBlockStart(el.dataset.bstart, el.value);
    } catch (err) {
      alert(err.message);
    }
    return route();
  }
  if (el.id === 'blk-date') {
    if (!el.value) return;
    startDraft = el.value;
    const y = window.scrollY;
    route();
    window.scrollTo(0, y);
    return;
  }
  if (cur && el.hasAttribute('data-a-date')) {
    if (!el.value) return;
    if (cur.id) S.setDate(cur.id, el.value);
    else cur.date = el.value; // vista previa: la semana elegida en el plan no cambia
    rerender();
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
  const log = ctx?.logId ? S.getLog(ctx.logId) : null;
  if (!log) return;
  const { logId, itemId } = ctx;
  const it = sessionFor(log.sid, log.week, S.blockOfLog(log), log).items.find((x) => x.id === itemId);
  if (!it) return;
  const here = cur?.id === logId;
  if (ctx.kind === 'work') {
    if ((type === 'phase' && phase.kind === 'rest') || type === 'done') {
      if (!log.entries[itemId]?.sets?.[ctx.setIdx]?.done) {
        markSet(logId, it, ctx.setIdx, true);
        if (here) refreshCard(itemId);
      }
    }
  } else if (ctx.kind === 'interval') {
    if (type === 'phase-end' && phase.kind === 'work') {
      ctx.rounds = (ctx.rounds || 0) + 1;
      S.setEntryField(logId, itemId, 'rounds', ctx.rounds);
    }
    if (type === 'done') {
      S.setEntryField(logId, itemId, 'done', true);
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
