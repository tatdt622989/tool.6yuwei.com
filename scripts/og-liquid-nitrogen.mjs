// Hand-made share images for 液態氮模擬器 (public/og/<locale>/liquid-nitrogen.png): a rose going into the flask of liquid
// nitrogen as the fog rolls over the rim, with the question left open, so people have to try it. `pnpm run og` skips this
// tool so these are not overwritten. And the picture shown while the 3D stage loads
// (src/tools/liquid-nitrogen/thumbs/poster*.webp): the machine with an empty basket.
//
// Usage, with the dev server running (its ?thumbs mode takes the 3D picture; see src/tools/liquid-nitrogen/dev.ts):
//   node scripts/og-liquid-nitrogen.mjs [http://localhost:4321]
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
    lead: '玫瑰泡進 −196°C 的液態氮',
    question: ['拿出來一敲', '會怎樣？'],
    size: 104,
    call: '泡泡看',
    brand: '液態氮模擬器',
  },
  en: {
    font: "-apple-system, 'Helvetica Neue', Arial, sans-serif",
    lead: 'A rose in −196°C liquid nitrogen.',
    question: ['Then hit it.', 'What happens?'],
    size: 84,
    call: 'Dip it in',
    brand: 'Liquid Nitrogen Simulator',
  },
  ja: {
    font: "-apple-system, 'Hiragino Sans', 'Hiragino Kaku Gothic ProN', sans-serif",
    lead: 'バラを −196℃ の液体窒素に',
    question: ['叩くと', 'どうなる？'],
    size: 108,
    call: '浸けてみる',
    brand: '液体窒素シミュレーター',
  },
};

const browser = await chromium.launch({ channel: 'chrome', headless: true, args: ['--mute-audio', '--use-angle=metal', '--enable-gpu', '--ignore-gpu-blocklist'] });
/** The ?thumbs page at this size, ready to take pictures. */
async function open(width, height, scale) {
  const page = await browser.newPage({ viewport: { width, height }, deviceScaleFactor: scale });
  // Nothing but the dev server itself.
  await page.route('**/*', (r) => (r.request().url().startsWith(base) || /^(data|blob):/.test(r.request().url()) ? r.continue() : r.abort()));
  await page.goto(`${base}/liquid-nitrogen/?thumbs&single=rose`);
  await page.waitForFunction(() => 'lnSnap' in window, null, { timeout: 60000 });
  await page.waitForTimeout(1500);
  return page;
}
const posters = {};
for (const [name, width, height, scale] of [['poster', 375, 812, 1.5], ['poster-wide', 1280, 900, 1]]) {
  const page = await open(width, height, scale);
  posters[name] = Buffer.from((await page.evaluate(() => window.lnPoster())).split(',')[1], 'base64');
  await page.close();
}
const page = await open(1280, 900, 2);
// Put it in, and take the picture as the fog rolls out.
await page.evaluate(() => window.lnStage.toggle());
await page.waitForTimeout(2600);
const photo = await page.evaluate(() => window.lnSnap());
await page.close();
// Only now: the dev server reloads its pages when these change.
for (const [name, png] of Object.entries(posters)) {
  const file = `src/tools/liquid-nitrogen/thumbs/${name}.webp`;
  writeFileSync(join(root, file), await sharp(png).webp({ quality: 72, effort: 6 }).toBuffer());
  console.log(file);
}

for (const [locale, T] of Object.entries(TEXT)) {
  const html = `<!doctype html><meta charset="utf-8"><style>
    * { box-sizing: border-box; margin: 0; }
    body { width: 1200px; height: 630px; overflow: hidden; background: #10151d; color: #fff; font-family: ${T.font}; }
    img { position: absolute; right: -440px; top: -300px; height: 900px; }
    .shade { position: absolute; inset: 0; background: linear-gradient(90deg, #10151d 36%, rgb(16 21 29 / .7) 48%, transparent 62%); }
    .text { position: absolute; left: 60px; top: 0; bottom: 14px; display: flex; flex-direction: column; justify-content: center; white-space: nowrap; }
    .lead { font-size: ${locale === 'en' ? 36 : 42}px; font-weight: 800; }
    h1 { margin-top: 10px; font-size: ${T.size}px; line-height: 1.12; font-weight: 900; color: #8fdcff; }
    .call { align-self: flex-start; margin-top: 34px; padding: 15px 32px 17px; border-radius: 18px; font-size: 34px; font-weight: 800;
      background: linear-gradient(#3d9bff, #1a6fe0); box-shadow: inset 0 2px 0 rgb(255 255 255 / .35), 0 6px 0 #0c3f87; }
    .brand { margin-top: 34px; font-size: ${locale === 'zh-TW' ? 24 : 21}px; font-weight: 600; color: #98a6b8; }
    .bar { position: absolute; left: 0; right: 0; bottom: 0; height: 14px; background: #3d9bff; }
  </style>
  <img src="${photo}"><div class="shade"></div>
  <div class="text"><div class="lead">${T.lead}</div><h1>${T.question.join('<br>')}</h1><div class="call">${T.call}</div>
  <div class="brand">${T.brand} · tool.6yuwei.com</div></div><div class="bar"></div>`;
  const og = await browser.newPage({ viewport: { width: 1200, height: 630 }, deviceScaleFactor: 1 });
  await og.setContent(html, { waitUntil: 'load' });
  const shot = await og.screenshot({ type: 'png' });
  writeFileSync(join(root, 'public/og', locale, 'liquid-nitrogen.png'), await sharp(shot).png({ palette: true, quality: 95, dither: 0.6, effort: 10 }).toBuffer());
  await og.close();
  console.log(`public/og/${locale}/liquid-nitrogen.png`);
}
await browser.close();
