// Renders public/og.png (1200x630) with the pre-installed Chromium. Run: node scripts/make-og.cjs
const { chromium } = require('playwright');
const path = require('path');
const html = `<html><body style="margin:0;width:1200px;height:630px;background:#fff;font-family:system-ui,'Noto Sans','Noto Sans Devanagari',sans-serif;color:#1a2230;position:relative">
<div style="position:absolute;left:72px;top:64px;display:flex;align-items:center;gap:16px">
<div style="width:56px;height:56px"><svg width='56' height='56' viewBox="0 0 64 64" aria-hidden="true"><rect width="64" height="64" rx="14" fill="#234b3c"/><path d="M20 33 L45 14" stroke="#e8b647" stroke-width="9.5" fill="none"/><path d="M20 33 L46 51" stroke="#fff" stroke-width="9.5" fill="none"/><rect x="14.5" y="13" width="10" height="38" rx="1.5" fill="#fff"/></svg></div>
<div style="font-size:30px;font-weight:700">KVP Calculator</div></div>
<div style="position:absolute;left:72px;top:190px;width:640px">
<div style="font-size:64px;line-height:1.1;font-weight:800;letter-spacing:-1.5px">Kisan Vikas Patra maturity calculator</div>
<div style="margin-top:28px;font-size:30px;color:#566170">7.5% p.a. · doubles in 9 years 7 months<br/>English &amp; हिंदी</div></div>
<svg style="position:absolute;right:90px;top:150px" width="330" height="330" viewBox="0 0 200 200">
<circle cx="100" cy="100" r="64" fill="none" stroke="#c58a17" stroke-width="28"/>
<circle cx="100" cy="100" r="64" fill="none" stroke="#234b3c" stroke-width="28" stroke-dasharray="201 201" transform="rotate(-90 100 100)"/>
<text x="100" y="110" text-anchor="middle" font-size="32" font-weight="800" fill="#1a2230">2×</text></svg>
<div style="position:absolute;left:0;right:0;bottom:0;height:10px;background:#c58a17"></div></body></html>`;
(async () => {
  const b = await chromium.launch();
  const p = await b.newPage({ viewport: { width: 1200, height: 630 } });
  await p.setContent(html);
  await p.screenshot({ path: path.join(__dirname, '../public/og.png') });
  await b.close();
})();
