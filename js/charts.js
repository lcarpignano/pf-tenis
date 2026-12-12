// Gráficos SVG mínimos: línea (meta del plan vs. real) y barras por semana.
// Cada semana tiene una franja táctil que muestra un tooltip (tap en el iPhone, hover en desktop).

const W = 340;
const H = 168;
const PAD = { l: 38, r: 14, t: 16, b: 26 };

const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);
const num = (v) => String(Math.round(v * 10) / 10).replace('.', ',');

function niceTicks(min, max, count = 4) {
  if (min === max) {
    min -= 1;
    max += 1;
  }
  const span = max - min;
  const raw = span / count;
  const mag = 10 ** Math.floor(Math.log10(raw));
  const step = [1, 2, 2.5, 5, 10].map((m) => m * mag).find((s) => span / s <= count) || 10 * mag;
  const lo = Math.floor(min / step) * step;
  const hi = Math.ceil(max / step) * step;
  const ticks = [];
  for (let v = lo; v <= hi + step / 2; v += step) ticks.push(Math.round(v * 100) / 100);
  return { lo, hi, ticks };
}

function frame(weeks, lo, hi, ticks, unit) {
  const x = (i) => PAD.l + ((W - PAD.l - PAD.r) * (i + 0.5)) / weeks;
  const y = (v) => PAD.t + (H - PAD.t - PAD.b) * (1 - (v - lo) / (hi - lo || 1));
  let g = '';
  for (const tv of ticks) {
    g += `<line class="grid" x1="${PAD.l}" x2="${W - PAD.r}" y1="${y(tv)}" y2="${y(tv)}"/>`;
    g += `<text class="tick" x="${PAD.l - 6}" y="${y(tv) + 4}" text-anchor="end">${num(tv)}</text>`;
  }
  for (let i = 0; i < weeks; i++) g += `<text class="tick" x="${x(i)}" y="${H - 8}" text-anchor="middle">S${i + 1}</text>`;
  return { x, y, g };
}

function hitBands(weeks, x, tips) {
  const bw = (W - PAD.l - PAD.r) / weeks;
  return tips
    .map((tip, i) => (tip ? `<rect class="hit" x="${x(i) - bw / 2}" y="${PAD.t}" width="${bw}" height="${H - PAD.t - PAD.b}" data-tip="${esc(tip)}" data-x="${x(i)}"/>` : ''))
    .join('');
}

// plan / real: arrays de 8 (null = sin dato)
export function lineChart({ id, title, unit, plan = null, real, current = null, minSpan = 10, empty = 'Todavía sin registros' }) {
  const weeks = real.length;
  const vals = [...real, ...(plan || [])].filter((v) => v != null);
  if (!vals.length) vals.push(0, minSpan);
  const hasReal = real.some((v) => v != null);
  let vmin = Math.min(...vals);
  let vmax = Math.max(...vals);
  if (vmax - vmin < minSpan) {
    const mid = (vmax + vmin) / 2;
    vmin = mid - minSpan / 2;
    vmax = mid + minSpan / 2;
  }
  const { lo, hi, ticks } = niceTicks(vmin, vmax);
  const { x, y, g } = frame(weeks, lo, hi, ticks, unit);

  const path = (arr) => {
    let d = '';
    let pen = false;
    arr.forEach((v, i) => {
      if (v == null) {
        pen = false;
        return;
      }
      d += `${pen ? 'L' : 'M'}${x(i).toFixed(1)},${y(v).toFixed(1)}`;
      pen = true;
    });
    return d;
  };

  let marks = '';
  if (current) marks += `<line class="now" x1="${x(current - 1)}" x2="${x(current - 1)}" y1="${PAD.t}" y2="${H - PAD.b}"/>`;
  if (plan) marks += `<path class="ln plan" d="${path(plan)}"/>`;
  if (hasReal) {
    marks += `<path class="ln real" d="${path(real)}"/>`;
    real.forEach((v, i) => {
      if (v != null) marks += `<circle class="pt real" cx="${x(i)}" cy="${y(v)}" r="4.5"/>`;
    });
    // Etiqueta directa solo en el último valor real.
    const li = real.map((v, i) => (v != null ? i : -1)).filter((i) => i >= 0).pop();
    marks += `<text class="dlabel" x="${x(li)}" y="${y(real[li]) - 10}" text-anchor="middle">${num(real[li])}</text>`;
  }
  const tips = real.map((v, i) => {
    const parts = [`Semana ${i + 1}`];
    if (plan && plan[i] != null) parts.push(`Plan: ${num(plan[i])} ${unit}`);
    parts.push(v != null ? `Real: ${num(v)} ${unit}` : 'Real: —');
    return parts.join(' · ');
  });

  const legend = plan
    ? `<div class="legend"><span><i class="sw real"></i>Real (mejor serie)</span><span><i class="sw plan"></i>Meta del plan</span></div>`
    : '';
  const rows = real
    .map((v, i) => `<tr><td>S${i + 1}</td>${plan ? `<td>${plan[i] != null ? num(plan[i]) : '—'}</td>` : ''}<td>${v != null ? num(v) : '—'}</td></tr>`)
    .join('');

  return `
  <figure class="chart" id="${id}">
    <figcaption><h3>${esc(title)} <small>${esc(unit)}</small></h3>${legend}</figcaption>
    <div class="plot">
      <svg viewBox="0 0 ${W} ${H}" role="img" aria-label="${esc(title)}">${g}${marks}${hitBands(weeks, x, tips)}</svg>
      ${hasReal ? '' : `<div class="empty-note">${esc(empty)}</div>`}
      <div class="tip" hidden></div>
    </div>
    <details class="tbl"><summary>Ver tabla</summary>
      <table><thead><tr><th>Semana</th>${plan ? '<th>Plan</th>' : ''}<th>Real</th></tr></thead><tbody>${rows}</tbody></table>
    </details>
  </figure>`;
}

export function barChart({ id, title, unit, values, current = null, tipFmt, empty = 'Todavía sin registros' }) {
  const weeks = values.length;
  const max = Math.max(1, ...values.map((v) => v || 0));
  const { lo, hi, ticks } = niceTicks(0, max);
  const { x, y, g } = frame(weeks, lo, hi, ticks, unit);
  const bw = (W - PAD.l - PAD.r) / weeks - 8;
  const r = 4;
  let marks = '';
  values.forEach((v, i) => {
    if (!v) return;
    const x0 = x(i) - bw / 2;
    const y0 = y(v);
    const yb = y(0);
    const h = yb - y0;
    const rr = Math.min(r, h, bw / 2);
    marks += `<path class="bar${current === i + 1 ? ' cur' : ''}" d="M${x0},${yb}V${y0 + rr}Q${x0},${y0} ${x0 + rr},${y0}H${x0 + bw - rr}Q${x0 + bw},${y0} ${x0 + bw},${y0 + rr}V${yb}Z"/>`;
  });
  marks += `<line class="base" x1="${PAD.l}" x2="${W - PAD.r}" y1="${y(0)}" y2="${y(0)}"/>`;
  const tips = values.map((v, i) => (tipFmt ? tipFmt(v, i) : `Semana ${i + 1} · ${v ? num(v) : 0} ${unit}`));
  const has = values.some((v) => v);
  const rows = values.map((v, i) => `<tr><td>S${i + 1}</td><td>${v ? num(v) : '—'}</td></tr>`).join('');
  return `
  <figure class="chart" id="${id}">
    <figcaption><h3>${esc(title)} <small>${esc(unit)}</small></h3></figcaption>
    <div class="plot">
      <svg viewBox="0 0 ${W} ${H}" role="img" aria-label="${esc(title)}">${g}${marks}${hitBands(weeks, x, tips)}</svg>
      ${has ? '' : `<div class="empty-note">${esc(empty)}</div>`}
      <div class="tip" hidden></div>
    </div>
    <details class="tbl"><summary>Ver tabla</summary>
      <table><thead><tr><th>Semana</th><th>${esc(unit)}</th></tr></thead><tbody>${rows}</tbody></table>
    </details>
  </figure>`;
}

// Tooltip compartido: una franja por semana, tap o hover.
export function wireCharts(root) {
  root.querySelectorAll('.chart .plot').forEach((plot) => {
    const tip = plot.querySelector('.tip');
    const svg = plot.querySelector('svg');
    let active = null;
    const show = (hit) => {
      if (active) active.classList.remove('on');
      active = hit;
      hit.classList.add('on');
      tip.textContent = hit.dataset.tip;
      tip.hidden = false;
      const box = svg.getBoundingClientRect();
      const px = (Number(hit.dataset.x) / W) * box.width;
      const tw = tip.offsetWidth;
      tip.style.left = `${Math.min(Math.max(4, px - tw / 2), box.width - tw - 4)}px`;
    };
    const hide = () => {
      if (active) active.classList.remove('on');
      active = null;
      tip.hidden = true;
    };
    svg.addEventListener('pointerover', (e) => e.target.classList.contains('hit') && show(e.target));
    svg.addEventListener('pointerleave', hide);
    svg.addEventListener('click', (e) => (e.target.classList.contains('hit') ? show(e.target) : hide()));
  });
}
