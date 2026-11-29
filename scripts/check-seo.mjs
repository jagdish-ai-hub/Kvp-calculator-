// Audits every built page in dist/: title/description length, single h1, canonical,
// reciprocal hreflang, valid JSON-LD, FAQ schema matching visible FAQ, internal links.
import { readdirSync, readFileSync, statSync, existsSync } from 'node:fs';
import { join } from 'node:path';

const dist = new URL('../dist/', import.meta.url).pathname;
const walk = (d) => readdirSync(d).flatMap((f) => (statSync(join(d, f)).isDirectory() ? walk(join(d, f)) : [join(d, f)]));
const pages = walk(dist).filter((f) => f.endsWith('index.html'));
const read = (f) => readFileSync(f, 'utf8');
const problems = [];
const seenTitles = new Map();
const seenDescs = new Map();
const get = (h, re) => (h.match(re) || [])[1];

for (const f of pages) {
  const rel = f.slice(dist.length - 1).replace('index.html', '');
  const h = read(f);
  const title = get(h, /<title>([^<]*)<\/title>/);
  const desc = get(h, /<meta name="description" content="([^"]*)"/);
  const canon = get(h, /<link rel="canonical" href="([^"]*)"/);
  const h1s = (h.match(/<h1[ >]/g) || []).length;
  const add = (m) => problems.push(`${rel}: ${m}`);
  if (!title) add('no title'); else { if (title.length > 70) add(`title ${title.length} chars`); if (seenTitles.has(title)) add(`duplicate title with ${seenTitles.get(title)}`); seenTitles.set(title, rel); }
  if (!desc) add('no description'); else { if (desc.length > 175) add(`description ${desc.length} chars`); if (desc.length < 80) add(`description short ${desc.length}`); if (seenDescs.has(desc)) add(`duplicate description with ${seenDescs.get(desc)}`); seenDescs.set(desc, rel); }
  if (!canon) add('no canonical');
  if (h1s !== 1) add(`${h1s} h1 tags`);
  if (rel === '/404.html' || rel.startsWith('/404')) continue;
  for (const hl of ['en-IN', 'hi-IN', 'x-default']) if (!h.includes(`hreflang="${hl}"`)) add(`missing hreflang ${hl}`);
  const blocks = [...h.matchAll(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/g)];
  if (!blocks.length) add('no JSON-LD');
  for (const b of blocks) {
    try {
      const j = JSON.parse(b[1]);
      const types = j['@graph'].map((n) => n['@type']);
      const faq = j['@graph'].find((n) => n['@type'] === 'FAQPage');
      const visible = (h.match(/<details/g) || []).length;
      if (faq && faq.mainEntity.length !== visible) add(`FAQ schema ${faq.mainEntity.length} vs visible ${visible}`);
      if (faq) for (const q of faq.mainEntity) if (!h.includes(q.name.replace(/&/g, '&amp;'))) add(`FAQ question not visible: ${q.name.slice(0, 40)}`);
      if (!types.includes('BreadcrumbList') || !types.includes('WebPage')) add('missing WebPage/Breadcrumb');
    } catch (e) { add('invalid JSON-LD: ' + e.message); }
  }
  for (const m of h.matchAll(/href="(\/[^"#?]*)"/g)) {
    const t = m[1];
    if (/\.(svg|png|xml|txt|css|js)$/.test(t) || t.startsWith('/_astro')) continue;
    const file = join(dist, t, t.endsWith('/') ? 'index.html' : '');
    if (!existsSync(file) && !existsSync(join(dist, t, 'index.html'))) add(`broken internal link ${t}`);
  }
}
console.log(`${pages.length} pages checked`);
console.log(problems.length ? problems.join('\n') : 'No problems found');
process.exit(problems.length ? 1 : 0);
