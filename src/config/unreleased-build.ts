// The last step of a build of the live site (astro.config.mjs): keeps tools that are not released yet out of dist/. Runs in
// Node only.
import { readdirSync, readFileSync, rmSync } from 'node:fs';
import { basename, join } from 'node:path';

/**
 * Deletes the files that public/ holds for these tools (share images, data), then throws when a page, feed or sitemap still
 * names one, so a forgotten link stops the deploy.
 */
export function keepOffline(dist: string, tools: Readonly<Record<string, string>>): void {
  const slugs = Object.keys(tools);
  if (!slugs.length) return;
  const files = readdirSync(dist, { recursive: true, encoding: 'utf8' });
  for (const slug of slugs) {
    rmSync(join(dist, 'data', slug), { recursive: true, force: true });
    for (const file of files) if (/^og[\\/]/.test(file) && basename(file) === `${slug}.png`) rmSync(join(dist, file));
  }
  const words = Object.entries(tools).flat();
  const naming = files.filter((file) => {
    if (!/\.(html|json|xml|txt|webmanifest)$/.test(file) || slugs.some((slug) => file.startsWith(join('data', slug)))) return false;
    const text = readFileSync(join(dist, file), 'utf8');
    return words.some((word) => text.includes(word));
  });
  if (naming.length) throw new Error(`Not released yet, but named in ${naming.length} built file(s): ${naming.slice(0, 5).join(', ')}`);
}
