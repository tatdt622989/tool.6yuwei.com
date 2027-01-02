// Text carried in a share link's #fragment: compressed, URL-safe, and readable in browsers without CompressionStream.
// Used by custom-card-pack and vocab-link. Links already shared depend on this format, so it must stay readable.
import { CHARSET_Y } from './link-charset';

const toB64 = (bytes: Uint8Array) => {
  let s = '';
  for (const b of bytes) s += String.fromCharCode(b);
  return btoa(s).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
};
const fromB64 = (text: string) => Uint8Array.from(atob(text.replace(/-/g, '+').replace(/_/g, '/')), (ch) => ch.charCodeAt(0));

async function pipe(bytes: Uint8Array, stream: CompressionStream | DecompressionStream): Promise<Uint8Array> {
  const out = new Blob([bytes as BlobPart]).stream().pipeThrough(stream);
  return new Uint8Array(await new Response(out).arrayBuffer());
}

/*
 * Link format "y" (current): each character written as 1 byte (ASCII), 2 bytes (one of the ~2,900 common characters in
 * link-charset.ts, most common first, so they compress well; 4,096 positions, so the table can grow) or its UTF-8 bytes,
 * then deflated and base64url'd.
 * "x" is the same without compression (old browsers).
 */
const TABLE = [...CHARSET_Y];
const INDEX = new Map(TABLE.map((c, i) => [c, i]));

function packBytes(text: string): Uint8Array {
  const out: number[] = [];
  const utf8 = new TextEncoder();
  for (const ch of text) {
    const cp = ch.codePointAt(0)!;
    const i = INDEX.get(ch);
    if (cp < 0x80) out.push(cp);
    else if (i !== undefined) out.push(0x80 + (i >> 8), i & 0xff);
    else out.push(...utf8.encode(ch));
  }
  return Uint8Array.from(out);
}

function unpackBytes(b: Uint8Array): string {
  const utf8 = new TextDecoder('utf-8', { fatal: true });
  let text = '';
  for (let k = 0; k < b.length;) {
    const x = b[k];
    if (x < 0x80) {
      text += String.fromCharCode(x);
      k++;
    } else if (x <= 0x8f) {
      const ch = TABLE[((x - 0x80) << 8) | (b[k + 1] ?? 0)];
      if (ch === undefined) throw new Error('bad character');
      text += ch;
      k += 2;
    } else if (x >= 0xc2) {
      const n = x >= 0xf0 ? 4 : x >= 0xe0 ? 3 : 2;
      text += utf8.decode(b.subarray(k, k + n));
      k += n;
    } else throw new Error('bad byte');
  }
  return text;
}

/** Text as a link-safe string (format "y"; "x" where the browser cannot compress). */
export async function encodeLinkText(text: string): Promise<string> {
  const bytes = packBytes(text);
  try {
    return 'y' + toB64(await pipe(bytes, new CompressionStream('deflate-raw')));
  } catch {
    // No CompressionStream, or one without "deflate-raw" (Chrome before 103): a longer link that still works everywhere.
    return 'x' + toB64(bytes);
  }
}

/** Reads the text back. Throws when the code is broken or unpacks to more than `maxBytes`. */
export async function decodeLinkText(code: string, maxBytes: number): Promise<string> {
  const kind = code[0];
  if (kind !== 'y' && kind !== 'x') throw new Error('unknown link format');
  const body = fromB64(code.slice(1));
  const inflate = async () => {
    let stream: DecompressionStream | null = null;
    try {
      stream = new DecompressionStream('deflate-raw');
    } catch {
      // Older browsers (Safari before 16.4, Chrome before 103) get a small decoder instead, loaded only for them.
      const { inflateRaw } = await import('./inflate');
      return inflateRaw(body, maxBytes + 1);
    }
    return pipe(body, stream);
  };
  const bytes = kind === 'y' ? await inflate() : body;
  if (bytes.length > maxBytes) throw new Error('too large');
  return unpackBytes(bytes);
}
