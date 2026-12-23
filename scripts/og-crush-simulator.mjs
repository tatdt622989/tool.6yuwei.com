// Hand-made share images for 油壓機模擬器 (public/og/<locale>/crush-simulator.png): a duel with the plate just touching and the
// result left open, so people have to press it themselves. `pnpm run og` skips this tool so these are not overwritten.
//
// Usage, with the dev server running (its ?thumbs mode takes the 3D picture; see src/tools/crush-simulator/dev.ts):
//   node scripts/og-crush-simulator.mjs [http://localhost:4321]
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
    names: ['鑽石', '保齡球'],
    question: ['誰先', '被壓爆？'],
    hidden: '??? 公斤',
    call: '自己壓壓看',
    brand: '油壓機模擬器',
  },
  ja: {
    font: "-apple-system, 'Hiragino Sans', 'Hiragino Kaku Gothic ProN', sans-serif",
    names: ['ダイヤ', 'ボウリング球'],
    question: ['先につぶれる', 'のはどっち？'],
    hidden: '??? kg',
    call: '自分でプレスしてみる',
    brand: '油圧プレスシミュレーター',
  },
};

const browser = await chromium.launch({ channel: 'chrome', headless: true });
const page = await browser.newPage({ viewport: { width: 1280, height: 900 }, deviceScaleFactor: 2 });
// Nothing but the dev server itself.
await page.route('**/*', (r) => (r.request().url().startsWith(base) || /^(data|blob):/.test(r.request().url()) ? r.continue() : r.abort()));
await page.goto(`${base}/crush-simulator/?thumbs&duel=diamond-ball`);
await page.waitForFunction(() => 'csSnap' in window, null, { timeout: 60000 });
await page.waitForTimeout(1500);
const photo = await page.evaluate(() => window.csSnap());
await page.close();

for (const [locale, T] of Object.entries(TEXT)) {
  const html = `<!doctype html><meta charset="utf-8"><style>
    * { box-sizing: border-box; margin: 0; }
    body { width: 1200px; height: 630px; overflow: hidden; background: #12151b; color: #fff; font-family: ${T.font}; }
    img { position: absolute; right: -235px; top: -20px; height: 670px; }
    .shade { position: absolute; inset: 0; background: linear-gradient(90deg, #12151b 30%, rgb(18 21 27 / .82) 42%, transparent 60%), linear-gradient(transparent 70%, rgb(18 21 27 / .85)); }
    .text { position: absolute; left: 60px; top: 0; bottom: 14px; display: flex; flex-direction: column; justify-content: center; white-space: nowrap; }
    .names { font-size: ${locale === 'ja' ? 38 : 46}px; font-weight: 800; }
    .a { color: #ffb020; } .b { color: #36c5f0; } .names i { font-style: normal; color: #9ba5b4; margin: 0 12px; font-size: .8em; }
    h1 { margin-top: 10px; font-size: ${locale === 'ja' ? 76 : 116}px; line-height: 1.14; font-weight: 900; color: #ffcf40; }
    .call { align-self: flex-start; margin-top: 34px; padding: 15px 32px 17px; border-radius: 18px; font-size: 34px; font-weight: 800;
      background: linear-gradient(#ff6a45, #e8451f); box-shadow: inset 0 2px 0 rgb(255 255 255 / .35), 0 6px 0 #8f2a12; }
    .brand { margin-top: 34px; font-size: ${locale === 'ja' ? 21 : 24}px; font-weight: 600; color: #9ba5b4; }
    .kg { position: absolute; bottom: 40px; translate: -50% 0; font-size: 50px; font-weight: 800; white-space: nowrap; text-shadow: 0 2px 14px #000; }
    .bar { position: absolute; left: 0; right: 0; bottom: 0; height: 14px; background: #f0522e; }
  </style>
  <img src="${photo}"><div class="shade"></div>
  <div class="text"><div class="names"><span class="a">${T.names[0]}</span><i>vs</i><span class="b">${T.names[1]}</span></div>
  <h1>${T.question.join('<br>')}</h1><div class="call">${T.call}</div><div class="brand">${T.brand} · tool.6yuwei.com</div></div>
  <div class="kg a" style="left: 705px">${T.hidden}</div><div class="kg b" style="left: 1000px">${T.hidden}</div><div class="bar"></div>`;
  const og = await browser.newPage({ viewport: { width: 1200, height: 630 }, deviceScaleFactor: 1 });
  await og.setContent(html, { waitUntil: 'load' });
  const shot = await og.screenshot({ type: 'png' });
  writeFileSync(join(root, 'public/og', locale, 'crush-simulator.png'), await sharp(shot).png({ palette: true, quality: 95, dither: 0.6, effort: 10 }).toBuffer());
  await og.close();
  console.log(`public/og/${locale}/crush-simulator.png`);
}
await browser.close();
