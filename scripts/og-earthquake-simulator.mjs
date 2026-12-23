// Hand-made pictures for 地震模擬器. Share images (public/og/<locale>/earthquake-simulator.png): the shop leaning in the slow
// quake, stopped before anyone can tell how it ends, so people have to shake it themselves. `pnpm run og` skips this tool so
// these are not overwritten. And the picture shown while the 3D stage loads (src/tools/earthquake-simulator/poster*.webp).
//
// Usage, with the dev server running (it puts the stage on window.eq):
//   node scripts/og-earthquake-simulator.mjs [http://localhost:4321]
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
    lead: '給你 $600 補強',
    question: ['撐得過', '7 級嗎？'],
    size: 124,
    call: '自己搖搖看',
    brand: '地震模擬器',
  },
  en: {
    font: "-apple-system, 'SF Pro Display', 'Helvetica Neue', sans-serif",
    lead: 'You have $600 to brace it.',
    question: ['Will it', 'stand?'],
    size: 136,
    call: 'Shake it yourself',
    brand: 'Earthquake Simulator',
  },
  ja: {
    font: "-apple-system, 'Hiragino Sans', 'Hiragino Kaku Gothic ProN', sans-serif",
    lead: '予算 $600 で補強',
    question: ['震度7に', '耐える？'],
    size: 112,
    call: '自分で揺らしてみる',
    brand: '地震シミュレーター',
  },
};

const browser = await chromium.launch({ channel: 'chrome', headless: true, args: ['--mute-audio', '--use-angle=metal', '--enable-gpu', '--ignore-gpu-blocklist'] });
/** A picture of the stage alone. `css` sizes it, `pose` runs in the page first. */
async function photo(width, scale, css, pose) {
  const page = await browser.newPage({ viewport: { width, height: 1000 }, deviceScaleFactor: scale });
  // Nothing but the dev server itself.
  await page.route('**/*', (r) => (r.request().url().startsWith(base) || /^(data|blob):/.test(r.request().url()) ? r.continue() : r.abort()));
  await page.goto(`${base}/earthquake-simulator/`);
  await page.addStyleTag({ content: `astro-dev-toolbar, header, .eq-sound, .eq-result { display: none !important; } ${css}` });
  await page.waitForFunction(() => 'eq' in window, null, { timeout: 60000 });
  await page.waitForTimeout(1500);
  if (pose) await page.evaluate(pose);
  await page.waitForTimeout(300);
  const shot = await page.locator('#eq-stage').screenshot({ type: 'png' });
  await page.close();
  return shot;
}

const posters = { poster: await photo(375, 2, ''), 'poster-wide': await photo(1280, 1, '') };
const swaying = await photo(1280, 1.5, '.eq-stage { height: 760px !important; }', () => {
  const { stage } = window.eq;
  stage.visible = false;
  stage.start('slow');
  stage.swing.t = 0.999;
  while (stage.house.t < 7) stage.step(1 / 240);
  stage.draw(1 / 60);
});
// Only now: the dev server reloads its pages when these change.
for (const [name, shot] of Object.entries(posters)) {
  const file = `src/tools/earthquake-simulator/${name}.webp`;
  writeFileSync(join(root, file), await sharp(shot).webp({ quality: 62, effort: 6 }).toBuffer());
  console.log(file);
}
for (const [locale, T] of Object.entries(TEXT)) {
  const html = `<!doctype html><meta charset="utf-8"><style>
    * { box-sizing: border-box; margin: 0; }
    body { width: 1200px; height: 630px; overflow: hidden; background: #12151b; color: #fff; font-family: ${T.font}; }
    img { position: absolute; right: -40px; top: -8px; height: 650px; }
    .shade { position: absolute; inset: 0; background: linear-gradient(90deg, #12151b 45%, rgb(18 21 27 / .6) 50%, transparent 59%); }
    .text { position: absolute; left: 60px; top: 0; bottom: 14px; display: flex; flex-direction: column; justify-content: center; white-space: nowrap; }
    .lead { font-size: 40px; font-weight: 800; }
    h1 { margin-top: 12px; font-size: ${T.size}px; line-height: 1.12; font-weight: 900; color: #ffcf40; }
    .call { align-self: flex-start; margin-top: 34px; padding: 15px 32px 17px; border-radius: 18px; font-size: 34px; font-weight: 800;
      background: linear-gradient(#ff8a3c, #e85a1a); box-shadow: inset 0 2px 0 rgb(255 255 255 / .35), 0 6px 0 #8f3410; }
    .brand { margin-top: 34px; font-size: 23px; font-weight: 600; color: #9ba5b4; }
    .bar { position: absolute; left: 0; right: 0; bottom: 0; height: 14px; background: #ff8a3c; }
  </style>
  <img src="data:image/png;base64,${swaying.toString('base64')}"><div class="shade"></div>
  <div class="text"><div class="lead">${T.lead}</div><h1>${T.question.join('<br>')}</h1><div class="call">${T.call}</div>
  <div class="brand">${T.brand} · tool.6yuwei.com</div></div><div class="bar"></div>`;
  const og = await browser.newPage({ viewport: { width: 1200, height: 630 }, deviceScaleFactor: 1 });
  await og.setContent(html, { waitUntil: 'load' });
  const shot = await og.screenshot({ type: 'png' });
  const file = `public/og/${locale}/earthquake-simulator.png`;
  writeFileSync(join(root, file), await sharp(shot).png({ palette: true, quality: 95, dither: 0.6, effort: 10 }).toBuffer());
  await og.close();
  console.log(file);
}
await browser.close();
