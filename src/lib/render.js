// Builds the calculator result panel as an HTML string. Used at build time for the
// no-JS version and in the browser for live updates, so both always match.
import { calculate, depositForTarget, findPeriod, valueAt, addMonths } from './kvp-core.js';
import { compact, esc, fmtDate, inr, ym } from './format.js';
import { donut, growthBars, earlyLine } from './charts.js';
import { ui } from './ui.js';
import { spaceTags } from './spacing.js';

export function compute({ amount, date, mode, target, withdrawMonths, periods, quarterEnd, minAmount = 1000 }) {
  let invest = amount;
  if (mode === 'target') invest = depositForTarget(target, minAmount);
  const period = findPeriod(periods, date);
  const res = calculate(invest, period, date);
  res.future = date > quarterEnd;
  res.mode = mode;
  res.target = target;
  const wm = Math.min(withdrawMonths ?? 30, period.months);
  res.withdraw = { months: wm, value: valueAt(invest, period.rate, wm, period.months), date: addMonths(date, wm) };
  return res;
}

export function renderResults(res, lang) {
  const t = ui[lang];
  const early = res.mode === 'early';
  const headLabel = res.mode === 'target' ? t.result.needed : early ? t.result.earlyValue : t.result.maturity;
  const headValue = res.mode === 'target' ? res.amount : early ? res.withdraw.value : res.maturity;
  const interestShown = early ? res.withdraw.value - res.amount : res.interest;

  const note = res.mode === 'target'
    ? t.notes.target.replace('{target}', inr(res.target, lang)).replace('{deposit}', inr(res.amount, lang))
    : res.future ? t.notes.future.replace('{rate}', res.rate)
    : t.notes.period.replace('{rate}', res.rate).replace('{tenure}', ym(res.months, lang));

  const stat = (k, v) => `<div><dt>${esc(k)}</dt><dd>${esc(v)}</dd></div>`;
  const stats = early
    ? [stat(t.result.invested, inr(res.amount, lang)), stat(t.result.interest, inr(interestShown, lang)), stat(t.result.withdrawOn, fmtDate(res.withdraw.date, lang)),
       stat(t.result.vsMaturity, inr(res.maturity, lang)), stat(t.result.rate, res.rate + '%'), stat(t.result.maturityDate, fmtDate(res.maturityDate, lang))]
    : [stat(t.result.invested, inr(res.amount, lang)), stat(t.result.interest, inr(res.interest, lang)), stat(t.result.maturityDate, fmtDate(res.maturityDate, lang)),
       stat(t.result.tenure, ym(res.months, lang)), stat(t.result.rate, res.rate + '%'), stat(t.result.lockIn, fmtDate(res.lockInDate, lang))];

  const split = donut({
    principal: res.amount, interest: Math.max(interestShown, 1),
    centerTop: early ? compact(headValue, lang) : '2×', centerBottom: early ? t.result.earlyValue.split(' ').slice(0, 2).join(' ') : t.charts.double,
    label: `${t.charts.split}: ${inr(res.amount, lang)} + ${inr(interestShown, lang)}`,
  });
  const chart2 = early
    ? earlyLine({ points: res.early, amount: res.amount, lockMonths: 30, totalMonths: res.months, lang, label: t.charts.early, lockLabel: t.charts.lock })
    : growthBars({ rows: res.rows, amount: res.amount, maturity: res.maturity, lang, label: t.charts.growth, yearLabel: t.charts.yearLabel });

  const rows = res.rows.map((r) => {
    const label = r.maturity ? t.table.maturityRow.replace('{t}', ym(r.months, lang)) : t.table.yearN.replace('{n}', r.months / 12);
    const st = r.maturity ? t.table.matured : r.locked ? t.table.locked : t.table.open;
    return `<tr${r.maturity ? ' class="end"' : ''}><td>${esc(label)}</td><td>${fmtDate(r.date, lang)}</td><td class="hide-sm">${inr(r.interest, lang)}</td><td>${inr(r.value, lang)}</td><td>${esc(st)}</td></tr>`;
  }).join('');

  return spaceTags(`<div class="hero-result"><span class="k">${esc(headLabel)}</span><span class="v">${inr(headValue, lang)}</span></div>
<dl class="stats">${stats.join('')}</dl>
<p class="note">${esc(note)}</p>
<div class="charts">
<figure class="chart-card"><figcaption>${esc(t.charts.split)}</figcaption>${split}
<ul class="legend"><li><i class="sw-p"></i>${esc(t.charts.principal)} · ${inr(res.amount, lang)}</li><li><i class="sw-i"></i>${esc(t.charts.interestLegend)} · ${inr(interestShown, lang)}</li></ul></figure>
<figure class="chart-card wide"><figcaption>${esc(early ? t.charts.early : t.charts.growth)}</figcaption>${chart2}
<ul class="legend">${early ? `<li><i class="sw-l"></i>${esc(t.charts.lock)}</li>` : `<li><i class="sw-p"></i>${esc(t.charts.principal)}</li><li><i class="sw-i"></i>${esc(t.charts.interestLegend)}</li>`}</ul></figure>
</div>
<h2 class="tbl-title">${esc(t.table.title)}</h2>
<div class="table-wrap"><table><thead><tr><th>${esc(t.table.year)}</th><th>${esc(t.table.date)}</th><th class="hide-sm">${esc(t.table.interest)}</th><th>${esc(t.table.value)}</th><th>${esc(t.table.status)}</th></tr></thead><tbody>${rows}</tbody></table></div>
<p class="fine">${esc(t.table.note)}</p>`);
}
