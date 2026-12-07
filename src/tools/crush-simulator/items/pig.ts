import * as THREE from 'three';
import type { Fragment } from '../fracture';
import { ITEMS } from '../logic';
import { makeBrittle, type BrittleLook, type LookArgs } from './brittle';
import type { Make } from './parts';
import { blend, outward, settle, skin, type Solid } from './sculpt';
import { patchMesh } from './shell';
import { lin, setRest, solidMaterial } from './solid';

/** Glaze colours with the deeper shade for cheeks, ears and trotters: pink, sky blue, yellow, white. */
const GLAZE = [
  [0xff86a1, 0xe8406a],
  [0x62bdf0, 0xf2708f],
  [0xffc93a, 0xee8412],
  [0xfaf4ec, 0xf29aa8],
] as const;
const COIN = { r: 0.06, h: 0.012 };
/** Three-quarters to the camera, snout to the right. */
const YAW = -0.72;

const ellipsoid = (x: number, y: number, z: number, a: number, b: number, c: number) => {
  const k = Math.hypot(x / a, y / b, z / c);
  const g = Math.hypot(x / (a * a), y / (b * b), z / (c * c));
  return g < 1e-6 ? -Math.min(a, b, c) : (k * (k - 1)) / g;
};

/** The ear's middle line runs from E0 to E1, narrowing on the way; it is thin front to back. */
const E0 = new THREE.Vector3(0.14, 0.395, 0.112);
const E1 = new THREE.Vector3(0.195, 0.515, 0.172);
const EAR_UP = E1.clone().sub(E0).normalize();
const EAR_LEN = E1.distanceTo(E0);
const EAR_FRONT = new THREE.Vector3(1, 0, 0.1).addScaledVector(EAR_UP, -new THREE.Vector3(1, 0, 0.1).dot(EAR_UP)).normalize();
const EAR_SIDE = EAR_UP.clone().cross(EAR_FRONT);

/** A chubby china pig standing on y = 0 and looking along +x, all one piece down to the ears. The sides mirror. */
const pig: Solid = (x, y, sz) => {
  const z = Math.abs(sz);
  let d = ellipsoid(x + 0.035, y - 0.292, sz, 0.272, 0.236, 0.24);
  d = blend(d, ellipsoid(x - 0.155, y - 0.305, sz, 0.172, 0.17, 0.192), 0.09);
  // Snout: a short rounded drum, a little wider than high.
  const r = Math.hypot((y - 0.275) / 0.86, sz) - 0.06;
  const l = Math.abs(x - 0.318) - 0.042;
  d = blend(d, Math.min(Math.max(r, l), 0) + Math.hypot(Math.max(r, 0), Math.max(l, 0)) - 0.02, 0.035);
  // Stubby legs with rounded trotters.
  for (const lx of [0.135, -0.16]) {
    const t = Math.min(1, Math.max(0, y / 0.22));
    const q = Math.hypot(x - lx * (1 - 0.25 * t), y - 0.22 * t, z - 0.122 * (1 - 0.45 * t)) - 0.062 - 0.012 * t;
    d = blend(d, -blend(-q, y, 0.022), 0.04);
  }
  const ex = x - E0.x;
  const ey = y - E0.y;
  const ez = z - E0.z;
  const up = ex * EAR_UP.x + ey * EAR_UP.y + ez * EAR_UP.z;
  const front = ex * EAR_FRONT.x + ey * EAR_FRONT.y + ez * EAR_FRONT.z;
  const side = ex * EAR_SIDE.x + ey * EAR_SIDE.y + ez * EAR_SIDE.z;
  const t = Math.min(1, Math.max(0, up / EAR_LEN));
  // Curled forwards at the edges, so the front is a shallow hollow.
  const f = (front - 5 * side * side - 0.02 * t * t) / 0.55;
  const ear = (Math.hypot(up - t * EAR_LEN, f, side) - (0.066 - 0.036 * t * t)) * 0.6;
  return blend(d, ear, 0.022);
};

/** Painted on the glaze, so the face breaks along with the china. `q` is the pig's own frame. */
const paint = (() => {
  const spot = (x: number, y: number, z: number) => {
    const p = settle(pig, new THREE.Vector3(x, y, z), 8);
    return `vec3(${p.x.toFixed(4)}, ${p.y.toFixed(4)}, ${p.z.toFixed(4)})`;
  };
  const v = (a: THREE.Vector3) => `vec3(${a.x.toFixed(4)}, ${a.y.toFixed(4)}, ${a.z.toFixed(4)})`;
  return () => /* glsl */ `
  const float C = ${Math.cos(YAW).toFixed(5)};
  const float S = ${Math.sin(YAW).toFixed(5)};
  vec3 q = vec3(p.x * C - p.z * S, p.y, p.x * S + p.z * C) / uScale;
  vec3 m = vec3(q.x, q.y, abs(q.z));
  color = uGlaze * (0.97 + 0.06 * sNoise(q * 9.0));
  /* Cheeks, trotters, the hollow of the ears and the end of the snout. */
  float deep = 0.6 * (1.0 - smoothstep(0.0, 0.055, length(m - ${spot(0.27, 0.272, 0.15)})));
  deep = max(deep, 0.55 * (1.0 - smoothstep(0.029, 0.032, q.y)));
  vec3 e = m - ${v(E0)};
  float up = dot(e, ${v(EAR_UP)});
  float side = dot(e, ${v(EAR_SIDE)});
  float tip = clamp(up / ${EAR_LEN.toFixed(4)}, 0.0, 1.0);
  /* On the ear's front, not the forehead it grows from. */
  float ahead = dot(e, ${v(EAR_FRONT)}) - 5.0 * side * side - 0.02 * tip * tip;
  float hollow = step(0.0, ahead) * (1.0 - smoothstep(0.034, 0.042, ahead));
  deep = max(deep, 0.8 * hollow * smoothstep(0.028, 0.05, up) * (1.0 - smoothstep(0.026, 0.034, abs(side) + 0.03 * tip * tip)) * (1.0 - smoothstep(0.115, 0.135, up)));
  deep = max(deep, 0.35 * smoothstep(0.366, 0.374, q.x));
  color = mix(color, uDeep, deep);
  /* Nostrils. */
  float nose = length(vec2((m.z - 0.026) / 0.011, (q.y - 0.277) / 0.018));
  float hole = smoothstep(0.35, 0.36, q.x) * (1.0 - smoothstep(0.9, 1.05, nose));
  color = mix(color, uDeep * 0.12, hole);
  /* Big glossy eyes with a catchlight. */
  vec3 eye = (m - ${spot(0.3, 0.352, 0.1)}) * vec3(1.0, 0.8, 1.0);
  float black = 1.0 - smoothstep(0.0205, 0.0218, length(eye));
  color = mix(color, ${lin(0x120b0b)}, black);
  sGloss = 1.0 - 0.88 * black;
  color = mix(color, vec3(0.95), black * (1.0 - smoothstep(0.006, 0.0075, length(eye.yz * vec2(1.25, sign(q.z)) - vec2(0.0085, 0.005)))));
  /* The slot for the coins, with a worn pale lip. */
  vec2 s = abs(vec2(q.x + 0.06, q.z)) - vec2(0.062, 0.0035);
  float slot = length(max(s, 0.0)) + min(max(s.x, s.y), 0.0);
  float top = step(0.45, q.y);
  color = mix(color, vec3(0.85, 0.78, 0.7), top * 0.7 * (1.0 - smoothstep(0.0065, 0.0085, slot)));
  slot = top * (1.0 - smoothstep(0.004, 0.0052, slot));
  color = mix(color, vec3(0.004), slot);
  sGloss *= 1.0 - slot;
`;
})();

const COIN_FACE = /* glsl */ `
  float r = length(p.xz) / ${COIN.r.toFixed(4)};
  float a = atan(p.z, p.x);
  /* A star inside a ring of beads, and a milled edge. */
  float w = abs(mod(a, 1.256637) - 0.628319);
  float star = r * cos(w - 0.2) - 0.36;
  float face = step(${(COIN.h * 0.3).toFixed(4)}, abs(p.y)) * step(r, 0.84);
  float bead = length(vec2((mod(a, 0.224399) - 0.1122) * r, r - 0.73)) - 0.035;
  float raised = face * max(1.0 - smoothstep(-0.02, 0.02, star), 1.0 - smoothstep(-0.01, 0.015, bead));
  h = 0.0016 * raised;
  color *= mix(1.0, 0.72, face * (1.0 - raised));
  color *= 1.0 - 0.35 * step(0.985, r) * step(0.0, sin(a * 70.0));
`;

/** The mesh is the same for every pig: worked out once. */
let clay: THREE.BufferGeometry | null = null;

function pigLook({ ctx, H, rand, v }: LookArgs): BrittleLook {
  clay ??= skin(pig, new THREE.Box3(new THREE.Vector3(-0.34, -0.03, -0.29), new THREE.Vector3(0.42, 0.6, 0.29)), 0.0145);
  const whole = clay.clone();
  const [glazeHex, deepHex] = GLAZE[v.k % GLAZE.length];
  // A touch brighter than paint can be, as the studio's film look greys colours; white would glow.
  const color = new THREE.Color(glazeHex);
  color.multiplyScalar(color.b > 0.8 && color.r > 0.8 ? 0.9 : 1.45);
  // The last coin, stuck halfway into the slot, is the highest point.
  const coinY = 0.515;
  const scale = H / (coinY + COIN.r);
  const glaze = solidMaterial({ roughness: 0.38, clearcoat: 1, clearcoatRoughness: 0.04 }, paint(), {
    uScale: scale,
    uGlaze: color,
    uDeep: new THREE.Color(deepHex),
  });
  const plain = new THREE.MeshPhysicalMaterial({ color, roughness: 0.38, clearcoat: 1, clearcoatRoughness: 0.04 });
  const bisque = new THREE.MeshStandardMaterial({ color: 0xf6eee2, roughness: 0.85 });
  const turn = new THREE.Matrix4().makeRotationY(YAW).scale(new THREE.Vector3(scale, scale, scale));

  // Ears, snout and feet come off as pieces; the rest breaks finest on the back, where the plate pushes.
  const pos = whole.attributes.position as THREE.BufferAttribute;
  const seeds = [1, -1].flatMap((s) => [
    new THREE.Vector3(0.18, 0.485, s * 0.155),
    new THREE.Vector3(0.13, 0.03, s * 0.118),
    new THREE.Vector3(-0.155, 0.03, s * 0.118),
  ]);
  seeds.push(new THREE.Vector3(0.345, 0.275, 0));
  while (seeds.length < 52) {
    const p = new THREE.Vector3().fromBufferAttribute(pos, Math.floor(rand() * pos.count));
    if (p.y > 0.08 && (p.y > 0.38 || rand() < 0.6)) seeds.push(p);
  }
  const body = patchMesh(whole, {
    seeds,
    settle: (p) => (Math.abs(pig(p.x, p.y, p.z)) < 2e-4 ? p : settle(pig, p, 1)),
    normal: (p) => outward(pig, p),
    // Thinner where there is no room for two walls (the ears).
    inner: (p, n) => {
      let wall = 0.015;
      while (wall > 0.003 && pig(p.x - n.x * wall, p.y - n.y * wall, p.z - n.z * wall) > -0.5 * wall) wall *= 0.6;
      return p.addScaledVector(n, -wall);
    },
  });
  setRest(whole.applyMatrix4(turn));

  const curl: THREE.Vector3[] = [];
  for (let i = 0; i <= 34; i++) {
    const t = i / 34;
    const a = t * 10.5;
    const r = 0.03 * Math.min(1, t * 5) * (1 - 0.35 * t);
    curl.push(new THREE.Vector3(-0.272 - 0.085 * t, 0.385 + 0.05 * t + Math.sin(a) * r, Math.cos(a) * r));
  }
  const tail = new THREE.TubeGeometry(new THREE.CatmullRomCurve3(curl), 90, 0.0105, 12).applyMatrix4(turn);
  const end = new THREE.SphereGeometry(0.0105, 12, 8).translate(curl[34].x, curl[34].y, curl[34].z).applyMatrix4(turn);

  const frags: Fragment[] = [];
  const meshes = new Map<Fragment, THREE.Mesh>();
  for (const f of body.frags) {
    const g = body.geo.get(f)!.applyMatrix4(turn);
    for (const p of f.points) p.applyMatrix4(turn);
    f.center.applyMatrix4(turn);
    frags.push(f);
    meshes.set(f, new THREE.Mesh(setRest(g, f.center), [glaze, bisque] as unknown as THREE.Material));
  }
  // Savings: gold and silver coins heaped inside, out of sight until it breaks.
  const n = ctx.high ? 110 : 64;
  const coinGeo = setRest(
    new THREE.LatheGeometry(
      [
        [0, -0.35],
        [0.82, -0.35],
        [0.86, -0.5],
        [0.97, -0.5],
        [1, -0.36],
        [1, 0.36],
        [0.97, 0.5],
        [0.86, 0.5],
        [0.82, 0.35],
        [0, 0.35],
      ].map(([r, y]) => new THREE.Vector2(r * COIN.r, y * COIN.h)),
      36,
    ),
  );
  // Not a full mirror: a coin lying flat would throw the lamps straight into the camera and glow like one.
  const metal = { metalness: 0.72, roughness: 0.46, envMapIntensity: 0.85 };
  const coins = new THREE.InstancedMesh(coinGeo, solidMaterial(metal, COIN_FACE), n);
  const gold = solidMaterial({ ...metal, color: 0xffc83a }, COIN_FACE);
  const last = coinGeo.clone().rotateX(Math.PI / 2).translate(-0.06, coinY, 0).applyMatrix4(turn);

  const intact = new THREE.Group();
  intact.add(new THREE.Mesh(whole, glaze), new THREE.Mesh(tail, plain), new THREE.Mesh(end, plain), new THREE.Mesh(last, gold));
  // The tail and that coin come away whole.
  for (const [g, mat] of [
    [tail, plain],
    [last, gold],
  ] as const) {
    const p = g.attributes.position as THREE.BufferAttribute;
    const pts = Array.from({ length: 60 }, (_, i) => new THREE.Vector3().fromBufferAttribute(p, Math.floor((i / 60) * p.count)));
    const center = pts.reduce((s, q) => s.add(q), new THREE.Vector3()).divideScalar(pts.length);
    const f: Fragment = { points: pts.map((q) => q.sub(center)), center, volume: 1 };
    frags.push(f);
    meshes.set(f, new THREE.Mesh(g.clone().translate(-center.x, -center.y, -center.z), mat));
  }
  const m = new THREE.Matrix4();
  for (let i = 0; i < n; i++) {
    const d = new THREE.Vector3(rand() * 2 - 1, rand() * 1.5 - 1, rand() * 2 - 1).multiplyScalar(0.58).multiply(new THREE.Vector3(0.27, 0.23, 0.235));
    d.add(new THREE.Vector3(-0.02, 0.295, 0)).applyMatrix4(turn);
    m.compose(d, new THREE.Quaternion().setFromEuler(new THREE.Euler(rand() * 1.2 - 0.6, rand() * 6, rand() * 1.2 - 0.6)), new THREE.Vector3(1, 1, 1));
    coins.setMatrixAt(i, m);
    coins.setColorAt(i, new THREE.Color(rand() < 0.82 ? 0xffc83a : 0xb9bec7));
  }
  return {
    intact,
    frags,
    piece: (f) => meshes.get(f)!,
    mat: glaze,
    textures: [],
    geos: [whole, tail, end, last],
    extra: [plain, bisque, gold],
    clip: 'pig',
    density: 2,
    clear: false,
    pulp: true,
    loose: [{ mesh: coins, shape: { disc: [COIN.h / 2, COIN.r] }, density: 6, hidden: true, speed: 1.9 }],
    dust: { count: 260, colors: [0xf2e9dd, glazeHex, 0xffffff], glitter: false },
  };
}

export const make: Make = (ctx, v, at) => makeBrittle(ctx, ITEMS.pig, v, at, 67, pigLook);
