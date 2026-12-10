// The small address in a corner of a tool's fullscreen stage. People who watch a projected draw
// (year-end parties, classrooms, live streams) can see where the tool lives. StageCredit.astro renders it.

/** loadPref / savePref key. Once a host hides the address, it stays hidden on every stage. */
export const STAGE_CREDIT_PREF = 'stage-credit-hidden';

/** ('https://tool.6yuwei.com', '/en/spin-wheel/') → 'tool.6yuwei.com/en/spin-wheel' */
export function stageCreditLabel(site: string | URL, path: string): string {
  const url = new URL(path, site);
  return `${url.host}${url.pathname.replace(/\/+$/, '')}`;
}
