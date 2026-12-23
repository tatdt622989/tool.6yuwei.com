// Hand-made share images for YouTuber 抽卡 (public/og/<locale>/youtuber-gacha.png): the real 3D pack from the page on a dark
// stage, with the title. `pnpm run og` skips this tool so these are not overwritten by the generic card.
//
// Usage, with the AdSense variables blanked so the local build carries no ad code:
//   PUBLIC_ADSENSE_CLIENT= pnpm run build && pnpm exec astro preview --port 4329 --host 127.0.0.1
//   node scripts/og-youtuber-gacha.mjs [http://127.0.0.1:4329]
// It only opens the local preview, and shows no real channel (just the pack), so the image implies no tie to any creator.
import { writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { chromium } from 'playwright-core';
import sharp from 'sharp';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const base = process.argv[2] ?? 'http://127.0.0.1:4329';
if (!/^http:\/\/(127\.0\.0\.1|localhost)(:\d+)?$/.test(base)) throw new Error('Only a local preview may be used');

const TEXT = {
  'zh-TW': {
    path: '/youtuber-gacha/',
    font: "-apple-system, 'PingFang TC', 'Noto Sans TC', sans-serif",
    brand: '隨手 · 線上工具',
    title: ['YouTuber', '抽卡'],
    sub: (n) => `免費拆卡包，抽出 ${n} 位台灣 YouTuber`,
    chips: ['免註冊', '可分享結果', '每個頻道機會一樣'],
  },
  ja: {
    path: '/ja/youtuber-gacha/',
    font: "-apple-system, 'Hiragino Sans', 'Hiragino Kaku Gothic ProN', sans-serif",
    brand: '隨手 · ツール',
    title: ['YouTuber', 'カードガチャ'],
    sub: (n) => `3Dのパックを破って、日本のYouTuber ${n}人を引こう`,
    chips: ['無料', '登録不要', 'どのチャンネルも同じ確率'],
  },
};

const browser = await chromium.launch({ channel: 'chrome', headless: true });
for (const [locale, T] of Object.entries(TEXT)) {
  const page = await browser.newPage({ viewport: { width: 900, height: 900 }, deviceScaleFactor: 2 });
  await page.goto(base + T.path);
  await page.waitForSelector('#yg-stage.is-3d');
  await page.addStyleTag({ content: '#yg-hint, #yg-sound { display: none !important; }' });
  const stage = page.locator('#yg-stage');
  await stage.scrollIntoViewIfNeeded();
  await page.waitForTimeout(2500);
  const total = (await page.locator('#yg-rates').textContent()).match(/[\d,]+(?=\s*[張枚])/)?.[0] ?? '';
  const pack = (await stage.screenshot({ type: 'png' })).toString('base64');

  const html = `<!doctype html><meta charset="utf-8"><style>
    * { box-sizing: border-box; margin: 0; }
    body { width: 1200px; height: 630px; overflow: hidden; font-family: ${T.font}; color: #fff;
      background: radial-gradient(70% 90% at 30% 50%, #3a2f74 0%, #1a1538 55%, #0c0a1c 100%); }
    .pack { position: absolute; left: -40px; top: -95px; width: 560px; height: 820px; object-fit: cover;
      -webkit-mask: radial-gradient(closest-side, #000 72%, transparent); }
    .text { position: absolute; left: 500px; right: 64px; top: 0; bottom: 0; display: flex; flex-direction: column; justify-content: center; }
    .brand { font-size: 28px; font-weight: 700; opacity: .7; }
    h1 { margin-top: 10px; font-size: 92px; line-height: 1.02; font-weight: 900; letter-spacing: -.01em; }
    h1 span { display: block; color: #ffd54a; }
    p { margin-top: 22px; font-size: 32px; font-weight: 700; line-height: 1.35; }
    .chips { display: flex; gap: 12px; margin-top: 26px; flex-wrap: wrap; }
    .chips b { padding: 8px 18px; border-radius: 999px; background: rgb(255 255 255 / .14); font-size: 24px; }
    .bar { position: absolute; left: 0; right: 0; bottom: 0; height: 14px; background: #f0522e; }
  </style>
  <img class="pack" src="data:image/png;base64,${pack}">
  <div class="text"><div class="brand">${T.brand}</div><h1>${T.title[0]}<span>${T.title[1]}</span></h1>
  <p>${T.sub(total)}</p><div class="chips">${T.chips.map((c) => `<b>${c}</b>`).join('')}</div></div><div class="bar"></div>`;
  const og = await browser.newPage({ viewport: { width: 1200, height: 630 }, deviceScaleFactor: 1 });
  await og.setContent(html, { waitUntil: 'load' });
  const shot = await og.screenshot({ type: 'png' });
  writeFileSync(
    join(root, 'public/og', locale, 'youtuber-gacha.png'),
    await sharp(shot).png({ palette: true, quality: 95, dither: 0.6, effort: 10 }).toBuffer(),
  );
  await og.close();
  await page.close();
  console.log(`public/og/${locale}/youtuber-gacha.png`);
}
await browser.close();
