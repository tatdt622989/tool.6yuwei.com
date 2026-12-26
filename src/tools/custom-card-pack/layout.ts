// Line breaking for card text in languages that put spaces between words. Pure: the caller measures the text.
import { graphemes } from './schema';

/** Breaks text between words into lines no wider than `max`; only a word wider than a whole line is split. */
export function wrapWords(text: string, max: number, width: (text: string) => number): string[] {
  const lines: string[] = [];
  let line = '';
  for (let word of text.split(' ').filter(Boolean)) {
    if (line && width(`${line} ${word}`) <= max) {
      line += ` ${word}`;
      continue;
    }
    if (line) lines.push(line);
    while (width(word) > max) {
      const chars = graphemes(word);
      if (chars.length < 2) break;
      let n = chars.length - 1;
      while (n > 1 && width(chars.slice(0, n).join('')) > max) n--;
      lines.push(chars.slice(0, n).join(''));
      word = chars.slice(n).join('');
    }
    line = word;
  }
  if (line) lines.push(line);
  return lines;
}

/**
 * The largest of `sizes` (biggest first) at which the text fits in `rows` lines. Text too long even for the smallest one is
 * cut there, with an ellipsis.
 */
export function fitWords(
  text: string,
  max: number,
  rows: number,
  sizes: readonly number[],
  width: (text: string, size: number) => number,
): { lines: string[]; size: number } {
  let lines: string[] = [];
  let size = sizes[0];
  for (size of sizes) {
    lines = wrapWords(text, max, (x) => width(x, size));
    if (lines.length <= rows) return { lines, size };
  }
  const last = graphemes(lines[rows - 1]);
  while (last.length > 1 && width(`${last.join('').trimEnd()}…`, size) > max) last.pop();
  return { lines: [...lines.slice(0, rows - 1), `${last.join('').trimEnd()}…`], size };
}
