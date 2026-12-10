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

/** Minutes, hours or days since an ISO time, for Intl.RelativeTimeFormat; 'now' under a minute. */
export function ageOf(iso: string, now = Date.now()): { value: number; unit: 'minute' | 'hour' | 'day' } | 'now' {
  const minutes = Math.floor((now - Date.parse(iso)) / 60000);
  if (!(minutes >= 1)) return 'now';
  if (minutes < 60) return { value: -minutes, unit: 'minute' };
  const hours = Math.floor(minutes / 60);
  if (hours < 24) return { value: -hours, unit: 'hour' };
  return { value: -Math.floor(hours / 24), unit: 'day' };
}
