// Sine and friends from plain arithmetic. Math.sin and the like may differ in the last digit from one browser to the next,
// and a building on the edge would then stand on one phone and fall on another. These give every device the same answer.

const { PI } = Math;

export function sin(x: number): number {
  x -= Math.round(x / (2 * PI)) * 2 * PI;
  if (x > PI / 2) x = PI - x;
  else if (x < -PI / 2) x = -PI - x;
  const xx = x * x;
  let term = x;
  let sum = x;
  for (let n = 2; n < 20; n += 2) {
    term *= -xx / (n * (n + 1));
    sum += term;
  }
  return sum;
}
export const cos = (x: number) => sin(x + PI / 2);

export function tanh(x: number): number {
  if (Math.abs(x) > 20) return Math.sign(x);
  // e to the power of 2x: a short series for a small share of it, then squared back up.
  const y = x / 32;
  let term = 1;
  let e = 1;
  for (let n = 1; n < 16; n++) {
    term *= y / n;
    e += term;
  }
  for (let i = 0; i < 6; i++) e *= e;
  return (e - 1) / (e + 1);
}

export function atan2(y: number, x: number): number {
  const r = Math.sqrt(x * x + y * y);
  if (r === 0) return 0;
  // Halve the angle until a short series is enough.
  if (x < 0 && y === 0) return PI;
  let t = y / (r + x);
  for (let i = 0; i < 3; i++) t /= 1 + Math.sqrt(1 + t * t);
  const tt = t * t;
  let term = t;
  let sum = 0;
  for (let n = 1; n < 24; n += 2) {
    sum += term / n;
    term *= -tt;
  }
  return sum * 16;
}

export const hypot = (x: number, y: number, z = 0) => Math.sqrt(x * x + y * y + z * z);
