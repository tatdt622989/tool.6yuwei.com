// Card pictures from open-source icon sets (Lucide, ISC; Tabler Icons, MIT). A card names an icon as
// "cat", "lucide:cat" or "tabler:bowl-chopsticks"; a bare name is looked up in Lucide, then Tabler.
// The sets are static files built by src/pages/icons/[set].json.ts and fetched only when needed.

export const ICON_SETS = ['lucide', 'tabler'] as const;
export type IconSet = (typeof ICON_SETS)[number];

export interface IconSetData {
  /** Every icon sits on a size × size grid. */
  size: number;
  /** Name -> SVG body (drawn with currentColor). */
  icons: Record<string, string>;
  /** Old or alternative name -> name. */
  aliases: Record<string, string>;
}

const NAME = /^(?:(lucide|tabler):)?([a-z0-9]+(?:-[a-z0-9]+)*)$/;
export const ICON_MAX = 48;

/** A card's icon field, tidied ("Lucide:Cat " -> "lucide:cat"), or null when it cannot be an icon name. */
export function parseIconName(value: unknown): string | null {
  if (typeof value !== 'string') return null;
  const v = value.trim().toLowerCase().replace(/[\s_]+/g, '-');
  return v.length <= ICON_MAX && NAME.test(v) ? v : null;
}

/** A card's icon color: #rgb or #rrggbb, tidied to #rrggbb, or null. */
export function parseIconColor(value: unknown): string | null {
  if (typeof value !== 'string') return null;
  const v = value.trim().toLowerCase();
  if (/^#[0-9a-f]{6}$/.test(v)) return v;
  if (/^#[0-9a-f]{3}$/.test(v)) return `#${[...v.slice(1)].map((c) => c + c).join('')}`;
  return null;
}

const sets = new Map<IconSet, Promise<IconSetData | null>>();

export function loadSet(set: IconSet): Promise<IconSetData | null> {
  let p = sets.get(set);
  if (!p) {
    p = fetch(`/icons/${set}.json`)
      .then((r) => (r.ok ? (r.json() as Promise<IconSetData>) : null))
      .catch(() => null);
    // A failed fetch may work later (offline for a moment).
    p.then((d) => d || sets.delete(set));
    sets.set(set, p);
  }
  return p;
}

/** The icon's SVG body and grid, or null when no set has it. */
export async function findIcon(name: string): Promise<{ body: string; size: number; id: string } | null> {
  const m = NAME.exec(name);
  if (!m) return null;
  const [, prefix, key] = m;
  for (const set of prefix ? [prefix as IconSet] : ICON_SETS) {
    const data = await loadSet(set);
    if (!data) continue;
    const real = data.icons[key] ? key : data.aliases[key];
    if (real) return { body: data.icons[real], size: data.size, id: `${set}:${real}` };
  }
  return null;
}

/** A standalone SVG document for an icon, drawn in `color`. */
export function iconSvg(icon: { body: string; size: number }, color: string, px: number): string {
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${icon.size} ${icon.size}" width="${px}" height="${px}" color="${color}">${icon.body}</svg>`;
}

const images = new Map<string, Promise<HTMLImageElement | null>>();

/** The icon as a decoded image for canvas drawing, or null when it does not exist. */
export function iconImage(name: string, color: string, px = 480): Promise<HTMLImageElement | null> {
  const key = `${name}|${color}|${px}`;
  let p = images.get(key);
  if (!p) {
    p = findIcon(name).then(async (icon) => {
      if (!icon) return null;
      const img = new Image(px, px);
      img.src = `data:image/svg+xml;charset=utf-8,${encodeURIComponent(iconSvg(icon, color, px))}`;
      try {
        await img.decode();
        return img;
      } catch {
        return null;
      }
    });
    images.set(key, p);
  }
  return p;
}

/** Icons with a name part starting with every word of the query, Lucide first. */
export async function searchIcons(query: string, limit = 80): Promise<{ id: string; body: string; size: number }[]> {
  const words = query.trim().toLowerCase().split(/[\s,-]+/).filter(Boolean);
  if (!words.length) return [];
  const out: { id: string; body: string; size: number }[] = [];
  for (const set of ICON_SETS) {
    const data = await loadSet(set);
    if (!data) continue;
    const names = Object.keys(data.icons)
      // Each word starts a part of the name: "cat" finds cat and category, not locate.
      .filter((n) => {
        const parts = n.split('-');
        return words.every((w) => parts.some((p) => p.startsWith(w)));
      })
      // Exact and shorter names first: "cat" before "caterpillar".
      .sort((a, b) => Number(b === words.join('-')) - Number(a === words.join('-')) || a.length - b.length || a.localeCompare(b));
    for (const n of names) {
      if (out.length >= limit) return out;
      out.push({ id: `${set}:${n}`, body: data.icons[n], size: data.size });
    }
  }
  return out;
}
