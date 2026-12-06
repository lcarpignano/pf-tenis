// Persistencia local (localStorage). Una PWA instalada en la pantalla de inicio conserva sus datos;
// igual conviene exportar un backup de vez en cuando (Ajustes → Exportar).
//
// Cada registro es una sesión del plan (sid) de una semana del plan (week), hecha en una fecha real (date).
// La fecha no tiene por qué coincidir con el día sugerido: la sesión de tren inferior puede ir un lunes
// una semana y un martes la siguiente.

import { DAYS, WEEKS, SESSIONS, SESSION_ORDER, LEGACY_IDS, sessionFor, findItem } from './plan.js';

const KEY = 'pftenis.v1';
const TIMER_KEY = 'pftenis.timer';

export const DEFAULT_SETTINGS = {
  startDate: nextMonday(new Date()),
  sound: true,
  voice: true,
  vibrate: true,
  autoRest: true,
};

let state = load();
const listeners = new Set();

// Registros de la versión anterior: la clave era el día (w1-lun) y no había sid.
function migrateLogs(logs) {
  const out = {};
  for (const [k, log] of Object.entries(logs || {})) {
    const sid = log.sid || LEGACY_IDS[log.day] || null;
    if (!sid || !SESSIONS[sid]) continue;
    const { day, ...rest } = log;
    out[`w${log.week}-${sid}`] = { ...rest, sid, dateSet: rest.dateSet ?? true };
  }
  return out;
}

function load() {
  try {
    const raw = JSON.parse(localStorage.getItem(KEY) || 'null');
    if (raw && raw.v === 1) return { v: 1, settings: { ...DEFAULT_SETTINGS, ...raw.settings }, logs: migrateLogs(raw.logs) };
  } catch {}
  return { v: 1, settings: { ...DEFAULT_SETTINGS }, logs: {} };
}

let saveTimer = null;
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
export const today = () => isoDate(new Date());
export function dayKeyOf(d) {
  return DAYS[(d.getDay() + 6) % 7].key;
}
export function dayNameOf(iso) {
  return DAYS[(parseDate(iso).getDay() + 6) % 7].name;
}

// Lunes a domingo de una semana del plan (ISO).
export function weekRange(week) {
  const mon = addDays(state.settings.startDate, (week - 1) * 7);
  return { from: mon, to: addDays(mon, 6) };
}
export function weekDates(week) {
  const { from } = weekRange(week);
  return Array.from({ length: 7 }, (_, i) => addDays(from, i));
}
// Fecha sugerida para una sesión (según su día sugerido).
export function suggestedDate(week, sid) {
  return addDays(weekRange(week).from, DAYS.findIndex((d) => d.key === SESSIONS[sid].day));
}
export function inWeek(iso, week) {
  const { from, to } = weekRange(week);
  return iso >= from && iso <= to;
}

// Dónde está hoy dentro del plan.
export function position(now = new Date()) {
  const start = parseDate(state.settings.startDate);
  const t = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  const diff = Math.round((t - start) / 86400000);
  const dayKey = dayKeyOf(t);
  if (diff < 0) return { status: 'before', week: 1, dayKey, daysToStart: -diff };
  const week = Math.floor(diff / 7) + 1;
  if (week > WEEKS) return { status: 'after', week: WEEKS, dayKey };
  return { status: 'active', week, dayKey };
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

export const logKey = (week, sid) => `w${week}-${sid}`;

export function getLog(week, sid) {
  return state.logs[logKey(week, sid)] || null;
}

export function ensureLog(week, sid) {
  const k = logKey(week, sid);
  if (!state.logs[k]) {
    state.logs[k] = { week, sid, date: today(), dateSet: false, startedAt: null, finishedAt: null, entries: {}, rpe: null, pain: null, sleep: null, notes: '' };
  }
  return state.logs[k];
}

export function entry(log, itemId) {
  if (!log.entries[itemId]) log.entries[itemId] = { sets: [] };
  return log.entries[itemId];
}

export function setField(week, sid, itemId, setIdx, field, value) {
  const log = ensureLog(week, sid);
  const e = entry(log, itemId);
  while (e.sets.length <= setIdx) e.sets.push({});
  e.sets[setIdx][field] = value;
  persist();
}

export function toggleSet(week, sid, itemId, setIdx, done) {
  const log = ensureLog(week, sid);
  const e = entry(log, itemId);
  while (e.sets.length <= setIdx) e.sets.push({});
  e.sets[setIdx].done = done;
  e.sets[setIdx].at = done ? Date.now() : null;
  if (done && !log.startedAt) log.startedAt = Date.now();
  persist();
  emit();
}

export function setEntryField(week, sid, itemId, field, value) {
  const log = ensureLog(week, sid);
  entry(log, itemId)[field] = value;
  persist();
}

export function setLogField(week, sid, field, value) {
  const log = ensureLog(week, sid);
  log[field] = value;
  persist();
}

// Fecha real en que hiciste (o vas a hacer) la sesión.
export function setDate(week, sid, iso) {
  const log = ensureLog(week, sid);
  log.date = iso;
  log.dateSet = true;
  persist(true);
  emit();
}

export function startSession(week, sid) {
  const log = ensureLog(week, sid);
  if (!log.startedAt) log.startedAt = Date.now();
  if (!log.dateSet) log.date = today(); // si no elegiste otra fecha, es hoy
  log.finishedAt = null;
  persist(true);
  emit();
  return log;
}

export function finishSession(week, sid) {
  const log = ensureLog(week, sid);
  if (!log.startedAt) log.startedAt = Date.now();
  log.finishedAt = Date.now();
  persist(true);
  emit();
}

export function reopenSession(week, sid) {
  const log = ensureLog(week, sid);
  log.finishedAt = null;
  persist(true);
  emit();
}

export function deleteLog(week, sid) {
  delete state.logs[logKey(week, sid)];
  persist(true);
  emit();
}

export function allLogs() {
  return Object.values(state.logs);
}

// Una sesión "cuenta" como hecha (para el calendario y los avisos) si la terminaste o tiene algo registrado.
function isActive(log) {
  if (log.finishedAt) return true;
  return Object.values(log.entries).some((e) => e.done || (e.sets || []).some((x) => x.done));
}

// Sesiones registradas en una fecha real.
export function logsOn(iso) {
  return allLogs()
    .filter((l) => l.date === iso && isActive(l))
    .sort((a, b) => SESSION_ORDER.indexOf(a.sid) - SESSION_ORDER.indexOf(b.sid));
}

// Aviso de carga: una sesión intensa (tren inferior, tenis, 4×4) que deja 3 o más días intensos seguidos.
// Mira hacia atrás y hacia adelante, por si estás registrando una sesión pasada.
export function intensityHint(iso, week, sid) {
  if (!SESSIONS[sid].intense) return null;
  const intenseOn = (d) => logsOn(d).filter((l) => SESSIONS[l.sid].intense && !(l.sid === sid && l.week === week));
  const run = [];
  for (let d = addDays(iso, -1); intenseOn(d).length; d = addDays(d, -1)) run.unshift(d);
  run.push(iso);
  for (let d = addDays(iso, 1); intenseOn(d).length; d = addDays(d, 1)) run.push(d);
  const sameDay = intenseOn(iso);
  if (run.length >= 3) {
    const others = run
      .filter((d) => d !== iso)
      .map((d) => `${dayNameOf(d).toLowerCase()} ${parseDate(d).getDate()}: ${intenseOn(d).map((l) => SESSIONS[l.sid].short).join(' + ')}`);
    return {
      level: 'warn',
      text: `Quedarían ${run.length} días intensos seguidos (${others.join(' · ')}). Si podés, ese día hacé tren superior o bici suave, o descansá.`,
    };
  }
  if (sameDay.length) {
    return { level: 'info', text: `Ese día ya registraste ${sameDay.map((l) => SESSIONS[l.sid].short).join(' + ')}: dos sesiones intensas el mismo día suman mucha carga.` };
  }
  return null;
}

// Progreso de una sesión: series hechas / series planificadas.
export function completion(week, sid) {
  const log = getLog(week, sid);
  const s = sessionFor(sid, week);
  let total = 0;
  let done = 0;
  for (const it of s.items) {
    if (it.optional) continue;
    const e = log?.entries[it.id];
    if (it.track === 'session' || it.track === 'interval') {
      total += 1;
      if (e?.done) done += 1;
    } else {
      total += it.sets;
      done += Math.min(it.sets, (e?.sets || []).filter((x) => x.done).length);
    }
  }
  return { total, done, pct: total ? done / total : 0, finished: !!log?.finishedAt, started: !!log?.startedAt || done > 0 };
}

// Minutos de la sesión: los que cargaste al cerrar; si no, los del tenis/bici registrados
// o el tiempo real entre "Empezar" y "Terminar" (si es plausible; si no, la duración estimada).
export function realMinutes(log) {
  return log.startedAt && log.finishedAt ? Math.round((log.finishedAt - log.startedAt) / 60000) : null;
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

// ---------- Sugerencia de carga por RPE ----------

const round = (v, step) => Math.round(v / step) * step;

export function suggestion(itemId, week) {
  const base = findItem(itemId);
  if (!base?.main || week <= 1) return null;
  for (let w = week - 1; w >= 1; w--) {
    for (const sid of Object.keys(SESSIONS)) {
      const log = getLog(w, sid);
      const e = log?.entries[itemId];
      const sets = (e?.sets || []).filter((x) => x.done && Number(x.kg) > 0);
      if (!sets.length) continue;
      const planned = sessionFor(sid, w).items.find((x) => x.id === itemId);
      const kg = Math.max(...sets.map((x) => Number(x.kg)));
      const rpes = sets.map((x) => Number(x.rpe)).filter((x) => x > 0);
      const maxRpe = rpes.length ? Math.max(...rpes) : null;
      const repsOk = sets.every((x) => !x.reps || Number(x.reps) >= (planned.repsN || 0));
      const allSets = sets.length >= planned.sets;
      const pain = Number(log.pain) || 0;
      const step = base.step || 2.5;
      const target = sessionFor(sid, week).items.find((x) => x.id === itemId)?.kg ?? null;
      let kgNext;
      let why;
      if (maxRpe == null) return { kg, from: w, why: `Semana ${w}: ${fmtKg(kg)} sin RPE registrado`, dir: 0, target };
      if (maxRpe >= 9 || !repsOk || pain >= 4) {
        kgNext = Math.max(step, Math.min(round(kg * 0.95, step), kg - step)); // al menos un escalón abajo
        why = pain >= 4 ? `dolor ${pain}/10` : !repsOk ? 'reps incompletas' : `RPE máx ${maxRpe}`;
      } else if (maxRpe <= 7 && allSets) {
        kgNext = kg + step;
        why = `RPE máx ${maxRpe}`;
      } else {
        kgNext = kg;
        why = `RPE máx ${maxRpe}`;
      }
      return { kg: kgNext, from: w, why: `Semana ${w}: ${fmtKg(kg)}, ${why}`, dir: Math.sign(kgNext - kg), target };
    }
  }
  return null;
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
  const data = JSON.parse(text);
  if (!data || data.v !== 1 || typeof data.logs !== 'object') throw new Error('El archivo no es un backup de PF Tenis.');
  state = { v: 1, settings: { ...DEFAULT_SETTINGS, ...data.settings }, logs: migrateLogs(data.logs) };
  persist(true);
  emit();
}

export function resetAll() {
  state = { v: 1, settings: { ...state.settings }, logs: {} };
  persist(true);
  emit();
}

// CSV con las mismas columnas que la hoja "Registro" de la planilla original.
// "Día" es el día real en que hiciste la sesión.
export function exportCSV() {
  const head = ['Fecha', 'Semana', 'Día', 'Ejercicio', 'Carga planificada', 'Carga realizada', 'Series completadas', 'Reps', 'RPE (1–10)', 'Dolor (0–10)', 'Sueño / fatiga / notas'];
  const rows = [head];
  const logs = allLogs().sort((a, b) => (a.date || '').localeCompare(b.date || '') || a.week - b.week || SESSION_ORDER.indexOf(a.sid) - SESSION_ORDER.indexOf(b.sid));
  for (const log of logs) {
    const s = sessionFor(log.sid, log.week);
    const dayName = log.date ? dayNameOf(log.date) : '';
    for (const it of s.items) {
      const e = log.entries[it.id];
      if (!e) continue;
      const done = (e.sets || []).filter((x) => x.done);
      if (!done.length && !e.done) continue;
      let real = '';
      let reps = '';
      let rpe = '';
      if (it.track === 'session') {
        real = `${e.min || it.minutes} min`;
        rpe = e.rpe || '';
      } else if (it.track === 'interval') {
        real = `${e.rounds || it.rounds} intervalos${e.hr ? ` · FC ${e.hr}` : ''}`;
        rpe = e.rpe || '';
      } else {
        real = done.map((x) => (x.kg ? x.kg : x.cm ? `${x.cm} cm` : '✓')).join(' / ');
        reps = done.map((x) => x.reps || '').filter(Boolean).join(' / ');
        rpe = done.map((x) => x.rpe || '').filter(Boolean).join(' / ');
      }
      const series = it.track === 'session' || it.track === 'interval' ? (e.done ? 1 : 0) : done.length;
      const notes = [log.sleep ? `Sueño ${log.sleep}/5` : '', log.rpe ? `RPE sesión ${log.rpe}` : '', log.notes || ''].filter(Boolean).join(' · ');
      rows.push([log.date, log.week, dayName, it.name, it.load, real, series, reps, rpe, log.pain ?? '', notes]);
    }
  }
  // Punto y coma: Excel en español lo espera; Numbers y Google Sheets lo detectan igual.
  return rows.map((r) => r.map(csvCell).join(';')).join('\n');
}

function csvCell(v) {
  const s = String(v ?? '');
  return /[",\n;]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s;
}
