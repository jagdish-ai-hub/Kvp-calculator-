// Plain SVG charts returned as strings so they render at build time and in the browser.
import { compact, esc, fmtDate, ym } from './format.js';

const W = 640;

function niceMax(v) {
  // Four equal intervals with round tick values (e.g. 0, 60K, 1.2L, 1.8L, 2.4L).
  const target = v / 4;
  const p = 10 ** Math.floor(Math.log10(target));
  const step = [1, 1.2, 1.5, 2, 2.5, 3, 4, 5, 6, 8, 10].map((n) => n * p).find((s) => s >= target);
  return step * 4;
}

function yGrid(max, top, bottom, left, right, lang) {
  let out = '';
  for (let i = 0; i <= 4; i++) {
    const v = (max * i) / 4;
    const y = bottom - ((bottom - top) * i) / 4;
    out += `<line class="grid" x1="${left}" x2="${right}" y1="${y}" y2="${y}"/><text class="axis" x="${left - 8}" y="${y + 4}" text-anchor="end">${compact(v, lang)}</text>`;
  }
  return out;
}

export function donut({ principal, interest, centerTop, centerBottom, label }) {
  const r = 64, c = 2 * Math.PI * r, total = principal + interest;
  const p = (principal / total) * c;
  return `<svg class="chart chart-donut" viewBox="0 0 200 200" role="img" aria-label="${esc(label)}">
<circle class="ring-i" cx="100" cy="100" r="${r}" fill="none" stroke-width="28"/>
<circle class="ring-p" cx="100" cy="100" r="${r}" fill="none" stroke-width="28" stroke-dasharray="${p} ${c - p}" transform="rotate(-90 100 100)"/>
<text class="donut-top" x="100" y="102" text-anchor="middle">${esc(centerTop)}</text>
<text class="donut-sub" x="100" y="122" text-anchor="middle">${esc(centerBottom)}</text></svg>`;
}

export function growthBars({ rows, amount, maturity, lang, label, yearLabel }) {
  const H = 270, left = lang === 'hi' ? 100 : 74, right = W - 10, top = 18, bottom = H - 32;
  const max = niceMax(maturity * 1.02);
  const n = rows.length, slot = (right - left) / n, bw = Math.min(46, slot * 0.64);
  let out = yGrid(max, top, bottom, left, right, lang);
  const sy = (v) => bottom - ((bottom - top) * v) / max;
  rows.forEach((row, i) => {
    const x = left + slot * i + (slot - bw) / 2;
    const yp = sy(amount), yv = sy(row.value);
    out += `<rect class="bar-p" x="${x}" y="${yp}" width="${bw}" height="${bottom - yp}"/>`;
    out += `<rect class="bar-i${row.maturity ? ' bar-end' : ''}" x="${x}" y="${yv}" width="${bw}" height="${Math.max(0, yp - yv)}"/>`;
    const lab = row.maturity ? ym(row.months, lang).replace(/ (years?|वर्ष)/, lang === 'hi' ? 'व ' : 'y ').replace(/ (months?|महीने)/, lang === 'hi' ? 'म' : 'm') : yearLabel.replace('{n}', row.months / 12);
    out += `<text class="axis" x="${x + bw / 2}" y="${H - 12}" text-anchor="middle">${esc(lab)}</text>`;
    if (row.maturity || n <= 6) out += `<text class="val" x="${x + bw / 2}" y="${yv - 6}" text-anchor="middle">${compact(row.value, lang)}</text>`;
  });
  return `<svg class="chart" viewBox="0 0 ${W} ${H}" role="img" aria-label="${esc(label)}">${out}</svg>`;
}

export function earlyLine({ points, amount, lockMonths, totalMonths, lang, label, lockLabel, startDate }) {
  const H = 270, left = lang === 'hi' ? 100 : 74, right = W - 16, top = 22, bottom = H - 34;
  const max = niceMax(amount * 2 * 1.04);
  const sx = (m) => left + ((right - left) * m) / totalMonths;
  const sy = (v) => bottom - ((bottom - top) * v) / max;
  let out = yGrid(max, top, bottom, left, right, lang);
  out += `<rect class="lock" x="${sx(0)}" y="${top}" width="${sx(lockMonths) - sx(0)}" height="${bottom - top}"/>`;
  out += `<text class="axis lock-t" x="${sx(0) + 6}" y="${top + 14}">${esc(lockLabel)}</text>`;
  const pts = [{ months: 0, value: amount }, ...points];
  // Smooth growth curve for context, dots for the withdrawal points.
  let d = '';
  for (let m = 0; m <= totalMonths; m += 3) d += `${m === 0 ? 'M' : 'L'}${sx(m).toFixed(1)} ${sy(amount * ((points.at(-1).value / amount) ** (m / totalMonths))).toFixed(1)} `;
  out += `<path class="curve" d="${d}"/>`;
  const step = pts.map((p, i) => `${i ? 'L' : 'M'}${sx(p.months).toFixed(1)} ${sy(p.value).toFixed(1)}`).join(' ');
  out += `<path class="line" d="${step}"/>`;
  pts.forEach((p, i) => {
    if (i === 0) return;
    out += `<circle class="dot" cx="${sx(p.months)}" cy="${sy(p.value)}" r="4"><title>${esc(ym(p.months, lang))}: ${compact(p.value, lang)}</title></circle>`;
    if (i === 1 || i === pts.length - 1 || i === Math.ceil(pts.length / 2)) out += `<text class="val" x="${Math.min(sx(p.months), right - 24)}" y="${sy(p.value) - 10}" text-anchor="middle">${compact(p.value, lang)}</text>`;
  });
  for (let m = 0; m <= totalMonths; m += 24) out += `<text class="axis" x="${sx(m)}" y="${H - 12}" text-anchor="middle">${m / 12 | 0}${lang === 'hi' ? ' व' : 'y'}</text>`;
  return `<svg class="chart" viewBox="0 0 ${W} ${H}" role="img" aria-label="${esc(label)}">${out}</svg>`;
}

// Step chart of the KVP rate by quarter of purchase.
export function rateSteps({ periods, lang, label }) {
  const H = 260, left = 46, right = W - 12, top = 20, bottom = H - 34;
  const t0 = Date.parse(periods[0].from), t1 = Date.parse(periods.at(-1).to ?? '2026-12-31');
  const rates = periods.map((p) => p.rate);
  const lo = Math.floor(Math.min(...rates) - 0.4), hi = Math.ceil(Math.max(...rates) + 0.2);
  const sx = (iso) => left + ((right - left) * (Date.parse(iso) - t0)) / (t1 - t0);
  const sy = (v) => bottom - ((bottom - top) * (v - lo)) / (hi - lo);
  let out = '';
  for (let v = lo; v <= hi; v++) out += `<line class="grid" x1="${left}" x2="${right}" y1="${sy(v)}" y2="${sy(v)}"/><text class="axis" x="${left - 8}" y="${sy(v) + 4}" text-anchor="end">${v}%</text>`;
  let d = '';
  periods.forEach((p, i) => {
    const x0 = sx(p.from), x1 = sx(p.to);
    d += `${i ? 'L' : 'M'}${x0.toFixed(1)} ${sy(p.rate).toFixed(1)} L${x1.toFixed(1)} ${sy(p.rate).toFixed(1)} `;
  });
  out += `<path class="line" d="${d}"/>`;
  for (let y = 2015; y <= 2026; y += 2) out += `<text class="axis" x="${sx(`${y}-01-01`)}" y="${H - 12}" text-anchor="middle">${y}</text>`;
  const first = periods[0], last = periods.at(-1);
  out += `<text class="val" x="${sx(first.from) + 4}" y="${sy(first.rate) - 8}">${first.rate}%</text><text class="val" x="${right}" y="${sy(last.rate) - 8}" text-anchor="end">${last.rate}%</text>`;
  return `<svg class="chart" viewBox="0 0 ${W} ${H}" role="img" aria-label="${esc(label)}">${out}</svg>`;
}

// Horizontal bars comparing small-savings rates; the KVP row is highlighted.
export function rateBars({ items, lang, label }) {
  const rowH = 32, left = 178, right = W - 64, top = 6;
  const H = top + items.length * rowH + 6;
  const max = 9;
  let out = '';
  items.forEach((it, i) => {
    const y = top + i * rowH;
    const w = ((right - left) * it.rate) / max;
    out += `<text class="axis${it.highlight ? ' strong' : ''}" x="${left - 10}" y="${y + 18}" text-anchor="end">${esc(lang === 'hi' ? it.nameHi : it.name)}</text>`;
    out += `<rect class="${it.highlight ? 'bar-i' : 'bar-p muted'}" x="${left}" y="${y + 5}" width="${w}" height="18" rx="2"/>`;
    out += `<text class="val" x="${left + w + 8}" y="${y + 19}">${it.rate}%</text>`;
  });
  return `<svg class="chart" viewBox="0 0 ${W} ${H}" role="img" aria-label="${esc(label)}">${out}</svg>`;
}
