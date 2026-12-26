// Browser client for the public Muse invite code library (6yuwei_api: docs/MuseCodes-API.md).

const API = (import.meta.env.PUBLIC_CARD_PACK_API as string | undefined) || 'https://api.6yuwei.com';
const BASE = `${API.replace(/\/$/, '')}/muse-codes/`;
const TIMEOUT_MS = 8000;
// The API takes at most this many codes to skip
const MAX_SKIP = 30;
// The library stops offering a code after this many copies. How often Muse itself takes one is not settled (see i18n.ts)
export const MAX_COPIES = 30;

export interface PoolCode {
  code: string;
  sharedAt: string;
  served: number;
  ok: number;
  dead: number;
}

export interface Library {
  codes: PoolCode[];
  live: number;
}

export type Report = 'copy' | 'ok' | 'dead';

export async function listLibrary(): Promise<Library> {
  const res = await fetch(BASE, { cache: 'no-store', signal: AbortSignal.timeout(TIMEOUT_MS) });
  if (!res.ok) throw new Error(`library ${res.status}`);
  return (await res.json()) as Library;
}

/** The code the pool offers next to someone who tried skip; null when none is left. Counts nothing. */
export async function drawNext(skip: string[]): Promise<PoolCode | null> {
  const res = await fetch(`${BASE}draw`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ skip: skip.slice(-MAX_SKIP) }),
    signal: AbortSignal.timeout(TIMEOUT_MS),
  });
  if (res.status === 404) return null;
  if (!res.ok) throw new Error(`draw ${res.status}`);
  return (await res.json()) as PoolCode;
}

/** The small proof of work the API asks for: sha256("muse:<code>:<nonce>") starting with 000. */
async function solve(code: string): Promise<number> {
  const encoder = new TextEncoder();
  for (let nonce = 0; nonce < 10_000_000; nonce++) {
    const hash = new Uint8Array(await crypto.subtle.digest('SHA-256', encoder.encode(`muse:${code}:${nonce}`)));
    // Hex "000" = the first 12 bits are zero
    if (hash[0] === 0 && hash[1] < 16) return nonce;
  }
  throw new Error('no proof');
}

export type ShareResult = 'created' | 'bumped' | 'already' | 'full' | 'tooFast' | 'invalid' | 'limited';

export async function shareCode(code: string, elapsed: number, hp: string): Promise<ShareResult> {
  const nonce = await solve(code);
  const res = await fetch(BASE, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ code, elapsed: Math.round(elapsed), nonce, hp }),
    signal: AbortSignal.timeout(TIMEOUT_MS),
  });
  if (res.status === 429) return 'limited';
  const data = (await res.json().catch(() => ({}))) as { created?: boolean; bumped?: boolean; full?: boolean; error?: string };
  if (res.status === 400) return data.error === 'too fast' ? 'tooFast' : 'invalid';
  if (!res.ok) throw new Error(`share ${res.status}`);
  if (data.full) return 'full';
  return data.created ? 'created' : data.bumped ? 'bumped' : 'already';
}

/** The code's counts after the report, from everyone's reports; null when it failed. A lost report only means one count less. */
export async function reportCode(code: string, result: Report): Promise<PoolCode | null> {
  try {
    const res = await fetch(`${BASE}${encodeURIComponent(code)}/report`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ result }),
      keepalive: true,
    });
    return res.ok ? ((await res.json()) as PoolCode) : null;
  } catch {
    return null;
  }
}
