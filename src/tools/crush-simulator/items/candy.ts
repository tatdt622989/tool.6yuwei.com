import * as THREE from 'three';
import { shellFracture, type Rand } from '../fracture';
import { ITEMS } from '../logic';
import { makeBrittle, type BrittleLook, type LookArgs } from './brittle';
import type { Make } from './parts';

const COLORS = [0xe8172c, 0xff7a00, 0xffc800, 0x28b446, 0x1382e0, 0x8a35c9, 0xff5fa2];
/** Jar radius and wall, sweet radius. */
const R = 0.24;
const WALL = 0.014;
const BALL = 0.044;

/** Drops balls one by one into the jar: each falls to the lowest gap it can find among the ones already there. */
function fill(n: number, top: number, rand: Rand): THREE.Vector3[] {
  const out: THREE.Vector3[] = [];
  const room = R - WALL - BALL - 0.004;
  for (let i = 0; i < n; i++) {
    let best: THREE.Vector3 | null = null;
    for (let t = 0; t < 70; t++) {
      const a = rand() * Math.PI * 2;
      // Some tries hug the glass, where they are seen.
      const r = t % 2 ? room : Math.sqrt(rand()) * room;
      const p = new THREE.Vector3(Math.cos(a) * r, 0.03 + BALL, Math.sin(a) * r);
      for (const q of out) {
        const d = Math.hypot(p.x - q.x, p.z - q.z);
        if (d < BALL * 2) p.y = Math.max(p.y, q.y + Math.sqrt(4 * BALL * BALL - d * d));
      }
      if (!best || p.y < best.y) best = p;
    }
    if (!best || best.y > top) break;
    out.push(best);
  }
  return out;
}

function candyLook({ ctx, H, rand, v }: LookArgs): BrittleLook {
  const LID = 0.07;
  const GH = H - LID;
  const prof = [
    [0, 0],
    [R - 0.02, 0],
    [R - 0.004, 0.008],
    [R, 0.03],
    [R, GH - 0.004],
    [R - WALL / 2, GH],
    [R - WALL, GH - 0.004],
    [R - WALL, 0.04],
    [R - WALL - 0.016, 0.026],
    [0, 0.024],
  ].map(([x, y]) => new THREE.Vector2(x, y));
  const geo = new THREE.LatheGeometry(prof, 72);
  // Plain see-through glass: a refracting one would hide the sweets, which are drawn in the same pass.
  const glass = new THREE.MeshPhysicalMaterial({ color: 0xe6f3f5, transparent: true, opacity: 0.2, roughness: 0.03, envMapIntensity: 1.7, depthWrite: false, side: THREE.DoubleSide, forceSinglePass: true });
  const intact = new THREE.Group();
  const jar = new THREE.Mesh(geo, glass);
  jar.renderOrder = 2;
  jar.userData.noAO = true;
  const lidMat = new THREE.MeshPhysicalMaterial({ color: [0xd8242f, 0x1f78c8, 0x2c9c50, 0xe0a11b][v.k % 4], roughness: 0.28, metalness: 0.35, clearcoat: 1, clearcoatRoughness: 0.1 });
  const lidGeo = new THREE.LatheGeometry(
    [
      [0, LID],
      [R - 0.03, LID],
      [R + 0.004, LID - 0.006],
      [R + 0.013, LID - 0.02],
      [R + 0.013, 0.004],
      [R + 0.008, 0],
      [R - 0.02, 0],
      [0, 0.002],
    ]
      .reverse()
      .map(([x, y]) => new THREE.Vector2(x, y)),
    96,
  );
  // Grip ridges round the edge.
  const lp = lidGeo.attributes.position as THREE.BufferAttribute;
  for (let i = 0; i < lp.count; i++) {
    const r = Math.hypot(lp.getX(i), lp.getZ(i));
    if (r < R + 0.01) continue;
    const k = 1 + 0.008 * Math.sign(Math.sin(Math.atan2(lp.getZ(i), lp.getX(i)) * 48));
    lp.setX(i, lp.getX(i) * k);
    lp.setZ(i, lp.getZ(i) * k);
  }
  lidGeo.computeVertexNormals();
  const lid = new THREE.Mesh(lidGeo, lidMat);
  lid.position.y = GH;
  intact.add(jar, lid);

  const spots = fill(ctx.high ? 120 : 90, GH - BALL * 1.3, rand);
  const balls = new THREE.InstancedMesh(new THREE.SphereGeometry(BALL, 24, 16), new THREE.MeshPhysicalMaterial({ roughness: 0.16, clearcoat: 1, clearcoatRoughness: 0.04 }), spots.length);
  const m = new THREE.Matrix4();
  spots.forEach((p, i) => {
    balls.setMatrixAt(i, m.makeTranslation(p.x, p.y, p.z));
    balls.setColorAt(i, new THREE.Color(COLORS[Math.floor(rand() * COLORS.length)]));
  });

  const frags = shellFracture({ radiusBottom: R, radiusTop: R, height: GH, base: 0.024, wall: WALL, around: 13, up: 6 }, rand);
  // The lid comes off in one piece.
  const ring: THREE.Vector3[] = [];
  for (let i = 0; i < 20; i++) for (const y of [-LID / 2, LID / 2]) ring.push(new THREE.Vector3(Math.cos((i / 20) * Math.PI * 2) * R, y, Math.sin((i / 20) * Math.PI * 2) * R));
  const lidFrag = { points: ring, center: new THREE.Vector3(0, GH + LID / 2, 0), volume: 1 };
  const flyingLid = new THREE.Mesh(lidGeo.clone().translate(0, -LID / 2, 0), lidMat);
  return {
    intact,
    frags: [...frags, lidFrag],
    piece: (f) => (f === lidFrag ? flyingLid : undefined),
    mat: glass,
    textures: [],
    geos: [geo, lidGeo],
    extra: [lidMat],
    density: 2.4,
    clear: true,
    pulp: true,
    loose: [{ mesh: balls, shape: { ball: BALL }, density: 1.4, speed: 0.55, crumbs: ctx.high ? 12 : 7 }],
    dust: { count: 200, colors: [0xe8f4f0, 0xffffff], glitter: false },
  };
}

export const make: Make = (ctx, v, at) => makeBrittle(ctx, ITEMS.candy, v, at, 61, candyLook);
