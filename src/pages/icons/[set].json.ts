// Open-source icon sets for the custom card pack's card pictures, built from the installed
// @iconify-json packages. The page fetches a set only when a pack (or the icon search) needs it.
import { readFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import type { APIRoute, GetStaticPaths } from 'astro';
import { ICON_SETS, type IconSetData } from '../../tools/custom-card-pack/icons';

const require = createRequire(import.meta.url);

interface IconifyJson {
  width?: number;
  height?: number;
  icons: Record<string, { body: string; width?: number; height?: number; hidden?: boolean }>;
  aliases?: Record<string, { parent: string }>;
}

export const getStaticPaths: GetStaticPaths = () => ICON_SETS.map((set) => ({ params: { set } }));

export const GET: APIRoute = ({ params }) => {
  const raw = JSON.parse(readFileSync(require.resolve(`@iconify-json/${params.set}/icons.json`), 'utf8')) as IconifyJson;
  const size = raw.width ?? raw.height ?? 24;
  const out: IconSetData = { size, icons: {}, aliases: {} };
  for (const [name, icon] of Object.entries(raw.icons)) {
    // Hidden icons are old names kept for compatibility, and a few use another grid.
    if (icon.hidden || (icon.width ?? size) !== size || (icon.height ?? size) !== size) continue;
    out.icons[name] = icon.body;
  }
  for (const [name, alias] of Object.entries(raw.aliases ?? {})) if (out.icons[alias.parent]) out.aliases[name] = alias.parent;
  return new Response(JSON.stringify(out), { headers: { 'Content-Type': 'application/json' } });
};
