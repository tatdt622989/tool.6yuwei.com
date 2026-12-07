import * as THREE from 'three';
import type { Fragment } from '../fracture';
import { ITEMS } from '../logic';
import { chips } from './bits';
import { makeBrittle, type BrittleLook, type LookArgs } from './brittle';
import { Puddle } from './effects';
import { Drops, type Make, type Place } from './parts';

/** One square of a bar, and how many there are across and deep. */
const S = 0.158;
const NX = 4;
const NZ = 3;
/** Bars in the pile from the bottom up: dark, milk, strawberry, white. */
const BARS = [0x3a1a0e, 0x84431f, 0xee7f95, 0xffedc2];

/** A square with sloping sides and a sunken panel on top, joined to its neighbours by a thin foot. */
function square(h: number): THREE.BufferGeometry {
  const e = S / 2;
  // Rings from the foot up and over: half width, height.
  const rings: [number, number][] = [
    [e, 0],
    [e, h * 0.4],
    [e * 0.95, h * 0.46],
    [e * 0.82, h * 0.94],
    [e * 0.77, h],
    [e * 0.6, h],
    [e * 0.56, h * 0.93],
  ];
  const pos: number[] = [];
  const quad = (a: number[], b: number[], c: number[], d: number[]) => pos.push(...a, ...b, ...c, ...a, ...c, ...d);
  const at = (k: number, [r, y]: [number, number]) => {
    const [x, z] = [
      [-1, 1],
      [1, 1],
      [1, -1],
      [-1, -1],
    ][k % 4];
    return [x * r, y, z * r];
  };
  for (let i = 0; i + 1 < rings.length; i++) for (let k = 0; k < 4; k++) quad(at(k, rings[i]), at(k + 1, rings[i]), at(k + 1, rings[i + 1]), at(k, rings[i + 1]));
  const last = rings[rings.length - 1];
  quad(at(0, last), at(1, last), at(2, last), at(3, last));
  quad(at(3, rings[0]), at(2, rings[0]), at(1, rings[0]), at(0, rings[0]));
  const g = new THREE.BufferGeometry().setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  g.computeVertexNormals();
  return g;
}

function chocoLook({ ctx, H, rand, v }: LookArgs, at: Place): BrittleLook {
  const h = H / BARS.length;
  const geo = square(h).translate(0, -h / 2, 0);
  const order = BARS.map((_, i) => BARS[(i + v.k) % BARS.length]);
  const mats = order.map((color) => new THREE.MeshPhysicalMaterial({ color: new THREE.Color(color).multiplyScalar(color === 0xffedc2 ? 1.05 : 1.4), roughness: 0.45, clearcoat: 0.35, clearcoatRoughness: 0.3 }));
  const intact = new THREE.Group();
  const frags: Fragment[] = [];
  const meshes = new Map<Fragment, THREE.Mesh>();
  const up = new THREE.Vector3(0, 1, 0);
  const spots: { m: THREE.Matrix4; of: number; tint: number }[] = [];
  order.forEach((color, b) => {
    // Piled by hand: each bar is turned a little.
    const turn = new THREE.Quaternion().setFromAxisAngle(up, 0.42 + (rand() - 0.5) * 0.22);
    const slip = new THREE.Vector3((rand() - 0.5) * 0.02, 0, (rand() - 0.5) * 0.02);
    for (let i = 0; i < NX; i++) {
      for (let j = 0; j < NZ; j++) {
        const p = new THREE.Vector3((i - (NX - 1) / 2) * S, (b + 0.5) * h, (j - (NZ - 1) / 2) * S).applyQuaternion(turn).add(slip);
        const whole = new THREE.Mesh(geo, mats[b]);
        whole.position.copy(p);
        whole.quaternion.copy(turn);
        intact.add(whole);
        const e = S * 0.48;
        const points = [-e, e].flatMap((x) => [-h / 2, h / 2].flatMap((y) => [-e, e].map((z) => new THREE.Vector3(x, y, z).applyQuaternion(turn))));
        const f: Fragment = { points, center: p, volume: 1 };
        const holder = new THREE.Mesh(new THREE.BufferGeometry(), mats[b]);
        const body = new THREE.Mesh(geo, mats[b]);
        body.quaternion.copy(turn);
        body.castShadow = body.receiveShadow = true;
        holder.add(body);
        const of = frags.push(f) - 1;
        meshes.set(f, holder);
        for (let n = 0; n < (ctx.high ? 5 : 3); n++) {
          const q = new THREE.Vector3((rand() - 0.5) * S * 0.7, (rand() - 0.5) * h * 0.6, (rand() - 0.5) * S * 0.7).applyQuaternion(turn).add(p);
          spots.push({ m: new THREE.Matrix4().compose(q, new THREE.Quaternion().setFromEuler(new THREE.Euler(rand() * 2 - 1, rand() * 6, rand() * 2 - 1)), new THREE.Vector3(1, 1, 1).multiplyScalar(0.35 + rand() ** 1.5 * 1.05)), of, tint: color });
        }
      }
    }
  });
  const atOnce = frags.map(() => rand() < 0.3);
  const caramel = [0xd98a1e, 0xe9a53a, 0xc4730f].map((c) => new THREE.Color(c));
  return {
    intact,
    frags,
    piece: (f) => meshes.get(f)!,
    mat: mats[0],
    textures: [],
    geos: [geo],
    extra: mats.slice(1),
    clip: 'choco',
    density: 1.2,
    clear: false,
    pulp: true,
    give: 0.05,
    fling: 1.3,
    breaksAtOnce: (i) => atOnce[i],
    loose: chips({ rand, kinds: 4, r: 0.04, layers: [{ depth: 0.022, color: 0xffffff, side: 0xf2e6dc }], mat: { color: new THREE.Color(1.15, 1.15, 1.15), roughness: 0.6 }, density: 1.2, at: spots }),
    dust: { count: 110, colors: order, glitter: false },
    effects: [
      new Drops(ctx.free, at, { colors: caramel, count: 90, r: 0.2, y: 0.22, speed: 0.95, up: 1.15, size: 1 }),
      new Puddle(ctx.free, at, { color: 0xd88a1c, r: 0.46, opacity: 0.92, seconds: 2.4 }),
    ],
  };
}

export const make: Make = (ctx, v, at) => makeBrittle(ctx, ITEMS.choco, v, at, 79, (a) => chocoLook(a, at));
