import * as THREE from 'three';
import { SLIME, clamp, lerp, smoothstep, stepSponge } from '../logic';
import * as sfx from '../sfx';
import { Rings, clearMaterial, disposeTree, glassy, noise3, tumbler, type Make } from './parts';

const H = 0.3;
const FLOOR = 0.037;
/** Inside of the glass, and how deep the slime is to begin with. */
const A = 0.184;
const DEPTH = 0.125;

/** Height of a dome standing on a ring of radius A that holds this much. */
function domeHeight(volume: number): number {
  let h = 0.05;
  for (let i = 0; i < 12; i++) h -= ((Math.PI * h * (3 * A * A + h * h)) / 6 - volume) / ((Math.PI * (A * A + h * h)) / 2);
  return Math.max(0.004, h);
}

/** Slime with air kneaded into it: it climbs out of its glass, blows bubbles, and falls back clear. */
export const make: Make = (ctx) => {
  const { rand } = ctx;
  const root = new THREE.Group();
  const mat = new THREE.MeshPhysicalMaterial({
    color: 0x7cf05a,
    roughness: 0.3,
    transmission: 0.1,
    thickness: 0.3,
    ior: 1.4,
    attenuationColor: new THREE.Color(0x3fd21e),
    emissive: 0x2c9a12,
    emissiveIntensity: 0,
    attenuationDistance: 0.3,
    clearcoat: 1,
    clearcoatRoughness: 0.06,
  });
  const cloudy = new THREE.Color(0x7cf05a);
  const pure = new THREE.Color(0xb6ff9c);
  const body = new Rings(72, 48, mat);
  const bubbles = glassy(new THREE.InstancedMesh(new THREE.SphereGeometry(1, 24, 16), clearMaterial({ tint: 0x7df04e, face: 0.16, edge: 0.9, env: 1.6 }), ctx.high ? 44 : 30), 4);
  bubbles.frustumCulled = false;
  bubbles.visible = false;
  root.add(tumbler(A + 0.012, A + 0.016, H), body.mesh, bubbles);
  const list = Array.from({ length: bubbles.count }, () => ({ a: rand() * 6.283, k: 0, r: 0, t: 2 + rand(), v: 1 }));

  let s = { size: 1, gas: 1 };
  let peak = 1;
  let t = 0;
  /** How lively it is now, 0–1. */
  let live = 0;
  let drawn = 0;
  let high = FLOOR + DEPTH;
  // The dome: where it stands, its radius, its middle and the angle at which it meets the glass.
  let ring = 0;
  let R = 1;
  let mid = 0;
  let edge = 1;

  const measure = () => {
    const full = DEPTH * s.size;
    const room = H - FLOOR - 0.004;
    ring = FLOOR + Math.min(full, room);
    const h = domeHeight(Math.PI * A * A * Math.max(0, full - room) + 0.0006);
    R = (A * A + h * h) / (2 * h);
    mid = ring + h - R;
    edge = h > R ? Math.PI - Math.asin(Math.min(1, A / R)) : Math.asin(Math.min(1, A / R));
    high = ring + h;
  };
  const surface = (k: number, cx: number, cz: number, out: THREE.Vector3) => {
    const a = edge * k;
    const x = Math.sin(a) * cx;
    const z = Math.sin(a) * cz;
    const puffed = smoothstep(1.9, 3.4, s.size);
    // Lumps that heave as bubbles come up under them; none where it meets the glass.
    const lump = (noise3(x * 2.6 + 2, Math.cos(a) * 2.6 - t * 0.9, z * 2.6) * 0.1 + noise3(x * 5.5, Math.cos(a) * 5.5 - t * 1.4, z * 5.5 + 4) * 0.05) * (0.15 + puffed) * smoothstep(1, 0.75, k) * (0.3 + 0.7 * live);
    const r = Math.min(R, 0.5) * lump;
    out.set(cx * (Math.sin(a) * R + Math.sin(a) * r), mid + Math.cos(a) * R + Math.max(-0.4, Math.cos(a)) * r, cz * (Math.sin(a) * R + Math.sin(a) * r));
  };

  const draw = () => {
    measure();
    body.shape((k, cx, cz, out) => {
      if (k <= 0.68) surface(k / 0.68, cx, cz, out);
      else if (k <= 0.92) out.set(cx * A, lerp(ring, FLOOR, (k - 0.68) / 0.24), cz * A);
      else out.set((cx * A * (1 - k)) / 0.08, FLOOR, (cz * A * (1 - k)) / 0.08);
    });
    // Without its bubbles it is clear.
    const clear = clamp((1 - s.gas) * 1.1) * smoothstep(2.6, 1, s.size);
    mat.transmission = lerp(0.1, 1, clear);
    mat.roughness = lerp(0.3, 0.05, clear);
    mat.attenuationDistance = lerp(0.3, 1.5, clear);
    mat.color.lerpColors(cloudy, pure, clear);
    mat.emissiveIntensity = 0.3 * clear;
    // Once it is clear, it must not hide or darken what is behind it.
    body.mesh.userData.noAO = clear > 0.4;
  };
  draw();
  const m4 = new THREE.Matrix4();
  const q = new THREE.Quaternion();
  const v3 = new THREE.Vector3();
  const s3 = new THREE.Vector3();

  return {
    root,
    update(dt, kPa) {
      t += dt;
      const was = s;
      s = stepSponge(s, kPa, dt, SLIME);
      peak = Math.max(peak, s.size);
      const want = s.size > 1.25 ? clamp((Math.abs(s.size - was.size) / Math.max(dt, 1e-4)) * 1.2 + (was.gas - s.gas) * 500) : 0;
      live += (want - live) * (1 - Math.exp(-dt * 4));
      let pops = 0;
      list.forEach((o) => {
        o.t += dt * o.v;
        if (o.t >= 1 && o.r) {
          o.r = 0;
          pops++;
        }
        if (o.t > 1.1 && live > 0.12 && rand() < dt * 5 * live) {
          o.t = 0;
          o.v = 0.9 + rand() * 1.4;
          o.a = rand() * 6.283;
          o.k = Math.sqrt(rand()) * 0.8;
          o.r = (0.014 + 0.05 * rand() ** 2) * smoothstep(1, 3, s.size);
        }
      });
      if (pops && rand() < 0.35) sfx.pop('bubble', kPa * 0.2);
    },
    draw() {
      if (Math.abs(s.size - drawn) > 0.0008 || live > 0.01) {
        drawn = s.size;
        draw();
      }
      bubbles.visible = list.some((o) => o.r > 0 && o.t < 1);
      if (!bubbles.visible) return;
      list.forEach((o, i) => {
        surface(o.k, Math.cos(o.a), Math.sin(o.a), v3);
        bubbles.setMatrixAt(i, m4.compose(v3, q, s3.setScalar(o.t < 1 ? o.r * Math.sqrt(Math.max(0, o.t)) : 0)));
      });
      bubbles.instanceMatrix.needsUpdate = true;
    },
    size: () => s.size,
    reading: () => ({ kind: 'size', value: s.size }),
    top: () => Math.max(H, high),
    happened: () => peak > 1.5,
    get boiling() {
      return live * 0.45;
    },
    dispose: () => disposeTree(root),
  };
};
