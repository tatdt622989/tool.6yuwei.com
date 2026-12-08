// Dealing without repeats: every item comes up once before any of them comes up again.

/**
 * Picks one of `items` that is not in `dealt` yet, each with the same chance, and adds it to `dealt` (oldest first, changed
 * in place). Once every item is out, the older half goes back in, so a ten-card pack that crosses the refill does not show
 * a card it just showed. `dealt` may also hold items that are not in `items`; those are left alone. `index(n)` returns a random
 * integer in [0, n).
 */
export function dealOne<T>(items: readonly T[], dealt: T[], index: (n: number) => number = (n) => Math.floor(Math.random() * n)): T {
  const undealt = () => {
    const out = new Set(dealt);
    return items.filter((item) => !out.has(item));
  };
  let left = undealt();
  if (!left.length) {
    const deck = new Set(items);
    const older = new Set([...new Set(dealt)].filter((item) => deck.has(item)).slice(0, Math.ceil(deck.size / 2)));
    dealt.splice(0, dealt.length, ...dealt.filter((item) => !older.has(item)));
    left = undealt();
  }
  const pick = left[index(left.length)];
  dealt.push(pick);
  return pick;
}

/** A dealt list read from localStorage: anything that is not a list of the right type starts over from `fallback`. */
export function readDealt<T extends string | number>(raw: unknown, type: 'string' | 'number', fallback: T[] = []): T[] {
  return Array.isArray(raw) && raw.every((item) => typeof item === type) ? (raw as T[]) : fallback;
}
