// Finds places where words from neighbouring elements touch with no whitespace in the built HTML,
// which is how a crawler that flattens markup (or HTML compression) can read "CalculatorInterest rate".
// Also checks title, meta description and headings for spacing/punctuation slips.
import { readdirSync, readFileSync, statSync } from 'node:fs';
import { join } from 'node:path';

const dist = new URL('../dist/', import.meta.url).pathname;
const walk = (d) => readdirSync(d).flatMap((f) => (statSync(join(d, f)).isDirectory() ? walk(join(d, f)) : [join(d, f)]));
const pages = walk(dist).filter((f) => f.endsWith('.html'));
const decode = (s) => s.replace(/&amp;/g, '&').replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&quot;/g, '"').replace(/&#39;/g, "'");
const TEXT_TAGS = 'a|span|li|td|th|dt|dd|summary|p|h[1-6]|strong|time|label|button|figcaption|small|legend|option|em|b|div|text|title';
const glue = new RegExp(`([^\\s>])</(?:${TEXT_TAGS})>(?:<(?!/)[^>]*>)*([^\\s<.,;:!?)%।\\]])`, 'gi');
const problems = [];
let checked = 0;

for (const f of pages) {
  const rel = f.slice(dist.length - 1);
  let h = readFileSync(f, 'utf8');
  const add = (m) => problems.push(`${rel}: ${m}`);
  const title = (h.match(/<title>([^<]*)<\/title>/) || [])[1];
  const desc = (h.match(/<meta name="description" content="([^"]*)"/) || [])[1];
  for (const [label, v] of [['title', title], ['description', desc]]) {
    if (!v) continue;
    const t = decode(v);
    if (/\s{2,}/.test(t)) add(`${label} has double space`);
    if (/^\s|\s$/.test(t)) add(`${label} has leading/trailing space`);
    if (/\s[.,;:!?]/.test(t)) add(`${label} has space before punctuation: "${t.match(/.{10}\s[.,;:!?]/)?.[0]}"`);
    if (/\.\./.test(t) || /[.,]{2,}/.test(t)) add(`${label} has repeated punctuation`);
    if (/[a-z][A-Z]/.test(t.replace(/KVP|NSC|PPF|SCSS|MSSC|MIS|SSY|FD/g, ''))) add(`${label} has glued words: ${t.match(/.{8}[a-z][A-Z].{8}/)?.[0]}`);
  }
  const body = h.replace(/<script[\s\S]*?<\/script>|<style[\s\S]*?<\/style>|<head>[\s\S]*?<\/head>/gi, '');
  for (const m of body.matchAll(/<h([1-6])[^>]*>([\s\S]*?)<\/h\1>/g)) {
    const t = decode(m[2].replace(/<[^>]+>/g, ''));
    if (/\s{2,}/.test(t) || /^\s|\s$/.test(t) || /\s[.,;:!?]/.test(t)) add(`heading h${m[1]} spacing: "${t.slice(0, 50)}"`);
  }
  const seen = new Set();
  for (const m of body.matchAll(glue)) {
    const ctx = decode((body.slice(Math.max(0, m.index - 24), m.index + m[0].length + 24)).replace(/<[^>]+>/g, '|')).replace(/\s+/g, ' ');
    const key = ctx.slice(10, 40);
    if (!seen.has(key)) { seen.add(key); add(`glued text: …${ctx}…`); }
  }
  checked++;
}
console.log(`${checked} html files scanned`);
console.log(problems.length ? `${problems.length} problem(s)\n` + problems.slice(0, 60).join('\n') : 'No spacing problems found');
process.exit(problems.length ? 1 : 0);
