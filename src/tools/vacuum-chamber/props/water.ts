import * as THREE from 'three';
import { ROOM_C, lerp, smoothstep, stepWater, waterVapour, type WaterState } from '../logic';
import { GRAVITY, disposeTree, noise3, tumbler, type Make } from './parts';

const H = 0.44;
const LEVEL = 0.3;
const FLOOR = 0.037;
/** Inside radius of the glass at a height. */
const inner = (y: number) => 0.17 + 0.035 * (y / H) - 0.013;
const RINGS = 14;

export const make: Make = (ctx) => {
  const { rand } = ctx;
  const root = new THREE.Group();
  const glass = tumbler(0.17, 0.205, H);

  const prof = [new THREE.Vector2(0, FLOOR), new THREE.Vector2(inner(FLOOR), FLOOR)];
  for (let i = 1; i <= 6; i++) {
    const y = lerp(FLOOR, LEVEL, i / 6);
    prof.push(new THREE.Vector2(inner(y), y));
  }
  for (let i = 1; i <= RINGS; i++) prof.push(new THREE.Vector2(inner(LEVEL) * (1 - i / RINGS), LEVEL));
  const geo = new THREE.LatheGeometry(prof, 72);
  const mat = new THREE.MeshPhysicalMaterial({
    color: 0xffffff,
    roughness: 0.02,
    transmission: 1,
    thickness: 0.16,
    ior: 1.33,
    attenuationColor: new THREE.Color(0xb9e8fb),
    attenuationDistance: 1.1,
    envMapIntensity: 1.5,
  });
  const water = new THREE.Mesh(geo, mat);
  water.userData.noAO = true;
  // Its seam at the back, out of sight.
  water.rotation.y = Math.PI;
  water.receiveShadow = true;
  const pos = geo.attributes.position as THREE.BufferAttribute;
  const P = prof.length;
  const top: number[] = [];
  for (let i = 0; i < pos.count; i++) if (i % P >= P - RINGS - 1) top.push(i);

  // Bubbles are drawn solid, so the water bends them like everything else behind its surface.
  const N = ctx.high ? 90 : 56;
  const bubbles = new THREE.InstancedMesh(new THREE.SphereGeometry(1, 14, 10), new THREE.MeshPhysicalMaterial({ color: 0xe4f4fb, roughness: 0.08, clearcoat: 1, envMapIntensity: 1.6 }), N);
  const splash = new THREE.InstancedMesh(new THREE.SphereGeometry(1, 10, 8), new THREE.MeshPhysicalMaterial({ color: 0xbfe2ee, roughness: 0.05, clearcoat: 1, envMapIntensity: 1.5 }), 26);
  for (const m of [bubbles, splash]) {
    m.frustumCulled = false;
    m.userData.noAO = true;
  }
  const none = new THREE.Matrix4().makeScale(0, 0, 0);
  const b = Array.from({ length: N }, () => ({ on: false, x: 0, y: 0, z: 0, r: 0, sway: 0 }));
  const d = Array.from({ length: splash.count }, () => ({ on: false, p: new THREE.Vector3(), v: new THREE.Vector3(), r: 0 }));
  root.add(glass, water, bubbles, splash);

  let w: WaterState = { c: ROOM_C, ice: 0, boil: 0 };
  let t = 0;
  let boiled = false;
  let shown = -1;
  const m4 = new THREE.Matrix4();
  const q = new THREE.Quaternion();
  const v3 = new THREE.Vector3();
  const s3 = new THREE.Vector3();

  const step = (dt: number) => {
    for (let i = 0; i < N; i++) {
      const o = b[i];
      if (!o.on && rand() < w.boil * dt * 3.2) {
        const a = rand() * 6.283;
        const y = rand() < 0.75 ? FLOOR + 0.008 : lerp(FLOOR, LEVEL * 0.7, rand());
        const r = inner(y) * (y > FLOOR + 0.02 ? 0.9 : Math.sqrt(rand()) * 0.9);
        Object.assign(o, { on: true, x: Math.cos(a) * r, y, z: Math.sin(a) * r, r: 0.004, sway: rand() * 6 });
      }
      if (o.on) {
        // Thin air above means each bubble grows enormously on its way up.
        o.r = Math.min(0.024, o.r + dt * 0.042 * (0.5 + (i % 5) * 0.2));
        o.y += dt * (0.16 + o.r * 14) * (1 - 0.9 * w.ice);
        o.x += Math.sin(t * 9 + o.sway) * dt * 0.05;
        const keep = (inner(o.y) - o.r) / Math.max(1e-3, Math.hypot(o.x, o.z));
        if (keep < 1) {
          o.x *= keep;
          o.z *= keep;
        }
        if (o.y > LEVEL - o.r * 0.3) {
          o.on = false;
          const drop = d.find((x) => !x.on);
          if (drop && rand() < 0.5 * w.boil) {
            drop.on = true;
            drop.p.set(o.x, LEVEL, o.z);
            drop.v.set((rand() - 0.5) * 0.5, 0.9 + rand() * 1.5, (rand() - 0.5) * 0.5);
            drop.r = 0.004 + rand() * 0.007;
          }
        }
      }
      bubbles.setMatrixAt(i, o.on ? m4.compose(v3.set(o.x, o.y, o.z), q, s3.setScalar(o.r * lerp(1, 0.4, w.ice))) : none);
    }
    bubbles.instanceMatrix.needsUpdate = true;
    d.forEach((o, i) => {
      if (o.on) {
        o.v.y += GRAVITY * 0.5 * dt;
        o.p.addScaledVector(o.v, dt);
        const r = Math.hypot(o.p.x, o.p.z);
        const lim = inner(o.p.y) - 0.01;
        if (r > lim && o.p.y < H) {
          o.p.x *= lim / r;
          o.p.z *= lim / r;
        }
        if (o.p.y < LEVEL - 0.01) o.on = false;
      }
      splash.setMatrixAt(i, o.on ? m4.compose(o.p, q, s3.setScalar(o.r)) : none);
    });
    splash.instanceMatrix.needsUpdate = true;
  };

  /** The surface heaves while it boils, then freezes as it is: rough, with a hump where the ice pushed up. */
  const surface = () => {
    for (const i of top) {
      const x = pos.getX(i);
      const z = pos.getZ(i);
      const r = Math.hypot(x, z) / inner(LEVEL);
      const wave = (noise3(x * 17 + 3, t * 5, z * 17) * 0.6 + noise3(x * 34, t * 8, z * 34 + 5) * 0.4) * 0.02 * w.boil;
      const ice = w.ice * (0.02 * (1 - r * r) + 0.011 * noise3(x * 24 + 8, 2, z * 24) + 0.005 * noise3(x * 60, 4, z * 60));
      pos.setY(i, LEVEL + wave + ice);
    }
    pos.needsUpdate = true;
    geo.computeVertexNormals();
  };
  step(0);

  return {
    root,
    update(dt, kPa) {
      t += dt;
      w = stepWater(w, kPa, dt);
      if (w.boil > 0.05) boiled = true;
      const busy = w.boil > 0.001 || b.some((o) => o.on) || d.some((o) => o.on);
      if (busy || shown !== w.ice) {
        step(dt);
        surface();
      }
      if (shown !== w.ice) {
        shown = w.ice;
        const f = smoothstep(0, 1, w.ice);
        mat.roughness = lerp(0.02, 0.36, f);
        mat.transmission = lerp(1, 0.8, f);
        mat.ior = lerp(1.33, 1.31, f);
        mat.attenuationColor.set(0xb9e8fb).lerp(new THREE.Color(0xe6f6ff), f);
      }
      bubbles.visible = splash.visible = busy;
    },
    size: () => 1 + 0.12 * w.boil + 0.09 * w.ice,
    reading: () => ({ kind: 'temp', value: w.c }),
    top: () => H,
    happened: () => boiled,
    vapour: () => waterVapour(w),
    get boiling() {
      return w.boil;
    },
    dispose: () => disposeTree(root),
  };
};
