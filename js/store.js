// Persistencia local (localStorage). Una PWA instalada en la pantalla de inicio conserva sus datos;
// igual conviene exportar un backup de vez en cuando (Ajustes → Exportar).
//
// Cada registro es un workout hecho (o planificado) en una fecha real:
//   { id, sid (workout), bid (bloque), btype (tipo de bloque), week (semana del bloque), date, entries, ... }
// Puede haber varios por día y el mismo workout varias veces en la semana.
//
// Bloques (settings.blocks): [{ id, type, start, end }], ordenados por inicio. Cada uno empieza el día
// que elegís y dura hasta que lo terminás: el bloque en curso tiene end = null y es siempre el último.
// Un registro pertenece al bloque que cubre su fecha (salvo que se haya elegido otro a mano: pinned).

import { DAYS, WEEKS, SESSIONS, SESSION_ORDER, LEGACY_IDS, LEGACY_ITEMS, BLOCK_TYPES, DEFAULT_BLOCK, sessionFor, findItem } from './plan.js';

const KEY = 'pftenis.v2';
const OLD_KEY = 'pftenis.v1'; // versión anterior: se convierte una vez y queda intacta como respaldo
const TIMER_KEY = 'pftenis.timer';

export const DEFAULT_SETTINGS = {
  startDate: nextMonday(new Date()),
  sound: true,
  voice: true,
  vibrate: true,
  autoRest: true,
  blocks: [], // sin bloques: la app pide elegir uno
  subs: {}, // cambios de ejercicio recordados: { itemId: { name, note } }
};

let saveTimer = null;
const listeners = new Set();
let state = load();
pruneEmpty();

// ---------- Carga y conversión ----------

function newId() {
  return `l${Date.now().toString(36)}${Math.random().toString(36).slice(2, 6)}`;
}

function hasContent(log) {
  return (
    !!log.startedAt ||
    !!log.finishedAt ||
    log.rpe != null ||
    log.pain != null ||
    !!log.notes ||
    Object.values(log.entries || {}).some((e) => e.done || (e.sets || []).some((x) => x.done || x.kg || x.reps || x.cm))
  );
}

// Versión 1: un registro por sesión y semana (w1-inferior, w1-tenis1…), o por día (w1-lun).
function migrateV1(raw) {
  const logs = {};
  for (const [k, log] of Object.entries(raw.logs || {})) {
    const old = log.sid || log.day || k.split('-')[1];
    const sid = LEGACY_IDS[old] || old;
    if (!SESSIONS[sid] || !hasContent(log)) continue;
    const { day, dateSet, ...rest } = log;
    const id = `m${log.week}${old}`;
    logs[id] = { ...rest, id, sid, date: log.date || today(), pinned: true, entries: log.entries || {} };
  }
  return { v: 2, settings: { ...DEFAULT_SETTINGS, ...raw.settings }, logs };
}

function normalize(raw) {
  let st = null;
  if (raw?.v === 2 && raw.logs && typeof raw.logs === 'object') {
    const logs = {};
    for (const [id, log] of Object.entries(raw.logs)) if (SESSIONS[log?.sid]) logs[id] = { ...log, id, entries: log.entries || {} };
    st = { v: 2, settings: { ...DEFAULT_SETTINGS, ...raw.settings }, logs };
  } else if (raw?.v === 1 && raw.logs && typeof raw.logs === 'object') st = migrateV1(raw);
  if (!st) return null;
  return withBlocks(st);
}

// Bloques válidos y cada registro atado a su bloque.
//  - 1.4.0 guardaba bloques seguidos con semanas fijas desde settings.startDate: se pasan a fechas.
//    El que cubre hoy queda en curso; los que todavía no habían empezado se descartan (eran un plan).
//  - Antes de 1.4.0 no había bloques: los registros son del plan de 8 semanas (fuerza y potencia).
function withBlocks(st) {
  const s = st.settings;
  const raw = Array.isArray(s.blocks) ? s.blocks.filter((b) => b && b.id && BLOCK_TYPES[b.type]) : [];
  const t = today();
  let list;
  if (raw.some((b) => isIso(b.start))) {
    list = raw.filter((b) => isIso(b.start)).map((b) => ({ id: String(b.id), type: b.type, start: b.start, end: isIso(b.end) ? b.end : null }));
  } else if (raw.length) {
    let start = isIso(s.startDate) ? s.startDate : t;
    list = raw.map((b) => {
      const weeks = Math.max(1, Math.round(Number(b.weeks) || WEEKS));
      const out = { id: String(b.id), type: b.type, start, end: addDays(start, weeks * 7 - 1) };
      start = addDays(out.end, 1);
      return out;
    });
    const now = list.findIndex((b) => b.start <= t && t <= b.end);
    if (now >= 0) list = list.slice(0, now + 1);
    else if (list[0].start > t) list = list.slice(0, 1);
    list[list.length - 1].end = null;
  } else if (Object.keys(st.logs).length) {
    list = [{ id: 'b1', type: DEFAULT_BLOCK, start: isIso(s.startDate) ? s.startDate : t, end: null }];
  } else list = [];
  st.settings.blocks = tidy(list);
  rebind(st);
  return st;
}

function isIso(v) {
  return typeof v === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(v);
}

// Ordena, quita superposiciones y deja abierto como mucho el último.
function tidy(list) {
  const out = [...list].sort((a, b) => a.start.localeCompare(b.start));
  out.forEach((b, i) => {
    const next = out[i + 1];
    if (next && (b.end == null || b.end >= next.start)) b.end = addDays(next.start, -1);
    if (b.end != null && b.end < b.start) b.end = b.start;
  });
  return out;
}

// Cada registro (salvo los fijados a mano) va al bloque y la semana de su fecha.
function rebind(st) {
  const list = st.settings.blocks;
  for (const log of Object.values(st.logs)) {
    const known = list.some((b) => b.id === log.bid);
    if (log.pinned && known) continue;
    if (log.pinned && log.bid && log.btype) continue; // fijado a un bloque que ya no existe: queda archivado
    const w = whereIn(list, log.date);
    if (!w.block.id) continue;
    Object.assign(log, { bid: w.block.id, btype: w.block.type, week: w.week });
  }
}

function load() {
  for (const key of [KEY, OLD_KEY]) {
    try {
      const st = normalize(JSON.parse(localStorage.getItem(key) || 'null'));
      if (st) {
        if (key === OLD_KEY) localStorage.setItem(KEY, JSON.stringify(st));
        return st;
      }
    } catch {}
  }
  return withBlocks({ v: 2, settings: { ...DEFAULT_SETTINGS }, logs: {} });
}

// Los workouts planificados que nunca se empezaron desaparecen cuando pasa el día.
function pruneEmpty() {
  const t = today();
  let changed = false;
  for (const [id, log] of Object.entries(state.logs)) {
    if (!hasContent(log) && log.date < t) {
      delete state.logs[id];
      changed = true;
    }
  }
  if (changed) persist();
}

function persist(now = false) {
  clearTimeout(saveTimer);
  const doSave = () => {
    try {
      localStorage.setItem(KEY, JSON.stringify(state));
    } catch {}
  };
  if (now) doSave();
  else saveTimer = setTimeout(doSave, 250);
}
window.addEventListener('pagehide', () => persist(true));
document.addEventListener('visibilitychange', () => document.hidden && persist(true));

export function onChange(fn) {
  listeners.add(fn);
  return () => listeners.delete(fn);
}
function emit() {
  listeners.forEach((fn) => fn(state));
}

// ---------- Fechas ----------

export function isoDate(d) {
  const z = (n) => String(n).padStart(2, '0');
  return `${d.getFullYear()}-${z(d.getMonth() + 1)}-${z(d.getDate())}`;
}
export function parseDate(s) {
  const [y, m, d] = s.split('-').map(Number);
  return new Date(y, m - 1, d);
}
export function addDays(iso, n) {
  const d = parseDate(iso);
  d.setDate(d.getDate() + n);
  return isoDate(d);
}
export function mondayOf(d) {
  const x = new Date(d.getFullYear(), d.getMonth(), d.getDate());
  const dow = (x.getDay() + 6) % 7; // 0 = lunes
  x.setDate(x.getDate() - dow);
  return x;
}
function nextMonday(d) {
  const m = mondayOf(d);
  if (isoDate(m) !== isoDate(d)) m.setDate(m.getDate() + 7);
  return isoDate(m);
}
export function today() {
  return isoDate(new Date());
}
export function dayKeyOf(d) {
  return DAYS[(d.getDay() + 6) % 7].key;
}
export function dayNameOf(iso) {
  return DAYS[(parseDate(iso).getDay() + 6) % 7].name;
}
function daysBetween(a, b) {
  return Math.round((parseDate(b) - parseDate(a)) / 86400000);
}

// ---------- Bloques ----------

function weekIn(b, iso) {
  return Math.floor(daysBetween(b.start, iso) / 7) + 1;
}
// Sin bloques: uno virtual de fuerza, para que nada se rompa mientras elegís el primero.
function virtualBlock(iso) {
  return { id: null, type: DEFAULT_BLOCK, start: iso, end: null, weeks: 1, idx: -1, virtual: true };
}

// Bloques con datos calculados: idx, weeks (semanas hasta hoy o hasta su fin), active, future.
export function blocks() {
  const t = today();
  return state.settings.blocks.map((b, idx) => {
    const until = b.end || (t > b.start ? t : b.start);
    return { ...b, idx, weeks: Math.max(1, weekIn(b, until)), active: !b.end, future: b.start > t };
  });
}
export function blockById(bid) {
  return blocks().find((b) => b.id === bid) || null;
}
export function activeBlock() {
  return blocks().find((b) => b.active) || null;
}
// Bloque de un registro. Si el bloque ya no existe, se arma con lo guardado en el registro.
export function blockOfLog(log) {
  const b = blockById(log.bid);
  if (b) return b;
  const mine = allLogs().filter((l) => l.bid === log.bid && log.bid);
  const dates = mine.map((l) => l.date).sort();
  return { id: log.bid, type: log.btype || DEFAULT_BLOCK, start: dates[0] || log.date, end: dates[dates.length - 1] || log.date, weeks: Math.max(1, ...mine.map((l) => l.week || 1)), archived: true };
}

// Bloque y semana de una fecha:
//   active → dentro de un bloque · before → antes del primero (cuenta como su semana 1)
//   gap    → después de un bloque terminado, sin otro en curso · none → todavía no hay bloques
function whereIn(list, iso) {
  if (!list.length) return { block: virtualBlock(iso), week: 1, status: 'none' };
  if (iso < list[0].start) return { block: list[0], week: 1, status: 'before' };
  let b = list[0];
  for (const x of list) if (x.start <= iso) b = x;
  if (b.end && iso > b.end) return { block: b, week: weekIn(b, b.end), status: 'gap' };
  return { block: b, week: weekIn(b, iso), status: 'active' };
}
export function where(iso) {
  const w = whereIn(state.settings.blocks, iso);
  return w.block.virtual ? w : { ...w, block: blockById(w.block.id) };
}
export function weekOf(iso) {
  return where(iso).week;
}

// Los 7 días de una semana de un bloque (empieza el mismo día de la semana que el bloque).
export function weekRange(block, week) {
  const from = addDays(block.start, (week - 1) * 7);
  return { from, to: addDays(from, 6) };
}
export function weekDates(block, week) {
  const { from } = weekRange(block, week);
  return Array.from({ length: 7 }, (_, i) => addDays(from, i));
}

// Dónde está hoy.
export function position(now = new Date()) {
  const iso = isoDate(now);
  const w = where(iso);
  if (w.status === 'before') return { ...w, daysToStart: daysBetween(iso, w.block.start) };
  return w;
}

// ---------- Empezar, terminar y corregir bloques ----------

const newBlockId = () => `b${Date.now().toString(36)}${Math.random().toString(36).slice(2, 5)}`;

function saveSeason(list) {
  state.settings = { ...state.settings, blocks: tidy(list) };
  rebind(state);
  persist(true);
  emit();
}
const raw = () => state.settings.blocks.map((b) => ({ ...b }));

// Qué pasaría al empezar un bloque en una fecha (para explicarlo antes de confirmar).
export function startPreview(type, iso) {
  const list = raw();
  const last = list[list.length - 1];
  if (!last) return { ok: true };
  if (iso < last.start) return { ok: false, why: `Esa fecha es anterior al inicio de ${BLOCK_TYPES[last.type].name} (${last.start}). Corregí primero la fecha de ese bloque.` };
  if (iso === last.start) return { ok: true, replaces: last };
  if (!last.end || last.end >= iso) return { ok: true, ends: { ...last, end: addDays(iso, -1) } };
  return { ok: true };
}

// Empieza un bloque. El bloque en curso termina el día anterior; si empieza el mismo día, se reemplaza.
export function startBlock(type, iso) {
  const p = startPreview(type, iso);
  if (!p.ok) throw new Error(p.why);
  const list = raw();
  const last = list[list.length - 1];
  if (p.replaces) last.type = type;
  else {
    if (p.ends) last.end = p.ends.end;
    list.push({ id: newBlockId(), type, start: iso, end: null });
  }
  saveSeason(list);
  return list[list.length - 1].id;
}

// Termina el bloque en curso (el último). Hasta que empieces otro, no hay bloque en curso.
export function endBlock(id, iso = today()) {
  const list = raw();
  const b = list[list.length - 1];
  if (!b || b.id !== id || b.end) return;
  if (iso < b.start) throw new Error('La fecha de fin no puede ser anterior al inicio del bloque.');
  b.end = iso;
  saveSeason(list);
}

// Vuelve a abrir el último bloque terminado.
export function resumeBlock(id) {
  const list = raw();
  const b = list[list.length - 1];
  if (!b || b.id !== id) return;
  b.end = null;
  saveSeason(list);
}

// Corrige la fecha de inicio. El bloque anterior se ajusta para terminar el día antes.
export function setBlockStart(id, iso) {
  const list = raw();
  const i = list.findIndex((b) => b.id === id);
  if (i < 0) return;
  const b = list[i];
  const prev = list[i - 1];
  const next = list[i + 1];
  if (prev && iso <= prev.start) throw new Error(`Tiene que ser después del inicio de ${BLOCK_TYPES[prev.type].name}.`);
  if (next && iso >= next.start) throw new Error(`Tiene que ser antes del inicio de ${BLOCK_TYPES[next.type].name}.`);
  if (b.end && iso > b.end) throw new Error('Tiene que ser antes del fin del bloque.');
  const touching = prev && prev.end === addDays(b.start, -1);
  b.start = iso;
  if (prev && (touching || prev.end >= iso)) prev.end = addDays(iso, -1);
  saveSeason(list);
}

// Borra el último bloque. Si el anterior terminaba justo antes, vuelve a quedar en curso.
export function deleteBlock(id) {
  const list = raw();
  const b = list[list.length - 1];
  if (!b || b.id !== id) return;
  list.pop();
  const prev = list[list.length - 1];
  if (prev && prev.end === addDays(b.start, -1)) prev.end = null;
  saveSeason(list);
}

export function logsInBlock(bid) {
  return allLogs().filter((l) => l.bid === bid);
}

// ---------- Ajustes ----------

export function settings() {
  return state.settings;
}
export function updateSettings(patch) {
  state.settings = { ...state.settings, ...patch };
  persist();
  emit();
}

// ---------- Registros ----------

export function getLog(id) {
  return state.logs[id] || null;
}

export function allLogs() {
  return Object.values(state.logs);
}

// Crea un workout en una fecha. Usa las cargas de la semana de esa fecha, salvo que se elija otra semana
// del plan (pinned): en ese caso la semana queda fija aunque cambie la fecha.
export function createLog({ sid, date = today(), bid = null, week = null }) {
  const own = where(date);
  const block = (bid && blockById(bid)) || own.block;
  const wk = week ?? own.week;
  const id = newId();
  state.logs[id] = {
    id,
    sid,
    bid: block.id,
    btype: block.type,
    week: wk,
    pinned: block.id !== own.block.id || wk !== own.week,
    date,
    created: Date.now(),
    startedAt: null,
    finishedAt: null,
    entries: {},
    rpe: null,
    pain: null,
    sleep: null,
    notes: '',
    subs: rememberedFor(sid),
  };
  persist(true);
  emit();
  return state.logs[id];
}

// ---------- Cambios de ejercicio ----------
// log.subs[itemId] = { name, note, reason, custom, skip } · settings.subs[itemId] = { name, note } (recordado)

function rememberedFor(sid) {
  const out = {};
  const mem = state.settings.subs || {};
  for (const it of SESSIONS[sid].items) if (mem[it.id]) out[it.id] = { ...mem[it.id], reason: 'equipo', remembered: true };
  return out;
}
export function subOf(log, itemId) {
  return log?.subs?.[itemId] || null;
}
export function setSub(id, itemId, sub) {
  const log = getLog(id);
  if (!log) return;
  log.subs = { ...(log.subs || {}) };
  if (sub) log.subs[itemId] = sub;
  else delete log.subs[itemId];
  persist(true);
  emit();
}
export function rememberSub(itemId, sub) {
  const subs = { ...(state.settings.subs || {}) };
  if (sub) subs[itemId] = { name: sub.name, note: sub.note || '' };
  else delete subs[itemId];
  state.settings = { ...state.settings, subs };
  persist(true);
  emit();
}
export function rememberedSubs() {
  return state.settings.subs || {};
}

export function entry(log, itemId) {
  if (!log.entries[itemId]) log.entries[itemId] = { sets: [] };
  if (!log.entries[itemId].sets) log.entries[itemId].sets = [];
  return log.entries[itemId];
}

export function setField(id, itemId, setIdx, field, value) {
  const log = getLog(id);
  if (!log) return;
  const e = entry(log, itemId);
  while (e.sets.length <= setIdx) e.sets.push({});
  e.sets[setIdx][field] = value;
  persist();
}

export function toggleSet(id, itemId, setIdx, done) {
  const log = getLog(id);
  if (!log) return;
  const e = entry(log, itemId);
  while (e.sets.length <= setIdx) e.sets.push({});
  e.sets[setIdx].done = done;
  e.sets[setIdx].at = done ? Date.now() : null;
  persist();
  emit();
}

export function setEntryField(id, itemId, field, value) {
  const log = getLog(id);
  if (!log) return;
  entry(log, itemId)[field] = value;
  persist();
}

export function setLogField(id, field, value) {
  const log = getLog(id);
  if (!log) return;
  log[field] = value;
  persist();
}

// Fecha real del workout. La semana (y sus cargas) acompaña a la fecha, salvo que esté fijada.
export function setDate(id, iso) {
  const log = getLog(id);
  if (!log) return;
  log.date = iso;
  if (!log.pinned) {
    const w = where(iso);
    Object.assign(log, { bid: w.block.id, btype: w.block.type, week: w.week });
  }
  persist(true);
  emit();
}

// Cambia entrenamiento ↔ partido sin perder lo registrado (minutos y RPE pasan al otro).
export function setWorkout(id, sid) {
  const log = getLog(id);
  if (!log || !SESSIONS[sid] || log.sid === sid) return;
  const from = SESSIONS[log.sid].items.find((x) => x.track === 'session')?.id;
  const to = SESSIONS[sid].items.find((x) => x.track === 'session')?.id;
  if (from && to && log.entries[from] && !log.entries[to]) {
    log.entries[to] = log.entries[from];
    delete log.entries[from];
  }
  log.sid = sid;
  persist(true);
  emit();
}

export function startSession(id) {
  const log = getLog(id);
  if (!log) return null;
  if (!log.startedAt) log.startedAt = Date.now();
  log.finishedAt = null;
  persist(true);
  emit();
  return log;
}

export function finishSession(id) {
  const log = getLog(id);
  if (!log) return;
  if (!log.startedAt) log.startedAt = Date.now();
  log.finishedAt = Date.now();
  persist(true);
  emit();
}

export function reopenSession(id) {
  const log = getLog(id);
  if (!log) return;
  log.finishedAt = null;
  persist(true);
  emit();
}

export function deleteLog(id) {
  delete state.logs[id];
  persist(true);
  emit();
}

// Hecho: terminado o con algo marcado (para metas, calendario y progreso).
export function isDone(log) {
  return !!log.finishedAt || Object.values(log.entries).some((e) => e.done || (e.sets || []).some((x) => x.done));
}
export const isRunning = (log) => !!log.startedAt && !log.finishedAt;

const byTime = (a, b) => (a.startedAt || a.created || 0) - (b.startedAt || b.created || 0) || SESSION_ORDER.indexOf(a.sid) - SESSION_ORDER.indexOf(b.sid);

// Todo lo de una fecha: hecho, en curso y planificado.
export function logsOn(iso) {
  return allLogs()
    .filter((l) => l.date === iso)
    .sort(byTime);
}

// Cuántas veces hiciste cada tipo de workout en la semana, contra la meta.
export function weekTargets(block, week) {
  const logs = allLogs().filter((l) => l.bid === block.id && l.week === week);
  return BLOCK_TYPES[block.type].targets.map((t) => {
    const mine = logs.filter((l) => t.sids.includes(l.sid));
    return { ...t, done: mine.filter(isDone).length, planned: mine.filter((l) => !isDone(l)).length };
  });
}
export function weekProgress(block, week) {
  const t = weekTargets(block, week);
  return { done: t.reduce((a, x) => a + Math.min(x.done, x.n), 0), total: t.reduce((a, x) => a + x.n, 0) };
}

// Aviso de carga: un workout intenso (tren inferior, tenis, 4×4) que deja 3 o más días intensos seguidos,
// o que cae el mismo día que otro intenso. Mira hacia atrás y hacia adelante.
export function intensityHint(iso, sid, exceptId = null) {
  if (!SESSIONS[sid].intense) return null;
  const intenseOn = (d) => logsOn(d).filter((l) => SESSIONS[l.sid].intense && l.id !== exceptId);
  const names = (d) => intenseOn(d).map((l) => SESSIONS[l.sid].short).join(' + ');
  const run = [];
  for (let d = addDays(iso, -1); intenseOn(d).length; d = addDays(d, -1)) run.unshift(d);
  run.push(iso);
  for (let d = addDays(iso, 1); intenseOn(d).length; d = addDays(d, 1)) run.push(d);
  if (run.length >= 3) {
    const others = run.filter((d) => d !== iso).map((d) => `${dayNameOf(d).toLowerCase()} ${parseDate(d).getDate()}: ${names(d)}`);
    return {
      level: 'warn',
      text: `Quedarían ${run.length} días intensos seguidos (${others.join(' · ')}). Si podés, ese día hacé tren superior o bici suave, o descansá.`,
    };
  }
  if (intenseOn(iso).length) {
    return { level: 'info', text: `Ese día ya tenés ${names(iso)}. Se puede, pero dejá varias horas en el medio y bajá un poco el volumen del segundo.` };
  }
  return null;
}

// Progreso de un registro: series hechas / series planificadas.
export function completion(log) {
  if (!log) return { total: 0, done: 0, pct: 0 };
  const s = sessionFor(log.sid, log.week, blockOfLog(log), log);
  let total = 0;
  let done = 0;
  for (const it of s.items) {
    if (it.optional && s.items.length > 1) continue;
    if (log.subs?.[it.id]?.skip) continue;
    const e = log.entries[it.id];
    if (it.track === 'session' || it.track === 'interval') {
      total += 1;
      if (e?.done) done += 1;
    } else {
      total += it.sets;
      done += Math.min(it.sets, (e?.sets || []).filter((x) => x.done).length);
    }
  }
  return { total, done, pct: total ? done / total : 0 };
}

// Minutos del workout: los que cargaste al cerrar; si no, los del tenis/bici registrados
// o el tiempo real entre "Empezar" y "Terminar" (si es plausible; si no, la duración estimada).
export function realMinutes(log) {
  return log?.startedAt && log?.finishedAt ? Math.round((log.finishedAt - log.startedAt) / 60000) : null;
}
export function sessionMinutes(log) {
  if (Number(log.minutes) > 0) return Number(log.minutes);
  const s = SESSIONS[log.sid];
  let mins = 0;
  for (const it of s.items) {
    const e = log.entries[it.id];
    if (it.track === 'session' && e?.done) mins += Number(e.min) || it.minutes || 0;
  }
  if (s.kind === 'gym' || s.kind === 'cardio') {
    const real = realMinutes(log);
    mins = real != null && real >= 15 ? real : log.finishedAt ? s.est : mins;
  }
  return mins;
}

// RPE de la sesión: el general o, si no hay, el del ítem de sesión (tenis, 4×4).
export function sessionRpe(log) {
  if (log.rpe) return Number(log.rpe);
  for (const e of Object.values(log.entries)) if (e.rpe) return Number(e.rpe);
  return null;
}

// Resultado de un partido, por ejemplo "Ganado 6-4 6-3".
export function matchResult(log) {
  const e = log.entries.partido;
  if (!e) return '';
  return [e.won === 'g' ? 'Ganado' : e.won === 'p' ? 'Perdido' : '', e.score || ''].filter(Boolean).join(' ');
}

// ---------- Sugerencia de carga por RPE ----------

const round = (v, step) => Math.round(v / step) * step;

// Mira la última vez que se hizo el ejercicio, en un bloque del mismo tipo (las reps cambian entre
// hipertrofia, fuerza y mantenimiento), antes de este registro.
// ctx: { id, sid, block, week, date } del registro o de la vista previa.
export function suggestion(itemId, ctx) {
  const base = findItem(itemId);
  if (!base?.main) return null;
  const sets = (l) => (l.entries[itemId]?.sets || []).filter((x) => x.done && Number(x.kg) > 0);
  const last = allLogs()
    .filter((l) => l.id !== ctx.id && l.date <= ctx.date && l.btype === ctx.block.type && !l.subs?.[itemId] && sets(l).length)
    .sort((a, b) => b.date.localeCompare(a.date) || byTime(b, a))[0];
  if (!last) return null;

  const done = sets(last);
  const planned = sessionFor(last.sid, last.week, blockOfLog(last), last).items.find((x) => x.id === itemId);
  const kg = Math.max(...done.map((x) => Number(x.kg)));
  const rpes = done.map((x) => Number(x.rpe)).filter((x) => x > 0);
  const maxRpe = rpes.length ? Math.max(...rpes) : null;
  const repsOk = done.every((x) => !x.reps || Number(x.reps) >= (planned?.repsN || 0));
  const allSets = done.length >= (planned?.sets || 0);
  const pain = Number(last.pain) || 0;
  const step = base.step || 2.5;
  const target = sessionFor(ctx.sid, ctx.week, ctx.block, getLog(ctx.id)).items.find((x) => x.id === itemId)?.kg ?? null;
  const when = last.date === ctx.date ? 'hoy' : `${dayNameOf(last.date).toLowerCase()} ${parseDate(last.date).getDate()}`;
  const from = `Última vez (${when}): ${fmtKg(kg)}`;

  let kgNext = kg;
  let why;
  if (maxRpe == null) return { kg, why: `${from}, sin RPE registrado`, dir: 0, target };
  if (maxRpe >= 9 || !repsOk || pain >= 4) {
    kgNext = Math.max(step, Math.min(round(kg * 0.95, step), kg - step)); // al menos un escalón abajo
    why = pain >= 4 ? `dolor ${pain}/10` : !repsOk ? 'reps incompletas' : `RPE máx ${maxRpe}`;
  } else if (maxRpe <= 7 && allSets) {
    if (last.bid === ctx.block.id && last.week === ctx.week) why = `RPE máx ${maxRpe}; ya lo hiciste esta semana, repetí la carga`;
    else {
      kgNext = kg + step;
      why = `RPE máx ${maxRpe}`;
    }
  } else {
    why = `RPE máx ${maxRpe}`;
  }
  return { kg: kgNext, why: `${from}, ${String(why).replace('.', ',')}`, dir: Math.sign(kgNext - kg), target };
}

export function fmtKg(v) {
  if (v == null || v === '') return '';
  return `${String(Number(v)).replace('.', ',')} kg`;
}

// ---------- Timer activo (sobrevive a recargas) ----------

export function saveTimerState(t) {
  try {
    if (t) localStorage.setItem(TIMER_KEY, JSON.stringify(t));
    else localStorage.removeItem(TIMER_KEY);
  } catch {}
}
export function loadTimerState() {
  try {
    return JSON.parse(localStorage.getItem(TIMER_KEY) || 'null');
  } catch {
    return null;
  }
}

// ---------- Backup ----------

export function exportJSON() {
  return JSON.stringify({ ...state, exportedAt: new Date().toISOString(), app: 'pf-tenis' }, null, 2);
}

export function importJSON(text) {
  let st = null;
  try {
    st = normalize(JSON.parse(text));
  } catch {}
  if (!st) throw new Error('El archivo no es un backup de PF Tenis.');
  state = st;
  persist(true);
  emit();
}

export function resetAll() {
  state = withBlocks({ v: 2, settings: { ...state.settings }, logs: {} });
  persist(true);
  emit();
}

// CSV con las columnas de la hoja "Registro" de la planilla original, más el workout al final.
// "Día" es el día real en que entrenaste.
export function exportCSV() {
  const head = ['Fecha', 'Semana', 'Día', 'Ejercicio', 'Carga planificada', 'Carga realizada', 'Series completadas', 'Reps', 'RPE (1–10)', 'Dolor (0–10)', 'Sueño / fatiga / notas', 'Workout', 'Bloque'];
  const rows = [head];
  const logs = allLogs()
    .filter(isDone)
    .sort((a, b) => a.date.localeCompare(b.date) || byTime(a, b));
  for (const log of logs) {
    const blk = blockOfLog(log);
    const s = sessionFor(log.sid, log.week, blk, log);
    const notes = [log.sleep ? `Sueño ${log.sleep}/5` : '', log.rpe ? `RPE sesión ${log.rpe}` : '', log.notes || ''].filter(Boolean).join(' · ');
    // Ejercicios que ya no están en el plan, pero quedaron registrados.
    const extra = Object.keys(log.entries)
      .filter((id) => LEGACY_ITEMS[id] && !s.items.some((it) => it.id === id))
      .map((id) => ({ id, name: LEGACY_ITEMS[id], track: 'check', load: 'Peso corporal' }));
    for (const it of [...s.items, ...extra]) {
      const sw = log.subs?.[it.id];
      const name = sw ? `${sw.name} (en lugar de ${it.name})` : it.name;
      if (sw?.skip) {
        rows.push([log.date, log.week, dayNameOf(log.date), it.name, it.load, `Salteado${sw.reason ? ` · ${REASON_TXT[sw.reason] || sw.reason}` : ''}`, 0, '', '', log.pain ?? '', notes, s.title, BLOCK_TYPES[blk.type].name]);
        continue;
      }
      const e = log.entries[it.id];
      if (!e) continue;
      const done = (e.sets || []).filter((x) => x.done);
      if (!done.length && !e.done) continue;
      const single = it.track === 'session' || it.track === 'interval';
      let real = '';
      let reps = '';
      let rpe = '';
      if (it.track === 'session') {
        real = [`${e.min || it.minutes} min`, it.match ? matchResult(log) : ''].filter(Boolean).join(' · ');
        rpe = e.rpe || '';
      } else if (it.track === 'interval') {
        real = `${e.rounds || it.rounds} intervalos${e.hr ? ` · FC ${e.hr}` : ''}`;
        rpe = e.rpe || '';
      } else {
        real = done.map((x) => (x.kg ? x.kg : x.cm ? `${x.cm} cm` : '✓')).join(' / ');
        reps = done.map((x) => x.reps || '').filter(Boolean).join(' / ');
        rpe = done.map((x) => x.rpe || '').filter(Boolean).join(' / ');
      }
      rows.push([log.date, log.week, dayNameOf(log.date), name, sw ? '—' : it.load, real, single ? 1 : done.length, reps, rpe, log.pain ?? '', notes, s.title, BLOCK_TYPES[blk.type].name]);
    }
  }
  // Punto y coma: Excel en español lo espera; Numbers y Google Sheets lo detectan igual.
  return rows.map((r) => r.map(csvCell).join(';')).join('\n');
}

const REASON_TXT = { dolor: 'dolor', fatiga: 'fatiga', equipo: 'equipo', otro: 'otro motivo' };

function csvCell(v) {
  const s = String(v ?? '');
  return /[",\n;]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s;
}
