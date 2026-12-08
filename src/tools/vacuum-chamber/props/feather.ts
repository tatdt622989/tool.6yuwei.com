import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { P0, airLeft, clamp, lerp, smoothstep } from '../logic';
import * as sfx from '../sfx';
import { canvas, disposeTree, texture, type Make } from './parts';

/** Both start with their undersides here. */
const TOP = 0.74;
const BALL = 0.085;
/** Weaker than real, so the eye can follow a fall this short. */
const G = 4.4;
/** The feather's fastest fall in ordinary air. */
const FLOAT = 0.3;
const LEN = 0.54;

/** A white feather: a quill with hundreds of fine barbs, split here and there, and down at its foot. */
function plume(): THREE.CanvasTexture {
  const [c, g] = canvas(1024, 384);
  g.lineCap = 'round';
  const mid = (x: number) => 196 + 26 * Math.sin((x / 1024) * 2.4);
  let seed = 7;
  const rand = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  for (const side of [-1, 1]) {
    let split = 0;
    for (let x = 150; x < 1000; x += 2.2) {
      const k = (x - 150) / 850;
      if (rand() < 0.012) split = 10;
      split = Math.max(0, split - 1);
      const wide = (side < 0 ? 118 : 150) * Math.sin(Math.PI * Math.min(1, k * 0.86 + 0.14)) ** 0.62 * (1 - 0.5 * k ** 6);
      const down = k < 0.14 ? rand() * 30 : 0;
      const len = wide * (split ? 0.8 : 1) * (0.95 + rand() * 0.05);
      const shade = 168 + Math.round(rand() * 46);
      g.strokeStyle = `rgba(${shade},${shade},${Math.min(255, shade + 4)},${k < 0.14 ? 0.6 : 0.95})`;
      g.lineWidth = k < 0.14 ? 1.4 : 2.6;
      g.beginPath();
      g.moveTo(x, mid(x));
      g.quadraticCurveTo(x + len * 0.25 + down, mid(x) + side * len * 0.62, x + len * 0.72 - down + split, mid(x) + side * len);
      g.stroke();
    }
  }
  g.strokeStyle = '#efe6d2';
  for (let x = 10; x < 1000; x += 6) {
    g.lineWidth = lerp(11, 2, x / 1000);
    g.beginPath();
    g.moveTo(x, mid(x));
    g.lineTo(x + 7, mid(x + 7));
    g.stroke();
  }
  return texture(c);
}

/** A feather and a steel ball let go at the same moment, once the pump has done what it can. */
export const make: Make = (ctx) => {
  const { jar, rand } = ctx;
  const root = new THREE.Group();
  const steel = new THREE.MeshStandardMaterial({ color: 0xb9c0c7, metalness: 1, roughness: 0.3 });
  const black = new THREE.MeshStandardMaterial({ color: 0x1b1d20, roughness: 0.5, metalness: 0.3 });
  const add = (geo: THREE.BufferGeometry, mat: THREE.Material, x: number, y: number, z: number, parent: THREE.Object3D = root) => {
    const m = new THREE.Mesh(geo, mat);
    m.position.set(x, y, z);
    m.castShadow = m.receiveShadow = true;
    parent.add(m);
    return m;
  };
  // A stand with an arm and two grippers.
  const ARM = TOP + 2 * BALL + 0.085;
  add(new RoundedBoxGeometry(0.46, 0.028, 0.2, 3, 0.01), black, 0, 0.014, -0.3);
  add(new THREE.CylinderGeometry(0.014, 0.014, ARM, 24), steel, 0, ARM / 2, -0.3);
  add(new THREE.CylinderGeometry(0.011, 0.011, 0.3, 20).rotateX(Math.PI / 2), steel, 0, ARM, -0.15);
  add(new THREE.CylinderGeometry(0.011, 0.011, 0.5, 20).rotateZ(Math.PI / 2), steel, 0, ARM, 0);
  const XF = -0.25;
  const XB = 0.22;
  const clips = [
    { x: XF, len: ARM - TOP - 0.02, w: 0.007 },
    { x: XB, len: 0.085 + BALL * 0.7, w: 0.05 },
  ].flatMap(({ x, len, w }) =>
    [-1, 1].map((s) => {
      const pivot = new THREE.Group();
      pivot.position.set(x + s * 0.012, ARM, 0);
      root.add(pivot);
      const arm = add(new THREE.BoxGeometry(0.008, len, 0.018), steel, 0, -len / 2, 0, pivot);
      const spread = (w - 0.005) / len;
      pivot.rotation.z = s * spread;
      arm.material = steel;
      return { pivot, s, shut: s * spread };
    }),
  );
  for (const x of [XF, XB]) add(new RoundedBoxGeometry(0.05, 0.036, 0.036, 3, 0.008), black, x, ARM, 0);

  const ball = add(new THREE.SphereGeometry(BALL, 48, 32), new THREE.MeshStandardMaterial({ color: 0xd4d9de, metalness: 1, roughness: 0.12 }), XB, TOP + BALL, 0);
  const geo = new THREE.PlaneGeometry(LEN, LEN * 0.375, 40, 10).rotateX(-Math.PI / 2);
  const p = geo.attributes.position as THREE.BufferAttribute;
  for (let i = 0; i < p.count; i++) {
    const [x, z] = [p.getX(i), p.getZ(i)];
    p.setY(i, 0.42 * x * x + 1.5 * z * z);
  }
  geo.computeVertexNormals();
  const down = new THREE.Mesh(geo, new THREE.MeshPhysicalMaterial({ map: plume(), alphaTest: 0.42, side: THREE.DoubleSide, roughness: 0.85, sheen: 0.6, sheenColor: new THREE.Color(0xffffff) }));
  down.castShadow = down.receiveShadow = true;
  // Ambient occlusion would see the whole rectangle it is painted on.
  down.userData.noAO = true;
  const feather = new THREE.Group();
  feather.add(down);
  // Seen a little from above and turned, or it would be a line.
  down.rotation.set(0.8, 0.22, 0);
  root.add(feather);

  let dropped = false;
  let open = 0;
  let last = P0;
  let by = TOP + BALL;
  let bv = 0;
  const f = { x: XF, y: TOP + 0.02, z: 0, v: 0, vx: 0, vz: 0, landed: false };
  const REST = 0.05;
  let phase = rand() * 6.283;
  /** Lying flat on the plate, 0–1. */
  let lie = 0;
  let together = false;
  let ballAt = 0;
  let t = 0;
  let air = 1;
  feather.position.set(f.x, f.y, f.z);

  return {
    root,
    finish() {
      dropped = true;
    },
    update(dt, kPa) {
      t += dt;
      air = airLeft(kPa);
      const rush = clamp((kPa - last) / Math.max(dt, 1e-4) / 130);
      last = kPa;
      if (!dropped) return;
      if (open < 1) {
        open = clamp(open + dt * 14);
        for (const c of clips) c.pivot.rotation.z = c.shut + c.s * 0.55 * open;
      }
      if (by > BALL || bv !== 0) {
        bv -= G * dt;
        by += bv * dt;
        if (by < BALL) {
          by = BALL;
          if (bv < -0.5) {
            sfx.thud(-bv / 4.5);
            ctx.shake(0.02);
          }
          if (!ballAt) ballAt = t;
          bv = bv < -0.6 ? -bv * 0.3 : 0;
        }
        ball.position.y = by;
      }
      // Air drags on the feather with the square of its speed through it. The air rushing back in blows it up again.
      const vt = FLOAT / Math.sqrt(Math.max(air, 1e-5));
      const wind = 1.75 * rush ** 0.8;
      const rel = wind - f.v;
      const push = clamp((rel * Math.abs(rel)) / (vt * vt), -60, 60);
      if (f.landed && push > 1.1) f.landed = false;
      if (!f.landed) {
        f.v += clamp(G * (push - 1) * dt, -1.2, 0.3);
        f.y += f.v * dt;
        const grip = clamp(push);
        // Rocks from side to side on the air; without air it falls as it was.
        phase += dt * 3.4;
        f.vx += (Math.cos(phase) * 0.42 * grip + rush * 1.2 * Math.sin(t * 4) - f.vx) * (1 - Math.exp(-dt * 5 * (0.02 + air)));
        f.vz += (Math.sin(phase * 0.7) * 0.2 * grip + rush * 0.9 * Math.cos(t * 5) - f.vz) * (1 - Math.exp(-dt * 5 * (0.02 + air)));
        f.x += f.vx * dt;
        f.z += f.vz * dt;
        const far = Math.hypot(f.x - jar.x, f.z);
        const lim = jar.r - LEN / 2 - 0.03;
        if (far > lim) {
          f.x = jar.x + ((f.x - jar.x) / far) * lim;
          f.z *= lim / far;
          f.vx *= -0.5;
          f.vz *= -0.5;
        }
        if (f.y > TOP + 0.05) {
          f.y = TOP + 0.05;
          f.v = Math.min(0, f.v);
        }
        feather.rotation.z += (-f.vx * 1.1 - feather.rotation.z) * (1 - Math.exp(-dt * 8));
        feather.rotation.x += (f.vz * 0.9 - feather.rotation.x) * (1 - Math.exp(-dt * 8));
        feather.rotation.y += f.vx * dt * 1.6;
        if (f.y <= REST) {
          f.y = REST;
          f.landed = true;
          if (air < 0.02 && ballAt && t - ballAt < 0.12) together = true;
          if (air < 0.02 && !ballAt) together = true;
          f.v = f.vx = f.vz = 0;
        }
      } else {
        feather.rotation.z *= Math.exp(-dt * 10);
        feather.rotation.x *= Math.exp(-dt * 10);
      }
      lie += ((f.landed ? 1 : 0) - lie) * (1 - Math.exp(-dt * 11));
      down.rotation.x = lerp(0.8, 0.28, lie);
      feather.position.set(f.x, f.y - smoothstep(0.1, REST, f.y) * 0.012 - 0.022 * lie, f.z);
    },
    size: () => 1,
    reading: () => ({ kind: 'air', value: air }),
    top: () => ARM,
    happened: () => together,
    dispose: () => disposeTree(root),
  };
};
