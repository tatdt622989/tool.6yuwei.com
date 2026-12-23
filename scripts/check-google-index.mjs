#!/usr/bin/env node
// Checks the built site (dist/) after `pnpm run build`: which pages Google may index, and that the
// sitemaps, googlebot tags, canonicals, hreflang and JSON-LD agree with each other.
//
//   pnpm run check:index
//
// Exits 1 on any error. Broken internal links are listed as warnings (nginx serves a few paths,
// such as Shorts short links, that have no file in dist).
import { existsSync, readFileSync, readdirSync, statSync } from 'node:fs';
import { join, relative, sep } from 'node:path';

const DIST = new URL('../dist/', import.meta.url).pathname;
const SITE = 'https://tool.6yuwei.com';
// Keep in sync with GOOGLE_RECRAWL_SITEMAP in src/config/google-index.ts.
const RECRAWL = 'sitemap-google-recrawl.xml';
const errors = [];
const warnings = [];
const fail = (msg) => errors.push(msg);

if (!existsSync(DIST)) {
  console.error('dist/ not found: run `pnpm run build` first.');
  process.exit(1);
}

const read = (file) => readFileSync(join(DIST, file), 'utf8');
const locs = (xml) => [...xml.matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) => m[1]);

/** URLs listed by a sitemap index and its child sitemaps, except the child named `skip`. */
function sitemapUrls(indexFile, skip) {
  if (!existsSync(join(DIST, indexFile))) {
    fail(`${indexFile} is missing`);
    return new Set();
  }
  const urls = new Set();
  for (const child of locs(read(indexFile))) {
    const file = new URL(child).pathname.slice(1);
    if (file === skip) continue;
    if (!existsSync(join(DIST, file))) {
      fail(`${indexFile} lists ${child}, which is not in dist`);
      continue;
    }
    for (const url of locs(read(file))) {
      if (urls.has(url)) fail(`${file} lists ${url} twice`);
      urls.add(url);
    }
  }
  return urls;
}

/** Every built page as { url, html }. */
function pages() {
  const out = [];
  const walk = (dir) => {
    for (const name of readdirSync(dir)) {
      const full = join(dir, name);
      if (statSync(full).isDirectory()) walk(full);
      else if (name === 'index.html') {
        const path = `/${relative(DIST, dir).split(sep).join('/')}`;
        out.push({ url: `${SITE}${path === '/' ? '/' : `${path}/`}`, html: readFileSync(full, 'utf8') });
      }
    }
  };
  walk(DIST);
  return out;
}

const attr = (tag, name) => tag.match(new RegExp(`\\s${name}="([^"]*)"`))?.[1];
const tags = (html, pattern) => [...html.matchAll(pattern)].map((m) => m[0]);

function inspect({ url, html }) {
  const head = html.slice(0, html.indexOf('</head>'));
  const metas = tags(head, /<meta\s[^>]*>/g);
  const metaContent = (name) => metas.filter((t) => attr(t, 'name') === name).map((t) => attr(t, 'content') ?? '');
  const links = tags(head, /<link\s[^>]*>/g);
  return {
    url,
    html,
    googlebot: metaContent('googlebot'),
    robots: metaContent('robots'),
    canonical: links.filter((t) => attr(t, 'rel') === 'canonical').map((t) => attr(t, 'href')),
    hreflang: links.filter((t) => attr(t, 'rel') === 'alternate' && attr(t, 'hreflang')).map((t) => attr(t, 'href')),
    jsonLd: [...head.matchAll(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/g)].map((m) => m[1]),
  };
}

const googleSitemap = sitemapUrls('sitemap-index.xml', RECRAWL);
const fullSitemap = sitemapUrls('sitemap-all-index.xml');

// The recrawl sitemap: listed in the Google sitemap index, one <url> with a lastmod per skipped page.
const recrawl = new Map();
if (!locs(read('sitemap-index.xml')).includes(`${SITE}/${RECRAWL}`)) fail(`sitemap-index.xml does not list ${RECRAWL}`);
if (!existsSync(join(DIST, RECRAWL))) fail(`${RECRAWL} is missing`);
else {
  for (const [, entry] of read(RECRAWL).matchAll(/<url>([\s\S]*?)<\/url>/g)) {
    const loc = entry.match(/<loc>([^<]+)<\/loc>/)?.[1];
    const lastmod = entry.match(/<lastmod>([^<]+)<\/lastmod>/)?.[1];
    if (!loc) fail(`${RECRAWL} has a <url> without <loc>`);
    else if (!/^\d{4}-\d{2}-\d{2}$/.test(lastmod ?? '')) fail(`${RECRAWL}: ${loc} has no lastmod date`);
    else if (recrawl.has(loc)) fail(`${RECRAWL} lists ${loc} twice`);
    else recrawl.set(loc, lastmod);
  }
}
const all = pages().map(inspect);
const byUrl = new Map(all.map((p) => [p.url, p]));
const isNotFound = (p) => /\/404\/$/.test(p.url);
const site = all.filter((p) => !isNotFound(p));
const robotsNoindex = (p) => p.robots.some((c) => c.includes('noindex'));
const googleSkipped = (p) => p.googlebot.some((c) => c.includes('noindex'));
const googleIndexable = (p) => !robotsNoindex(p) && !googleSkipped(p);

// robots.txt announces only the Google sitemap.
const robotsTxt = read('robots.txt');
if (!robotsTxt.includes(`Sitemap: ${SITE}/sitemap-index.xml`)) fail('robots.txt does not announce /sitemap-index.xml');
if (robotsTxt.includes('sitemap-all')) fail('robots.txt announces the full sitemap; Google would read it too');
if (/^Disallow:\s*\/\S*/m.test(robotsTxt)) fail('robots.txt disallows a path; Googlebot could then not read the noindex tag');

for (const url of googleSitemap) if (!fullSitemap.has(url)) fail(`${url} is in the Google sitemap but not the full one`);

for (const p of site) {
  const { url } = p;
  if (p.canonical.length !== 1) fail(`${url}: ${p.canonical.length} canonical tags`);
  else if (p.canonical[0] !== url) fail(`${url}: canonical points to ${p.canonical[0]}`);

  if (googleSkipped(p) && robotsNoindex(p)) fail(`${url}: has both robots and googlebot noindex`);
  if (googleSkipped(p) && p.googlebot.some((c) => c !== 'noindex, follow')) fail(`${url}: googlebot tag is "${p.googlebot}"`);

  if (googleIndexable(p)) {
    if (!googleSitemap.has(url)) fail(`${url}: Google may index it, but it is missing from the Google sitemap`);
    for (const href of p.hreflang) {
      const target = byUrl.get(href);
      if (!target) fail(`${url}: hreflang points to ${href}, which is not built`);
      else if (!googleIndexable(target)) fail(`${url}: hreflang points to ${href}, which Google is told to skip`);
    }
    if (recrawl.has(url)) fail(`${url}: Google may index it, but it is in ${RECRAWL}`);
  } else {
    if (googleSitemap.has(url)) fail(`${url}: Google is told to skip it, but it is in the Google sitemap`);
    if (googleSkipped(p) && !recrawl.has(url)) fail(`${url}: Google is told to skip it, but it is missing from ${RECRAWL}`);
  }
  if (!robotsNoindex(p) && !fullSitemap.has(url)) fail(`${url}: missing from the full sitemap`);

  for (const block of p.jsonLd) {
    try {
      JSON.parse(block);
    } catch (error) {
      fail(`${url}: JSON-LD does not parse (${error.message})`);
    }
  }
}
for (const url of fullSitemap) if (!byUrl.has(url)) fail(`full sitemap lists ${url}, which is not built`);
for (const url of recrawl.keys()) {
  const p = byUrl.get(url);
  if (!p) fail(`${RECRAWL} lists ${url}, which is not built`);
  else if (!googleSkipped(p)) fail(`${RECRAWL} lists ${url}, which has no googlebot noindex`);
}

// Internal links that resolve to nothing in dist.
const exists = (path) => {
  const clean = decodeURIComponent(path.split(/[?#]/)[0]);
  if (clean === '/' || clean === '') return true;
  const file = join(DIST, clean);
  return existsSync(file) && (statSync(file).isFile() || existsSync(join(file, 'index.html')));
};
const broken = new Map();
for (const p of all) {
  for (const [, href] of p.html.matchAll(/<a\s[^>]*?href="([^"]+)"/g)) {
    const path = href.startsWith(SITE) ? href.slice(SITE.length) : href;
    if (!path.startsWith('/') || path.startsWith('//')) continue;
    if (!exists(path)) broken.set(path, [...(broken.get(path) ?? []), p.url]);
  }
}
for (const [path, from] of broken) warnings.push(`link to ${path} has no file in dist (from ${from.length} page(s), e.g. ${from[0]})`);

const skipped = site.filter(googleSkipped);
const byPrefix = {};
for (const p of skipped) {
  const [, first] = new URL(p.url).pathname.split('/');
  const key = ['en', 'ja', 'es'].includes(first) ? first : 'zh';
  byPrefix[key] = (byPrefix[key] ?? 0) + 1;
}
console.log(`pages built (without 404):     ${site.length}`);
console.log(`Google sitemap (robots.txt):   ${googleSitemap.size}`);
console.log(`full sitemap (Bing and others): ${fullSitemap.size}`);
console.log(`Google recrawl sitemap:        ${recrawl.size}`);
console.log(`googlebot noindex:             ${skipped.length}`, byPrefix);
console.log(`robots noindex:                ${site.filter(robotsNoindex).length}`);
for (const w of warnings) console.log(`warning: ${w}`);
for (const e of errors) console.error(`error: ${e}`);
if (errors.length) {
  console.error(`\n${errors.length} error(s).`);
  process.exit(1);
}
console.log('\nAll checks passed.');
