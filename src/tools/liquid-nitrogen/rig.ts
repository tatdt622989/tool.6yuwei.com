// The machine, all on one low base: a clear double-walled glass dewar of liquid nitrogen on the left, a thick steel block
// on the right with a hammer hinged at its side, and between them a post whose arm swings a wire basket from one to the
// other. Only the look and the moving parts live here; the stage decides when things move.
import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { brushedSteel, chrome as chromeMaps, paintedMetal, type PbrSet } from '../../lib/studio3d/pbr';
import { clearMaterial, disposeTree, glassy, lathe, noise3 } from './parts';

/** The base everything stands on: its sides and the height of its top. */
export const BASE = { x0: -1.24, x1: 1.4, z0: -1.02, z1: 0.52, top: 0.06 };
/** The dewar (all heights in the scene): its middle, inside radius, glass outside, inside floor, the nitrogen's level and its rim. */
export const DEWAR = { x: -0.64, r: 0.4, outer: 0.48, floor: 0.22, level: 0.79, top: 1.0 };
/** The steel block things are tested on: its middle, top, and how far it reaches. */
export const PLATE = { x: 0.7, z: 0, top: 0.2, w: 1.04, d: 0.8 };
/** Where things sit on the block (z), and how far apart the two of a duel sit (x). */
export const SPOT_Z = 0;
export const PAIR_X = 0.215;
/** The post, behind and between the two, the same distance from both. */
export const POST = { x: 0.03, z: -0.72, top: 2.55 };
/** From the post to the arm's tip, and the turns that put the tip over the dewar and over the block. */
export const ARM_R = Math.hypot(DEWAR.x - POST.x, -POST.z);
export const TURN = { dewar: Math.atan2(DEWAR.x - POST.x, -POST.z), plate: Math.atan2(PLATE.x - POST.x, SPOT_Z - POST.z) };
/** Arm tip to the basket's rim: a rod, then three wires. Long enough that the arm stays over the rim. */
export const HANG = 0.46;
const ROD = 0.25;
/** One basket, and each of a pair. */
export const BASKET = { r: 0.3, h: 0.36 };
export const BASKET2 = { r: 0.185, h: 0.32 };
/**
 * Hammers swing side to side, hinged on a stand beside what they hit: hinge height, half the head's length and its
 * radius, and the arm's length (hinge to the head's middle) for one thing or for each of a pair.
 */
export const HAMMER = { y: 0.46, half: 0.115, r: 0.075, len: 0.47, len2: 0.47 - PAIR_X };
/** Hammer raised, leaning back past upright. */
export const HAMMER_UP = (100 * Math.PI) / 180;

export interface Rig {
  group: THREE.Group;
  /** Turns the arm (radians, see TURN) and sets its height; the basket's rim hangs HANG below. */
  setArm(turn: number, y: number, t: number): void;
  setBaskets(n: 1 | 2): void;
  /** Opens the baskets' floors, 0–1. */
  setFlaps(open: number): void;
  setHammers(n: 1 | 2, angles: number[]): void;
  /** Where basket `i`'s floor is, in the scene. */
  basketFloor(i: number, out: THREE.Vector3): THREE.Vector3;
  /** Moves the nitrogen's surface: how hard it boils (0–1), where things are in it, and how deep it is. */
  setLiquid(t: number, boil: number, level: number, holes: THREE.Vector3[]): void;
  /** Frost on the dewar's rim, 0–1. */
  setRime(x: number): void;
  dispose(): void;
}

function mapsOf({ dispose: _, ...maps }: PbrSet) {
  return Object.fromEntries(Object.entries(maps).filter(([, v]) => v)) as Partial<THREE.MeshStandardMaterialParameters>;
}

/** Wire tubes along a list of polylines, merged into one geometry. */
function wires(lines: THREE.Vector3[][], r: number): THREE.BufferGeometry {
  const parts = lines.map((pts) => (pts.length === 2 ? cylinderBetween(pts[0], pts[1], r) : new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts, false, 'catmullrom', 0), pts.length * 4, r, 6, false)));
  const g = mergeGeometries(parts)!;
  for (const p of parts) p.dispose();
  return g;
}

function cylinderBetween(a: THREE.Vector3, b: THREE.Vector3, r: number): THREE.BufferGeometry {
  const d = new THREE.Vector3().subVectors(b, a);
  const g = new THREE.CylinderGeometry(r, r, d.length(), 6, 1, true);
  g.translate(0, d.length() / 2, 0);
  g.applyQuaternion(new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), d.normalize()));
  g.translate(a.x, a.y, a.z);
  return g;
}

const ring = (r: number, y: number, n = 48) => Array.from({ length: n + 1 }, (_, i) => new THREE.Vector3(Math.cos((i / n) * Math.PI * 2) * r, y, Math.sin((i / n) * Math.PI * 2) * r));

/** A wire basket on its floor (y = 0): rings and uprights, and two half floors hinged at the sides that drop open. */
function basket(r: number, h: number, mat: THREE.Material) {
  const group = new THREE.Group();
  const w = 0.0062;
  const lines: THREE.Vector3[][] = [ring(r, 0.004, 40), ring(r, h * 0.5, 40), ring(r, h, 40), ring(r * 1.04, h - 0.012, 40)];
  const ups = r > 0.25 ? 16 : 12;
  for (let i = 0; i < ups; i++) {
    const a = (i / ups) * Math.PI * 2;
    lines.push([new THREE.Vector3(Math.cos(a) * r, 0.004, Math.sin(a) * r), new THREE.Vector3(Math.cos(a) * r, h, Math.sin(a) * r)]);
  }
  const frame = new THREE.Mesh(wires(lines, w), mat);
  // Each half floor is hinged along its outer edge (x = ±r) and drawn from that hinge: a half ring, the straight edge
  // where the halves meet, and a grid of wires.
  const flaps = [-1, 1].map((side) => {
    const pivot = new THREE.Group();
    pivot.position.set(side * r, 0.004, 0);
    const at = (x: number, z: number) => new THREE.Vector3(x - side * r, 0, z);
    const fl: THREE.Vector3[][] = [Array.from({ length: 21 }, (_, i) => {
      const a = -Math.PI / 2 + (i / 20) * Math.PI;
      return at(side * r * Math.cos(a), r * Math.sin(a));
    })];
    fl.push([at(0, -r), at(0, r)]);
    for (let k = 1; k <= 4; k++) {
      const x = (k / 5) * r;
      const z = Math.sqrt(r * r - x * x) * 0.99;
      fl.push([at(side * x, -z), at(side * x, z)]);
    }
    for (const k of [-0.6, -0.2, 0.2, 0.6]) fl.push([at(0, k * r), at(side * Math.sqrt(1 - k * k) * r * 0.99, k * r)]);
    const m = new THREE.Mesh(wires(fl, w * 0.85), mat);
    m.castShadow = true;
    pivot.add(m);
    group.add(pivot);
    return { pivot, side };
  });
  frame.castShadow = true;
  group.add(frame);
  return { group, flaps };
}

export function buildRig(): Rig {
  const group = new THREE.Group();
  const paintMaps = paintedMetal(11, new THREE.Color(0x2c68a0), [4, 2]);
  const paint = new THREE.MeshPhysicalMaterial({ ...mapsOf(paintMaps), normalScale: new THREE.Vector2(0.35, 0.35), roughness: 1, metalness: 1, clearcoat: 0.35, clearcoatRoughness: 0.4 });
  const steelMaps = brushedSteel(23, [2, 2]);
  const steel = new THREE.MeshStandardMaterial({ color: 0xaab1b9, ...mapsOf(steelMaps), normalScale: new THREE.Vector2(0.25, 0.25), roughness: 1.1, metalness: 1 });
  // Not all metal: bare steel would show no shadows, and things would seem to float on it.
  const plateSteel = steel.clone();
  Object.assign(plateSteel, { metalness: 0.62, color: new THREE.Color(0x9aa2ab) });
  const chromeSet = chromeMaps(31, [1, 1]);
  const chrome = new THREE.MeshStandardMaterial({ color: 0xe6eaee, metalness: 1, roughness: 0.16, ...mapsOf(chromeSet) });
  const forged = new THREE.MeshStandardMaterial({ color: 0x3b3f45, metalness: 0.9, roughness: 0.42 });
  const wireMat = new THREE.MeshStandardMaterial({ color: 0xd9dee4, metalness: 1, roughness: 0.25 });
  const rimeMat = new THREE.MeshStandardMaterial({ color: 0xe8eef4, roughness: 0.95, transparent: true, opacity: 0, depthWrite: false });
  const add = (geo: THREE.BufferGeometry, mat: THREE.Material, x = 0, y = 0, z = 0, parent: THREE.Object3D = group) => {
    const m = new THREE.Mesh(geo, mat);
    m.position.set(x, y, z);
    m.castShadow = m.receiveShadow = true;
    parent.add(m);
    return m;
  };

  // ----- Base -----
  const baseMaps = paintedMetal(17, new THREE.Color(0x2b3038), [6, 3]);
  const basePaint = new THREE.MeshPhysicalMaterial({ ...mapsOf(baseMaps), normalScale: new THREE.Vector2(0.3, 0.3), roughness: 1, metalness: 1, clearcoat: 0.2, clearcoatRoughness: 0.5 });
  add(new RoundedBoxGeometry(BASE.x1 - BASE.x0, BASE.top, BASE.z1 - BASE.z0, 4, 0.02), basePaint, (BASE.x0 + BASE.x1) / 2, BASE.top / 2, (BASE.z0 + BASE.z1) / 2);

  // ----- Dewar -----
  const dewar = new THREE.Group();
  dewar.position.set(DEWAR.x, BASE.top, 0);
  group.add(dewar);
  const { r, outer } = DEWAR;
  const floor = DEWAR.floor - BASE.top;
  const top = DEWAR.top - BASE.top;
  // Steel base cup and foot.
  add(lathe([[0, 0], [outer + 0.045, 0], [outer + 0.05, 0.012], [outer + 0.05, 0.03], [outer + 0.022, 0.04], [outer + 0.022, 0.15], [outer + 0.012, 0.158], [outer + 0.004, 0.158]], 96), steel, 0, 0, 0, dewar);
  // The rim: a steel collar over the glass lip, with a rolled edge.
  add(lathe([[r - 0.012, top - 0.075], [r - 0.012, top - 0.01], [r - 0.004, top], [outer + 0.01, top], [outer + 0.022, top - 0.012], [outer + 0.022, top - 0.085], [outer + 0.012, top - 0.093], [outer + 0.002, top - 0.093]], 96), steel, 0, 0, 0, dewar);
  const rime = add(lathe([[r - 0.016, top - 0.07], [r - 0.016, top - 0.005], [r - 0.002, top + 0.006], [outer + 0.012, top + 0.006], [outer + 0.027, top - 0.012], [outer + 0.027, top - 0.06]], 96), rimeMat, 0, 0, 0, dewar);
  rime.castShadow = false;
  glassy(rime, 4);
  // Double glass wall, joined at the top under the collar; clear, so what is inside shows.
  const glassProfile: [number, number][] = [[0.02, floor - 0.05], [outer - 0.03, floor - 0.075], [outer - 0.004, floor - 0.06], [outer, floor - 0.03]];
  for (let i = 0; i <= 12; i++) glassProfile.push([outer, lerpN(floor, top - 0.06, i / 12)]);
  glassProfile.push([outer - 0.01, top - 0.035], [(outer + r) / 2, top - 0.02], [r + 0.008, top - 0.035]);
  for (let i = 12; i >= 0; i--) glassProfile.push([r, lerpN(floor + 0.02, top - 0.06, i / 12)]);
  glassProfile.push([r - 0.01, floor + 0.004], [r - 0.03, floor], [0, floor]);
  const glassGeo = lathe(glassProfile, 128);
  const glassBack = glassy(new THREE.Mesh(glassGeo, clearMaterial({ face: 0.02, edge: 0.3, env: 0.6, side: THREE.BackSide })), 1);
  const glassFront = glassy(new THREE.Mesh(glassGeo, clearMaterial({ face: 0.012, edge: 0.45, env: 0.9 })), 8);
  dewar.add(glassBack, glassFront);

  // The nitrogen: a pale clear column, and its surface, which boils.
  const column = glassy(new THREE.Mesh(new THREE.CylinderGeometry(r - 0.004, r - 0.004, 1, 96, 1, true), clearMaterial({ tint: 0xb4d6f0, face: 0.07, edge: 0.32, env: 0.55, side: THREE.DoubleSide })), 3);
  dewar.add(column);
  const RINGS = 14;
  const SEG = 72;
  const surfGeo = new THREE.BufferGeometry();
  const sp = new Float32Array((RINGS * SEG + 1) * 3);
  const sIdx: number[] = [];
  for (let k = 0; k < RINGS; k++)
    for (let i = 0; i < SEG; i++) {
      const a = 1 + k * SEG + i;
      const b = 1 + k * SEG + ((i + 1) % SEG);
      if (k === 0) sIdx.push(0, b, a);
      else sIdx.push(a - SEG, b - SEG, a, b - SEG, b, a);
    }
  surfGeo.setAttribute('position', new THREE.BufferAttribute(sp, 3));
  surfGeo.setIndex(sIdx);
  const surface = glassy(new THREE.Mesh(surfGeo, clearMaterial({ tint: 0xcfe8ff, face: 0.06, edge: 0.34, env: 1.1, side: THREE.DoubleSide })), 4);
  surface.frustumCulled = false;
  dewar.add(surface);
  // The bright line where the liquid meets the glass, so the level reads as liquid and not as a lid.
  const meniscus = glassy(new THREE.Mesh(new THREE.TorusGeometry(r - 0.005, 0.004, 8, 128).rotateX(Math.PI / 2), clearMaterial({ tint: 0xeaf6ff, face: 0.55, edge: 0.9, env: 1.6 })), 5);
  dewar.add(meniscus);

  // ----- Block -----
  const plate = new THREE.Group();
  plate.position.set(PLATE.x, BASE.top, PLATE.z);
  group.add(plate);
  const blockH = PLATE.top - BASE.top;
  add(new RoundedBoxGeometry(PLATE.w, blockH, PLATE.d, 4, 0.016), plateSteel, 0, blockH / 2, 0, plate);

  // ----- Hammers -----
  // Each stands on the block beside what it hits and swings across, side to side. Built with the arm along +x from the
  // hinge; `dir` -1 turns it round to reach left. Inner group z rotation raises it.
  const stand = (x: number) => {
    const g = new THREE.Group();
    g.position.set(x, PLATE.top, SPOT_Z - 0.105);
    group.add(g);
    const h = HAMMER.y - PLATE.top;
    add(new RoundedBoxGeometry(0.09, 0.03, 0.12, 2, 0.008), paint, 0, 0.015, 0, g);
    add(new RoundedBoxGeometry(0.06, h + 0.05, 0.06, 3, 0.014), paint, 0, (h + 0.05) / 2, 0, g);
    add(new THREE.CylinderGeometry(0.016, 0.016, 0.11, 20).rotateX(Math.PI / 2), chrome, 0, h, 0.05, g);
    return g;
  };
  const hammer = (x: number, dir: 1 | -1, len: number) => {
    const pivot = new THREE.Group();
    pivot.position.set(x, HAMMER.y, SPOT_Z);
    pivot.rotation.y = dir === 1 ? 0 : Math.PI;
    group.add(pivot);
    const arm = new THREE.Group();
    pivot.add(arm);
    add(new THREE.CylinderGeometry(0.036, 0.036, 0.06, 28).rotateX(Math.PI / 2), paint, 0, 0, 0, arm);
    add(new RoundedBoxGeometry(len - 0.02, 0.042, 0.036, 3, 0.012), paint, (len - 0.02) / 2, 0, 0, arm);
    const head = new THREE.Group();
    head.position.x = len;
    arm.add(head);
    // The head's long axis is upright when the arm is level: its striking face points down.
    add(new THREE.CylinderGeometry(HAMMER.r, HAMMER.r, HAMMER.half * 2 - 0.03, 40), forged, 0, 0, 0, head);
    for (const sy of [-1, 1]) {
      add(new THREE.CylinderGeometry(HAMMER.r * 0.96, HAMMER.r, 0.015, 40), chrome, 0, sy * (HAMMER.half - 0.0225), 0, head).scale.y = sy;
      add(new THREE.CylinderGeometry(HAMMER.r * 0.9, HAMMER.r * 0.96, 0.008, 40), chrome, 0, sy * (HAMMER.half - 0.0115), 0, head).scale.y = sy;
    }
    add(new THREE.BoxGeometry(0.03, 0.05, 0.05), paint, -HAMMER.r + 0.006, 0, 0, head);
    return { pivot, arm };
  };
  const left = PLATE.x - PAIR_X - HAMMER.len2;
  const right = PLATE.x + HAMMER.len;
  const standL = stand(left);
  stand(right);
  /** One hammer for one thing; a pair from both sides for a duel. */
  const hammers = [hammer(right, -1, HAMMER.len), hammer(left, 1, HAMMER.len2), hammer(right, -1, HAMMER.len2)];

  // ----- Post and arm -----
  const post = new THREE.Group();
  post.position.set(POST.x, BASE.top, POST.z);
  group.add(post);
  add(lathe([[0, 0], [0.24, 0], [0.25, 0.01], [0.25, 0.05], [0.2, 0.075], [0.07, 0.09], [0, 0.09]], 64), paint, 0, 0, 0, post);
  add(new THREE.CylinderGeometry(0.05, 0.05, POST.top - 0.09, 40), chrome, 0, 0.09 + (POST.top - 0.09) / 2, 0, post);
  add(new THREE.CylinderGeometry(0.065, 0.065, 0.05, 40), paint, 0, POST.top, 0, post);
  const swing = new THREE.Group();
  post.add(swing);
  add(new RoundedBoxGeometry(0.17, 0.2, 0.17, 3, 0.025), paint, 0, 0, 0, swing);
  add(new RoundedBoxGeometry(0.08, 0.06, ARM_R + 0.04, 3, 0.015), paint, 0, 0.05, ARM_R / 2 + 0.02, swing);
  // Motor at the tip, then the rod the basket hangs from.
  add(new THREE.CylinderGeometry(0.05, 0.05, 0.11, 32), paint, 0, 0.05, ARM_R, swing);
  add(new THREE.CylinderGeometry(0.052, 0.052, 0.016, 32), chrome, 0, 0.11, ARM_R, swing);
  const swivel = new THREE.Group();
  swivel.position.set(0, -0.005, ARM_R);
  swing.add(swivel);
  add(new THREE.CylinderGeometry(0.012, 0.012, ROD, 16), chrome, 0, -ROD / 2, 0, swivel);

  // Hangers: one basket, or a bar with two.
  const one = new THREE.Group();
  const two = new THREE.Group();
  swivel.add(one, two);
  const hanger = (r: number, h: number, x: number, parent: THREE.Group) => {
    const g = new THREE.Group();
    g.position.x = x;
    parent.add(g);
    const lines: THREE.Vector3[][] = [];
    for (let i = 0; i < 3; i++) {
      const a = (i / 3) * Math.PI * 2 + Math.PI / 6;
      lines.push([new THREE.Vector3(0, -ROD, 0), new THREE.Vector3(Math.cos(a) * r, -HANG, Math.sin(a) * r)]);
    }
    const m = new THREE.Mesh(wires(lines, 0.0045), wireMat);
    m.castShadow = true;
    g.add(m);
    add(new THREE.SphereGeometry(0.018, 16, 12), chrome, 0, -ROD, 0, g);
    const b = basket(r, h, wireMat);
    b.group.position.y = -HANG - h;
    g.add(b.group);
    return { g, ...b };
  };
  const single = [hanger(BASKET.r, BASKET.h, 0, one)];
  add(new RoundedBoxGeometry(2 * PAIR_X + 0.08, 0.03, 0.04, 2, 0.01), chrome, 0, -ROD, 0, two);
  const pair = [hanger(BASKET2.r, BASKET2.h, -PAIR_X, two), hanger(BASKET2.r, BASKET2.h, PAIR_X, two)];
  for (const h of pair) h.g.position.y = 0;
  two.visible = false;
  let hangers = single;

  group.traverse((o) => {
    if (o instanceof THREE.Mesh && !o.userData.noAO && o !== glassBack && o !== glassFront) o.receiveShadow = true;
  });

  const v = new THREE.Vector3();
  return {
    group,
    setArm(turn, y) {
      swing.position.y = y - BASE.top;
      swing.rotation.y = turn;
      // The swivel keeps the baskets lined up with the plate and the dewar wherever the arm points.
      swivel.rotation.y = -turn;
    },
    setBaskets(n) {
      one.visible = n === 1;
      two.visible = n === 2;
      hangers = n === 1 ? single : pair;
    },
    setFlaps(open) {
      for (const h of [...single, ...pair]) for (const f of h.flaps) f.pivot.rotation.z = f.side * open * 1.75;
    },
    setHammers(n, angles) {
      standL.visible = n === 2;
      hammers.forEach((h, i) => {
        const on = n === 1 ? i === 0 : i > 0;
        h.pivot.visible = on;
        h.arm.rotation.z = (n === 1 ? angles[0] : angles[i - 1]) ?? HAMMER_UP;
      });
    },
    basketFloor(i, out) {
      const h = hangers[Math.min(i, hangers.length - 1)];
      return h.group.getWorldPosition(out).add(v.set(0, 0.008, 0));
    },
    setLiquid(t, boil, level, holes) {
      level -= BASE.top;
      column.position.y = (floor + level) / 2;
      column.scale.y = level - floor;
      meniscus.position.y = level + 0.002;
      const amp = 0.004 + 0.028 * boil;
      for (let k = 0; k <= RINGS; k++) {
        const rr = (k / RINGS) * (r - 0.006);
        const n0 = k === 0 ? 1 : SEG;
        for (let i = 0; i < n0; i++) {
          const a = (i / SEG) * Math.PI * 2;
          const x = Math.cos(a) * rr;
          const z = Math.sin(a) * rr;
          let y = amp * (noise3(x * 9 + t * 1.7, t * 2.3, z * 9) * 0.6 + noise3(x * 23 - t * 3.1, t * 4, z * 23) * 0.4 * boil);
          // A dome of rising vapour over each thing in the liquid.
          for (const hpt of holes) {
            const d2 = (x - (hpt.x - DEWAR.x)) ** 2 + (z - hpt.z) ** 2;
            y += boil * 0.035 * Math.exp(-d2 / 0.02) * (0.7 + 0.3 * noise3(x * 15, t * 6, z * 15));
          }
          // Held down at the glass.
          y *= Math.min(1, ((r - rr) / 0.04) ** 0.5);
          const j = k === 0 ? 0 : 1 + (k - 1) * SEG + i;
          if (k === 0) sp.set([0, level + y, 0], 0);
          else sp.set([x, level + y, z], j * 3);
        }
      }
      surfGeo.attributes.position.needsUpdate = true;
      surfGeo.computeVertexNormals();
    },
    setRime(x) {
      rimeMat.opacity = 0.9 * x;
      rime.visible = x > 0.01;
    },
    dispose() {
      disposeTree(group);
      paintMaps.dispose();
      steelMaps.dispose();
      chromeSet.dispose();
      baseMaps.dispose();
    },
  };
}

const lerpN = (a: number, b: number, k: number) => a + (b - a) * k;
