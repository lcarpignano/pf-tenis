// Persistencia local (localStorage). Una PWA instalada en la pantalla de inicio conserva sus datos;
// igual conviene exportar un backup de vez en cuando (Ajustes → Exportar).
//
// Cada registro es un workout hecho (o planificado) en una fecha real:
//   { id, sid (workout), week (semana del plan), date, entries, ... }
// Puede haber varios por día y el mismo workout varias veces en la semana.

import { DAYS, WEEKS, SESSIONS, SESSION_ORDER, TARGETS, LEGACY_IDS, LEGACY_ITEMS, sessionFor, sessionOfItem, findItem } from './plan.js';

const KEY = 'pftenis.v2';
const OLD_KEY = 'pftenis.v1'; // versión anterior: se convierte una vez y queda intacta como respaldo
const TIMER_KEY = 'pftenis.timer';

export const DEFAULT_SETTINGS = {
  startDate: nextMonday(new Date()),
  sound: true,
  voice: true,
  vibrate: true,
  autoRest: true,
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
  if (raw?.v === 2 && raw.logs && typeof raw.logs === 'object') {
    const logs = {};
    for (const [id, log] of Object.entries(raw.logs)) if (SESSIONS[log?.sid]) logs[id] = { ...log, id, entries: log.entries || {} };
    return { v: 2, settings: { ...DEFAULT_SETTINGS, ...raw.settings }, logs };
  }
  if (raw?.v === 1 && raw.logs && typeof raw.logs === 'object') return migrateV1(raw);
  return null;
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
  return { v: 2, settings: { ...DEFAULT_SETTINGS }, logs: {} };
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

// Lunes a domingo de una semana del plan (ISO).
export function weekRange(week) {
  const mon = addDays(state.settings.startDate, (week - 1) * 7);
  return { from: mon, to: addDays(mon, 6) };
}
export function weekDates(week) {
  const { from } = weekRange(week);
  return Array.from({ length: 7 }, (_, i) => addDays(from, i));
}
// Semana del plan que corresponde a una fecha (antes del inicio cuenta como la 1; después del final, la 8).
export function weekOf(iso) {
  return Math.min(Math.max(Math.floor(daysBetween(state.settings.startDate, iso) / 7) + 1, 1), WEEKS);
}

// Dónde está hoy dentro del plan.
export function position(now = new Date()) {
  const diff = daysBetween(state.settings.startDate, isoDate(now));
  if (diff < 0) return { status: 'before', week: 1, daysToStart: -diff };
  const week = Math.floor(diff / 7) + 1;
  if (week > WEEKS) return { status: 'after', week: WEEKS };
  return { status: 'active', week };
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
export function createLog({ sid, date = today(), week = null }) {
  const own = weekOf(date);
  const id = newId();
  state.logs[id] = {
    id,
    sid,
    week: week ?? own,
    pinned: week != null && week !== own,
    date,
    created: Date.now(),
    startedAt: null,
    finishedAt: null,
    entries: {},
    rpe: null,
    pain: null,
    sleep: null,
    notes: '',
  };
  persist(true);
  emit();
  return state.logs[id];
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
  if (!log.pinned) log.week = weekOf(iso);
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
export function weekTargets(week) {
  const logs = allLogs().filter((l) => l.week === week);
  return TARGETS.map((t) => {
    const mine = logs.filter((l) => t.sids.includes(l.sid));
    return { ...t, done: mine.filter(isDone).length, planned: mine.filter((l) => !isDone(l)).length };
  });
}
export function weekProgress(week) {
  const t = weekTargets(week);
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
  const s = sessionFor(log.sid, log.week);
  let total = 0;
  let done = 0;
  for (const it of s.items) {
    if (it.optional && s.items.length > 1) continue;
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

// Mira la última vez que se hizo el ejercicio (cualquier semana) antes de este registro.
// ctx: { id, week, date } del registro o de la vista previa.
export function suggestion(itemId, ctx) {
  const base = findItem(itemId);
  if (!base?.main) return null;
  const sets = (l) => (l.entries[itemId]?.sets || []).filter((x) => x.done && Number(x.kg) > 0);
  const last = allLogs()
    .filter((l) => l.id !== ctx.id && l.date <= ctx.date && sets(l).length)
    .sort((a, b) => b.date.localeCompare(a.date) || byTime(b, a))[0];
  if (!last) return null;

  const done = sets(last);
  const planned = sessionFor(last.sid, last.week).items.find((x) => x.id === itemId);
  const kg = Math.max(...done.map((x) => Number(x.kg)));
  const rpes = done.map((x) => Number(x.rpe)).filter((x) => x > 0);
  const maxRpe = rpes.length ? Math.max(...rpes) : null;
  const repsOk = done.every((x) => !x.reps || Number(x.reps) >= (planned?.repsN || 0));
  const allSets = done.length >= (planned?.sets || 0);
  const pain = Number(last.pain) || 0;
  const step = base.step || 2.5;
  const sid = sessionOfItem(itemId);
  const target = sessionFor(sid, ctx.week).items.find((x) => x.id === itemId)?.kg ?? null;
  const when = last.date === ctx.date ? 'hoy' : `${dayNameOf(last.date).toLowerCase()} ${parseDate(last.date).getDate()}`;
  const from = `Última vez (${when}): ${fmtKg(kg)}`;

  let kgNext = kg;
  let why;
  if (maxRpe == null) return { kg, why: `${from}, sin RPE registrado`, dir: 0, target };
  if (maxRpe >= 9 || !repsOk || pain >= 4) {
    kgNext = Math.max(step, Math.min(round(kg * 0.95, step), kg - step)); // al menos un escalón abajo
    why = pain >= 4 ? `dolor ${pain}/10` : !repsOk ? 'reps incompletas' : `RPE máx ${maxRpe}`;
  } else if (maxRpe <= 7 && allSets) {
    if (last.week === ctx.week) why = `RPE máx ${maxRpe}; ya lo hiciste esta semana, repetí la carga`;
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
  state = { v: 2, settings: { ...state.settings }, logs: {} };
  persist(true);
  emit();
}

// CSV con las columnas de la hoja "Registro" de la planilla original, más el workout al final.
// "Día" es el día real en que entrenaste.
export function exportCSV() {
  const head = ['Fecha', 'Semana', 'Día', 'Ejercicio', 'Carga planificada', 'Carga realizada', 'Series completadas', 'Reps', 'RPE (1–10)', 'Dolor (0–10)', 'Sueño / fatiga / notas', 'Workout'];
  const rows = [head];
  const logs = allLogs()
    .filter(isDone)
    .sort((a, b) => a.date.localeCompare(b.date) || byTime(a, b));
  for (const log of logs) {
    const s = sessionFor(log.sid, log.week);
    const notes = [log.sleep ? `Sueño ${log.sleep}/5` : '', log.rpe ? `RPE sesión ${log.rpe}` : '', log.notes || ''].filter(Boolean).join(' · ');
    // Ejercicios que ya no están en el plan, pero quedaron registrados.
    const extra = Object.keys(log.entries)
      .filter((id) => LEGACY_ITEMS[id] && !s.items.some((it) => it.id === id))
      .map((id) => ({ id, name: LEGACY_ITEMS[id], track: 'check', load: 'Peso corporal' }));
    for (const it of [...s.items, ...extra]) {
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
      rows.push([log.date, log.week, dayNameOf(log.date), it.name, it.load, real, single ? 1 : done.length, reps, rpe, log.pain ?? '', notes, s.title]);
    }
  }
  // Punto y coma: Excel en español lo espera; Numbers y Google Sheets lo detectan igual.
  return rows.map((r) => r.map(csvCell).join(';')).join('\n');
}

function csvCell(v) {
  const s = String(v ?? '');
  return /[",\n;]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s;
}
