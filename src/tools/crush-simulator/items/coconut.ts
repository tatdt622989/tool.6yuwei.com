import * as THREE from 'three';
import { ITEMS } from '../logic';
import { chips } from './bits';
import { makeBrittle, type BrittleLook, type LookArgs } from './brittle';
import { Puddle } from './effects';
import { Drops, type Make, type Place } from './parts';
import { patchShell } from './shell';
import { lin, setRest, solidMaterial } from './solid';

/** Half its width. */
const A = 0.35;
/** Where the three eyes are, turned to the front. */
const FACE = new THREE.Vector3(0.3, 0.42, 0.86).normalize();

/** Hairy husk, thin dark shell, thick white flesh, all by depth, so a broken edge shows every layer. */
const look = (B: number) => /* glsl */ `
  vec3 q = (p - vec3(0.0, ${B.toFixed(3)}, 0.0)) / vec3(${A.toFixed(3)}, ${B.toFixed(3)}, ${A.toFixed(3)});
  float d = length(q);
  vec3 u = q / max(d, 1e-4);
  vec3 f = vec3(${FACE.toArray().map((x) => x.toFixed(4)).join(', ')});
  vec3 side = normalize(cross(f, vec3(0.0, 1.0, 0.0)));
  vec3 over = cross(side, f);
  float along = acos(clamp(dot(u, f), -1.0, 1.0));
  vec2 round = normalize(vec2(dot(u, side), dot(u, over)) + 1e-5);
  if (d > 0.955) {
    /* Fibres run from the eyes to the far end. */
    vec3 s = vec3(round * 15.0, along * 2.4) + uSeed;
    float strand = sNoise(s * vec3(2.6, 2.6, 1.0)) * 0.6 + sNoise(s * vec3(6.0, 6.0, 1.7) + 4.0) * 0.4;
    float patchy = sNoise(u * 4.0 + uSeed);
    color = mix(${lin(0x4a2d17)}, ${lin(0xa57c4c)}, smoothstep(0.25, 0.8, strand * 0.8 + patchy * 0.25));
    h = 0.007 * strand;
    rough = 0.92;
    /* Three round eyes, with the ridges that meet between them. */
    float eyes = 9.0;
    for (int i = 0; i < 3; i++) {
      float a = 0.5 + float(i) * 2.0944;
      vec3 e = normalize(f + 0.36 * (cos(a) * side + sin(a) * over));
      eyes = min(eyes, length(u - e));
    }
    float ring = smoothstep(0.175, 0.135, eyes);
    color = mix(color, ${lin(0x7c5a37)}, ring * 0.7);
    color = mix(color, ${lin(0x1a0e07)}, smoothstep(0.118, 0.1, eyes));
    h = mix(h, 0.008 * smoothstep(0.09, 0.14, eyes), ring);
    float ridge = abs(sin(1.5 * (atan(round.y, round.x) - 0.5) + 1.5708));
    h += 0.012 * smoothstep(0.14, 0.0, ridge) * smoothstep(0.1, 0.5, along) * smoothstep(1.9, 0.8, along);
  } else if (d > 0.915) {
    color = mix(${lin(0x2b170b)}, ${lin(0x5b3a20)}, sNoise(p * 60.0));
    rough = 0.6;
  } else {
    color = mix(${lin(0x6b4327)}, mix(${lin(0xf1ede2)}, ${lin(0xffffff)}, sNoise(p * 30.0)), smoothstep(0.912, 0.895, d));
    rough = 0.42;
    h = 0.0012 * sNoise(p * 80.0);
  }
`;

function coconutLook({ ctx, H, rand, v }: LookArgs, at: Place): BrittleLook {
  const B = H / 2;
  const mat = solidMaterial({ roughness: 0.9 }, look(B), { uSeed: (v.k % 5) * 3.1 });
  const axes = new THREE.Vector3(A, B, A);
  const mid = new THREE.Vector3(0, B, 0);
  const shell = patchShell({
    surface: (d) => d.clone().multiply(axes).add(mid),
    patches: 15,
    detail: ctx.high ? 34 : 26,
    wall: 0.072,
    rand,
    impact: new THREE.Vector3(0, 1, 0),
  });
  setRest(shell.whole);
  for (const [f, g] of shell.geo) setRest(g, f.center);

  // Loose hairs that break up the outline. Each belongs to a patch and goes with it.
  const hair = new THREE.LineBasicMaterial({ color: 0x8a6439, transparent: true, opacity: 0.8 });
  const intact = new THREE.Group();
  intact.add(new THREE.Mesh(shell.whole, mat));
  const hairGeos: THREE.BufferGeometry[] = [];
  const hairs = shell.frags.map((f) => {
    const g = shell.geo.get(f)!;
    const pos = g.attributes.position as THREE.BufferAttribute;
    const pts: number[] = [];
    for (let i = 0; i < 400 && pts.length < (ctx.high ? 46 : 26) * 12; i++) {
      const p = new THREE.Vector3().fromBufferAttribute(pos, Math.floor(rand() * pos.count)).add(f.center);
      const q = p.clone().sub(mid).divide(axes);
      if (q.length() < 0.985) continue;
      const n = q.clone().divide(axes).normalize();
      const down = n.clone().multiplyScalar(n.dot(FACE)).sub(FACE).normalize();
      const long = 0.025 + rand() * 0.05;
      const bend = down.clone().addScaledVector(new THREE.Vector3(rand() - 0.5, rand() - 0.5, rand() - 0.5), 0.9);
      const b = p.clone().addScaledVector(n, long * 0.22).addScaledVector(bend, long * 0.5);
      const c = b.clone().addScaledVector(n, long * 0.12).addScaledVector(bend, long * 0.6);
      pts.push(...p.toArray(), ...b.toArray(), ...b.toArray(), ...c.toArray());
    }
    const geo = new THREE.BufferGeometry().setAttribute('position', new THREE.Float32BufferAttribute(pts, 3));
    hairGeos.push(geo);
    intact.add(new THREE.LineSegments(geo, hair));
    const off = geo.clone().translate(-f.center.x, -f.center.y, -f.center.z);
    hairGeos.push(off);
    return new THREE.LineSegments(off, hair);
  });

  // Under the plate the pieces crack up into chunks of flesh with shell on the back.
  const up = new THREE.Vector3(0, 1, 0);
  const spots = shell.frags.flatMap((f, of) =>
    Array.from({ length: ctx.high ? 9 : 5 }, () => {
      const p = f.points[Math.floor(rand() * f.points.length)].clone().multiplyScalar(0.35 + rand() * 0.6).add(f.center);
      const n = p.clone().sub(mid).divide(axes).divide(axes).normalize();
      const s = 0.35 + rand() ** 1.5 * 1.1;
      return { m: new THREE.Matrix4().compose(p, new THREE.Quaternion().setFromUnitVectors(up, n), new THREE.Vector3(s, 0.5 + rand() * 0.7, s)), of };
    }),
  );
  return {
    intact,
    frags: shell.frags,
    piece: (f) => {
      const m = new THREE.Mesh(shell.geo.get(f)!, mat);
      m.add(hairs[shell.frags.indexOf(f)]);
      return m;
    },
    mat,
    textures: [],
    geos: [shell.whole, ...hairGeos],
    extra: [hair],
    clip: 'coconut',
    density: 1.1,
    clear: false,
    pulp: true,
    give: 0.03,
    fling: 1.15,
    loose: chips({
      rand,
      kinds: 4,
      r: 0.062,
      layers: [
        { depth: 0.017, color: 0xfaf7ef, side: 0xf4f0e4 },
        { depth: 0.007, color: 0x6b4a2b, side: 0x2b170b },
      ],
      mat: { roughness: 0.55 },
      density: 1.1,
      at: spots,
    }),
    dust: { count: 130, colors: [0x8a6439, 0x4a2d17, 0xf3efe4], glitter: false },
    effects: [
      new Drops(ctx.free, at, { colors: [0xeef2ec, 0xdfe7e0, 0xffffff].map((c) => new THREE.Color(c)), count: 90, r: 0.18, y: 0.34, speed: 1.15, up: 1.3, size: 0.75 }),
      new Puddle(ctx.free, at, { color: 0xe6ece6, r: 0.6, opacity: 0.38, seconds: 1.3 }),
    ],
  };
}

export const make: Make = (ctx, v, at) => makeBrittle(ctx, ITEMS.coconut, v, at, 71, (a) => coconutLook(a, at));
