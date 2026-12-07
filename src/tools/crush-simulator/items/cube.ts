import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import type { Fragment, Rand } from '../fracture';
import { ITEMS, smoothstep } from '../logic';
import { makeBrittle, type BrittleLook, type Loose, type LookArgs } from './brittle';
import type { Make } from './parts';

/** Faces by direction: +x, -x, +y, -y, +z, -z. */
const COLORS = [0xc4122f, 0xff5a00, 0xf7f7f2, 0xffd400, 0x009b48, 0x0049ad];

interface Cubie {
  /** Place in the cube, each -1, 0 or 1. */
  at: THREE.Vector3;
  turn: THREE.Quaternion;
  home: THREE.Vector3;
}

/** The part of a convex outline on `a`'s side of the line halfway between two points. */
function nearer(poly: THREE.Vector2[], a: THREE.Vector2, b: THREE.Vector2): THREE.Vector2[] {
  const n = b.clone().sub(a);
  const d = n.dot(a.clone().add(b).multiplyScalar(0.5));
  const out: THREE.Vector2[] = [];
  poly.forEach((p, i) => {
    const q = poly[(i + 1) % poly.length];
    const dp = n.dot(p) - d;
    const dq = n.dot(q) - d;
    if (dp <= 0) out.push(p);
    if (dp < 0 !== dq < 0) out.push(p.clone().lerp(q, dp / (dp - dq)));
  });
  return out;
}

interface Shard {
  geo: THREE.BufferGeometry;
  /** Its middle on the wall it came from. */
  at: THREE.Vector2;
  r: number;
}

/** One wall of a hollow cubie broken into `count` shards: black plastic, paler where it snapped, with its share of the
 * colour tile on top. Each lies flat, colour up; the copies' own colours tint the tiles. */
function breakWall(size: number, count: number, rand: Rand): Shard[] {
  const square = (e: number) => [new THREE.Vector2(-e, -e), new THREE.Vector2(e, -e), new THREE.Vector2(e, e), new THREE.Vector2(-e, e)];
  const seeds = Array.from({ length: count }, (_, i) => {
    const a = ((i + rand() * 0.5) / count) * Math.PI * 2;
    return new THREE.Vector2(Math.cos(a), Math.sin(a)).multiplyScalar(size * (0.14 + rand() * 0.16));
  });
  const wall = size * 0.055;
  return seeds.map((s) => {
    const cell = (e: number) => seeds.reduce((poly, o) => (o === s ? poly : nearer(poly, s, o)), square(e));
    const body = cell(size * 0.49);
    const at = body.reduce((m, p) => m.add(p), new THREE.Vector2()).divideScalar(body.length);
    // Snapped edges are never quite straight.
    const edge = (poly: THREE.Vector2[]) =>
      poly.flatMap((p, i) => {
        const q = poly[(i + 1) % poly.length];
        const inside = Math.max(Math.abs(p.x + q.x), Math.abs(p.y + q.y)) / 2 < size * 0.4;
        if (!inside) return [p];
        const n = new THREE.Vector2(q.y - p.y, p.x - q.x).normalize();
        return [p, p.clone().lerp(q, 0.3).addScaledVector(n, -size * 0.03 * rand()), p.clone().lerp(q, 0.66).addScaledVector(n, -size * 0.05 * rand())];
      });
    const slab = (poly: THREE.Vector2[], depth: number, z: number, face: number, side: number) => {
      const g = new THREE.ExtrudeGeometry(new THREE.Shape(edge(poly).map((p) => p.clone().sub(at))), { depth, bevelEnabled: false }).translate(0, 0, z);
      const col = new Float32Array(g.attributes.position.count * 3);
      const [caps] = g.groups;
      const tint = [new THREE.Color(face), new THREE.Color(side)];
      for (let i = 0; i < col.length / 3; i++) tint[i < caps.count ? 0 : 1].toArray(col, i * 3);
      g.setAttribute('color', new THREE.BufferAttribute(col, 3));
      return g;
    };
    const geo = mergeGeometries([slab(body, wall, -wall / 2, 0x1b1b1f, 0x5a5a62), slab(cell(size * 0.43), size * 0.05, wall / 2, 0xffffff, 0xd8d8d8)])!.rotateX(-Math.PI / 2);
    const area = Math.abs(THREE.ShapeUtils.area(body));
    return { geo, at, r: Math.sqrt(area / Math.PI) };
  });
}

/** A puzzle cube mixed up with real turns, so every copy is a pattern the puzzle can really show. */
function cubeLook({ ctx, H, rand, v }: LookArgs): BrittleLook {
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
  // Two ways a wall can break; each copy of a shard is one instance.
  const walls = [0, 1].map((i) => breakWall(size, ctx.high ? 3 + i : 2 + i, rand));
  const shards = walls.flat().map((s) => ({ s, at: [] as THREE.Matrix4[], color: [] as number[], of: [] as number[] }));
  const up = new THREE.Vector3(0, 1, 0);
  const still: { whole: THREE.Object3D; holder: THREE.Object3D; home: THREE.Vector3; turn: THREE.Quaternion; layer: number }[] = [];
  cubies.forEach((c, k) => {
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
    still.push({ whole, holder, home: f.center, turn: whole.quaternion.clone(), layer: c.at.y });
    // The walls it is made of: every coloured one, and a few of the plain ones inside.
    let plain = k % (ctx.high ? 2 : 4) ? 0 : 1;
    COLORS.forEach((color, i) => {
      const dir = new THREE.Vector3().setComponent(i >> 1, i % 2 ? -1 : 1);
      const coloured = c.home.dot(dir) > 0.5;
      if (!coloured && plain-- <= 0) return;
      const spin = new THREE.Quaternion().setFromUnitVectors(up, dir);
      const way = Math.floor(rand() * 2);
      for (const s of walls[way]) {
        const local = new THREE.Vector3(s.at.x, size * 0.44, -s.at.y).applyQuaternion(spin);
        const to = shards.find((x) => x.s === s)!;
        to.at.push(new THREE.Matrix4().compose(local.applyQuaternion(whole.quaternion).add(whole.position), whole.quaternion.clone().multiply(spin), new THREE.Vector3(1, 1, 1)));
        to.color.push(coloured ? color : 0x1b1b1f);
        to.of.push(k);
      }
    });
  });
  const loose: Loose[] = shards
    .filter((x) => x.at.length)
    .map(({ s, at, color, of }) => {
      const mesh = new THREE.InstancedMesh(s.geo, new THREE.MeshPhysicalMaterial({ vertexColors: true, roughness: 0.48, clearcoat: 0.25, clearcoatRoughness: 0.3, envMapIntensity: 0.8 }), at.length);
      at.forEach((m, i) => {
        mesh.setMatrixAt(i, m);
        mesh.setColorAt(i, new THREE.Color(color[i]));
      });
      return { mesh, shape: { disc: [size * 0.055, s.r * 0.9] }, density: 0.9, hidden: true, speed: 1.5, of };
    });
  // What held it together: six axles, each with the spring that let its side turn.
  const core = new THREE.MeshStandardMaterial({ color: 0xb9bcc2, roughness: 0.5 });
  const steel = new THREE.MeshStandardMaterial({ color: 0xc9ced6, metalness: 0.9, roughness: 0.3 });
  const long = size * 0.8;
  const axle = new THREE.CylinderGeometry(size * 0.06, size * 0.085, long, 14);
  const coil = new THREE.TubeGeometry(
    new THREE.CatmullRomCurve3(Array.from({ length: 49 }, (_, i) => new THREE.Vector3(Math.cos((i / 8) * Math.PI * 2) * size * 0.11, long * (i / 48 - 0.35) * 0.6, Math.sin((i / 8) * Math.PI * 2) * size * 0.11))),
    120,
    size * 0.016,
    6,
  );
  for (const a of axes) {
    for (const side of [-1, 1]) {
      const turn = new THREE.Quaternion().setFromUnitVectors(up, a.clone().multiplyScalar(side));
      const holder = new THREE.Mesh(new THREE.BufferGeometry(), core);
      for (const m of [new THREE.Mesh(axle, core), new THREE.Mesh(coil, steel)]) {
        m.quaternion.copy(turn);
        m.castShadow = m.receiveShadow = true;
        holder.add(m);
      }
      const r = size * 0.1;
      const ends = [-1, 1].flatMap((y) => [-r, r].flatMap((x) => [-r, r].map((z) => new THREE.Vector3(x, (y * long) / 2, z).applyQuaternion(turn))));
      const f: Fragment = { points: ends, center: a.clone().multiplyScalar(side * size * 0.5).add(new THREE.Vector3(0, H / 2, 0)), volume: 1 };
      frags.push(f);
      meshes.set(f, holder);
    }
  }
  const atOnce = cubies.map(() => rand() < 0.4);
  const twist = new THREE.Quaternion();
  return {
    intact,
    frags,
    piece: (x) => meshes.get(x)!,
    mat: black,
    textures: [],
    geos: [box, tile, axle, coil],
    extra: [...stickers, core, steel],
    clip: 'cube',
    density: 0.6,
    clear: false,
    pulp: true,
    give: 0.03,
    fling: 2,
    loose,
    breaksAtOnce: (i) => atOnce[i],
    dust: { count: 120, colors: [0x222226, 0x55555c, 0xffffff], glitter: false },
    // The sides grind round against each other and seams open before it lets go.
    tick(_, { load, broken }) {
      if (broken) return;
      const k = smoothstep(0.35, 1, load);
      for (const c of still) {
        twist.setFromAxisAngle(up, [0.045, -0.06, 0.05][c.layer + 1] * k);
        for (const o of [c.whole, c.holder]) {
          o.position.copy(c.home).applyQuaternion(twist);
          const out = 1 + (c.layer ? 0.015 : 0.06) * k;
          o.position.x *= out;
          o.position.z *= out;
        }
        c.whole.quaternion.copy(twist).multiply(c.turn);
        c.holder.quaternion.copy(twist);
      }
    },
  };
}

export const make: Make = (ctx, v, at) => makeBrittle(ctx, ITEMS.cube, v, at, 59, cubeLook);
