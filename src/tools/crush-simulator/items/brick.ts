import * as THREE from 'three';
import { ConvexGeometry } from 'three/addons/geometries/ConvexGeometry.js';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { voronoiFracture, type Fragment } from '../fracture';
import { ITEMS, smoothstep } from '../logic';
import * as sfx from '../sfx';
import { chips } from './bits';
import { makeBrittle, type BrittleLook, type Loose, type LookArgs } from './brittle';
import { Smoke, Sparks } from './effects';
import { texture, type Make, type Place } from './parts';

const W = 0.33;
const D = 0.16;
/** Turned a little, so the thick side shows. */
const YAW = 0.28;
const UP = new THREE.Vector3(0, 1, 0);

/** Case, trim: navy, grey, red, green. */
const CASES: [number, number][] = [
  [0x22345c, 0xaeb6c2],
  [0x59616d, 0xd3d7dd],
  [0x8c1a22, 0xc9b9a4],
  [0x1f5745, 0xb9c4b2],
];

/** Pixel digits for the clock on the little screen. */
const DIGITS: Record<string, string[]> = {
  '0': ['###', '#.#', '#.#', '#.#', '###'],
  '1': ['.#.', '##.', '.#.', '.#.', '###'],
  '2': ['###', '..#', '###', '#..', '###'],
  '8': ['###', '#.#', '###', '#.#', '###'],
  ':': ['.', '#', '.', '#', '.'],
};

/** The green screen: signal, battery and the time. `leak` (0–1) is how far the crushed liquid crystal has spread. */
function drawScreen(g: CanvasRenderingContext2D, leak: number, blots: { x: number; y: number; r: number }[]) {
  g.fillStyle = '#a9c766';
  g.fillRect(0, 0, 168, 136);
  g.fillStyle = '#1c2a10';
  for (let i = 0; i < 4; i++) g.fillRect(10, 104 - i * 22, 8 + i * 5, 15);
  g.fillRect(140, 12, 10, 6);
  g.strokeStyle = '#1c2a10';
  g.lineWidth = 4;
  g.strokeRect(134, 20, 22, 100);
  for (let i = 0; i < 4; i++) g.fillRect(139, 99 - i * 23, 12, 17);
  let x = 40;
  for (const ch of '12:08') {
    const rows = DIGITS[ch];
    rows.forEach((row, y) => [...row].forEach((on, k) => on === '#' && g.fillRect(x + k * 5.6, 50 + y * 7, 5, 6.4)));
    x += (rows[0].length + 0.8) * 5.6;
  }
  if (leak <= 0) return;
  // Dead lines first, then black blots that grow into each other.
  g.fillStyle = 'rgba(20,28,12,0.8)';
  blots.forEach((b, i) => leak > i * 0.08 && g.fillRect(0, b.y, 168, 2.5));
  g.fillStyle = '#0a0e0a';
  for (const b of blots) {
    g.beginPath();
    g.ellipse(b.x, b.y, b.r * leak * 1.4, b.r * leak, b.x, 0, Math.PI * 2);
    g.fill();
  }
}

/** The broken-off front: case, trim, the dead screen and the holes the keys sat in. */
function drawFront(shell: number, trim: number): HTMLCanvasElement {
  const H = ITEMS.brick.height;
  const c = Object.assign(document.createElement('canvas'), { width: 330, height: Math.round(H * 1000) });
  const g = c.getContext('2d')!;
  const css = (n: number) => `#${n.toString(16).padStart(6, '0')}`;
  const box = (x: number, y: number, w: number, h: number, r: number, fill: string) => {
    g.fillStyle = fill;
    g.beginPath();
    g.roundRect(165 + (x - w / 2) * 1000, (H - y - h / 2) * 1000, w * 1000, h * 1000, r * 1000);
    g.fill();
  };
  g.fillStyle = css(shell);
  g.fillRect(0, 0, c.width, c.height);
  box(0, H * 0.71, W * 0.84, H * 0.36, 0.02, css(trim));
  box(0, H * 0.69, W * 0.72, H * 0.255, 0.01, '#15171b');
  box(0, H * 0.69, W * 0.62, H * 0.215, 0.004, '#39451f');
  box(0, H * 0.478, 0.11, 0.032, 0.016, '#0b0c0e');
  for (let i = 0; i < 12; i++) box(((i % 3) - 1) * 0.083, H * 0.4 - Math.floor(i / 3) * 0.057, 0.06, 0.03, 0.015, '#0b0c0e');
  return c;
}

/** A thick old phone. It outlasts a thin one, but its screen bleeds, the keys creak, and in the end the case bursts. */
function brickLook({ ctx, H, rand, v }: LookArgs, at: Place): BrittleLook {
  const [shell, trim] = CASES[v.k % CASES.length];
  const geos: THREE.BufferGeometry[] = [];
  const keepGeo = <T extends THREE.BufferGeometry>(x: T) => (geos.push(x), x);
  const shellMat = new THREE.MeshPhysicalMaterial({ color: shell, roughness: 0.42, clearcoat: 0.35, clearcoatRoughness: 0.35 });
  const trimMat = new THREE.MeshPhysicalMaterial({ color: trim, roughness: 0.32, metalness: 0.35, clearcoat: 0.5 });
  const dark = new THREE.MeshStandardMaterial({ color: 0x15171b, roughness: 0.5 });
  const keyMat = new THREE.MeshPhysicalMaterial({ color: 0xe9ebee, roughness: 0.4, clearcoat: 0.4 });
  const body = new THREE.Group();
  body.rotation.y = YAW;
  const add = (g: THREE.BufferGeometry, m: THREE.Material, x = 0, y = 0, z = 0) => {
    const mesh = new THREE.Mesh(g, m);
    mesh.position.set(x, y, z);
    body.add(mesh);
    return mesh;
  };
  // Fat rounded case with a waist, so it looks held in the hand for years.
  const caseGeo = keepGeo(new RoundedBoxGeometry(W, H, D, 10, 0.06));
  const cp = caseGeo.attributes.position as THREE.BufferAttribute;
  for (let i = 0; i < cp.count; i++) {
    const y = cp.getY(i) / (H / 2);
    cp.setX(i, cp.getX(i) * (1 - 0.1 * Math.exp(-((y + 0.15) ** 2) * 5)));
    cp.setZ(i, cp.getZ(i) * (1 + 0.1 * smoothstep(0.1, 0.9, y)));
  }
  caseGeo.computeVertexNormals();
  add(caseGeo, shellMat, 0, H / 2, 0);
  const front = D / 2;
  // Faceplate round the screen, earpiece slots.
  add(keepGeo(new RoundedBoxGeometry(W * 0.84, H * 0.36, 0.02, 5, 0.01)), trimMat, 0, H * 0.71, front + 0.006);
  add(keepGeo(new RoundedBoxGeometry(W * 0.72, H * 0.255, 0.012, 4, 0.006)), dark, 0, H * 0.69, front + 0.014);
  const slot = keepGeo(new THREE.CapsuleGeometry(0.0035, 0.012, 4, 8));
  for (let i = -2; i <= 2; i++) add(slot, dark, i * 0.018, H * 0.862, front + 0.016);

  const c = Object.assign(document.createElement('canvas'), { width: 168, height: 136 });
  const g = c.getContext('2d')!;
  const blots = Array.from({ length: 9 }, () => ({ x: 14 + rand() * 140, y: 10 + rand() * 116, r: 26 + rand() * 46 }));
  drawScreen(g, 0, blots);
  const lcd = texture(c);
  lcd.magFilter = THREE.NearestFilter;
  const glow = new THREE.MeshStandardMaterial({ map: lcd, emissiveMap: lcd, emissive: 0xffffff, emissiveIntensity: 0.55, roughness: 0.25 });
  add(keepGeo(new THREE.PlaneGeometry(W * 0.62, H * 0.215)), glow, 0, H * 0.69, front + 0.0215);

  // Menu key, side keys and the number pad.
  add(keepGeo(new THREE.CapsuleGeometry(0.014, 0.075, 6, 14).rotateZ(Math.PI / 2)), keyMat, 0, H * 0.478, front + 0.004);
  for (const s of [-1, 1]) add(keepGeo(new THREE.CapsuleGeometry(0.011, 0.03, 6, 12).rotateZ(Math.PI / 2 - s * 0.45)), keyMat, s * 0.098, H * 0.472, front + 0.001);
  const pad = new THREE.CapsuleGeometry(0.0145, 0.03, 6, 14).rotateZ(Math.PI / 2);
  const ink = Object.assign(document.createElement('canvas'), { width: 384, height: 512 });
  const ig = ink.getContext('2d')!;
  ig.font = '700 78px sans-serif';
  ig.textAlign = 'center';
  ig.textBaseline = 'middle';
  ig.fillStyle = '#20242b';
  const turn = new THREE.Quaternion().setFromAxisAngle(UP, YAW);
  // The same keys again, to fly off when the case goes.
  const keys = new THREE.InstancedMesh(pad, new THREE.MeshPhysicalMaterial({ color: 0xe9ebee, roughness: 0.4, clearcoat: 0.4 }), 12);
  '123456789*0#'.split('').forEach((k, i) => {
    const key = add(pad, keyMat, ((i % 3) - 1) * 0.083, H * 0.4 - Math.floor(i / 3) * 0.057, front + 0.001);
    ig.fillText(k, 64 + (i % 3) * 128, 64 + Math.floor(i / 3) * 128);
    keys.setMatrixAt(i, new THREE.Matrix4().compose(key.position.clone().applyQuaternion(turn), turn, new THREE.Vector3(1, 1, 1)));
  });
  const inkTex = texture(ink);
  const inkMat = new THREE.MeshStandardMaterial({ map: inkTex, transparent: true, roughness: 0.6, polygonOffset: true, polygonOffsetFactor: -2 });
  add(keepGeo(new THREE.PlaneGeometry(0.083 * 3, 0.057 * 4)), inkMat, 0, H * 0.4 - 0.0855, front + 0.0165);
  // Aerial stub.
  add(keepGeo(new THREE.CapsuleGeometry(0.02, 0.05, 6, 16)), dark, -W * 0.3, H - 0.052, -D * 0.28);
  const intact = new THREE.Group();
  intact.add(body);

  // What it breaks into: the front and back of the case, the circuit board between them, and the battery.
  const painted = texture(drawFront(shell, trim));
  const faceMat = new THREE.MeshPhysicalMaterial({ map: painted, roughness: 0.42, clearcoat: 0.35, clearcoatRoughness: 0.35 });
  const inner = new THREE.MeshStandardMaterial({ color: new THREE.Color(shell).lerp(new THREE.Color(0x8d929a), 0.45), roughness: 0.75 });
  const board = new THREE.MeshStandardMaterial({ color: 0x1d6b45, roughness: 0.5, metalness: 0.15 });
  const gold = new THREE.MeshStandardMaterial({ color: 0xd2a64a, roughness: 0.35, metalness: 0.8 });
  const frags: Fragment[] = [];
  const meshes = new Map<Fragment, THREE.Mesh>();
  const shellBits: { m: THREE.Matrix4; of: number; tint?: number }[] = [];
  const boardBits: typeof shellBits = [];
  const slab = (w: number, h: number, d: number, y: number, z: number, cut: number) => {
    const pts: THREE.Vector3[] = [];
    // Cut corners, as the case has round ones.
    for (const sx of [-1, 1]) for (const sy of [-1, 1]) for (const sz of [-1, 1]) pts.push(new THREE.Vector3((sx * w) / 2, y + sy * (h / 2 - cut), z + (sz * d) / 2), new THREE.Vector3(sx * (w / 2 - cut), y + (sy * h) / 2, z + (sz * d) / 2));
    return pts;
  };
  const turned = (f: Fragment, geo: THREE.BufferGeometry, mat: THREE.Material | THREE.Material[]) => {
    geo.rotateY(YAW);
    for (const p of f.points) p.applyQuaternion(turn);
    f.center.applyQuaternion(turn);
    frags.push(f);
    meshes.set(f, new THREE.Mesh(geo, mat as THREE.Material));
  };
  const litter = (f: Fragment, n: number, out: number, to: typeof shellBits, tint?: () => number) => {
    const lie = turn.clone().multiply(new THREE.Quaternion().setFromUnitVectors(UP, new THREE.Vector3(0, 0, out)));
    for (let i = 0; i < n; i++) {
      const p = f.points[Math.floor(rand() * f.points.length)].clone().multiplyScalar(0.25 + rand() * 0.45).add(f.center).applyQuaternion(turn);
      to.push({ m: new THREE.Matrix4().compose(p, lie, new THREE.Vector3().setScalar(0.6 + rand() * 0.7)), of: frags.length, tint: tint?.() });
    }
  };
  for (const side of [1, -1]) {
    const thick = 0.03;
    const z = side * (D / 2 - thick / 2);
    for (const f of voronoiFracture(slab(W * 0.97, H, thick, H / 2, z, 0.04), side > 0 ? 13 : 10, rand, { at: new THREE.Vector3(0, H * 0.85, z), radius: 0.2, share: 0.45 })) {
      const geo = new ConvexGeometry(f.points);
      const pos = geo.attributes.position as THREE.BufferAttribute;
      const uv = new Float32Array(pos.count * 2);
      const n = new THREE.Vector3();
      const t = new THREE.Triangle();
      geo.clearGroups();
      for (let i = 0; i < pos.count; i += 3) {
        t.setFromAttributeAndIndices(pos, i, i + 1, i + 2).getNormal(n);
        const mid = t.getMidpoint(new THREE.Vector3()).add(f.center);
        const rim = Math.abs(mid.x) > W * 0.485 - 0.004 || mid.y < 0.004 || mid.y > H - 0.004;
        geo.addGroup(i, 3, n.z * side > 0.9 ? (side > 0 ? 0 : 1) : rim ? 1 : 2);
        for (let k = i; k < i + 3; k++) {
          uv[k * 2] = (pos.getX(k) + f.center.x) / W + 0.5;
          uv[k * 2 + 1] = (pos.getY(k) + f.center.y) / H;
        }
      }
      geo.setAttribute('uv', new THREE.BufferAttribute(uv, 2));
      litter(f, ctx.high ? 5 : 3, side, shellBits, () => (side > 0 && rand() < 0.3 ? trim : shell));
      turned(f, geo, [faceMat, shellMat, inner]);
    }
  }
  for (const f of voronoiFracture(slab(W * 0.8, H * 0.86, 0.016, H * 0.5, 0.018, 0.015), 6, rand)) {
    litter(f, ctx.high ? 5 : 3, 1, boardBits);
    turned(f, new ConvexGeometry(f.points), board);
  }
  // The battery: one silver block with a label and contacts. The plate flattens it.
  const cell = new THREE.MeshStandardMaterial({ color: 0xb8bcc4, roughness: 0.35, metalness: 0.7 });
  const label = new THREE.MeshStandardMaterial({ color: 0xe8b71f, roughness: 0.6 });
  const [bw, bh, bd] = [W * 0.68, H * 0.46, 0.042];
  const corners = [-1, 1].flatMap((x) => [-1, 1].flatMap((y) => [-1, 1].map((z) => new THREE.Vector3((x * bw) / 2, (y * bh) / 2, (z * bd) / 2))));
  const battery: Fragment = { points: corners, center: new THREE.Vector3(0, H * 0.36, -0.018), volume: bw * bh * bd };
  turned(battery, new RoundedBoxGeometry(bw, bh, bd, 4, 0.01), cell);
  const tag = keepGeo(new THREE.BoxGeometry(bw * 0.86, bh * 0.5, bd + 0.002).rotateY(YAW));
  const pins = keepGeo(new THREE.BoxGeometry(bw * 0.4, 0.012, bd * 0.6).translate(0, bh / 2, 0).rotateY(YAW));
  meshes.get(battery)!.add(new THREE.Mesh(tag, label), new THREE.Mesh(pins, gold));

  const loose: Loose[] = [
    { mesh: keys, shape: { ball: 0.0145 }, density: 0.9, hidden: true, speed: 1.7 },
    ...chips({ rand, kinds: 4, r: 0.034, layers: [{ depth: 0.008, color: 0x8d929a, side: 0xb9bdc4 }, { depth: 0.005, color: 0xffffff, side: 0xe6e6e6 }], mat: { roughness: 0.5, clearcoat: 0.2 }, density: 0.9, at: shellBits }),
    ...chips({ rand, kinds: 2, r: 0.03, layers: [{ depth: 0.005, color: 0x1d6b45, side: 0xc9b36a }, { depth: 0.004, color: 0x22262b }], mat: { roughness: 0.5 }, density: 1.2, at: boardBits }),
  ];
  const glints = [0.45, 0.7, 0.88].map((when) => ({ when, on: false, e: new Sparks(ctx.free, new THREE.Vector3(at.x + (rand() - 0.5) * W * 0.7, H - 0.005, at.z + D * 0.4), ctx.high ? 30 : 16, new THREE.Color(0xffb347), 0.4 + when * 0.4) }));
  const mid = new THREE.Vector3(at.x, H * 0.5, at.z);
  let shown = 0;
  return {
    intact,
    frags,
    piece: (f) => {
      const m = meshes.get(f)!;
      m.traverse((o) => (o.castShadow = o.receiveShadow = true));
      return m;
    },
    mat: shellMat,
    textures: [lcd, inkTex, painted],
    geos,
    extra: [trimMat, dark, keyMat, glow, inkMat, faceMat, inner, board, gold, cell, label],
    clip: 'cube',
    density: 1.1,
    clear: false,
    pulp: true,
    give: 0.035,
    holds: 2,
    fling: 1.5,
    loose,
    breaksAtOnce: (i) => i % 4 === 1 && i < frags.length - 1,
    dust: { count: 140, colors: [shell, 0x8d929a, 0xffffff], glitter: false },
    effects: [
      new Sparks(ctx.free, mid, ctx.high ? 120 : 60, new THREE.Color(0xffc46b), 0.95),
      new Smoke(ctx.free, new THREE.Vector3(at.x, 0.06, at.z), 10, 0xc9cdd3, 0.26),
      { start() {}, update: (dt) => glints.forEach((s) => s.e.update(dt)), dispose: () => glints.forEach((s) => s.e.dispose()) },
    ],
    tick(dt, { load, broken }) {
      if (broken) return;
      for (const s of glints) {
        if (s.on || load < s.when) continue;
        s.on = true;
        s.e.start();
        sfx.zap(0.45);
      }
      // The liquid crystal bleeds out while the case still holds.
      const leak = Math.ceil(smoothstep(0.5, 0.98, load) * 14) / 14;
      if (leak !== shown) {
        drawScreen(g, (shown = leak), blots);
        lcd.needsUpdate = true;
      }
      if (leak > 0) glow.emissiveIntensity = Math.random() < dt * 14 * load ? 0.12 : 0.55;
    },
  };
}

export const make: Make = (ctx, v, at) => makeBrittle(ctx, ITEMS.brick, v, at, 83, (a) => brickLook(a, at));
