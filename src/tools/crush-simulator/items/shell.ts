// Thin closed shells (an egg, a bulb, a money box) broken into curved patches with jagged edges. The patches are cut
// from the very surface you see while it is whole, so nothing changes shape at the moment it breaks.
import * as THREE from 'three';
import { mergeVertices } from 'three/addons/utils/BufferGeometryUtils.js';
import type { Fragment, Rand } from '../fracture';

export interface Patches {
  /** The unbroken outside. */
  whole: THREE.BufferGeometry;
  frags: Fragment[];
  /** Each patch's own shape: material 0 outside, 1 inside and along the broken edge. */
  geo: Map<Fragment, THREE.BufferGeometry>;
}

/** A shell that is a ball pushed into shape. */
export function patchShell(o: {
  /** The surface in the direction `d` from the middle. */
  surface: (d: THREE.Vector3) => THREE.Vector3;
  patches: number;
  /** Fineness of the surface. */
  detail: number;
  wall: number;
  rand: Rand;
  /** Small patches gather around this direction (where the press touches). */
  impact?: THREE.Vector3;
  /** Leaves the shell open in these directions (a bulb's neck). */
  open?: (d: THREE.Vector3) => boolean;
}): Patches {
  const ball = new THREE.IcosahedronGeometry(1, o.detail);
  ball.deleteAttribute('normal');
  ball.deleteAttribute('uv');
  const whole = mergeVertices(ball, 1e-4);
  ball.dispose();
  const dirs = corners(whole).map((d) => d.normalize());
  const seeds = Array.from({ length: o.patches }, (_, i) => {
    const d = new THREE.Vector3(o.rand() * 2 - 1, o.rand() * 2 - 1, o.rand() * 2 - 1).normalize();
    return o.impact && i % 3 === 0 ? d.multiplyScalar(0.55).add(o.impact).normalize() : d;
  });
  if (o.open) {
    const open = dirs.map(o.open);
    const all = whole.index!.array;
    const kept: number[] = [];
    for (let f = 0; f < all.length; f += 3) if (!(open[all[f]] && open[all[f + 1]] && open[all[f + 2]])) kept.push(all[f], all[f + 1], all[f + 2]);
    whole.setIndex(kept);
  }
  return cut(whole, dirs, {
    seeds,
    // Smooth noise on the distance makes the cracks wander.
    near: (s, m, i) => s.dot(m) + 0.022 * Math.sin(m.x * 13 + i * 2.1) * Math.sin(m.y * 11 + i * 1.3) + 0.012 * Math.sin(m.z * 29 + i * 4.7),
    tidy: (d) => d.normalize(),
    surface: o.surface,
    inner: (p, n) => p.addScaledVector(n, -o.wall),
  });
}

/** A shell of any shape: `whole` is its closed indexed mesh, broken around `seeds`. */
export function patchMesh(
  whole: THREE.BufferGeometry,
  o: {
    seeds: THREE.Vector3[];
    /** Puts a point that has strayed a little back on the surface. */
    settle: (p: THREE.Vector3) => THREE.Vector3;
    normal: (p: THREE.Vector3) => THREE.Vector3;
    inner: (p: THREE.Vector3, n: THREE.Vector3) => THREE.Vector3;
  },
): Patches {
  return cut(whole, corners(whole), {
    seeds: o.seeds,
    near: (s, m, i) => -s.distanceTo(m) + 0.008 * Math.sin(m.x * 47 + i * 2.1) * Math.sin(m.y * 41 + i * 1.3) + 0.004 * Math.sin(m.z * 97 + m.x * 60 + i * 4.7),
    tidy: (p) => p,
    surface: o.settle,
    normal: o.normal,
    inner: o.inner,
  });
}

const corners = (g: THREE.BufferGeometry) => {
  const pos = g.attributes.position as THREE.BufferAttribute;
  return Array.from({ length: pos.count }, (_, i) => new THREE.Vector3().fromBufferAttribute(pos, i));
};

/** Shares the faces of `whole` out among the seeds. `dirs` says where each corner is, in the terms `surface` takes. */
function cut(
  whole: THREE.BufferGeometry,
  dirs: THREE.Vector3[],
  o: {
    seeds: THREE.Vector3[];
    near: (seed: THREE.Vector3, at: THREE.Vector3, i: number) => number;
    tidy: (d: THREE.Vector3) => THREE.Vector3;
    surface: (d: THREE.Vector3) => THREE.Vector3;
    normal?: (p: THREE.Vector3) => THREE.Vector3;
    inner: (p: THREE.Vector3, n: THREE.Vector3) => THREE.Vector3;
  },
): Patches {
  const pos = whole.attributes.position as THREE.BufferAttribute;
  const idx = whole.index!.array;
  const faces: number[][] = o.seeds.map(() => []);
  const mid = new THREE.Vector3();
  for (let f = 0; f < idx.length; f += 3) {
    o.tidy(mid.copy(dirs[idx[f]]).add(dirs[idx[f + 1]]).add(dirs[idx[f + 2]]).divideScalar(3));
    let best = 0;
    let most = -Infinity;
    o.seeds.forEach((s, i) => {
      const d = o.near(s, mid, i);
      if (d > most) {
        most = d;
        best = i;
      }
    });
    faces[best].push(f);
  }

  // The cracks follow triangle edges, which makes a saw-tooth line: pull each crack's corners towards their neighbours
  // along it until it runs smooth. Both sides share the corners, so the patches still fit.
  const owner = new Map<string, number>();
  const along = new Map<number, number[]>();
  faces.forEach((list, patch) => {
    for (const f of list)
      for (let k = 0; k < 3; k++) {
        const a = idx[f + k];
        const b = idx[f + ((k + 1) % 3)];
        const key = a < b ? `${a}:${b}` : `${b}:${a}`;
        const other = owner.get(key);
        if (other === undefined) owner.set(key, patch);
        else if (other !== patch) {
          along.set(a, [...(along.get(a) ?? []), b]);
          along.set(b, [...(along.get(b) ?? []), a]);
        }
      }
  });
  for (let pass = 0; pass < 4; pass++) {
    const moved = [...along].map(([i, near]) => o.tidy(near.reduce((sum, j) => sum.addScaledVector(dirs[j], 1 / near.length), dirs[i].clone()).multiplyScalar(0.5)));
    [...along.keys()].forEach((i, k) => dirs[i].copy(moved[k]));
  }
  const outer = dirs.map((d) => o.surface(d.clone()));
  outer.forEach((p, i) => pos.setXYZ(i, p.x, p.y, p.z));
  let normals: THREE.Vector3[];
  if (o.normal) {
    normals = outer.map(o.normal);
    whole.setAttribute('normal', new THREE.Float32BufferAttribute(normals.flatMap((v) => [v.x, v.y, v.z]), 3));
  } else {
    whole.computeVertexNormals();
    const nor = whole.attributes.normal as THREE.BufferAttribute;
    // A corner with no area round it has no normal, and a zero one would draw as garbage.
    normals = dirs.map((d, i) => {
      const v = new THREE.Vector3().fromBufferAttribute(nor, i);
      return v.lengthSq() > 0.5 ? v : d.clone();
    });
  }
  const inner = outer.map((p, i) => o.inner(p.clone(), normals[i]));

  const frags: Fragment[] = [];
  const geo = new Map<Fragment, THREE.BufferGeometry>();
  for (const list of faces) {
    if (!list.length) continue;
    const used = [...new Set(list.flatMap((f) => [idx[f], idx[f + 1], idx[f + 2]]))];
    const points = used.flatMap((i) => [outer[i].clone(), inner[i].clone()]);
    const center = points.reduce((a, p) => a.add(p), new THREE.Vector3()).divideScalar(points.length);
    const p: number[] = [];
    const nn: number[] = [];
    const put = (v: THREE.Vector3, m: THREE.Vector3, sign = 1) => {
      p.push(v.x - center.x, v.y - center.y, v.z - center.z);
      nn.push(m.x * sign, m.y * sign, m.z * sign);
    };
    const edges = new Map<string, [number, number]>();
    for (const f of list) {
      const t = [idx[f], idx[f + 1], idx[f + 2]];
      for (const i of t) put(outer[i], normals[i]);
      t.forEach((a, k) => {
        const b = t[(k + 1) % 3];
        // An edge two faces of this patch share runs both ways and cancels out; what is left is the crack.
        if (!edges.delete(`${b}:${a}`)) edges.set(`${a}:${b}`, [a, b]);
      });
    }
    const outside = p.length / 3;
    for (const f of list) for (const i of [idx[f], idx[f + 2], idx[f + 1]]) put(inner[i], normals[i], -1);
    for (const [a, b] of edges.values()) {
      const m = outer[b].clone().sub(outer[a]).cross(normals[a]).normalize();
      for (const v of [outer[a], inner[a], outer[b], outer[b], inner[a], inner[b]]) put(v, m);
    }
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3));
    g.setAttribute('normal', new THREE.Float32BufferAttribute(nn, 3));
    g.addGroup(0, outside, 0);
    g.addGroup(outside, p.length / 3 - outside, 1);
    const frag: Fragment = { points: points.map((v) => v.sub(center)), center, volume: 1 };
    frags.push(frag);
    geo.set(frag, g);
  }
  return { whole, frags, geo };
}
