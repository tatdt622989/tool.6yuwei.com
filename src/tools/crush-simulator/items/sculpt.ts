// Rounded figures modelled like clay: simple solids blended into one another (a signed distance function), then covered
// with a mesh whose corners and normals come from the function itself, so a coarse mesh still looks smooth.
import * as THREE from 'three';

/** Distance from a point to the surface, negative inside. Need not be exact, only smooth. */
export type Solid = (x: number, y: number, z: number) => number;

/** Joins two distances with a fillet about `k` wide. */
export function blend(a: number, b: number, k: number): number {
  const h = Math.max(k - Math.abs(a - b), 0) / k;
  return Math.min(a, b) - h * h * k * 0.25;
}

/** The way out of the solid at a point, and how steep the function is there. */
function slope(f: Solid, p: THREE.Vector3, out: THREE.Vector3): number {
  // Four corners of a tiny tetrahedron are enough.
  const e = 0.0015;
  const a = f(p.x + e, p.y - e, p.z - e);
  const b = f(p.x - e, p.y - e, p.z + e);
  const c = f(p.x - e, p.y + e, p.z - e);
  const d = f(p.x + e, p.y + e, p.z + e);
  out.set(a - b - c + d, c - a - b + d, b - a - c + d);
  const steep = out.length() / (4 * e);
  out.normalize();
  return steep;
}

export const outward = (f: Solid, p: THREE.Vector3): THREE.Vector3 => {
  const n = new THREE.Vector3();
  slope(f, p, n);
  return n;
};

/** Moves a point that is near the surface onto it. */
export function settle(f: Solid, p: THREE.Vector3, times = 3): THREE.Vector3 {
  const n = new THREE.Vector3();
  for (let i = 0; i < times; i++) {
    const steep = Math.max(0.2, slope(f, p, n));
    p.addScaledVector(n, -f(p.x, p.y, p.z) / steep);
  }
  return p;
}

/** Covers the solid with a closed indexed mesh (surface nets) of about `cell`-sized faces. */
export function skin(f: Solid, box: THREE.Box3, cell: number): THREE.BufferGeometry {
  // Whole blocks, and only those the surface can pass through are looked at closely.
  const B = 4;
  const size = box.getSize(new THREE.Vector3());
  const [nx, ny, nz] = [size.x, size.y, size.z].map((s) => Math.ceil(s / cell / B) * B + 1);
  const at = (i: number, j: number, k: number) => i + nx * (j + ny * k);
  const val = new Float32Array(nx * ny * nz).fill(1);
  const near = cell * B * 2.2;
  const sample = (i: number, j: number, k: number) => f(box.min.x + i * cell, box.min.y + j * cell, box.min.z + k * cell);
  const blocks: [number, number, number][] = [];
  for (let k = 0; k < nz - 1; k += B)
    for (let j = 0; j < ny - 1; j += B)
      for (let i = 0; i < nx - 1; i += B) {
        const d = sample(i + B / 2, j + B / 2, k + B / 2);
        const open = Math.abs(d) < near;
        if (open) blocks.push([i, j, k]);
        for (let c = 0; c <= B; c++)
          for (let b = 0; b <= B; b++)
            for (let a = 0; a <= B; a++) {
              const q = at(i + a, j + b, k + c);
              if (open) val[q] = sample(i + a, j + b, k + c);
              else if (val[q] === 1) val[q] = Math.sign(d);
            }
      }
  const corner = new Int32Array(val.length).fill(-1);
  const pos: number[] = [];
  const index: number[] = [];
  const edges = [0, 1, 2].flatMap((axis) => [0, 1, 2, 3].map((m) => ({ axis, u: m & 1, v: m >> 1 })));
  for (const [i0, j0, k0] of blocks)
    for (let k = k0; k < k0 + B; k++)
      for (let j = j0; j < j0 + B; j++)
        for (let i = i0; i < i0 + B; i++) {
          let n = 0;
          const sum = [0, 0, 0];
          for (const { axis, u, v } of edges) {
            const o = [0, 0, 0];
            o[(axis + 1) % 3] = u;
            o[(axis + 2) % 3] = v;
            const a = val[at(i + o[0], j + o[1], k + o[2])];
            o[axis] = 1;
            const b = val[at(i + o[0], j + o[1], k + o[2])];
            if (a < 0 === b < 0) continue;
            o[axis] = a / (a - b);
            for (let c = 0; c < 3; c++) sum[c] += o[c];
            n++;
          }
          if (!n) continue;
          corner[at(i, j, k)] = pos.length / 3;
          pos.push(box.min.x + (i + sum[0] / n) * cell, box.min.y + (j + sum[1] / n) * cell, box.min.z + (k + sum[2] / n) * cell);
        }
  const step = [1, nx, nx * ny];
  for (let k = 1; k < nz - 1; k++)
    for (let j = 1; j < ny - 1; j++)
      for (let i = 1; i < nx - 1; i++) {
        const q = at(i, j, k);
        if (corner[q] < 0) continue;
        for (let axis = 0; axis < 3; axis++) {
          const inside = val[q] < 0;
          if (inside === val[q + step[axis]] < 0) continue;
          const u = step[(axis + 1) % 3];
          const v = step[(axis + 2) % 3];
          const [a, b, c, d] = [corner[q], corner[q - u], corner[q - u - v], corner[q - v]];
          if (inside) index.push(a, b, c, a, c, d);
          else index.push(a, c, b, a, d, c);
        }
      }
  const p = new THREE.Vector3();
  for (let i = 0; i < pos.length; i += 3) settle(f, p.fromArray(pos, i)).toArray(pos, i);
  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  geo.setIndex(index);
  return geo;
}
