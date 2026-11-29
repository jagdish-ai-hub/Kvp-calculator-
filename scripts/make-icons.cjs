// Generates all icon files in public/ from the mark below using the pre-installed Chromium.
// Run: node scripts/make-icons.cjs
const { chromium } = require('playwright');
const fs = require('fs');
const path = require('path');
const pub = path.join(__dirname, '../public/');

const glyph = `<path d="M20 33 L45 14" stroke="#e0872f" stroke-width="9.5" fill="none"/><path d="M20 33 L46 51" stroke="#fff" stroke-width="9.5" fill="none"/><rect x="14.5" y="13" width="10" height="38" rx="1.5" fill="#fff"/>`;
// rounded tile (favicons, schema logo) vs full-bleed square (apple-touch, maskable)
const tile = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64" width="100%" height="100%"><rect width="64" height="64" rx="14" fill="#1f3a5f"/>${glyph}</svg>`;
const bleed = (scale) => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64" width="100%" height="100%"><rect width="64" height="64" fill="#1f3a5f"/><g transform="translate(32 32) scale(${scale}) translate(-32 -32)">${glyph}</g></svg>`;

const jobs = [
  ['favicon-16.png', 16, tile, true], ['favicon-32.png', 32, tile, true], ['favicon-48.png', 48, tile, true],
  ['favicon-96.png', 96, tile, true], ['icon-192.png', 192, tile, true], ['icon-512.png', 512, tile, true],
  ['apple-touch-icon.png', 180, bleed(0.96), false], ['icon-maskable-512.png', 512, bleed(0.74), false],
];

(async () => {
  const b = await chromium.launch();
  const p = await b.newPage();
  for (const [name, size, svg, transparent] of jobs) {
    await p.setViewportSize({ width: size, height: size });
    await p.setContent(`<html><body style="margin:0;background:${transparent ? 'transparent' : '#1f3a5f'};width:${size}px;height:${size}px">${svg}</body></html>`);
    await p.screenshot({ path: pub + name, omitBackground: transparent, clip: { x: 0, y: 0, width: size, height: size } });
  }
  // Horizontal lockup for sharing / documents
  await p.setViewportSize({ width: 1200, height: 300 });
  await p.setContent(`<html><body style="margin:0;background:#fff;width:1200px;height:300px;display:flex;align-items:center;gap:36px;padding-left:60px;box-sizing:border-box;font-family:system-ui,'Noto Sans','Noto Sans Devanagari',sans-serif">
  <div style="width:180px;height:180px">${tile}</div>
  <div><div style="font-size:92px;font-weight:800;letter-spacing:-2px;color:#1a2230;line-height:1">KVP Calculator</div>
  <div style="font-size:34px;color:#566170;margin-top:10px">Kisan Vikas Patra · किसान विकास पत्र</div></div></body></html>`);
  await p.screenshot({ path: pub + 'logo-lockup.png' });
  await b.close();

  // favicon.ico with 16, 32 and 48 px PNG images
  const sizes = [16, 32, 48];
  const imgs = sizes.map((s) => fs.readFileSync(pub + `favicon-${s}.png`));
  const head = Buffer.alloc(6); head.writeUInt16LE(0, 0); head.writeUInt16LE(1, 2); head.writeUInt16LE(sizes.length, 4);
  let offset = 6 + 16 * sizes.length;
  const dir = sizes.map((s, i) => {
    const e = Buffer.alloc(16);
    e.writeUInt8(s, 0); e.writeUInt8(s, 1); e.writeUInt8(0, 2); e.writeUInt8(0, 3);
    e.writeUInt16LE(1, 4); e.writeUInt16LE(32, 6); e.writeUInt32LE(imgs[i].length, 8); e.writeUInt32LE(offset, 12);
    offset += imgs[i].length; return e;
  });
  fs.writeFileSync(pub + 'favicon.ico', Buffer.concat([head, ...dir, ...imgs]));
  fs.writeFileSync(pub + 'site.webmanifest', JSON.stringify({
    name: 'KVP Calculator', short_name: 'KVP Calculator', start_url: '/', display: 'browser', background_color: '#ffffff', theme_color: '#1f3a5f',
    icons: [
      { src: '/icon-192.png', sizes: '192x192', type: 'image/png' },
      { src: '/icon-512.png', sizes: '512x512', type: 'image/png' },
      { src: '/icon-maskable-512.png', sizes: '512x512', type: 'image/png', purpose: 'maskable' },
    ],
  }, null, 2) + '\n');
  fs.copyFileSync(path.join(__dirname, '../public/favicon.svg'), path.join(__dirname, '../public/logo.svg'));
})();
