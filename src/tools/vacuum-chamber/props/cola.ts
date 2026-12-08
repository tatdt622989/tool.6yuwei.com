import * as THREE from 'three';
import { clamp, colaFoam, lerp, smoothstep } from '../logic';
import { disposeTree, grain, noise3, tumbler, type Make } from './parts';

const H = 0.5;
const R0 = 0.14;
const R1 = 0.175;
const FULL = 0.37;
const FLOOR = 0.037;
const outer = (y: number) => R0 + (R1 - R0) * (y / H);
const inner = (y: number) => outer(y) - 0.013;
const SEG = 80;
const ROWS = 46;

export const make: Make = (ctx) => {
  const root = new THREE.Group();
  const glass = tumbler(R0, R1, H);
  // Unit cylinders, stretched between two heights every frame.
  const column = (mat: THREE.Material) => {
    const m = new THREE.Mesh(new THREE.CylinderGeometry(1, 1, 1, 72, 1), mat);
    m.receiveShadow = true;
    root.add(m);
    return m;
  };
  const fill = (m: THREE.Mesh, y0: number, y1: number) => {
    const p = m.geometry.attributes.position as THREE.BufferAttribute;
    const u = (m.geometry.userData.rest ??= Float32Array.from(p.array)) as Float32Array;
    for (let i = 0; i < p.count; i++) {
      const y = u[i * 3 + 1] > 0 ? y1 : y0;
      const r = inner(y);
      p.setXYZ(i, u[i * 3] * r, y, u[i * 3 + 2] * r);
    }
    p.needsUpdate = true;
    m.visible = y1 - y0 > 0.001;
  };
  const cola = column(new THREE.MeshPhysicalMaterial({ color: 0x1d0802, roughness: 0.12, clearcoat: 1, clearcoatRoughness: 0.02 }));
  const tan = new THREE.Color(0xd2ae80);
  const wet = new THREE.Color(0x2a0e04);
  const foamMat = new THREE.MeshPhysicalMaterial({ color: tan, roughness: 0.7, clearcoat: 0.3, clearcoatRoughness: 0.4 });
  const grains = { value: 95 };
  grain(foamMat, grains, 0.08);
  const head = column(foamMat);

  // Foam over the rim: one skin from the middle of the dome, over the edge, down the outside and out into a puddle.
  // The foam itself fades as it dies down; the puddle stays.
  const spillMat = new THREE.MeshPhysicalMaterial({ color: tan, roughness: 0.62, clearcoat: 0.35, clearcoatRoughness: 0.35, side: THREE.DoubleSide, transparent: true });
  const poolMat = spillMat.clone();
  for (const m of [spillMat, poolMat]) grain(m, grains, 0.08);
  const geo = new THREE.PlaneGeometry(1, 1, SEG, ROWS);
  // Faces turned outwards: ambient occlusion only looks at front faces, and would see the inside of the foam.
  const ix = geo.index!;
  for (let i = 0; i < ix.count; i += 3) {
    const b = ix.getX(i + 1);
    ix.setX(i + 1, ix.getX(i + 2));
    ix.setX(i + 2, b);
  }
  const POOL = Math.floor(ROWS * 0.76) * SEG * 6;
  geo.addGroup(0, POOL, 0);
  geo.addGroup(POOL, Infinity, 1);
  const spill = new THREE.Mesh(geo, [spillMat, poolMat]);
  spill.castShadow = spill.receiveShadow = true;
  spill.frustumCulled = false;
  root.add(glass, spill);
  const pos = geo.attributes.position as THREE.BufferAttribute;

  // Rising bubbles along the wall, there from the start: it is fizzy.
  const fizz = new THREE.InstancedMesh(new THREE.SphereGeometry(1, 8, 6), new THREE.MeshStandardMaterial({ color: 0xa87848, roughness: 0.3 }), 70);
  fizz.frustumCulled = false;
  root.add(fizz);
  const dots = Array.from({ length: fizz.count }, () => ({ a: ctx.rand() * 6.283, y: ctx.rand(), v: 0.5 + ctx.rand(), r: 0.0016 + ctx.rand() * 0.0028 }));

  // Bubbles of every size all over the foam.
  const froth = new THREE.InstancedMesh(new THREE.SphereGeometry(1, 12, 8), new THREE.MeshPhysicalMaterial({ color: 0xffffff, roughness: 0.45, clearcoat: 0.5, clearcoatRoughness: 0.25 }), ctx.high ? 620 : 380);
  froth.frustumCulled = false;
  froth.castShadow = froth.receiveShadow = true;
  froth.visible = false;
  root.add(froth);
  const blobs = Array.from({ length: froth.count }, (_, i) => {
    froth.setColorAt(i, new THREE.Color(0xc99f6c).lerp(new THREE.Color(0xe6cda6), ctx.rand()));
    return { a: ctx.rand() * 6.283, s: ctx.rand() * 0.8, v: 0.7 + ctx.rand() * 0.6, r: 0.008 + 0.019 * ctx.rand() ** 2.2 };
  });

  let foam = 0.06;
  /** What has to be redrawn: the foam's shape, and the seconds its bubbles have moved on. */
  let changed = false;
  let ride = 0;
  let gas = 1;
  let over = 0;
  let run = 0;
  let level = FULL;
  let t = 0;
  let fizzing = 0;
  const m4 = new THREE.Matrix4();
  const q = new THREE.Quaternion();
  const v3 = new THREE.Vector3();
  const s3 = new THREE.Vector3();

  /** A point of the foam over the rim: `s` runs from the middle of the dome, over the edge and down to the puddle. */
  const surface = (s: number, cx: number, cz: number, body: number, out: THREE.Vector3) => {
    // Runs further down in some places than others until it has reached the floor all round.
    const reach = clamp(run * 1.55 - 0.45 * (0.5 + 0.5 * noise3(cx * 2.2 + 4, 1, cz * 2.2)));
    let r: number;
    let y: number;
    if (s < 0.32) {
      // The dome, from the middle out to the rim; with no foam left it sinks to the liquid.
      const k = s / 0.32;
      r = k * (R1 + 0.03 * body);
      const bump = noise3(cx * k * 3 + t * 0.3, 3, cz * k * 3) * 0.035;
      const dome = H + 0.004 + body * (0.14 * Math.sqrt(Math.max(0, 1 - k * k)) + bump * (1 - k ** 4) + 0.015);
      y = lerp(k < 0.92 ? level + 0.002 : H, dome, smoothstep(0.02, 0.2, body));
      if (body < 0.2 && k < 0.92) r = Math.min(r, inner(level) * (k / 0.92));
    } else if (s < 0.76) {
      const k = (s - 0.32) / 0.44;
      y = H * (1 - k * reach);
      r = outer(y) + (0.004 + body * 0.03 * (1 + 0.6 * noise3(cx * 2.6, y * 6 + t * 0.5, cz * 2.6)) * lerp(1, 0.5, k)) * smoothstep(0, 0.12, reach);
    } else {
      const k = (s - 0.76) / 0.24;
      const pool = smoothstep(0.9, 1, reach) * smoothstep(0.72, 1, run) * (0.13 + 0.05 * noise3(cx * 1.7 + 2, 7, cz * 1.7));
      r = R0 + 0.005 + body * 0.015 * (1 - k) + k * pool;
      y = reach < 1 ? H * (1 - reach) : Math.max(0.0015, (0.006 + body * 0.02) * (1 - k * k) + 0.0015);
      if (reach < 1) r = outer(y) + 0.002;
    }
    out.set(cx * r, y, cz * r);
  };

  /** Bubbles riding on the foam: out from the middle, over the rim and down. */
  const flow = (dt: number) => {
    const body = clamp(over * 1.3);
    froth.visible = body > 0.02;
    if (!froth.visible) return;
    blobs.forEach((o, i) => {
      o.s += dt * 0.07 * o.v * (0.3 + body);
      if (o.s > 0.8) o.s -= 0.8;
      // Evenly spread over the dome, where a step outwards covers more and more ground.
      const s = o.s < 0.32 ? Math.sqrt(o.s / 0.32) * 0.32 : o.s;
      surface(s, Math.cos(o.a), Math.sin(o.a), body, v3);
      const size = o.r * smoothstep(0.02, 0.3, body) * smoothstep(0.8, 0.7, o.s) * (o.s < 0.32 ? 1 : smoothstep(0.05, 0.2, run));
      froth.setMatrixAt(i, m4.compose(v3, q, s3.setScalar(size)));
    });
    froth.instanceMatrix.needsUpdate = true;
  };

  const draw = () => {
    const topY = Math.min(H + 0.004, level + foam * 0.42);
    fill(cola, FLOOR, level);
    fill(head, level, topY);
    spill.visible = run > 0.01;
    if (!spill.visible) return;
    const body = clamp(over * 1.3);
    poolMat.color.lerpColors(wet, tan, smoothstep(0.02, 0.35, over));
    poolMat.roughness = lerp(0.08, 0.62, body);
    spillMat.opacity = smoothstep(0, 0.22, body);
    // Even unseen it would hide the glass behind it.
    spillMat.visible = body > 0.02;
    for (let i = 0; i < pos.count; i++) {
      const th = (((i % (SEG + 1)) % SEG) / SEG) * Math.PI * 2;
      surface(Math.floor(i / (SEG + 1)) / ROWS, Math.cos(th), Math.sin(th), body, v3);
      pos.setXYZ(i, v3.x, v3.y, v3.z);
    }
    pos.needsUpdate = true;
    geo.computeVertexNormals();
    // The seam's two columns share their normals.
    const n = geo.attributes.normal as THREE.BufferAttribute;
    for (let row = 0; row <= ROWS; row++) {
      const a = row * (SEG + 1);
      const b = a + SEG;
      v3.set(n.getX(a) + n.getX(b), n.getY(a) + n.getY(b), n.getZ(a) + n.getZ(b)).normalize();
      n.setXYZ(a, v3.x, v3.y, v3.z);
      n.setXYZ(b, v3.x, v3.y, v3.z);
    }
  };
  draw();

  return {
    root,
    update(dt, kPa) {
      t += dt;
      const want = Math.max(0.06 * gas, colaFoam(kPa) * (0.25 + 0.75 * gas));
      gas = clamp(gas - colaFoam(kPa) * 0.15 * dt, 0.05, 1);
      const was = foam;
      foam += (want - foam) * (1 - Math.exp(-dt / (want > foam ? 0.35 : 0.5)));
      fizzing = clamp((foam - 0.06) * 1.2);
      const room = (H - level) / 0.42;
      over = clamp((foam - room) / (1 - room));
      if (over > 0.05) run = clamp(run + dt * 0.42 * over);
      // What ran over is gone from the glass.
      level = Math.max(0.25, level - dt * 0.016 * over);
      if (Math.abs(foam - was) > 1e-5 || over > 0.01) changed = true;
      ride += dt;
      dots.forEach((o, i) => {
        o.y += dt * o.v * (0.25 + 1.6 * fizzing);
        if (o.y > 1) o.y = 0;
        const y = lerp(FLOOR + 0.01, level - 0.004, o.y);
        const r = inner(y) + 0.0005;
        fizz.setMatrixAt(i, m4.compose(v3.set(Math.cos(o.a) * r, y, Math.sin(o.a) * r), q, s3.setScalar(o.r * (0.5 + 0.5 * gas) * (1 + 1.4 * fizzing))));
      });
      fizz.instanceMatrix.needsUpdate = true;
    },
    draw() {
      if (changed) draw();
      if (ride) flow(ride);
      changed = false;
      ride = 0;
    },
    size: () => 1 + foam * 1.55,
    reading: () => ({ kind: 'size', value: 1 + (foam - 0.06) * 1.65 }),
    top: () => H + over * 0.18,
    happened: () => run > 0.1,
    get boiling() {
      return fizzing * 0.6;
    },
    dispose: () => disposeTree(root),
  };
};
