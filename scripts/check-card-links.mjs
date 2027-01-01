// Opens received scratch cards in Chrome and checks that nothing from a card reaches Google: not in the address, the title,
// the referrer, a history event or the data layer. Also checks that the card survives a reload, Back and a second open.
// Nothing leaves this machine: the production host is answered from the build, and Google's addresses by a stand-in script
// that sends back everything it can read.
//
//   PUBLIC_GA_ID=G-TEST PUBLIC_ADSENSE_CLIENT=ca-pub-0 PUBLIC_ADSENSE_SLOT_AFTER_TOOL=1 pnpm run build --outDir dist/card-links
//   node scripts/check-card-links.mjs dist/card-links
import { existsSync, readFileSync, statSync } from 'node:fs';
import { extname, join, resolve } from 'node:path';
import { chromium } from 'playwright-core';

const dist = resolve(process.argv[2] ?? 'dist');
const ORIGIN = 'https://tool.6yuwei.com';
const TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.svg': 'image/svg+xml', '.png': 'image/png', '.json': 'application/json', '.webmanifest': 'application/manifest+json', '.woff2': 'font/woff2' };
const isGoogle = (host) => /(^|\.)(google|googlesyndication|googletagmanager|google-analytics|doubleclick|googleadservices)\.[a-z.]+$/.test(host);

const wire = (data) => 'card=' + Buffer.from(JSON.stringify({ v: 1, c: 'gold', b: 'cream', r: 50, ...data })).toString('base64url');
const CARDS = {
  message: { link: wire({ m: 'SecretMessage 祕密訊息', t: 'SecretTitle 祕密標題', f: 'SecretName 小明' }), shows: /SecretMessage 祕密訊息/, target: '#sc-r-msg' },
  prize: { link: wire({ p: ['SecretPrize 頭獎', 'SecretPrize 銘謝惠顧'], t: 'SecretTitle 祕密標題', f: 'SecretName 小明' }), shows: /SecretPrize/, target: '#sc-r-msg' },
  coupon: { link: wire({ u: 'SecretPromise 請你吃一頓火鍋', d: '2027-02-14', f: 'SecretName 小明' }), shows: /SecretPromise 請你吃一頓火鍋/, target: '#sc-r-c-promise' },
};
const PAGES = ['/scratch-card/', '/en/scratch-card/', '/en/scratch-card/?k=2', '/en/scratch-card/?k=12', '/en/scratch-card/valentine/'];
/** In a card's words, or in the encoded link. */
const secrets = (link) => [link.slice(5, 60), 'Secret', '祕密', '小明', '火鍋', '2027-02-14'];

// What Google's scripts could pick up: on start, on every history event and change, and a little later.
const STAND_IN = `(() => {
  const api = window.navigation;
  const send = (why, extra) => fetch('https://www.google-analytics.com/g/collect', { method: 'POST', mode: 'no-cors', body: JSON.stringify({
    why, extra, href: location.href, url: document.URL, title: document.title, referrer: document.referrer, timing: performance.getEntries().map((e) => [e.name, e.toJSON()]), legacy: performance.toJSON(),
    entries: api && [...api.entries(), api.activation?.entry, api.activation?.from].map((e) => e && e.url), layer: [...(window.dataLayer || [])].map((a) => [...a].filter((v) => !(v instanceof Date))) }) });
  send('start');
  setTimeout(() => send('later'), 300);
  for (const type of ['popstate', 'hashchange']) addEventListener(type, (e) => send(type, [e.newURL, e.oldURL]), true);
  api?.addEventListener('navigate', (e) => send('navigate', e.destination.url));
  api?.addEventListener('currententrychange', () => send('currententrychange'));
  for (const name of ['pushState', 'replaceState']) {
    const own = history[name];
    history[name] = function (...args) { const r = own.apply(this, args); send(name, String(args[2])); return r; };
  }
})();`;

const browser = await chromium.launch({ channel: 'chrome', headless: true, chromiumSandbox: false, args: ['--host-resolver-rules=MAP * ~NOTFOUND'] });
let failed = 0;
const check = (ok, text) => {
  if (!ok) failed++;
  if (!ok || process.env.VERBOSE) console.log(`${ok ? 'ok  ' : 'FAIL'} ${text}`);
};
let total = 0;

for (const path of PAGES) {
  for (const [kind, card] of Object.entries(CARDS)) {
    const name = `${path} ${kind}`;
    const context = await browser.newContext({ viewport: { width: 390, height: 844 } });
    const sent = [];
    await context.route('**/*', async (route) => {
      const request = route.request();
      const url = new URL(request.url());
      if (isGoogle(url.hostname)) {
        sent.push([request.url(), request.postData() ?? '', JSON.stringify(await request.allHeaders())].join('\n'));
        return route.fulfill({ contentType: 'text/javascript', headers: { 'access-control-allow-origin': '*' }, body: request.resourceType() === 'script' ? STAND_IN : '' });
      }
      if (url.origin !== ORIGIN) return route.abort();
      let file = join(dist, decodeURIComponent(url.pathname));
      if (existsSync(file) && statSync(file).isDirectory()) file = join(file, 'index.html');
      if (!existsSync(file)) return route.fulfill({ status: 404, body: '' });
      return route.fulfill({ contentType: TYPES[extname(file)] ?? 'application/octet-stream', body: readFileSync(file) });
    });
    const page = await context.newPage();
    const errors = [];
    page.on('pageerror', (e) => errors.push(e.message));
    const shown = async (step) => {
      await page.waitForSelector('#sc-recipient:not([hidden])', { timeout: 5000 }).catch(() => {});
      const text = (await page.locator(card.target).textContent()) ?? '';
      check((await page.locator('#sc-recipient').isVisible()) && card.shows.test(text), `${name}: the card is there ${step}`);
      check(page.url() === ORIGIN + path, `${name}: clean address ${step} (${page.url()})`);
      await page.waitForTimeout(400);
    };
    const link = `${ORIGIN}${path}#${card.link}`;

    await page.goto(link);
    await shown('on opening');
    check(sent.some((r) => r.includes('adsbygoogle.js')) && sent.some((r) => r.includes('gtag/js')), `${name}: ads and analytics do load`);
    check(sent.some((r) => r.includes('friend-share')), `${name}: counted as a visit from a friend`);
    await page.reload();
    await shown('after a reload');
    await page.goto(link);
    await shown('after opening the link again in this tab');
    await page.goto(`${ORIGIN}/about/`);
    await page.goBack();
    await shown('on Back from another page');
    await page.locator('#sc-r-reveal').click();
    await page.locator('#sc-r-make').click();
    await page.waitForSelector('#sc-maker:not([hidden])');
    await page.waitForFunction(() => document.querySelector('[data-tool="scratch-card"]').dataset.mode === 'maker');
    await page.waitForTimeout(400);
    await page.goBack();
    await shown('on Back from making one');
    await page.reload();
    await shown('after Back and a reload');

    /** What is around the first secret in a request, or ''. */
    const leak = (r) => {
      let plain = r;
      try { plain += `\n${decodeURIComponent(r)}`; } catch { /* not encoded */ }
      const at = secrets(card.link).map((word) => plain.indexOf(word)).find((i) => i >= 0);
      return at === undefined ? '' : `${plain.match(/"why":"\w+"/)?.[0] ?? ''} …${plain.slice(Math.max(0, at - 160), at + 60)}…`;
    };
    const leaks = [...new Set(sent.map(leak).filter(Boolean))];
    check(leaks.length === 0, `${name}: nothing from the card in ${sent.length} requests to Google\n${leaks.join('\n')}`);
    check(errors.length === 0, `${name}: no page errors ${errors.join(' ')}`);
    total += sent.length;
    await context.close();
  }
}
await browser.close();
console.log(failed ? `${failed} checks failed` : `All good: ${PAGES.length * Object.keys(CARDS).length} card links, ${total} requests to Google, none with card content`);
process.exit(failed ? 1 : 0);
