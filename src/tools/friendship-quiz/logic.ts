export const rounds = 5;
export const themes = 3;
const combinations = 4 ** rounds;

export interface Quiz {
  theme: number;
  answers: number[];
}

// V1 codes store the theme and five base-4 choices, followed by two check digits.
// Keep the order stable across languages and releases. These codes are public.
export function encode({ theme, answers }: Quiz): string {
  if (!Number.isInteger(theme) || theme < 0 || theme >= themes || answers.length !== rounds ||
    answers.some(a => !Number.isInteger(a) || a < 0 || a > 3)) throw new RangeError('Invalid quiz');
  const payload = 1000 + answers.reduce((n, answer) => 4 * n + answer, theme);
  return String(payload) + String(payload % 97).padStart(2, '0');
}

export function decode(code: string): Quiz | null {
  if (!/^\d{6}$/.test(code)) return null;
  const payload = Number(code.slice(0, 4));
  if (payload < 1000 || payload >= 1000 + themes * combinations || payload % 97 !== Number(code.slice(4))) return null;
  const n = payload - 1000;
  return {
    theme: Math.floor(n / combinations),
    answers: Array.from({ length: rounds }, (_, i) => Math.floor(n / 4 ** (rounds - i - 1)) % 4),
  };
}

export function score(quiz: Quiz, guesses: number[]) {
  return quiz.answers.filter((a, i) => guesses[i] === a).length;
}
