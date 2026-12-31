# KVP Calculator (English + Hindi)

Static Astro site served from Cloudflare Workers (static assets). No server code, no runtime dependencies.

```
npm install
npm run dev          # local dev
npm run build        # builds ./dist
npm run preview      # runs dist in the local Workers runtime (wrangler dev)
npm run deploy       # build + wrangler deploy
npm run check        # astro check (LSP/TypeScript) + SEO audit + text-spacing scan, after a build
node scripts/check-seo.mjs   # titles, JSON-LD, hreflang, links
node scripts/check-text.mjs  # words from neighbouring tags never run together
```

## Every quarter (when the new small-savings rates are announced)
1. Check https://www.indiapost.gov.in/banking-services/savings for the KVP rate and "doubles in N months".
2. `src/data/rates.json`: set the last period's `to` to the old quarter end, then add a new period with `from`, `to`, `rate`, `months`. Sanity check: `(1 + rate/100) ** (months/12)` should be about 2.
3. `src/data/site.json`: update `rateQuarter` (from/to/label/labelHi/short/shortHi) and `lastUpdated`. Change `titleYear` (the year shown in page titles) each January. If the rate did not change, just extend the last period's `to` in `rates.json` instead of adding a row.
4. `npm run build && node scripts/check-seo.mjs`, then `npm run deploy`.
5. Only change `lastUpdated` when something real changed.

## Before launch
- The domain is set in `src/data/site.json` (`siteUrl`, currently `https://kvp.mutualfundcompare.in`); canonical, hreflang, sitemap, robots and JSON-LD all read from it. Attach that hostname to the Worker as a custom domain in Cloudflare.
- Microsoft Clarity runs on every page (`clarityId` in `src/data/site.json`).
- Confirm against India Post / Ministry of Finance: early-withdrawal schedule, eligibility notes, rate history before Apr 2023 (see `src/lib/content.js`).
- Regenerate the share image with `node scripts/make-og.cjs` if branding changes.
- Add the site to Google Search Console and submit `/sitemap-index.xml`.

## Structure
- `src/lib/kvp-core.js` – maths. `src/lib/render.js` – result panel HTML, used at build time and in the browser so both always match.
- `src/lib/charts.js` – dependency-free SVG charts. `src/lib/content.js` – page copy, FAQs, routes (EN + HI). `src/lib/ui.js` – UI strings.
- Routes: `/`, `/kvp-calculator/<amount>/`, `/kvp-interest-rate/`, `/kvp-premature-withdrawal/`, `/post-office-kvp-calculator/`, `/about/`, each also under `/hi/`.

## Text spacing (why `src/lib/spacing.js` exists)
HTML compression and string-built markup remove the whitespace between tags, so anything that flattens the
markup (some crawlers, snippet builders) reads neighbouring words as one ("CalculatorInterest rate").
A build hook in `astro.config.mjs` and the calculator's browser renderer both put a newline between adjacent
tags. `scripts/check-text.mjs` fails the check if any page regresses.
