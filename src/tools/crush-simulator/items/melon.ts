import * as THREE from 'three';
import { ConvexGeometry } from 'three/addons/geometries/ConvexGeometry.js';
import { voronoiFracture } from '../fracture';
import { ITEMS } from '../logic';
import { makeBrittle, type BrittleLook, type LookArgs } from './brittle';
import { Puddle } from './effects';
import { Drops, type Make, type Place } from './parts';
import { lin, setRest, solidMaterial } from './solid';

/** Half the length (x) and half the thickness. */
const A = 0.42;

/** Skin with jagged dark stripes from end to end, pale rind, red flesh with rings of seeds. */
const flesh = (B: number) => /* glsl */ `
  vec3 q = (p - vec3(0.0, ${B.toFixed(3)}, 0.0)) / vec3(${A.toFixed(3)}, ${B.toFixed(3)}, ${B.toFixed(3)});
  float d = length(q);
  float a = atan(q.z, q.y);
  if (d > 0.95) {
    /* Stripes run pole to pole and fade into the poles. */
    vec3 s = vec3(q.x * 5.0, cos(a) * 3.0, sin(a) * 3.0) + uSeed;
    float jag = (sNoise(s * 2.2) - 0.5) * 1.1 + (sNoise(s * 7.0) - 0.5) * 0.9;
    float stripe = smoothstep(-0.05, 0.22, sin(a * 9.0 + jag * 1.5) - 0.12 + 0.5 * (sNoise(s * 4.0) - 0.5));
    float veins = smoothstep(0.62, 0.75, sNoise(s * vec3(5.0, 9.0, 9.0)));
    vec3 pale = mix(${lin(0x86ab4c)}, ${lin(0xa9c46a)}, sNoise(s * 3.0));
    vec3 dark = mix(${lin(0x123a17)}, ${lin(0x1f5423)}, sNoise(s * 6.0));
    color = mix(mix(pale, dark, veins * 0.35), dark, stripe);
    rough = 0.34;
    h = 0.0006 * sNoise(s * 12.0);
  } else {
    vec3 red = mix(uDeep, uFlesh, sFbm(p * 22.0));
    vec3 rind = mix(${lin(0xf3f2dc)}, ${lin(0xb9d48b)}, smoothstep(0.905, 0.95, d));
    color = mix(red, uPale, smoothstep(0.8, 0.87, d));
    color = mix(color, rind, smoothstep(0.86, 0.895, d));
    rough = 0.45;
    /* No grain finer than a phone's pixels: it would glitter. */
    h = (0.0032 * sNoise(p * 46.0) + 0.0012 * sNoise(p * 90.0)) * (1.0 - smoothstep(0.85, 0.9, d));
    if (d < 0.82 && d > 0.4) {
      vec3 g = p / 0.062;
      vec3 cell = floor(g);
      vec3 at = cell + 0.5 + 0.3 * (vec3(sHash(cell), sHash(cell + 7.0), sHash(cell + 13.0)) - 0.5);
      vec3 off = (g - at) * vec3(1.0, 1.7, 1.7);
      float seedy = step(0.62, sHash(cell + 3.0)) * (1.0 - smoothstep(0.24, 0.28, length(off)));
      color = mix(color, ${lin(0x140a06)}, seedy);
      rough = mix(rough, 0.2, seedy);
    }
  }
`;

function melonLook({ ctx, H, rand, v }: LookArgs, at: Place): BrittleLook {
  const B = H / 2;
  const yellow = v.k % 3 === 2;
  const mat = solidMaterial({ roughness: 0.35, clearcoat: 0.3, clearcoatRoughness: 0.3 }, flesh(B), {
    uSeed: (v.k % 5) * 3.7,
    uDeep: new THREE.Color(yellow ? 0xf2b21c : 0xc3101d),
    uFlesh: new THREE.Color(yellow ? 0xf9cf4a : 0xee3b3f),
    uPale: new THREE.Color(yellow ? 0xfbe9a8 : 0xf8a49b),
  });
  const on = (d: THREE.Vector3) => d.multiply(new THREE.Vector3(A, B, B)).add(new THREE.Vector3(0, B, 0));
  const geo = setRest(new THREE.SphereGeometry(1, 96, 64).rotateZ(Math.PI / 2).scale(A, B, B).translate(0, B, 0));
  geo.computeVertexNormals();
  // Evenly spread points: the solid the pieces are cut from.
  const pts = Array.from({ length: 260 }, (_, i) => {
    const y = 1 - (2 * (i + 0.5)) / 260;
    const a = i * 2.39996;
    const r = Math.sqrt(1 - y * y);
    return on(new THREE.Vector3(Math.cos(a) * r, y, Math.sin(a) * r));
  });
  const frags = voronoiFracture(pts, 44, rand, { at: new THREE.Vector3(0, H * 0.85, 0), radius: 0.28, share: 0.4 });
  const intact = new THREE.Group();
  intact.add(new THREE.Mesh(geo, mat));
  const curl = new THREE.CatmullRomCurve3([
    new THREE.Vector3(A * 0.985, B, 0),
    new THREE.Vector3(A + 0.035, B + 0.012, 0),
    new THREE.Vector3(A + 0.06, B + 0.045, 0.018),
    new THREE.Vector3(A + 0.045, B + 0.08, 0.036),
  ]);
  const stemGeo = new THREE.TubeGeometry(curl, 20, 0.011, 8);
  const stemMat = new THREE.MeshStandardMaterial({ color: 0x6d7a3a, roughness: 0.8 });
  intact.add(new THREE.Mesh(stemGeo, stemMat));
  const juice = (yellow ? [0xe9a413, 0xf6c53a, 0xf9dc7a] : [0xc4121f, 0xe2333a, 0xf0615f, 0x8e0b15]).map((c) => new THREE.Color(c));
  return {
    intact,
    frags,
    mat,
    textures: [],
    geos: [geo, stemGeo],
    extra: [stemMat],
    clip: 'melon',
    density: 0.95,
    clear: false,
    pulp: true,
    give: 0.1,
    piece: (f) => new THREE.Mesh(setRest(new ConvexGeometry(f.points), f.center), mat),
    effects: [
      new Drops(ctx.free, at, { colors: juice, count: 130, r: 0.2, y: 0.4, speed: 1.35, up: 1.5, size: 0.95 }),
      new Puddle(ctx.free, at, { color: yellow ? 0xd99412 : 0xa80f1a, r: 0.62, opacity: 0.82, seconds: 1.8 }),
    ],
  };
}

export const make: Make = (ctx, v, at) => makeBrittle(ctx, ITEMS.melon, v, at, 41, (a) => melonLook(a, at));
