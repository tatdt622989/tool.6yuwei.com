// Muse invite code library: pure helpers, no DOM.

export const CODE_LENGTH = 6;

/** Upper-case letters and digits only: full-width characters, spaces and dashes are dropped. */
export function normalizeCode(raw: string): string {
  return raw
    .normalize('NFKC')
    .toUpperCase()
    .replace(/[^A-Z0-9]/g, '');
}

export function isValidCode(code: string): boolean {
  return /^[A-Z0-9]{6}$/.test(code);
}

export interface Pickable {
  code: string;
  served: number;
}

/**
 * A random code among the least-copied third of those not tried yet, so copies spread over the
 * library instead of piling onto the first card. Returns null when every code was tried.
 */
export function pickCode<T extends Pickable>(codes: T[], tried: string[], random = Math.random): T | null {
  const fresh = codes.filter((c) => !tried.includes(c.code));
  if (!fresh.length) return null;
  const sorted = [...fresh].sort((a, b) => a.served - b.served);
  const pool = sorted.slice(0, Math.max(1, Math.ceil(sorted.length / 3)));
  return pool[Math.floor(random() * pool.length)] ?? pool[0];
}

/**
 * What to say when there is no code to hand out. "Tried them all" is only true when every listed code was tried;
 * otherwise the ones left over are used up or reported as not working.
 */
export function whyNoCode(codes: { code: string }[], tried: string[], offline: boolean): 'offline' | 'empty' | 'noneLeft' | 'restUsedUp' {
  if (!codes.length) return offline ? 'offline' : 'empty';
  return codes.every((c) => tried.includes(c.code)) ? 'noneLeft' : 'restUsedUp';
}

/** `tried` with `code` as the most recent copy: a code copied again moves to the end instead of keeping its old place. */
export function withCopied(tried: string[], code: string): string[] {
  return [...tried.filter((c) => c !== code), code];
}

/** `tried` with the visitor's own shared code: never offered back to them, and never taken for the last copy. */
export function withShared(tried: string[], code: string): string[] {
  return tried.includes(code) ? tried : [code, ...tried];
}

/** The listed code copied most recently, or the first one in the list when none was copied. */
export function lastCopied(tried: string[], codes: { code: string }[]): string | undefined {
  return tried.findLast((code) => codes.some((c) => c.code === code)) ?? codes[0]?.code;
}

/** Why a code could not be redeemed, in the order the choices are listed. */
export const REASONS = ['full', 'redeemed', 'where', 'expired', 'blocked'] as const;
export type Reason = (typeof REASONS)[number];

/** Only a used-up code is worth swapping: the other cases are about the account, the app or the time. */
export function anotherCodeHelps(reason: Reason): boolean {
  return reason === 'full';
}

/** Cases that are easily mistaken for this one, offered under its answer. */
export const SEE_ALSO: Partial<Record<Reason, Reason[]>> = {
  redeemed: ['full'],
  where: ['redeemed', 'expired'],
};

/**
 * The code to try after `current` failed: one from the list, never `current` itself and never one reported ✗ in this
 * browser. Codes not copied yet come first, and codes copied `maxCopies` times come last. Once everything was copied it
 * offers those again, but not `last` (the one just handed out) while there is another. Null when no other code is left.
 */
export function nextCode<T extends Pickable>(
  codes: T[],
  { current, dead, tried, last, maxCopies }: { current: string; dead: string[]; tried: string[]; last?: string; maxCopies: number },
  random = Math.random,
): T | null {
  const others = codes.filter((c) => c.code !== current && !dead.includes(c.code));
  const open = others.filter((c) => c.served < maxCopies);
  const pool = open.length ? open : others;
  return pickCode(pool, tried, random) ?? pickCode(pool, last ? [last] : [], random) ?? pickCode(pool, [], random);
}

/** Minutes, hours or days since an ISO time, for Intl.RelativeTimeFormat; 'now' under a minute. */
export function ageOf(iso: string, now = Date.now()): { value: number; unit: 'minute' | 'hour' | 'day' } | 'now' {
  const minutes = Math.floor((now - Date.parse(iso)) / 60000);
  if (!(minutes >= 1)) return 'now';
  if (minutes < 60) return { value: -minutes, unit: 'minute' };
  const hours = Math.floor(minutes / 60);
  if (hours < 24) return { value: -hours, unit: 'hour' };
  return { value: -Math.floor(hours / 24), unit: 'day' };
}
