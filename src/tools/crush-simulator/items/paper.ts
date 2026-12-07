import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { ConvexGeometry } from 'three/addons/geometries/ConvexGeometry.js';
import { voronoiFracture } from '../fracture';
import { ITEMS } from '../logic';
import { makeBrittle, type BrittleLook, type LookArgs } from './brittle';
import { Flash, Flutter, Smoke } from './effects';
import type { Make, Place } from './parts';
import { setRest, solidMaterial } from './solid';

/** Half the width and half the depth of a sheet. */
const X = 0.31;
const Z = 0.22;

/** The paper band round the middle: blue, red, green, kraft. */
const BANDS = [0x1f5fd0, 0xd0322b, 0x1f8a55, 0xb98a55];

function paperLook({ ctx, H, rand, v }: LookArgs, at: Place): BrittleLook {
  const yaw = 0.5;
  const turn = new THREE.Matrix4().makeRotationY(yaw);
  const white = new THREE.Color(1.28, 1.25, 1.18);
  // Hundreds of sheets: their edges are drawn by height, so a torn-off wad shows the same layers.
  const mat = solidMaterial(
    { roughness: 0.85 },
    /* glsl */ `
    vec3 q = vec3(p.x * ${Math.cos(yaw).toFixed(4)} - p.z * ${Math.sin(yaw).toFixed(4)}, p.y, p.x * ${Math.sin(yaw).toFixed(4)} + p.z * ${Math.cos(yaw).toFixed(4)});
    float edge = max(abs(q.x) / ${X.toFixed(3)}, abs(q.z) / ${Z.toFixed(3)});
    float sheet = sNoise(vec3(q.x * 3.0, q.y * 420.0, q.z * 3.0)) * 0.6 + sNoise(vec3(q.x * 2.0, q.y * 130.0, q.z * 2.0)) * 0.4;
    color = uPaper * (0.6 + 0.4 * smoothstep(0.2, 0.62, sheet));
    h = 0.0024 * sheet;
    rough = 0.88;
    if (edge > 0.985 && abs(q.x) < 0.085) {
      color = uBand * (0.92 + 0.08 * sNoise(q * 60.0));
      h = 0.0;
      rough = 0.5;
    }
  `,
    { uBand: new THREE.Color(BANDS[v.k % BANDS.length]), uPaper: white },
  );
  const intact = new THREE.Group();
  const geos: THREE.BufferGeometry[] = [];
  // A pile squared up by hand: wads of sheets, each a hair out of line.
  const wads = 15;
  for (let i = 0; i < wads; i++) {
    const t = H / wads;
    const off = i === 0 ? 0 : 0.004;
    const g = new RoundedBoxGeometry(X * 2, t * 0.995, Z * 2, 2, 0.0025).translate((rand() - 0.5) * off, (i + 0.5) * t, (rand() - 0.5) * off);
    geos.push(setRest(g.applyMatrix4(turn)));
    intact.add(new THREE.Mesh(g, mat));
  }
  const strap = new THREE.MeshStandardMaterial({ color: BANDS[v.k % BANDS.length], roughness: 0.5 });
  const over = new THREE.BoxGeometry(0.17, 0.0015, Z * 2 + 0.004).translate(0, H + 0.0005, 0).applyMatrix4(turn);
  geos.push(over);
  intact.add(new THREE.Mesh(over, strap));

  const box = [-X, X].flatMap((x) => [0, H].flatMap((y) => [-Z, Z].map((z) => new THREE.Vector3(x, y, z).applyMatrix4(turn))));
  const frags = voronoiFracture(box, 30, rand, { at: new THREE.Vector3(0, H * 0.6, 0), radius: 0.3, share: 0.3 });
  // A torn sheet: curled, with ragged edges.
  const sheet = new THREE.PlaneGeometry(1, 1, 6, 5).rotateX(-Math.PI / 2);
  const sp = sheet.attributes.position as THREE.BufferAttribute;
  for (let i = 0; i < sp.count; i++) {
    const x = sp.getX(i);
    const z = sp.getZ(i);
    const rim = Math.max(Math.abs(x), Math.abs(z)) > 0.49 ? 1 - rand() * 0.28 : 1;
    sp.setXYZ(i, x * rim, 0.16 * x * x + 0.05 * Math.sin(z * 5), z * rim);
  }
  sheet.computeVertexNormals();
  const mid = new THREE.Vector3(at.x, H * 0.6, at.z);
  return {
    intact,
    frags,
    piece: (f) => new THREE.Mesh(setRest(new ConvexGeometry(f.points), f.center), mat),
    mat,
    textures: [],
    geos,
    extra: [strap],
    clip: 'paper',
    density: 0.7,
    clear: false,
    pulp: true,
    give: 0.16,
    fling: 1.5,
    // Flattened under the lamp it would glare, so it dims as it comes down.
    tick(dt, { broken }) {
      if (broken && white.r > 0.55) white.multiplyScalar(Math.exp(-0.7 * dt));
    },
    dust: { count: 260, colors: [0xffffff, 0xeeece4, 0xd9d5c8], glitter: false },
    effects: [
      new Flutter(ctx.free, mid, sheet, new THREE.MeshStandardMaterial({ color: 0xc9c7c2, roughness: 1, envMapIntensity: 0.8, side: THREE.DoubleSide }), {
        count: ctx.high ? 190 : 100,
        colors: [0xffffff, 0xf4f2ea, 0xffffff, 0xe9e6dc, 0xffffff, 0xf4f2ea, BANDS[v.k % BANDS.length]].map((c) => new THREE.Color(c)),
        r: 0.28,
        speed: 7.5,
        size: [0.04, 0.24],
        fall: 0.42,
        rand,
      }),
      new Flash(ctx.free, mid, new THREE.Color(0xfff3d8), 1.3, 0.14),
      new Smoke(ctx.free, mid, ctx.high ? 9 : 6, 0xe9e6de, 0.3),
    ],
  };
}

export const make: Make = (ctx, v, at) => makeBrittle(ctx, ITEMS.paper, v, at, 83, (a) => paperLook(a, at));
