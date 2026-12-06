// Small seeded generator and the outline of a cut diamond, shared by the 3D tools.
import { Vector3 } from 'three';

export type Rand = () => number;

/** Small seeded generator, so the same thing always comes out the same way (and tests are repeatable). */
export function mulberry32(seed: number): Rand {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/** Corner points of a round brilliant-cut diamond of this height, lying on its side on y = 0. */
export function brilliantPoints(height: number): Vector3[] {
  // With the girdle's radius as 1 and the culet pointing down.
  const table = 0.56;
  const crown = Math.tan((34.5 * Math.PI) / 180);
  const tilt = (40.8 * Math.PI) / 180;
  const pavilion = Math.tan(tilt);
  /** Half the girdle's thickness. */
  const g = 0.022;
  const step = Math.PI / 8;
  const at = (r: number, a: number, y: number) => new Vector3(r * Math.cos(a), y, r * Math.sin(a));
  // Star facets reach halfway from the table's edge to the girdle; the lower halves run 77 % of the way to the culet.
  const tip = (table * Math.cos(step) + 1) / 2;
  const tipY = g + (1 - tip * Math.cos(step)) * crown;
  const low = 0.23;
  const lowY = -g - (1 - low * Math.cos(step)) * pavilion;
  const pts = [at(0, 0, -g - pavilion)];
  for (let k = 0; k < 8; k++) {
    const a = k * 2 * step;
    pts.push(at(table, a, g + (1 - table) * crown), at(tip, a + step, tipY), at(low, a + step, lowY));
  }
  // The round girdle, cut in a shallow scallop by each of the 16 halves above and below it: where the half's plane
  // (through its inner corner and two girdle corners) meets the girdle midway between those corners.
  const scallop = (inner: Vector3, y: number) => {
    const a = at(1, 0, y);
    const n = at(1, step, y).sub(a).cross(inner.clone().sub(a));
    const mid = at(1, step / 2, y);
    return y - (n.x * (mid.x - a.x) + n.z * (mid.z - a.z)) / n.y;
  };
  const up = scallop(at(tip, step, tipY), g);
  const down = scallop(at(low, step, lowY), -g);
  for (let j = 0; j < 32; j++) {
    const a = (j * step) / 2;
    pts.push(at(1, a, j % 2 ? Math.max(0.003, up) : g), at(1, a, j % 2 ? Math.min(-0.003, down) : -g));
  }
  for (const p of pts) p.applyAxisAngle(new Vector3(1, 0, 0), tilt);
  const lo = (k: 'y' | 'z') => Math.min(...pts.map((p) => p[k]));
  const hi = (k: 'y' | 'z') => Math.max(...pts.map((p) => p[k]));
  const [y0, z0] = [lo('y'), (lo('z') + hi('z')) / 2];
  const scale = height / (hi('y') - y0);
  for (const p of pts) p.set(p.x, p.y - y0, p.z - z0).multiplyScalar(scale);
  return pts;
}
