// A design as a short link, for "can you do it for less?". The link holds what was changed, never what it cost: the friend's
// page works that out again, so nobody can send a price they did not build for.
//
// Format: <page URL>#c1=<building>-<starting bars taken out>-<bars added>-<gear>, such as #c1=shop--0h120i13-0. A joint is two
// characters and a starting bar is one, in base 36. The gear is 1 for pads plus 2 for the ball.
import { MONEY, bar, blocked, gearCost, jointsOf, keyOf, totalCost, type Bar, type Gear } from './logic';
import { SITES, SITE_IDS, tidy, type SiteId } from './sites';

export interface Build {
  bars: Bar[];
  gear: Gear;
}
export interface Challenge extends Build {
  site: SiteId;
}
const KEY = '#c1=';

/** The bars that were added. Those a building starts with are free: none back for taking one out, none to pay for putting it back. */
const addedTo = (id: SiteId, bars: Bar[]) => {
  const had = new Set(SITES[id].start.map(keyOf));
  return bars.filter((m) => !had.has(keyOf(m)));
};
export const costOfBuild = (id: SiteId, b: Build) => totalCost(addedTo(id, b.bars)) + gearCost(b.gear);
/** The same for the same design, whatever order it was built in. */
export const buildKey = (b: Build) => [...b.bars.map(keyOf).sort(), Number(b.gear.pads) + 2 * Number(b.gear.ball)].join();

/** The link to a design. `page` is the address without query or fragment, so a friend does not inherit where you came from. */
export function challengeUrl(page: string, id: SiteId, b: Build): string {
  const { start } = SITES[id];
  const now = new Set(b.bars.map(keyOf));
  const out = start.map((m, i) => (now.has(keyOf(m)) ? '' : i.toString(36))).join('');
  const added = addedTo(id, b.bars).flatMap((m) => [m.a, m.b]);
  return `${page}${KEY}${id}-${out}-${added.map((j) => j.toString(36).padStart(2, '0')).join('')}-${Number(b.gear.pads) + 2 * Number(b.gear.ball)}`;
}

/** The design in a link, null when there is none, 'broken' when it is cut off or not allowed. */
export function readChallenge(hash: string): Challenge | 'broken' | null {
  if (!hash.startsWith(KEY)) return null;
  const m = /^([a-z]+)-([0-9a-z]*)-((?:[0-9a-z]{4})*)-([0-3])$/.exec(hash.slice(KEY.length));
  const id = SITE_IDS.find((s) => s === m?.[1]);
  if (!m || !id) return 'broken';
  const site = SITES[id];
  const out = [...m[2]].map((c) => parseInt(c, 36));
  const gear = { pads: (Number(m[4]) & 1) === 1, ball: (Number(m[4]) & 2) === 2 };
  const joints = new Set(jointsOf(site));
  const added = (m[3].match(/.{4}/g) ?? []).map((c) => bar(parseInt(c.slice(0, 2), 36), parseInt(c.slice(2), 36)));
  const bars = [...site.start.filter((_, i) => !out.includes(i)), ...added];
  const fine =
    out.every((i) => i < site.start.length) &&
    added.every((b) => joints.has(b.a) && joints.has(b.b) && !blocked(site, b)) &&
    new Set(bars.map(keyOf)).size === bars.length &&
    !(gear.ball && !site.damper) &&
    costOfBuild(id, { bars, gear }) <= MONEY;
  return fine ? { site: id, bars: tidy(site, bars), gear } : 'broken';
}
