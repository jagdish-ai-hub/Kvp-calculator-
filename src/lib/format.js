export const loc = (lang) => (lang === 'hi' ? 'hi-IN' : 'en-IN');

export const inr = (n, lang = 'en') => '₹' + Math.round(n).toLocaleString(loc(lang));

export function compact(n, lang = 'en') {
  const hi = lang === 'hi';
  const f = (v) => String(Math.round(v * 100) / 100);
  if (n >= 1e7) return `₹${f(n / 1e7)} ${hi ? 'करोड़' : 'Cr'}`;
  if (n >= 1e5) return `₹${f(n / 1e5)} ${hi ? 'लाख' : 'L'}`;
  if (n >= 1e3) return `₹${f(n / 1e3)}${hi ? ' हज़ार' : 'K'}`;
  return `₹${Math.round(n)}`;
}

/** @param {string} iso @param {'en'|'hi'} [lang] @param {Intl.DateTimeFormatOptions} [opts] */
export function fmtDate(iso, lang = 'en', opts = { day: 'numeric', month: 'short', year: 'numeric' }) {
  return new Intl.DateTimeFormat(loc(lang), { ...opts, timeZone: 'UTC' }).format(new Date(iso + 'T00:00:00Z'));
}

export function ym(months, lang = 'en') {
  const y = Math.floor(months / 12);
  const m = months % 12;
  if (lang === 'hi') return [y ? `${y} वर्ष` : '', m ? `${m} महीने` : ''].filter(Boolean).join(' ');
  const yy = y ? `${y} year${y > 1 ? 's' : ''}` : '';
  const mm = m ? `${m} month${m > 1 ? 's' : ''}` : '';
  return [yy, mm].filter(Boolean).join(' ');
}

export const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
