import * as THREE from 'three';
import { clamp, gloveSize, lerp, smoothstep } from '../logic';
import * as sfx from '../sfx';
import { disposeTree, noise3, tumbler, type Make } from './parts';

/** The jar the glove is pulled over: its height and radius. */
const JAR_H = 0.4;
const JAR_R = 0.13;

type V = [number, number];
/** Fingers of the full glove: knuckle, tip and thickness. The thumb comes last. */
const FINGERS: { a: V; b: V; r: number }[] = [
  { a: [0.112, 0.31], b: [0.165, 0.455], r: 0.043 },
  { a: [0.042, 0.33], b: [0.062, 0.535], r: 0.048 },
  { a: [-0.034, 0.33], b: [-0.042, 0.56], r: 0.05 },
  { a: [-0.108, 0.315], b: [-0.142, 0.515], r: 0.048 },
  { a: [-0.11, 0.17], b: [-0.275, 0.305], r: 0.052 },
];

/** Distance from a point to a rod between two points in the plane of the hand. */
function rod(x: number, y: number, z: number, a: V, b: V, r: number): number {
  const dx = b[0] - a[0];
  const dy = b[1] - a[1];
  const t = clamp(((x - a[0]) * dx + (y - a[1]) * dy) / (dx * dx + dy * dy));
  return Math.hypot(x - a[0] - dx * t, y - a[1] - dy * t, z) - r;
}
const blend = (a: number, b: number, k: number) => {
  const h = clamp(0.5 + (0.5 * (b - a)) / k);
  return lerp(b, a, h) - k * h * (1 - h);
};

/** Distance to the skin of a full glove standing up from y = 0. */
function hand(x: number, y: number, z: number): number {
  let palm = rod(x, y, z, [0, -0.05], [0, 0.1], 0.118);
  palm = blend(palm, rod(x, y, z * 1.1, [-0.062, 0.17], [-0.078, 0.29], 0.088), 0.06);
  palm = blend(palm, rod(x, y, z * 1.05, [0, 0.14], [0.002, 0.3], 0.096), 0.06);
  palm = blend(palm, rod(x, y, z * 1.1, [0.06, 0.17], [0.076, 0.28], 0.084), 0.06);
  let f = 1;
  for (const o of FINGERS) f = blend(f, rod(x, y, z, o.a, o.b, o.r), 0.008);
  return Math.max(blend(palm, f, 0.03), -y);
}

/** The glove as one smooth skin: a grid of cubes, and a point in every cube the surface passes through. */
function skin(cell: number): THREE.BufferGeometry {
  const lo = [-0.36, -2 * cell, -0.16];
  const n = [0.6, 0.64, 0.32].map((v) => Math.ceil(v / cell) + 2);
  const [nx, ny, nz] = n;
  const id = (i: number, j: number, k: number) => i + nx * (j + ny * k);
  const d = new Float32Array(nx * ny * nz);
  for (let k = 0; k < nz; k++) for (let j = 0; j < ny; j++) for (let i = 0; i < nx; i++) d[id(i, j, k)] = hand(lo[0] + i * cell, lo[1] + j * cell, lo[2] + k * cell);
  const point = new Int32Array(d.length).fill(-1);
  const pos: number[] = [];
  const idx: number[] = [];
  for (let k = 0; k < nz - 1; k++)
    for (let j = 0; j < ny - 1; j++)
      for (let i = 0; i < nx - 1; i++) {
        const sum = [0, 0, 0];
        let cuts = 0;
        // Where the surface crosses each of the cube's twelve edges.
        for (let axis = 0; axis < 3; axis++)
          for (let c = 0; c < 4; c++) {
            const o = [0, 0, 0];
            o[(axis + 1) % 3] = c & 1;
            o[(axis + 2) % 3] = c >> 1;
            const a = d[id(i + o[0], j + o[1], k + o[2])];
            const e = [...o];
            e[axis] = 1;
            const b = d[id(i + e[0], j + e[1], k + e[2])];
            if (a < 0 === b < 0) continue;
            o[axis] = a / (a - b);
            for (let q = 0; q < 3; q++) sum[q] += o[q];
            cuts++;
          }
        if (!cuts) continue;
        point[id(i, j, k)] = pos.length / 3;
        pos.push(lo[0] + (i + sum[0] / cuts) * cell, lo[1] + (j + sum[1] / cuts) * cell, lo[2] + (k + sum[2] / cuts) * cell);
      }
  const step = [1, nx, nx * ny];
  for (let k = 1; k < nz - 1; k++)
    for (let j = 1; j < ny - 1; j++)
      for (let i = 1; i < nx - 1; i++) {
        const at = id(i, j, k);
        for (let axis = 0; axis < 3; axis++) {
          const inA = d[at] < 0;
          if (inA === d[at + step[axis]] < 0) continue;
          const u = step[(axis + 1) % 3];
          const w = step[(axis + 2) % 3];
          const [p, q, r, s] = [point[at], point[at - u], point[at - u - w], point[at - w]];
          if (inA) idx.push(p, q, r, p, r, s);
          else idx.push(p, r, q, p, s, r);
        }
      }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  g.setIndex(idx);
  g.computeVertexNormals();
  return g;
}

/** A value on a spring: it overshoots and wobbles on its way. */
class Spring {
  v = 0;
  constructor(
    public x: number,
    private stiff: number,
    private damp: number,
  ) {}
  to(want: number, dt: number) {
    this.v += ((want - this.x) * this.stiff - this.v * this.damp) * dt;
    this.x += this.v * dt;
    return Math.abs(this.v) > 0.002 || Math.abs(want - this.x) > 0.001;
  }
}

/** A rubber glove pulled over a jar of ordinary air. Limp at first; the air in the jar has nowhere to go but the glove. */
export const make: Make = (ctx) => {
  const root = new THREE.Group();
  const geo = skin(ctx.high ? 0.0125 : 0.016);
  const limp = new THREE.Color(0x0a4aa8);
  const taut = new THREE.Color(0x2f86ee);
  const mat = new THREE.MeshPhysicalMaterial({ color: limp, roughness: 0.42, clearcoat: 0.5, clearcoatRoughness: 0.25, side: THREE.DoubleSide });
  const glove = new THREE.Mesh(geo, mat);
  glove.castShadow = glove.receiveShadow = true;
  glove.frustumCulled = false;
  glove.position.y = JAR_H - 0.012;
  // The cuff, stretched over the rim and down the outside. Limp, the glove's wrist sags shut across the mouth.
  const cuff = new THREE.Mesh(
    new THREE.LatheGeometry([[0, -0.022], [0.04, -0.017], [0.08, -0.002], [0.104, 0.013], [JAR_R - 0.008, 0.015], [JAR_R + 0.006, 0.002], [JAR_R + 0.007, -0.07], [JAR_R + 0.012, -0.076], [JAR_R + 0.012, -0.088], [JAR_R + 0.004, -0.092]].reverse().map(([x, y]) => new THREE.Vector2(x, y)), 72),
    mat,
  );
  cuff.castShadow = cuff.receiveShadow = true;
  cuff.position.y = JAR_H;
  root.add(tumbler(JAR_R - 0.004, JAR_R, JAR_H), cuff, glove);

  // Which finger each point belongs to, how much, and where it sits along it.
  const pos = geo.attributes.position as THREE.BufferAttribute;
  const rest = Float32Array.from(pos.array);
  const bones = Array.from({ length: pos.count }, (_, i) => {
    const [x, y, z] = [rest[i * 3], rest[i * 3 + 1], rest[i * 3 + 2]];
    let f = 0;
    let best = 9;
    FINGERS.forEach((o, k) => {
      const d = rod(x, y, z, o.a, o.b, o.r);
      if (d < best) {
        best = d;
        f = k;
      }
    });
    const { a, b } = FINGERS[f];
    const len = Math.hypot(b[0] - a[0], b[1] - a[1]);
    const u: V = [(b[0] - a[0]) / len, (b[1] - a[1]) / len];
    const along = (x - a[0]) * u[0] + (y - a[1]) * u[1];
    return { f, u, a, along, side: (x - a[0]) * u[1] - (y - a[1]) * u[0], w: smoothstep(-0.02, 0.06, along) * smoothstep(0.03, 0.012, best), n: noise3(x * 13, y * 13, z * 4 + 3), m: noise3(x * 30 + 5, y * 30, z * 9) };
  });

  const rise = new Spring(0, 90, 7);
  const digits = FINGERS.map((_, i) => new Spring(0, 160 + i * 14, 9));
  const popped = FINGERS.map(() => false);
  let size = 1;
  let peak = 1;
  let moving = true;

  const draw = () => {
    const up = clamp(rise.x, -0.1, 1.15);
    const full = clamp(up);
    const fat = smoothstep(1, 9, size);
    mat.color.lerpColors(limp, taut, fat);
    // Limp, it hangs down the front of the jar, bent over the rim.
    const bend = 2.75 * (1 - up);
    const from = 0.02;
    const arc = 0.13;
    const lean = 0.115 * (1 - full);
    // To one side, so the jar under it shows.
    glove.rotation.y = -0.62 * (1 - full);
    for (let i = 0; i < pos.count; i++) {
      const o = bones[i];
      let x = rest[i * 3];
      let y = rest[i * 3 + 1];
      let z = rest[i * 3 + 2];
      // The palm: flat when empty, round when full.
      const low = smoothstep(0.1, 0, y);
      const thick = lerp(lerp(0.2, 1, full) * lerp(1, 1.22, fat), 1, low * full);
      let px = x * lerp(0.96, 1, full) * (1 + 0.1 * fat * (1 - low));
      let pz = z * thick;
      if (o.w > 0) {
        const d = clamp(digits[o.f].x, -0.1, 1.2);
        const k = clamp(d);
        const round = lerp(0.82, 1, k) * (1 + 0.2 * fat);
        const along = o.along * lerp(0.93, 1 + 0.08 * fat, k);
        // Empty fingers flop forward; while the whole hand hangs, they hang straight.
        const curl = (1 - d) * 5.5 * smoothstep(0.15, 0.7, up);
        const s = Math.max(0, along);
        const ahead = curl > 0.01 || curl < -0.01 ? Math.sin(curl * s) / curl : s;
        const out = curl > 0.01 || curl < -0.01 ? (1 - Math.cos(curl * s)) / curl : 0;
        const fz = z * lerp(0.22, 1 + 0.2 * fat, k);
        const l = Math.min(0, along) + ahead - fz * Math.sin(curl * s);
        const fx = o.a[0] * (1 + 0.1 * fat) + o.u[0] * l + o.u[1] * o.side * round;
        const fy = o.a[1] + o.u[1] * l - o.u[0] * o.side * round;
        px = lerp(px, fx, o.w);
        pz = lerp(pz, out + fz * Math.cos(curl * s), o.w);
        y = lerp(y, fy, o.w);
      }
      x = px;
      z = pz + (o.n * 0.016 + o.m * 0.006) * (1 - full) * smoothstep(0, 0.08, y);
      if (Math.abs(bend) > 0.001 && y > from) {
        const s = Math.min(1, (y - from) / arc);
        const a = bend * s;
        const r = arc / bend;
        const past = Math.max(0, y - from - arc);
        y = from + (r + -z) * Math.sin(a) + past * Math.cos(a);
        z = r - (r - z) * Math.cos(a) + past * Math.sin(a);
      }
      pos.setXYZ(i, x, y, z + lean * smoothstep(0, 0.03, rest[i * 3 + 1]));
    }
    pos.needsUpdate = true;
    geo.computeVertexNormals();
  };
  draw();

  return {
    root,
    update(dt, kPa) {
      size = gloveSize(kPa);
      peak = Math.max(peak, size);
      moving = rise.to(smoothstep(1.2, 2.7, size), dt) || moving;
      digits.forEach((d, i) => {
        // One after another, the thumb last.
        const at = 2.2 + i * 0.5;
        moving = d.to(smoothstep(at, at + 0.7, size), dt) || moving;
        if (!popped[i] && size > at + 0.4) {
          popped[i] = true;
          sfx.pop('bubble', kPa * 0.5);
        }
      });
    },
    draw() {
      if (moving) draw();
      moving = false;
    },
    size: () => size,
    reading: () => ({ kind: 'size', value: size }),
    top: () => JAR_H + 0.06 + 0.56 * clamp(rise.x),
    happened: () => peak > 2.7,
    dispose: () => disposeTree(root),
  };
};
