// Short links (#s=<id>.<key>): the pack code is encrypted here with AES-GCM before it is stored by the
// shared API (6yuwei_api, docs/CardPacks-API.md). The key never leaves the link's hash, which browsers do
// not send to servers, so the stored copy cannot be read without the link.
//
// A pack saved with a deck has "no repeats": everyone with the link draws from one shuffled deck kept by the API, which
// knows card numbers only. The scratch card maker uses the same links.
import { loadPref, savePref } from '../../lib/client';

const API = (import.meta.env.PUBLIC_CARD_PACK_API as string | undefined) || 'https://api.6yuwei.com';
const TOKEN = /^([0-9a-zA-Z]{7})\.([A-Za-z0-9_-]{22})$/;

const b64 = (bytes: Uint8Array) => {
  let s = '';
  for (const b of bytes) s += String.fromCharCode(b);
  return btoa(s).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
};
const unb64 = (text: string) => Uint8Array.from(atob(text.replace(/-/g, '+').replace(/_/g, '/')), (ch) => ch.charCodeAt(0));

const importKey = (raw: Uint8Array, use: KeyUsage) => crypto.subtle.importKey('raw', raw as BufferSource, 'AES-GCM', false, [use]);

/** Whether a #s= value looks like a short link token. */
export const isShortToken = (token: string) => TOKEN.test(token);

/** One weight per card (heavier cards tend to come out earlier) and cards per person (0 = no limit). */
export interface DeckSetup {
  weights: number[];
  limit: number;
}

/** A shared deck as this browser sees it: cards it has drawn, and cards nobody has drawn yet. */
export interface DeckState {
  drawn: number;
  left: number;
}

/** A random id this browser keeps, so the deck knows which cards are its own. */
let playerId = '';
function player(): string {
  playerId ||= loadPref<string>('card-deck-player', '');
  if (!/^[A-Za-z0-9_-]{22}$/.test(playerId)) {
    playerId = b64(crypto.getRandomValues(new Uint8Array(16)));
    savePref('card-deck-player', playerId);
  }
  return playerId;
}

/** Encrypts and stores a pack code; returns the token for #s=. Throws when the API cannot be reached. */
export async function saveShort(code: string, deck?: DeckSetup): Promise<string> {
  const raw = crypto.getRandomValues(new Uint8Array(16));
  const iv = crypto.getRandomValues(new Uint8Array(12));
  const key = await importKey(raw, 'encrypt');
  const sealed = new Uint8Array(await crypto.subtle.encrypt({ name: 'AES-GCM', iv }, key, new TextEncoder().encode(code)));
  const body = new Uint8Array(iv.length + sealed.length);
  body.set(iv);
  body.set(sealed, iv.length);
  const res = await fetch(`${API}/card-packs/`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ data: b64(body), deck }),
  });
  if (!res.ok) throw new Error(`short link: ${res.status}`);
  const { id } = (await res.json()) as { id: string };
  const token = `${id}.${b64(raw)}`;
  if (!isShortToken(token)) throw new Error('short link: bad id');
  return token;
}

/** The pack code behind a short link, and its shared deck if it has one: null when it is gone or the key does not fit, and throws when offline. */
export async function openShort(token: string): Promise<{ code: string; deck?: DeckState } | null> {
  const m = TOKEN.exec(token);
  if (!m) return null;
  const res = await fetch(`${API}/card-packs/${m[1]}?player=${player()}`);
  if (res.status === 404) return null;
  if (!res.ok) throw new Error(`short link: ${res.status}`);
  const { data, deck } = (await res.json()) as { data: string; deck?: DeckState };
  try {
    const body = unb64(data);
    const key = await importKey(unb64(m[2]), 'decrypt');
    const plain = await crypto.subtle.decrypt({ name: 'AES-GCM', iv: body.subarray(0, 12) }, key, body.subarray(12));
    return { code: new TextDecoder().decode(plain), deck };
  } catch {
    return null;
  }
}

/**
 * Draws this browser's next cards from a shared deck. `from` is how many it already has: a retry after a lost answer brings
 * back the same cards. Fewer cards than asked (or none) means the deck or the limit ran out. Throws when offline.
 */
export async function drawShared(token: string, from: number, count: number): Promise<DeckState & { cards: number[] }> {
  const res = await fetch(`${API}/card-packs/${token.split('.')[0]}/draw`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ player: player(), from, count }),
  });
  if (!res.ok) throw new Error(`shared deck: ${res.status}`);
  return (await res.json()) as DeckState & { cards: number[] };
}
