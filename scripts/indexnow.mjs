// Tells IndexNow (Bing, Yandex, Naver, Seznam...) which pages changed, so they recrawl them soon.
// Bing's index also feeds ChatGPT search and Yahoo Taiwan, the site's biggest outside sources.
//
//   node scripts/indexnow.mjs gift-exchange bingo   # every live URL of these tools (all languages)
//   node scripts/indexnow.mjs /en/ /ja/about/       # exact paths
//   node scripts/indexnow.mjs --all                 # every URL in the live sitemap
//   add --dry-run to print the list without sending it
//
// URLs come from the live /sitemap-all-index.xml, so only pages that are already deployed are sent.
// The key file public/<KEY>.txt proves to IndexNow that the site owns the key.

const SITE = 'https://tool.6yuwei.com';
const KEY = '24e40f59c703cab5bba31384a25a347b';
const ENDPOINT = 'https://api.indexnow.org/indexnow';
// Every locale prefix in src/i18n/locales.ts; add new ones here too.
const LOCALE_PREFIX = /^\/(?:en|ja|es)(?=\/)/;

async function fetchText(url) {
  const response = await fetch(url, { headers: { 'User-Agent': 'tool.6yuwei.com indexnow script' } });
  if (!response.ok) throw new Error(`${url}: HTTP ${response.status}`);
  return response.text();
}

function locs(xml) {
  return [...xml.matchAll(/<loc>([^<]+)<\/loc>/g)].map((match) => match[1].trim());
}

async function liveUrls() {
  const index = await fetchText(`${SITE}/sitemap-all-index.xml`);
  const urls = [];
  for (const sitemap of locs(index)) urls.push(...locs(await fetchText(sitemap)));
  return [...new Set(urls)];
}

/** '/en/gift-exchange/' → 'gift-exchange'; '/' and '/en/' → ''. */
function slugOf(url) {
  const path = new URL(url).pathname.replace(LOCALE_PREFIX, '');
  return path.split('/').filter(Boolean)[0] ?? '';
}

async function main() {
  const args = process.argv.slice(2);
  const dryRun = args.includes('--dry-run');
  const all = args.includes('--all');
  const wanted = args.filter((arg) => !arg.startsWith('--'));
  if (!all && wanted.length === 0) {
    console.log('Nothing to send: give tool slugs, paths or --all.');
    return;
  }
  const paths = new Set(wanted.filter((arg) => arg.startsWith('/')));
  const slugs = new Set(wanted.filter((arg) => !arg.startsWith('/')));
  const urls = (await liveUrls()).filter(
    (url) => all || paths.has(new URL(url).pathname) || slugs.has(slugOf(url)),
  );
  const missing = [...slugs].filter((slug) => !urls.some((url) => slugOf(url) === slug));
  if (missing.length) console.log(`Not in the live sitemap (not deployed yet, or not a page): ${missing.join(', ')}`);
  if (urls.length === 0) {
    console.log('No live URLs matched.');
    return;
  }
  console.log(`${urls.length} URL(s):\n${urls.join('\n')}`);
  if (dryRun) return;
  // One request takes up to 10,000 URLs.
  for (let i = 0; i < urls.length; i += 10000) {
    const response = await fetch(ENDPOINT, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json; charset=utf-8' },
      body: JSON.stringify({
        host: new URL(SITE).host,
        key: KEY,
        keyLocation: `${SITE}/${KEY}.txt`,
        urlList: urls.slice(i, i + 10000),
      }),
    });
    // 200 and 202 both mean accepted; 202 means the key is still being checked.
    console.log(`IndexNow: HTTP ${response.status} ${await response.text()}`.trim());
    if (response.status !== 200 && response.status !== 202) process.exitCode = 1;
  }
}

main().catch((error) => {
  console.error(error.message);
  process.exitCode = 1;
});
