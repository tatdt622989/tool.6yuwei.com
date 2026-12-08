import * as THREE from 'three';
import { COFFEE, COFFEE_C, clamp, lerp, smoothstep, stepWater, waterVapour, type WaterState } from '../logic';
import { GRAVITY, Haze, Rings, clearMaterial, disposeTree, glassy, noise3, tumbler, type Make } from './parts';

const H = 0.38;
const LEVEL = 0.25;
const FLOOR = 0.037;
const R0 = 0.168;
const R1 = 0.182;
const inner = (y: number) => R0 + (R1 - R0) * (y / H) - 0.013;

/** Hot coffee in a glass mug: it boils long before water does, and the boiling takes all its heat away. */
export const make: Make = (ctx) => {
  const { rand } = ctx;
  const root = new THREE.Group();
  const ear = new THREE.CatmullRomCurve3([[R0 - 0.004, 0.31], [0.25, 0.32], [0.3, 0.25], [0.28, 0.15], [0.22, 0.09], [R0 - 0.004, 0.085]].map(([x, y]) => new THREE.Vector3(x, y, 0)));
  const handle = glassy(new THREE.Mesh(new THREE.TubeGeometry(ear, 48, 0.019, 16), clearMaterial({ face: 0.16, edge: 0.85, env: 1.4 })), 3);
  // Turned a little to the front, so the handle shows from every side.
  handle.rotation.y = -0.35;

  const mat = new THREE.MeshPhysicalMaterial({ roughness: 0.14, clearcoat: 1, clearcoatRoughness: 0.03, vertexColors: true });
  const body = new Rings(72, 30, mat);
  const count = body.mesh.geometry.attributes.position.count;
  const tint = new THREE.Float32BufferAttribute(new Float32Array(count * 3), 3);
  body.mesh.geometry.setAttribute('color', tint);
  const dark = new THREE.Color(0x260d03);
  const crema = new THREE.Color(0x9a5a22);
  const pale = new THREE.Color(0xa87442);
  const foam = new THREE.Color(0xb07a44);
  const frosted = new THREE.Color(0x4a2c1b);
  const rime = new THREE.Color(0xb9aaa0);
  const froth = new THREE.InstancedMesh(new THREE.SphereGeometry(1, 12, 8), new THREE.MeshPhysicalMaterial({ roughness: 0.3, clearcoat: 0.8, clearcoatRoughness: 0.15 }), ctx.high ? 460 : 280);
  const drops = new THREE.InstancedMesh(new THREE.SphereGeometry(1, 10, 8), new THREE.MeshPhysicalMaterial({ color: 0x3a1806, roughness: 0.1, clearcoat: 1 }), 90);
  for (const m of [froth, drops]) {
    m.frustumCulled = false;
    m.castShadow = true;
    m.visible = false;
  }
  const blobs = Array.from({ length: froth.count }, (_, i) => {
    froth.setColorAt(i, new THREE.Color(0x4a2208).lerp(foam, rand() * 0.8));
    return { a: rand() * 6.283, r: Math.sqrt(rand()), s: 0.005 + 0.014 * rand() ** 2, t: rand() };
  });
  const spit = Array.from({ length: drops.count }, () => ({ state: 0, p: new THREE.Vector3(), v: new THREE.Vector3(), r: 0 }));
  const steam = new Haze(rand, 0xe6ebf0, 26);
  root.add(tumbler(R0, R1, H), handle, body.mesh, froth, drops, steam.mesh);

  let w: WaterState = { c: COFFEE_C, ice: 0, boil: 0 };
  /** How high the froth stands, 0–1. */
  let rise = 0;
  let t = 0;
  let boiled = false;
  let moved = true;
  /** Drops still to throw out. */
  let owed = 0;
  const mouth = new THREE.Vector3(0, LEVEL + 0.01, 0);
  const m4 = new THREE.Matrix4();
  const q = new THREE.Quaternion();
  const v3 = new THREE.Vector3();
  const s3 = new THREE.Vector3();
  const c3 = new THREE.Color();

  const level = (x: number, z: number) => LEVEL + rise * (0.075 + 0.045 * noise3(x * 14 + 3, t * 5, z * 14) + 0.02 * noise3(x * 30, t * 8, z * 30));
  /** Frozen: a rough top with a hump where the ice pushed up. */
  const ice = (x: number, z: number, r: number) => w.ice * (0.022 * (1 - r * r) + 0.011 * noise3(x * 24 + 8, 2, z * 24) + 0.005 * noise3(x * 60, 4, z * 60));

  const draw = () => {
    const frost = smoothstep(0, 1, w.ice);
    let i = 0;
    body.shape((k, cx, cz, out) => {
      if (k <= 0.5) {
        const r = k * 2;
        const R = inner(LEVEL) * r;
        const y = level(cx * R, cz * R) + ice(cx * R, cz * R, r);
        out.set(cx * (R + r * (inner(y) - inner(LEVEL))), y, cz * (R + r * (inner(y) - inner(LEVEL))));
        c3.lerpColors(crema, dark, 0.35 * noise3(cx * R * 22, 1, cz * R * 22) + 0.2).lerp(pale, 0.5 * rise);
      } else if (k <= 0.9) {
        const e = inner(LEVEL);
        const y = lerp(level(cx * e, cz * e) + ice(cx * e, cz * e, 1), FLOOR, (k - 0.5) / 0.4);
        out.set(cx * inner(y), y, cz * inner(y));
        // A band of crema, which climbs the glass as it boils.
        c3.lerpColors(dark, crema, smoothstep(LEVEL - 0.03, LEVEL + 0.005, y)).lerp(pale, 0.6 * rise * smoothstep(LEVEL - 0.06, LEVEL + 0.04, y));
      } else {
        const r = inner(FLOOR) * (1 - k) * 10;
        out.set(cx * r, FLOOR, cz * r);
        c3.copy(dark);
      }
      c3.lerp(frosted, 0.78 * frost);
      // Rime in patches over the top, thinning down the side.
      if (frost) c3.lerp(rime, frost * smoothstep(-0.25, 0.75, noise3(out.x * 26 + 4, out.y * 12, out.z * 26) + 0.5 * noise3(out.x * 70, out.y * 30, out.z * 70 + 2)) * (k <= 0.5 ? 0.85 : 0.6 * smoothstep(0.12, LEVEL, out.y)));
      tint.setXYZ(i++, c3.r, c3.g, c3.b);
    });
    tint.needsUpdate = true;
    mat.roughness = lerp(0.14, 0.5, frost);
    mat.clearcoat = lerp(1, 0.7, frost);
    mat.clearcoatRoughness = lerp(0.03, 0.16, frost);
  };
  draw();

  return {
    root,
    update(dt, kPa) {
      t += dt;
      const was = w.ice;
      w = stepWater(w, kPa, dt, COFFEE);
      if (w.boil > 0.05) boiled = true;
      const r0 = rise;
      rise += (w.boil - rise) * (1 - Math.exp(-dt / (w.boil > rise ? 0.4 : 0.25)));
      if (rise < 0.002) rise = 0;
      if (rise || r0 || was !== w.ice) moved = true;

      froth.visible = rise > 0.02;
      if (froth.visible) {
        blobs.forEach((o, i) => {
          o.t += dt * (0.8 + (i % 7) * 0.25);
          if (o.t > 1) {
            o.t -= 1;
            o.a = rand() * 6.283;
            o.r = Math.sqrt(rand());
          }
          const R = inner(LEVEL) * o.r * 0.97;
          v3.set(Math.cos(o.a) * R, 0, Math.sin(o.a) * R);
          v3.y = level(v3.x, v3.z);
          froth.setMatrixAt(i, m4.compose(v3, q, s3.setScalar(o.s * rise * Math.sin(Math.PI * o.t) ** 0.5)));
        });
        froth.instanceMatrix.needsUpdate = true;
      }

      owed = w.boil > 0.25 ? Math.min(2, owed + 22 * w.boil * dt) : 0;
      for (let i = 0; i < spit.length; i++) {
        const o = spit[i];
        if (o.state === 0 && owed >= 1) {
          owed -= 1;
          const a = rand() * 6.283;
          o.state = 1;
          o.p.set(Math.cos(a) * 0.09, LEVEL + 0.06, Math.sin(a) * 0.09);
          o.v.set(Math.cos(a) * rand() * 0.9, 1.6 + rand() * 1.9, Math.sin(a) * rand() * 0.9);
          o.r = 0.004 + rand() * 0.007;
        }
        if (o.state === 1) {
          o.v.y += GRAVITY * 0.6 * dt;
          o.p.addScaledVector(o.v, dt);
          const r = Math.hypot(o.p.x, o.p.z);
          if (o.p.y < H && r < R1 + 0.01) {
            // Still inside the mug.
            const lim = (inner(o.p.y) - 0.01) / Math.max(r, 1e-3);
            if (lim < 1) {
              o.p.x *= lim;
              o.p.z *= lim;
            }
            if (o.p.y < LEVEL) o.state = 0;
          } else if (o.p.y < 0.002) {
            o.p.y = 0.002;
            o.state = 2;
          }
        }
        // Where one lands on the plate it stays, as a flat drop.
        const flat = o.state === 2;
        drops.setMatrixAt(i, m4.compose(o.p, q, o.state ? s3.set(o.r * (flat ? 1.7 : 1), o.r * (flat ? 0.35 : 1), o.r * (flat ? 1.7 : 1)) : s3.setScalar(0)));
      }
      drops.visible = boiled;
      drops.instanceMatrix.needsUpdate = true;

      // Steam is fog in cool air: less air, less to see, and none off cold coffee.
      const hot = clamp((w.c - 35) / 45) * clamp(kPa / 60);
      steam.emit(dt, 9 * hot, mouth, 0.16, 0.1, 0.2 * hot, 1.7);
      steam.update(dt, (p, age, v, i) => v.set(0.06 * Math.sin(t * 1.3 + i + p.y * 7), 0.3, 0.05 * Math.cos(t * 1.1 + i * 2 + age * 3)));
    },
    draw() {
      if (moved) draw();
      moved = false;
    },
    size: () => 1 + 0.35 * rise + 0.09 * w.ice,
    reading: () => ({ kind: 'temp', value: w.c }),
    top: () => H,
    happened: () => boiled,
    vapour: () => 0.4 * waterVapour(w),
    get boiling() {
      return w.boil;
    },
    dispose: () => disposeTree(root),
  };
};
