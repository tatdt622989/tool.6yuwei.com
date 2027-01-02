import { describe, expect, it } from 'vitest';
import { halfBall } from './ball-stage';

describe('halfBall', () => {
  // On a whole ball the picture runs from v = 0 at the bottom pole to v = 1 at the top one.
  it.each([
    ['upper', true, 0.5, 1],
    ['lower', false, 0, 0.5],
  ] as const)('the %s half wears its own half of the picture, as a whole ball does', (_, upper, from, to) => {
    const { position, uv } = halfBall(upper).attributes;
    const seen: number[] = [];
    for (let i = 0; i < position.count; i++) {
      const [x, y, z] = [position.getX(i), position.getY(i), position.getZ(i)];
      expect(uv.getY(i)).toBeCloseTo(0.5 + Math.atan2(y, Math.hypot(x, z)) / Math.PI, 5);
      seen.push(uv.getY(i));
    }
    expect(Math.min(...seen)).toBeCloseTo(from, 5);
    expect(Math.max(...seen)).toBeCloseTo(to, 5);
  });
});
