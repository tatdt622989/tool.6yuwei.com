// A small raw-DEFLATE decoder (RFC 1951) for browsers without DecompressionStream("deflate-raw"), such as Safari before
// 16.4, so shared pack links still open there. Loaded only when needed.

const LEN_BASE = [3, 4, 5, 6, 7, 8, 9, 10, 11, 13, 15, 17, 19, 23, 27, 31, 35, 43, 51, 59, 67, 83, 99, 115, 131, 163, 195, 227, 258];
const LEN_EXTRA = [0, 0, 0, 0, 0, 0, 0, 0, 1, 1, 1, 1, 2, 2, 2, 2, 3, 3, 3, 3, 4, 4, 4, 4, 5, 5, 5, 5, 0];
const DIST_BASE = [
  1, 2, 3, 4, 5, 7, 9, 13, 17, 25, 33, 49, 65, 97, 129, 193, 257, 385, 513, 769, 1025, 1537, 2049, 3073, 4097, 6145, 8193, 12289, 16385,
  24577,
];
const DIST_EXTRA = [0, 0, 0, 0, 1, 1, 2, 2, 3, 3, 4, 4, 5, 5, 6, 6, 7, 7, 8, 8, 9, 9, 10, 10, 11, 11, 12, 12, 13, 13];
/** The order code-length code lengths are stored in. */
const ORDER = [16, 17, 18, 0, 8, 7, 9, 6, 10, 5, 11, 4, 12, 3, 13, 2, 14, 1, 15];

/** A canonical Huffman code: how many codes of each length, and the symbols in code order. */
interface Huffman {
  counts: Uint16Array;
  symbols: Uint16Array;
}

function huffman(lengths: ArrayLike<number>): Huffman {
  const counts = new Uint16Array(16),
    offsets = new Uint16Array(16),
    symbols = new Uint16Array(lengths.length);
  for (let i = 0; i < lengths.length; i++) counts[lengths[i]]++;
  counts[0] = 0;
  for (let l = 1; l < 16; l++) offsets[l] = offsets[l - 1] + counts[l - 1];
  for (let i = 0; i < lengths.length; i++) if (lengths[i]) symbols[offsets[lengths[i]]++] = i;
  return { counts, symbols };
}

let fixed: [Huffman, Huffman] | null = null;

/** Inflates raw DEFLATE data; throws on broken input or output past `max` bytes. */
export function inflateRaw(data: Uint8Array, max = 1_000_000): Uint8Array {
  let pos = 0,
    buf = 0,
    have = 0,
    out = new Uint8Array(Math.max(1024, data.length * 4)),
    len = 0;

  const fail = (why: string): never => {
    throw new Error(`inflate: ${why}`);
  };
  const room = (n: number) => {
    if (len + n > max) fail('too large');
    if (len + n <= out.length) return;
    const next = new Uint8Array(Math.max(out.length * 2, len + n));
    next.set(out.subarray(0, len));
    out = next;
  };
  /** The next n bits, least significant first. */
  const bits = (n: number) => {
    while (have < n) {
      if (pos >= data.length) fail('truncated');
      buf |= data[pos++] << have;
      have += 8;
    }
    const v = buf & ((1 << n) - 1);
    buf >>>= n;
    have -= n;
    return v;
  };
  const decode = (h: Huffman) => {
    let code = 0,
      first = 0,
      index = 0;
    for (let l = 1; l < 16; l++) {
      code |= bits(1);
      const count = h.counts[l];
      if (code - count < first) return h.symbols[index + (code - first)];
      index += count;
      first = (first + count) << 1;
      code <<= 1;
    }
    return fail('bad code');
  };

  let last = 0;
  do {
    last = bits(1);
    const type = bits(2);
    if (type === 0) {
      // Stored block: skip to the byte boundary, then copy.
      buf = have = 0;
      if (pos + 4 > data.length) fail('truncated');
      const n = data[pos] | (data[pos + 1] << 8);
      if ((n ^ 0xffff) !== (data[pos + 2] | (data[pos + 3] << 8))) fail('bad stored block');
      pos += 4;
      if (pos + n > data.length) fail('truncated');
      room(n);
      out.set(data.subarray(pos, pos + n), len);
      len += n;
      pos += n;
      continue;
    }
    if (type === 3) fail('bad block type');
    let lit: Huffman, dist: Huffman;
    if (type === 1) {
      if (!fixed) {
        const l = new Uint8Array(288);
        l.fill(8, 0, 144).fill(9, 144, 256).fill(7, 256, 280).fill(8, 280, 288);
        fixed = [huffman(l), huffman(new Uint8Array(30).fill(5))];
      }
      [lit, dist] = fixed;
    } else {
      const nLit = bits(5) + 257,
        nDist = bits(5) + 1,
        nCode = bits(4) + 4;
      if (nLit > 286 || nDist > 30) fail('bad lengths');
      const codeLengths = new Uint8Array(19);
      for (let i = 0; i < nCode; i++) codeLengths[ORDER[i]] = bits(3);
      const lengthCode = huffman(codeLengths);
      const lengths = new Uint8Array(nLit + nDist);
      for (let i = 0; i < lengths.length;) {
        const sym = decode(lengthCode);
        if (sym < 16) {
          lengths[i++] = sym;
          continue;
        }
        let value = 0,
          repeat: number;
        if (sym === 16) {
          if (!i) fail('repeat with no length');
          value = lengths[i - 1];
          repeat = 3 + bits(2);
        } else repeat = sym === 17 ? 3 + bits(3) : 11 + bits(7);
        if (i + repeat > lengths.length) fail('too many lengths');
        lengths.fill(value, i, i + repeat);
        i += repeat;
      }
      lit = huffman(lengths.subarray(0, nLit));
      dist = huffman(lengths.subarray(nLit));
    }
    for (;;) {
      const sym = decode(lit);
      if (sym < 256) {
        room(1);
        out[len++] = sym;
      } else if (sym === 256) break;
      else {
        const k = sym - 257;
        if (k >= 29) fail('bad length');
        const n = LEN_BASE[k] + bits(LEN_EXTRA[k]);
        const ds = decode(dist);
        if (ds >= 30) fail('bad distance');
        const d = DIST_BASE[ds] + bits(DIST_EXTRA[ds]);
        if (d > len) fail('distance too far');
        room(n);
        for (let j = 0; j < n; j++, len++) out[len] = out[len - d];
      }
    }
  } while (!last);
  return out.slice(0, len);
}
