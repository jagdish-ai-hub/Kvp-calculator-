# KVP Calculator (English + Hindi)

Static Astro site served from Cloudflare Workers (static assets). No server code, no runtime dependencies.

```
npm install
npm run dev          # local dev
npm run build        # builds ./dist
npm run preview      # runs dist in the local Workers runtime (wrangler dev)
npm run deploy       # build + wrangler deploy
node scripts/check-seo.mjs   # audits every built page (titles, JSON-LD, hreflang, links)
```

## Every quarter (when the new small-savings rates are announced)
1. Check https://www.indiapost.gov.in/banking-services/savings for the KVP rate and "doubles in N months".
2. `src/data/rates.json`: set the last period's `to` to the old quarter end, then add a new period with `from`, `to`, `rate`, `months`. Sanity check: `(1 + rate/100) ** (months/12)` should be about 2.
3. `src/data/site.json`: update `rateQuarter` (from/to/label/labelHi) and `lastUpdated`. Update `current` labels if needed.
4. `npm run build && node scripts/check-seo.mjs`, then `npm run deploy`.
5. Only change `lastUpdated` when something real changed.

## Before launch
- Set the real domain in `src/data/site.json` (`siteUrl`); canonical, hreflang, sitemap, robots and JSON-LD all read from it.
- Confirm against India Post / Ministry of Finance: early-withdrawal schedule, eligibility notes, rate history before Apr 2023 (see `src/lib/content.js`).
- Regenerate the share image with `node scripts/make-og.cjs` if branding changes.
- Add the site to Google Search Console and submit `/sitemap-index.xml`.

## Structure
- `src/lib/kvp-core.js` – maths. `src/lib/render.js` – result panel HTML, used at build time and in the browser so both always match.
- `src/lib/charts.js` – dependency-free SVG charts. `src/lib/content.js` – page copy, FAQs, routes (EN + HI). `src/lib/ui.js` – UI strings.
- Routes: `/`, `/kvp-calculator/<amount>/`, `/kvp-interest-rate/`, `/kvp-premature-withdrawal/`, `/post-office-kvp-calculator/`, `/about/`, each also under `/hi/`.
