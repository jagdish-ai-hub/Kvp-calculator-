import { defineConfig } from 'astro/config';
import sitemap from '@astrojs/sitemap';
import { readFileSync, readdirSync, statSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { join } from 'node:path';
import { spaceTags } from './src/lib/spacing.js';

const site = JSON.parse(readFileSync(new URL('./src/data/site.json', import.meta.url), 'utf8'));

const walk = (d) => readdirSync(d).flatMap((f) => (statSync(join(d, f)).isDirectory() ? walk(join(d, f)) : [join(d, f)]));

// Adds whitespace between adjacent tags in every built page so text never runs together.
const tagSpacing = {
  name: 'tag-spacing',
  hooks: {
    'astro:build:done': ({ dir }) => {
      for (const f of walk(fileURLToPath(dir)).filter((x) => x.endsWith('.html'))) {
        writeFileSync(f, spaceTags(readFileSync(f, 'utf8')));
      }
    },
  },
};

export default defineConfig({
  site: site.siteUrl,
  trailingSlash: 'always',
  build: { format: 'directory', inlineStylesheets: 'always' },
  compressHTML: true,
  i18n: {
    defaultLocale: 'en',
    locales: ['en', 'hi'],
    routing: { prefixDefaultLocale: false },
  },
  integrations: [
    tagSpacing,
    sitemap({
      i18n: { defaultLocale: 'en', locales: { en: 'en-IN', hi: 'hi-IN' } },
      serialize(item) {
        item.lastmod = site.lastUpdated;
        return item;
      },
    }),
  ],
});
