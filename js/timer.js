// Timer de series, descansos e intervalos.
// Se basa en la hora de fin (endAt), no en contar ticks: si la app queda en segundo plano
// y vuelve, el tiempo sigue siendo exacto. El estado se guarda para sobrevivir a recargas.

import { sound, voice, buzz } from './audio.js';
import { saveTimerState, loadTimerState, settings } from './store.js';

const listeners = new Set();
let t = null; // { title, phases:[{label, sub, ms, kind, say}], idx, endAt, left, paused, ctx, startedAt }
let tickId = null;
let lastBeep = null;
let expanded = false;

export function onTimer(fn) {
  listeners.add(fn);
  return () => listeners.delete(fn);
}
function emit(type, data) {
  listeners.forEach((fn) => fn(type, data));
}

export function active() {
  return t;
}

// phases: [{ label, sub, sec, kind: 'work'|'rest'|'switch'|'up', say }]
export function startTimer({ title, phases, ctx = null }) {
  sound.ensure();
  t = {
    title,
    phases: phases.map((p) => ({ ...p, ms: p.kind === 'up' ? null : Math.round(p.sec * 1000) })),
    idx: 0,
    endAt: null,
    left: null,
    paused: false,
    ctx,
    startedAt: Date.now(),
  };
  beginPhase(Date.now());
  run();
  wake(true);
}

export function stopTimer({ silent = true } = {}) {
  if (!t) return;
  const ctx = t.ctx;
  t = null;
  clearInterval(tickId);
  tickId = null;
  expanded = false;
  saveTimerState(null);
  render();
  if (!silent) emit('done', { ctx });
}

export function addTime(sec) {
  if (!t) return;
  const ph = t.phases[t.idx];
  if (ph.ms == null) return;
  if (t.paused) t.left = Math.max(1000, t.left + sec * 1000);
  else t.endAt = Math.max(Date.now() + 1000, t.endAt + sec * 1000);
  ph.ms = Math.max(1000, ph.ms + sec * 1000);
  lastBeep = null;
  save();
  render();
}

export function togglePause() {
  if (!t) return;
  const ph = t.phases[t.idx];
  if (t.paused) {
    if (ph.ms == null) t.endAt = Date.now() - t.left; // cronómetro: endAt = inicio
    else t.endAt = Date.now() + t.left;
    t.paused = false;
  } else {
    t.left = ph.ms == null ? Date.now() - t.endAt : t.endAt - Date.now();
    t.paused = true;
  }
  save();
  render();
}

export function skipPhase() {
  if (!t) return;
  nextPhase(Date.now(), true);
}

function beginPhase(at) {
  const ph = t.phases[t.idx];
  t.endAt = ph.ms == null ? at : at + ph.ms;
  t.paused = false;
  lastBeep = null;
  if (ph.say && settings().voice) voice.say(ph.say);
  emit('phase', { phase: ph, idx: t.idx, ctx: t.ctx });
  save();
}

function nextPhase(at, manual = false) {
  const ended = t.phases[t.idx];
  emit('phase-end', { phase: ended, idx: t.idx, ctx: t.ctx, manual });
  if (t.idx + 1 >= t.phases.length) {
    if (settings().sound) sound.play('end');
    if (settings().vibrate) buzz([250, 100, 250, 100, 400]);
    const ctx = t.ctx;
    const doneTitle = t.title;
    t = null;
    clearInterval(tickId);
    tickId = null;
    saveTimerState(null);
    flash(doneTitle);
    emit('done', { ctx });
    render();
    return;
  }
  t.idx += 1;
  const next = t.phases[t.idx];
  if (settings().sound) sound.play(next.kind === 'work' ? 'go' : 'ok');
  if (settings().vibrate) buzz(next.kind === 'work' ? [300] : [120, 80, 120]);
  beginPhase(at);
  render();
}

function tick() {
  if (!t) return;
  if (!t.paused) {
    const now = Date.now();
    let ph = t.phases[t.idx];
    // Recuperar fases que terminaron mientras la app estaba en segundo plano.
    let guard = 0;
    while (t && ph.ms != null && now >= t.endAt && guard++ < 50) {
      const endedAt = t.endAt;
      nextPhase(endedAt);
      if (!t) return;
      ph = t.phases[t.idx];
    }
    if (ph.ms != null && settings().sound) {
      const secLeft = Math.ceil((t.endAt - now) / 1000);
      if (secLeft <= 3 && secLeft >= 1 && secLeft !== lastBeep) {
        lastBeep = secLeft;
        sound.play('count');
      }
    }
  }
  render();
}

function run() {
  clearInterval(tickId);
  tickId = setInterval(tick, 200);
  render();
}

function save() {
  saveTimerState(t);
}

export function restoreTimer() {
  const saved = loadTimerState();
  if (!saved || !saved.phases?.length) return;
  t = saved;
  run();
  tick();
}

document.addEventListener('visibilitychange', () => {
  if (!document.hidden) {
    tick();
    if (t || wakeWanted) wake(true);
  }
});

// ---------- Wake Lock: pantalla encendida durante la sesión ----------

let lock = null;
let wakeWanted = false;
export async function wake(on) {
  wakeWanted = on || !!t;
  try {
    if (wakeWanted && !lock && 'wakeLock' in navigator && !document.hidden) {
      lock = await navigator.wakeLock.request('screen');
      lock.addEventListener?.('release', () => (lock = null));
    } else if (!wakeWanted && lock) {
      await lock.release();
      lock = null;
    }
  } catch {
    lock = null;
  }
}

// ---------- UI del dock ----------

const fmt = (secs) => {
  const s = Math.max(0, secs);
  const m = Math.floor(s / 60);
  return `${m}:${String(s % 60).padStart(2, '0')}`;
};

const ICON = {
  pause: '<svg viewBox="0 0 24 24"><rect x="6" y="5" width="4" height="14" rx="1"/><rect x="14" y="5" width="4" height="14" rx="1"/></svg>',
  play: '<svg viewBox="0 0 24 24"><path d="M8 5.5v13a1 1 0 0 0 1.5.86l10.2-6.5a1 1 0 0 0 0-1.72L9.5 4.64A1 1 0 0 0 8 5.5z"/></svg>',
  skip: '<svg viewBox="0 0 24 24"><path d="M6 6.5v11a1 1 0 0 0 1.6.8l7.3-5.5a1 1 0 0 0 0-1.6L7.6 5.7A1 1 0 0 0 6 6.5z"/><rect x="16" y="5" width="3" height="14" rx="1"/></svg>',
  close: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"><path d="M6 6l12 12M18 6L6 18"/></svg>',
  expand: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M4 9V4h5M20 9V4h-5M4 15v5h5M20 15v5h-5"/></svg>',
};

let dockEl = null;
let built = false;

function build() {
  dockEl = document.getElementById('timer-dock');
  if (!dockEl || built) return;
  built = true;
  dockEl.innerHTML = `
    <div class="dock-inner">
      <button class="dock-main" data-t="expand" aria-label="Agrandar timer">
        <span class="dock-label"></span>
        <span class="dock-time"></span>
        <span class="dock-sub"></span>
        <span class="dock-steps"></span>
      </button>
      <div class="dock-bar"><i></i></div>
      <div class="dock-ctrls">
        <button data-t="minus" aria-label="Restar 15 segundos">−15</button>
        <button data-t="pause" class="round" aria-label="Pausar o reanudar"></button>
        <button data-t="plus" aria-label="Sumar 15 segundos">+15</button>
        <button data-t="skip" class="round ghost" aria-label="Saltar fase">${ICON.skip}</button>
        <button data-t="close" class="round ghost" aria-label="Cerrar timer">${ICON.close}</button>
      </div>
    </div>`;
  dockEl.addEventListener('click', (e) => {
    const b = e.target.closest('[data-t]');
    if (!b) return;
    sound.ensure();
    const a = b.dataset.t;
    if (a === 'minus') addTime(-15);
    else if (a === 'plus') addTime(15);
    else if (a === 'pause') togglePause();
    else if (a === 'skip') skipPhase();
    else if (a === 'close') stopTimer();
    else if (a === 'expand') {
      expanded = !expanded;
      render();
    }
  });
}

function render() {
  build();
  if (!dockEl) return;
  document.body.classList.toggle('has-timer', !!t);
  if (!t) {
    dockEl.hidden = true;
    dockEl.className = 'dock';
    return;
  }
  dockEl.hidden = false;
  const ph = t.phases[t.idx];
  const now = Date.now();
  let secs;
  let pct;
  if (ph.ms == null) {
    secs = Math.floor((t.paused ? t.left : now - t.endAt) / 1000);
    pct = 1;
  } else {
    const left = t.paused ? t.left : t.endAt - now;
    secs = Math.ceil(Math.max(0, left) / 1000); // redondeo hacia arriba, como un reloj de cuenta regresiva
    pct = 1 - Math.max(0, left) / ph.ms;
  }
  dockEl.className = `dock phase-${ph.kind}${expanded ? ' expanded' : ''}${t.paused ? ' paused' : ''}`;
  dockEl.querySelector('.dock-label').textContent = ph.label;
  dockEl.querySelector('.dock-time').textContent = fmt(secs);
  dockEl.querySelector('.dock-sub').textContent = ph.sub || t.title || '';
  const workTotal = t.phases.filter((p) => p.kind === 'work').length;
  const workIdx = t.phases.slice(0, t.idx + 1).filter((p) => p.kind === 'work').length;
  dockEl.querySelector('.dock-steps').textContent = workTotal > 1 ? `${Math.max(1, workIdx)} / ${workTotal}` : '';
  dockEl.querySelector('.dock-bar i').style.transform = `scaleX(${Math.min(1, Math.max(0, pct))})`;
  dockEl.querySelector('[data-t="pause"]').innerHTML = t.paused ? ICON.play : ICON.pause;
  const timed = ph.ms != null;
  dockEl.querySelector('[data-t="minus"]').disabled = !timed;
  dockEl.querySelector('[data-t="plus"]').disabled = !timed;
}

function flash(title) {
  const el = document.getElementById('flash');
  if (!el) return;
  el.textContent = title ? `${title} · listo` : 'Listo';
  el.classList.remove('show');
  void el.offsetWidth;
  el.classList.add('show');
}

// ---------- Constructores de secuencias ----------

export function restPhases(sec, sub) {
  return [{ label: 'Descanso', sub, sec, kind: 'rest', say: null }];
}

export function stopwatchPhases(label = 'Cronómetro') {
  return [{ label, sub: '', sec: 0, kind: 'up', say: null }];
}

export function workPhases({ name, sec, sides = 1, rest = 0, setNo, sets }) {
  const sub = sets > 1 ? `${name} · serie ${setNo}/${sets}` : name;
  const ph = [];
  if (sides === 2) {
    ph.push({ label: 'Lado 1', sub, sec, kind: 'work', say: 'Lado uno' });
    ph.push({ label: 'Cambio de lado', sub, sec: 5, kind: 'switch', say: 'Cambio' });
    ph.push({ label: 'Lado 2', sub, sec, kind: 'work', say: 'Lado dos' });
  } else {
    ph.push({ label: 'Trabajo', sub, sec, kind: 'work', say: sec >= 60 ? null : 'Vamos' });
  }
  if (rest > 0 && setNo < sets) ph.push({ label: 'Descanso', sub, sec: rest, kind: 'rest', say: 'Descanso' });
  return ph;
}

export function intervalPhases({ rounds, work, recover }) {
  const ph = [];
  for (let r = 1; r <= rounds; r++) {
    ph.push({ label: 'Fuerte', sub: `Intervalo ${r} de ${rounds}`, sec: work, kind: 'work', say: r === rounds ? 'Último intervalo, fuerte' : `Intervalo ${r}, fuerte` });
    if (r < rounds) ph.push({ label: 'Suave', sub: `Recuperación ${r} de ${rounds - 1}`, sec: recover, kind: 'rest', say: 'Suave' });
  }
  return ph;
}
