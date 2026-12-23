// Hand-made share images for 粉碎機模擬器 (public/og/<locale>/shredder-simulator.png): a bowling ball on the cutters before the
// motor starts and the question left open, so people have to try it. `pnpm run og` skips this tool so these are not
// overwritten.
//
// Usage, with the dev server running (its ?thumbs mode takes the 3D picture; see src/tools/shredder-simulator/dev.ts):
//   node scripts/og-shredder-simulator.mjs [http://localhost:4321]
// It only opens the local dev server, where the ad code does not load.
import { writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { chromium } from 'playwright-core';
import sharp from 'sharp';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const base = process.argv[2] ?? 'http://localhost:4321';
if (!/^http:\/\/(127\.0\.0\.1|localhost)(:\d+)?$/.test(base)) throw new Error('Only the local dev server may be used');

const TEXT = {
  'zh-TW': {
    font: "-apple-system, 'PingFang TC', 'Noto Sans TC', sans-serif",
    lead: '保齡球丟進粉碎機',
    question: ['會怎樣？'],
    size: 118,
    call: '按下開機看看',
    brand: '粉碎機模擬器',
  },
  en: {
    font: "-apple-system, 'Helvetica Neue', Arial, sans-serif",
    lead: 'Bowling ball vs shredder:',
    question: ['Who', 'wins?'],
    size: 118,
    call: 'Start the shredder',
    brand: 'Shredder Simulator',
  },
  ja: {
    font: "-apple-system, 'Hiragino Sans', 'Hiragino Kaku Gothic ProN', sans-serif",
    lead: 'ボウリングの球を粉砕機に',
    question: ['入れると？'],
    size: 108,
    call: 'スタートしてみる',
    brand: '粉砕機シミュレーター',
  },
};

const browser = await chromium.launch({ channel: 'chrome', headless: true });
const page = await browser.newPage({ viewport: { width: 1280, height: 900 }, deviceScaleFactor: 2 });
// Nothing but the dev server itself.
await page.route('**/*', (r) => (r.request().url().startsWith(base) || /^(data|blob):/.test(r.request().url()) ? r.continue() : r.abort()));
await page.goto(`${base}/shredder-simulator/?thumbs&single=bowling`);
await page.waitForFunction(() => 'shSnap' in window, null, { timeout: 60000 });
await page.waitForTimeout(1500);
const photo = await page.evaluate(() => window.shSnap());
await page.close();

for (const [locale, T] of Object.entries(TEXT)) {
  const html = `<!doctype html><meta charset="utf-8"><style>
    * { box-sizing: border-box; margin: 0; }
    body { width: 1200px; height: 630px; overflow: hidden; background: #10151d; color: #fff; font-family: ${T.font}; }
    img { position: absolute; right: -215px; top: -46px; height: 690px; }
    .shade { position: absolute; inset: 0; background: linear-gradient(90deg, #10151d 34%, rgb(16 21 29 / .7) 46%, transparent 60%); }
    .text { position: absolute; left: 60px; top: 0; bottom: 14px; display: flex; flex-direction: column; justify-content: center; white-space: nowrap; }
    .lead { font-size: ${locale === 'zh-TW' ? 46 : 38}px; font-weight: 800; }
    h1 { margin-top: 10px; font-size: ${T.size}px; line-height: 1.12; font-weight: 900; color: #ffcf40; }
    .call { align-self: flex-start; margin-top: 34px; padding: 15px 32px 17px; border-radius: 18px; font-size: 34px; font-weight: 800;
      background: linear-gradient(#3d9bff, #1a6fe0); box-shadow: inset 0 2px 0 rgb(255 255 255 / .35), 0 6px 0 #0c3f87; }
    .brand { margin-top: 34px; font-size: ${locale === 'zh-TW' ? 24 : 21}px; font-weight: 600; color: #98a6b8; }
    .bar { position: absolute; left: 0; right: 0; bottom: 0; height: 14px; background: #f0522e; }
  </style>
  <img src="${photo}"><div class="shade"></div>
  <div class="text"><div class="lead">${T.lead}</div><h1>${T.question.join('<br>')}</h1><div class="call">${T.call}</div>
  <div class="brand">${T.brand} · tool.6yuwei.com</div></div><div class="bar"></div>`;
  const og = await browser.newPage({ viewport: { width: 1200, height: 630 }, deviceScaleFactor: 1 });
  await og.setContent(html, { waitUntil: 'load' });
  const shot = await og.screenshot({ type: 'png' });
  writeFileSync(join(root, 'public/og', locale, 'shredder-simulator.png'), await sharp(shot).png({ palette: true, quality: 95, dither: 0.6, effort: 10 }).toBuffer());
  await og.close();
  console.log(`public/og/${locale}/shredder-simulator.png`);
}
await browser.close();
