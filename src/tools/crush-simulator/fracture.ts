// Breaks convex solids into convex fragments. Each fragment is a point cloud whose convex hull is the piece, so the 3D
// stage can draw it with ConvexGeometry and give the physics engine the same hull as its collider. Fragments tile the
// original shape exactly: drawn together at rest they look like the unbroken object, with the cuts showing as cracks.
import { Vector3 } from 'three';
import { ConvexHull } from 'three/addons/math/ConvexHull.js';

export type Rand = () => number;

/** Small seeded generator, so the same object always breaks along the same cracks (and tests are repeatable). */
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

export interface Fragment {
  /** Hull points, relative to the centroid. */
  points: Vector3[];
  /** Where the fragment sits in the unbroken object. */
  center: Vector3;
  volume: number;
}

const EPS = 1e-7;

function hullOf(points: Vector3[]): ConvexHull | null {
  if (points.length < 4) return null;
  const hull = new ConvexHull().setFromPoints(points.map((p) => p.clone()));
  return hull.faces.length >= 4 ? hull : null;
}

/** The corner points of a hull (input points that lie inside it are dropped). */
function hullPoints(hull: ConvexHull): Vector3[] {
  const seen = new Set<Vector3>();
  for (const f of hull.faces) {
    let e = f.edge;
    do {
      seen.add(e.head().point);
      e = e.next;
    } while (e !== f.edge);
  }
  return [...seen].map((p) => p.clone());
}

function dedupe(points: Vector3[], tol = 1e-6): Vector3[] {
  const out: Vector3[] = [];
  for (const p of points) if (!out.some((q) => q.distanceToSquared(p) < tol * tol)) out.push(p);
  return out;
}

/** Keeps the part of the convex solid where n·p <= d. Returns [] when nothing is left. */
export function clipConvex(points: Vector3[], n: Vector3, d: number): Vector3[] {
  let anyIn = false;
  let allIn = true;
  for (const p of points) {
    if (n.dot(p) - d > EPS) allIn = false;
    else anyIn = true;
  }
  if (allIn) return points;
  if (!anyIn) return [];
  const hull = hullOf(points);
  if (!hull) return [];
  const out: Vector3[] = [];
  for (const f of hull.faces) {
    let e = f.edge;
    do {
      const a = e.tail()!.point;
      const b = e.head().point;
      const sa = n.dot(a) - d;
      const sb = n.dot(b) - d;
      if (sa <= EPS) out.push(a.clone());
      if ((sa > EPS && sb < -EPS) || (sa < -EPS && sb > EPS)) out.push(a.clone().lerp(b, sa / (sa - sb)));
      e = e.next;
    } while (e !== f.edge);
  }
  const kept = dedupe(out);
  return kept.length >= 4 ? kept : [];
}

/** Volume and centroid of a convex point cloud (tetrahedra fanned from an inner point). */
export function convexMass(points: Vector3[]): { volume: number; center: Vector3 } {
  const hull = hullOf(points);
  const center = new Vector3();
  if (!hull) return { volume: 0, center };
  const inner = new Vector3();
  const corners = hullPoints(hull);
  for (const p of corners) inner.add(p);
  inner.divideScalar(corners.length);
  let volume = 0;
  const a = new Vector3();
  const b = new Vector3();
  const c = new Vector3();
  for (const f of hull.faces) {
    const e = f.edge;
    a.copy(e.tail()!.point).sub(inner);
    b.copy(e.head().point).sub(inner);
    c.copy(e.next.head().point).sub(inner);
    const v = Math.abs(a.dot(b.clone().cross(c))) / 6;
    volume += v;
    center.addScaledVector(a.add(b).add(c).add(inner.clone().multiplyScalar(4)), v / 4);
  }
  if (volume > 0) center.divideScalar(volume);
  return { volume, center };
}

function toFragment(points: Vector3[]): Fragment | null {
  const hull = hullOf(points);
  if (!hull) return null;
  const corners = hullPoints(hull);
  const { volume, center } = convexMass(corners);
  if (volume < 1e-9) return null;
  return { points: corners.map((p) => p.sub(center)), center, volume };
}

/**
 * Voronoi fracture: every seed takes the part of the solid closer to it than to any other seed. `impact` and `focus`
 * pack more seeds (smaller pieces) near where the press touches.
 */
export function voronoiFracture(
  points: Vector3[],
  count: number,
  rand: Rand,
  impact?: { at: Vector3; radius: number; share: number },
): Fragment[] {
  const hull = hullOf(points);
  if (!hull) return [];
  const corners = hullPoints(hull);
  const min = new Vector3(Infinity, Infinity, Infinity);
  const max = new Vector3(-Infinity, -Infinity, -Infinity);
  for (const p of corners) {
    min.min(p);
    max.max(p);
  }
  const seeds: Vector3[] = [];
  const near = impact ? Math.round(count * impact.share) : 0;
  let guard = 0;
  while (seeds.length < count && guard++ < count * 400) {
    const s =
      seeds.length < near && impact
        ? new Vector3(rand() * 2 - 1, rand() * 2 - 1, rand() * 2 - 1).multiplyScalar(impact.radius).add(impact.at)
        : new Vector3(min.x + rand() * (max.x - min.x), min.y + rand() * (max.y - min.y), min.z + rand() * (max.z - min.z));
    if (hull.containsPoint(s)) seeds.push(s);
  }
  const out: Fragment[] = [];
  const n = new Vector3();
  const mid = new Vector3();
  for (const s of seeds) {
    let cell = corners;
    let reach = Infinity;
    // Nearest first: once the next seed is more than twice as far as the cell's furthest corner, none can cut it.
    for (const other of seeds.filter((o) => o !== s).sort((a, b) => a.distanceToSquared(s) - b.distanceToSquared(s))) {
      if (!cell.length || other.distanceTo(s) > reach * 2) break;
      n.subVectors(other, s).normalize();
      mid.addVectors(s, other).multiplyScalar(0.5);
      const d = n.dot(mid);
      if (cell.every((p) => n.dot(p) <= d)) continue;
      cell = clipConvex(cell, n, d);
      reach = Math.max(0, ...cell.map((p) => p.distanceTo(s)));
    }
    const f = cell.length ? toFragment(cell) : null;
    if (f) out.push(f);
  }
  return out;
}

/**
 * A thin-walled cup broken into curved tiles: a grid around and up the wall with jittered, shared corners, so the tiles
 * fit together with irregular cracks. Each tile is the hull of its inner and outer corners (nearly flat, so convex).
 */
export function shellFracture(
  opts: { radiusBottom: number; radiusTop: number; height: number; base: number; wall: number; around: number; up: number },
  rand: Rand,
): Fragment[] {
  const { radiusBottom, radiusTop, height, base, wall, around, up } = opts;
  const radius = (y: number) => radiusBottom + ((radiusTop - radiusBottom) * (y - base)) / (height - base);
  // Jittered grid of (angle, height) corners. Rows 0 and `up` stay on the base and rim so the cup keeps a clean edge.
  const grid: { a: number; y: number }[][] = [];
  for (let r = 0; r <= up; r++) {
    const row: { a: number; y: number }[] = [];
    for (let c = 0; c < around; c++) {
      const ja = r === 0 || r === up ? 0 : (rand() - 0.5) * 0.55;
      const jy = r === 0 || r === up ? 0 : (rand() - 0.5) * 0.6;
      row.push({ a: ((c + 0.5 * (r % 2) + ja) / around) * Math.PI * 2, y: base + ((r + jy) / up) * (height - base) });
    }
    grid.push(row);
  }
  const at = (p: { a: number; y: number }, inset: number) => {
    const rr = radius(p.y) - inset;
    return new Vector3(Math.cos(p.a) * rr, p.y, Math.sin(p.a) * rr);
  };
  const out: Fragment[] = [];
  for (let r = 0; r < up; r++) {
    for (let c = 0; c < around; c++) {
      const quad = [grid[r][c], grid[r][(c + 1) % around], grid[r + 1][(c + 1) % around], grid[r + 1][c]].map((p, k) => {
        // Close the seam where the angle wraps past 2π.
        const a = k === 1 || k === 2 ? (p.a < grid[r][c].a - 1 ? p.a + Math.PI * 2 : p.a) : p.a;
        return { a, y: p.y };
      });
      // Midpoints along the arc keep wide tiles from cutting the curve flat.
      const mids = [
        { a: (quad[0].a + quad[1].a) / 2, y: (quad[0].y + quad[1].y) / 2 },
        { a: (quad[3].a + quad[2].a) / 2, y: (quad[3].y + quad[2].y) / 2 },
      ];
      const pts = [...quad, ...mids].flatMap((p) => [at(p, 0), at(p, wall)]);
      const f = toFragment(pts);
      if (f) out.push(f);
    }
  }
  // The thick base: a disc split into wedges.
  const wedges = 6;
  for (let k = 0; k < wedges; k++) {
    const pts: Vector3[] = [new Vector3(0, 0, 0), new Vector3(0, base, 0)];
    const a0 = (k / wedges) * Math.PI * 2;
    const a1 = ((k + 1) / wedges) * Math.PI * 2;
    for (let s = 0; s <= 3; s++) {
      const a = a0 + ((a1 - a0) * s) / 3;
      pts.push(new Vector3(Math.cos(a) * radiusBottom, 0, Math.sin(a) * radiusBottom));
      pts.push(new Vector3(Math.cos(a) * radiusBottom, base, Math.sin(a) * radiusBottom));
    }
    const f = toFragment(pts);
    if (f) out.push(f);
  }
  return out;
}

/**
 * The corners of a round brilliant cut (57 facets, Tolkowsky-like proportions) of the given height, lying on a pavilion
 * facet the way a loose stone rests: table turned up towards the camera (+z), on y = 0, centred over the origin.
 */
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
