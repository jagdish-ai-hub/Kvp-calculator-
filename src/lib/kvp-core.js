// KVP maths, shared by the build (Astro) and the browser.
// A KVP certificate doubles at maturity. The rate and the number of months to
// double are fixed by the quarter of purchase. Interest compounds yearly.

export const LOCK_IN_MONTHS = 30;

export function findPeriod(periods, isoDate) {
  let found = periods[0];
  for (const p of periods) if (p.from <= isoDate) found = p;
  return found;
}

export function addMonths(isoDate, months) {
  const [y, m, d] = isoDate.split('-').map(Number);
  const t = new Date(Date.UTC(y, m - 1 + months, 1));
  const last = new Date(Date.UTC(t.getUTCFullYear(), t.getUTCMonth() + 1, 0)).getUTCDate();
  t.setUTCDate(Math.min(d, last));
  return t.toISOString().slice(0, 10);
}

export const monthsToYM = (months) => ({ years: Math.floor(months / 12), months: months % 12 });

// Smallest whole-rupee deposit (rounded up to the next ₹100) that doubles to at least the target.
export function depositForTarget(target, minAmount = 1000) {
  return Math.max(minAmount, Math.ceil(target / 2 / 100) * 100);
}

// Value if the certificate is encashed after `months`. Interest is credited per
// completed year only (conservative); the actual payout follows India Post's schedule.
export function valueAt(amount, rate, months, totalMonths) {
  if (months >= totalMonths) return amount * 2;
  return Math.round(amount * (1 + rate / 100) ** Math.floor(months / 12));
}

export function earlyWithdrawalPoints(amount, period) {
  const pts = [];
  const marks = [LOCK_IN_MONTHS, 36, 48, 60, 72, 84, 96, 108];
  for (const m of marks) if (m < period.months) pts.push(m);
  pts.push(period.months);
  return pts.map((m) => ({ months: m, value: valueAt(amount, period.rate, m, period.months) }));
}

export function calculate(amount, period, purchaseDate) {
  const r = period.rate / 100;
  const full = Math.floor(period.months / 12);
  const rows = [];
  let prev = amount;
  for (let y = 1; y <= full; y++) {
    const value = Math.round(amount * (1 + r) ** y);
    rows.push({ months: y * 12, date: addMonths(purchaseDate, y * 12), value, interest: value - prev, locked: y * 12 < LOCK_IN_MONTHS, maturity: false });
    prev = value;
  }
  const maturity = amount * 2;
  rows.push({ months: period.months, date: addMonths(purchaseDate, period.months), value: maturity, interest: maturity - prev, locked: false, maturity: true });
  return {
    amount,
    rate: period.rate,
    months: period.months,
    maturity,
    interest: amount,
    purchaseDate,
    maturityDate: addMonths(purchaseDate, period.months),
    lockInDate: addMonths(purchaseDate, LOCK_IN_MONTHS),
    rows,
    early: earlyWithdrawalPoints(amount, period),
  };
}
