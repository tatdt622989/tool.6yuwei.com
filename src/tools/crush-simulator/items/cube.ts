import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import type { Fragment } from '../fracture';
import { ITEMS } from '../logic';
import { makeBrittle, type BrittleLook, type LookArgs } from './brittle';
import type { Make } from './parts';

/** Faces by direction: +x, -x, +y, -y, +z, -z. */
const COLORS = [0xc4122f, 0xff5a00, 0xf7f7f2, 0xffd400, 0x009b48, 0x0049ad];

interface Cubie {
  /** Place in the cube, each -1, 0 or 1. */
  at: THREE.Vector3;
  turn: THREE.Quaternion;
  home: THREE.Vector3;
}

/** A puzzle cube mixed up with real turns, so every copy is a pattern the puzzle can really show. */
function cubeLook({ H, rand, v }: LookArgs): BrittleLook {
  const size = H / 3;
  const cubies: Cubie[] = [];
  for (let x = -1; x <= 1; x++)
    for (let y = -1; y <= 1; y++)
      for (let z = -1; z <= 1; z++) if (x || y || z) cubies.push({ at: new THREE.Vector3(x, y, z), turn: new THREE.Quaternion(), home: new THREE.Vector3(x, y, z) });
  const axes = [new THREE.Vector3(1, 0, 0), new THREE.Vector3(0, 1, 0), new THREE.Vector3(0, 0, 1)];
  for (let i = 0; i < 22; i++) {
    const axis = axes[Math.floor(rand() * 3)];
    const layer = rand() < 0.5 ? -1 : 1;
    const q = new THREE.Quaternion().setFromAxisAngle(axis, rand() < 0.5 ? Math.PI / 2 : -Math.PI / 2);
    for (const c of cubies) {
      if (Math.round(c.at.dot(axis)) !== layer) continue;
      c.at.applyQuaternion(q).round();
      c.turn.premultiply(q);
    }
  }
  const black = new THREE.MeshPhysicalMaterial({ color: 0x0c0c0e, roughness: 0.32, clearcoat: 0.4, clearcoatRoughness: 0.2 });
  const stickers = COLORS.map((color) => new THREE.MeshPhysicalMaterial({ color, roughness: 0.22, clearcoat: 0.8, clearcoatRoughness: 0.08 }));
  const box = new RoundedBoxGeometry(size * 0.985, size * 0.985, size * 0.985, 4, size * 0.09);
  // A sticker: a thin slab with round corners, facing +z.
  const s = new THREE.Shape();
  const w = size * 0.415;
  const r = size * 0.09;
  s.moveTo(-w + r, -w);
  s.lineTo(w - r, -w);
  s.quadraticCurveTo(w, -w, w, -w + r);
  s.lineTo(w, w - r);
  s.quadraticCurveTo(w, w, w - r, w);
  s.lineTo(-w + r, w);
  s.quadraticCurveTo(-w, w, -w, w - r);
  s.lineTo(-w, -w + r);
  s.quadraticCurveTo(-w, -w, -w + r, -w);
  const tile = new THREE.ExtrudeGeometry(s, { depth: size * 0.014, bevelEnabled: true, bevelSize: size * 0.008, bevelThickness: size * 0.008, bevelSegments: 2, curveSegments: 5 });
  const front = new THREE.Vector3(0, 0, 1);
  const build = (c: Cubie) => {
    const g = new THREE.Mesh(box, black);
    COLORS.forEach((_, i) => {
      const dir = new THREE.Vector3().setComponent(i >> 1, i % 2 ? -1 : 1);
      if (c.home.dot(dir) < 0.5) return;
      const m = new THREE.Mesh(tile, stickers[i]);
      m.quaternion.setFromUnitVectors(front, dir);
      m.position.copy(dir).multiplyScalar(size * 0.49);
      m.castShadow = m.receiveShadow = true;
      g.add(m);
    });
    return g;
  };
  const centre = (c: Cubie) => c.at.clone().multiplyScalar(size).add(new THREE.Vector3(0, H / 2, 0));
  const intact = new THREE.Group();
  // Turned so two sides show.
  const yaw = new THREE.Quaternion().setFromAxisAngle(axes[1], 0.62 + (v.k % 3) * 0.2);
  const frags: Fragment[] = [];
  const meshes = new Map<Fragment, THREE.Mesh>();
  for (const c of cubies) {
    const whole = build(c);
    whole.position.copy(centre(c)).applyQuaternion(yaw);
    whole.quaternion.copy(yaw).multiply(c.turn);
    intact.add(whole);
    // The same cubie again for the burst. Its body is drawn turned inside a plain piece that the physics moves.
    const e = size * 0.49;
    const corners: THREE.Vector3[] = [];
    for (const x of [-e, e]) for (const y of [-e, e]) for (const z of [-e, e]) corners.push(new THREE.Vector3(x, y, z).applyQuaternion(whole.quaternion));
    const f: Fragment = { points: corners, center: whole.position.clone(), volume: size ** 3 };
    const holder = new THREE.Mesh(new THREE.BufferGeometry(), black);
    const body = build(c);
    body.quaternion.copy(whole.quaternion);
    body.castShadow = body.receiveShadow = true;
    holder.add(body);
    frags.push(f);
    meshes.set(f, holder);
  }
  // The core that held it together: a grey cross of axles.
  const core = new THREE.MeshStandardMaterial({ color: 0xb9bcc2, roughness: 0.5 });
  const axleGeos = axes.map((a) => {
    const g = new THREE.CylinderGeometry(size * 0.13, size * 0.13, size * 1.9, 16);
    if (a.x) g.rotateZ(Math.PI / 2);
    if (a.z) g.rotateX(Math.PI / 2);
    return g;
  });
  const cross = new THREE.Mesh(new THREE.BufferGeometry(), core);
  for (const g of axleGeos) {
    const m = new THREE.Mesh(g, core);
    m.castShadow = m.receiveShadow = true;
    cross.add(m);
  }
  const reach = size * 0.95;
  const f: Fragment = { points: axes.flatMap((a) => [a.clone().multiplyScalar(reach), a.clone().multiplyScalar(-reach)]), center: new THREE.Vector3(0, H / 2, 0), volume: 1 };
  frags.push(f);
  meshes.set(f, cross);
  return {
    intact,
    frags,
    piece: (x) => meshes.get(x)!,
    mat: black,
    textures: [],
    geos: [box, tile, ...axleGeos],
    extra: [...stickers, core],
    clip: 'cube',
    density: 0.6,
    clear: false,
    pulp: true,
    give: 0.03,
    fling: 2,
    dust: { count: 120, colors: [0x222226, 0x55555c, 0xffffff], glitter: false },
  };
}

export const make: Make = (ctx, v, at) => makeBrittle(ctx, ITEMS.cube, v, at, 59, cubeLook);
