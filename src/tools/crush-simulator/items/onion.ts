import * as THREE from 'three';
import type { Fragment } from '../fracture';
import { ITEMS } from '../logic';
import { makeBrittle, type BrittleLook, type LookArgs } from './brittle';
import { Flutter, Puddle } from './effects';
import { Drops, type Make, type Place } from './parts';
import { patchShell } from './shell';
import { setRest, solidMaterial } from './solid';

/** Half its width, and how much of its height is the dry neck. */
const A = 0.33;
const NECK = 0.13;

/** Dry skin, its darker veins, the flesh and the line of colour at each layer's edge: brown, red, white. */
const KINDS: [skin: number, vein: number, flesh: number, edge: number][] = [
  [0xe8962e, 0xa8561a, 0xfbfae6, 0xe3ecb4],
  [0xa01f5c, 0x5a0f36, 0xfaeef5, 0xb83a7e],
  [0xf3eedd, 0xc9bd98, 0xf9faee, 0xe3ecc4],
];

function onionLook({ ctx, H, rand, v }: LookArgs, at: Place): BrittleLook {
  const [skin, vein, fleshHex, edge] = KINDS[v.k % KINDS.length];
  const B = (H - NECK) / 2;
  const mid = new THREE.Vector3(0, B, 0);
  /** A squat ball drawn up into a neck, with a small dimple under it. */
  const surface = (k: number) => (d: THREE.Vector3) => {
    const t = Math.acos(THREE.MathUtils.clamp(d.y, -1, 1));
    const neck = Math.max(0, 1 - t / 0.62) ** 1.7;
    const r = Math.sin(t) * A * k * (1 - 0.35 * Math.max(0, 1 - t / 0.9) ** 1.5 + 0.22 * neck);
    const l = Math.hypot(d.x, d.z) || 1;
    const low = Math.max(0, 1 - (Math.PI - t) / 0.4) ** 2;
    return new THREE.Vector3((d.x / l) * r, B + Math.cos(t) * B * k + neck * NECK * k + low * 0.014, (d.z / l) * r);
  };
  const tint = { uSkin: new THREE.Color(skin).multiplyScalar(1.35), uVein: new THREE.Color(vein).multiplyScalar(1.2), uFlesh: new THREE.Color(fleshHex).multiplyScalar(1.15), uEdge: new THREE.Color(edge), uSeed: (v.k % 5) * 2.3 };
  const at0 = `vec3 q = p - vec3(0.0, ${B.toFixed(3)}, 0.0);\n  vec2 a = normalize(q.xz + 1e-5);\n  float up = q.y / ${B.toFixed(3)};\n`;
  const paper = solidMaterial(
    { roughness: 0.34, clearcoat: 0.7, clearcoatRoughness: 0.2 },
    `${at0}
    /* Fine veins from root to neck, and the odd flaked patch. */
    vec3 s = vec3(a * 11.0, up * 0.9) + uSeed;
    float turn = atan(a.y, a.x) + 0.02 * (sNoise(vec3(a * 5.0, up * 2.0)) - 0.5);
    float line = pow(abs(cos(turn * 17.0)), 26.0) * 0.8 + pow(abs(cos(turn * 41.0 + 1.0)), 18.0) * 0.3;
    float broad = sNoise(vec3(a * 2.2, up * 1.1) + uSeed);
    color = mix(uSkin, uVein, 0.42 * line + 0.45 * smoothstep(0.45, 0.95, broad));
    float dry = smoothstep(0.85, 1.35, up) + smoothstep(-0.82, -1.0, up);
    color = mix(color, uVein * 0.8 + vec3(0.06, 0.04, 0.02), clamp(dry, 0.0, 0.85));
    rough = 0.32 + 0.4 * clamp(dry, 0.0, 1.0) + 0.1 * broad;
    h = 0.0012 * line + 0.004 * clamp(dry, 0.0, 1.0) * sNoise(s * vec3(6.0, 6.0, 2.0));
  `,
    tint,
  );
  const flesh = solidMaterial(
    { roughness: 0.22, clearcoat: 0.7, clearcoatRoughness: 0.12 },
    `${at0}
    float line = sNoise(vec3(a * 26.0, up * 1.2) + uSeed);
    color = mix(uFlesh, uEdge, 0.3 * smoothstep(0.4, 0.9, line) + 0.35 * smoothstep(0.5, 1.3, up));
    rough = 0.2;
    h = 0.0014 * line;
  `,
    tint,
  );

  // Four layers, one inside the other. Each bursts into its own curved petals.
  const frags: Fragment[] = [];
  const meshes = new Map<Fragment, THREE.Mesh>();
  const geos: THREE.BufferGeometry[] = [];
  let whole!: THREE.BufferGeometry;
  [1, 0.78, 0.56, 0.34].forEach((k, i) => {
    const lay = patchShell({ surface: surface(k), patches: [12, 9, 7, 4][i], detail: [26, 16, 12, 9][i], wall: 0.05 * (0.55 + 0.45 * k), rand });
    if (i === 0) whole = setRest(lay.whole);
    else lay.whole.dispose();
    for (const f of lay.frags) {
      const g = setRest(lay.geo.get(f)!, f.center);
      frags.push(f);
      meshes.set(f, new THREE.Mesh(g, [i ? flesh : paper, flesh] as unknown as THREE.Material));
    }
  });
  geos.push(whole);

  const intact = new THREE.Group();
  intact.add(new THREE.Mesh(whole, paper));
  // The dried tuft at the neck and the roots below.
  const straw = new THREE.MeshStandardMaterial({ color: v.k % 3 === 1 ? 0x9a6a4a : 0xb8894c, roughness: 0.9 });
  for (let i = 0; i < 9; i++) {
    const a = (i / 9) * Math.PI * 2 + rand();
    const c = new THREE.CatmullRomCurve3([
      new THREE.Vector3(Math.cos(a) * 0.02, H - 0.035, Math.sin(a) * 0.02),
      new THREE.Vector3(Math.cos(a) * 0.026, H - 0.012, Math.sin(a) * 0.026),
      new THREE.Vector3(Math.cos(a) * (0.03 + rand() * 0.03), H - rand() * 0.012, Math.sin(a) * (0.03 + rand() * 0.03)),
    ]);
    const g = new THREE.TubeGeometry(c, 6, 0.006, 5);
    geos.push(g);
    intact.add(new THREE.Mesh(g, straw));
  }

  // Scraps of dry skin that float down after the rest has landed.
  const scrap = new THREE.PlaneGeometry(1, 1, 4, 2).rotateX(-Math.PI / 2);
  const sp = scrap.attributes.position as THREE.BufferAttribute;
  for (let i = 0; i < sp.count; i++) sp.setXYZ(i, sp.getX(i) * (1 - 0.8 * Math.abs(sp.getZ(i))), 0.3 * sp.getX(i) ** 2, sp.getZ(i));
  scrap.computeVertexNormals();
  return {
    intact,
    frags,
    piece: (f) => meshes.get(f)!,
    mat: paper,
    textures: [],
    geos,
    extra: [flesh, straw],
    clip: 'onion',
    density: 0.95,
    clear: false,
    pulp: true,
    give: 0.09,
    fling: 1.25,
    effects: [
      new Flutter(ctx.free, new THREE.Vector3(at.x, H * 0.6, at.z), scrap, new THREE.MeshStandardMaterial({ roughness: 0.5, side: THREE.DoubleSide }), {
        count: ctx.high ? 34 : 20,
        colors: [skin, vein, skin].map((c) => new THREE.Color(c)),
        r: 0.25,
        speed: 3.4,
        size: [0.05, 0.14],
        fall: 0.5,
        rand,
      }),
      new Drops(ctx.free, at, { colors: [0xf2f4d6, 0xe8eec0, 0xffffff].map((c) => new THREE.Color(c)), count: 80, r: 0.16, y: 0.24, speed: 1.35, up: 1.5, size: 0.55 }),
      new Puddle(ctx.free, at, { color: 0xe9edc8, r: 0.5, opacity: 0.4, seconds: 1.5 }),
    ],
  };
}

export const make: Make = (ctx, v, at) => makeBrittle(ctx, ITEMS.onion, v, at, 73, (a) => onionLook(a, at));
