import * as THREE from 'three';
import { ITEMS, clamp, smoothstep } from '../logic';
import * as sfx from '../sfx';
import { Puddle } from './effects';
import { Drops, placeRoot, type Effect, type Make } from './parts';
import { lin, setRest, solidMaterial } from './solid';

/** One layer: how thick it is, the thinnest it can be pressed, how hard it is to press, and how far it spreads. */
interface Layer {
  obj: THREE.Object3D;
  thick: number;
  least: number;
  stiff: number;
  spread: number;
}

const BREAD = (H: number, base: number) => /* glsl */ `
  float y = (p.y - ${base.toFixed(3)}) / ${H.toFixed(3)};
  float n = sFbm(p * 9.0);
  /* Baked deep brown on top, golden at the sides, pale near the cut. */
  color = mix(${lin(0xe0ab63)}, ${lin(0xa4561c)}, smoothstep(0.1, 0.75, y + (n - 0.5) * 0.35));
  color = mix(color, ${lin(0x7c3a10)}, 0.45 * smoothstep(0.55, 0.8, n) * smoothstep(0.3, 0.9, y));
  color = mix(${lin(0xf0d6a2)}, color, smoothstep(-0.02, 0.12, y));
  rough = 0.42 + 0.2 * n;
  h = 0.0022 * n + 0.0006 * sNoise(p * 120.0);
`;

/** A rounded disc or dome as a lathe, with a little unevenness. `top` and `bottom` round off the edges. */
function slab(r: number, h: number, top: number, bottom: number, rough: number, seed: number, dome = 0): THREE.BufferGeometry {
  const prof: THREE.Vector2[] = [new THREE.Vector2(0, 0), new THREE.Vector2((r - bottom) * 0.5, 0)];
  for (let i = 0; i <= 8; i++) {
    const a = (i / 8) * (Math.PI / 2);
    prof.push(new THREE.Vector2(r - bottom + Math.sin(a) * bottom, bottom - Math.cos(a) * bottom));
  }
  for (let i = 1; i <= 18; i++) {
    const a = (i / 18) * (Math.PI / 2);
    prof.push(dome ? new THREE.Vector2(r * Math.cos(a) ** 0.72, bottom + (h - bottom) * Math.sin(a) ** 0.95) : new THREE.Vector2(i < 10 ? r - top + Math.cos((i / 9) * (Math.PI / 2)) * top : (r - top) * (1 - (i - 9) / 9), i < 10 ? h - top + Math.sin((i / 9) * (Math.PI / 2)) * top : h));
  }
  const geo = new THREE.LatheGeometry(prof, 80);
  const p = geo.attributes.position as THREE.BufferAttribute;
  for (let i = 0; i < p.count; i++) {
    const x = p.getX(i);
    const z = p.getZ(i);
    const a = Math.atan2(z, x);
    const k = 1 + rough * (0.5 * Math.sin(a * 3 + seed) + 0.3 * Math.sin(a * 7 + seed * 2) + 0.25 * Math.sin(a * 13 + seed * 3 + p.getY(i) * 30));
    p.setXYZ(i, x * k, p.getY(i) + rough * 0.06 * Math.sin(x * 40 + seed) * Math.sin(z * 37) * (p.getY(i) > h * 0.3 ? 1 : 0), z * k);
  }
  geo.computeVertexNormals();
  return geo;
}

export const make: Make = (ctx, v, at) => {
  const item = ITEMS.burger;
  const H = item.height;
  const root = new THREE.Group();
  const junk: { dispose(): void }[] = [];
  const keep = <T extends { dispose(): void }>(x: T) => {
    junk.push(x);
    return x;
  };
  const seed = v.k * 2.3 + 1;
  const layers: Layer[] = [];
  let y = 0;
  const add = (obj: THREE.Object3D, o: Omit<Layer, 'obj'>) => {
    obj.traverse((m) => {
      if (m instanceof THREE.Mesh) m.castShadow = m.receiveShadow = true;
    });
    const g = new THREE.Group();
    g.add(obj);
    g.position.y = y;
    root.add(g);
    layers.push({ obj: g, ...o });
    y += o.thick;
  };
  const bread = (geo: THREE.BufferGeometry, h: number, base: number) => new THREE.Mesh(keep(setRest(geo)), keep(solidMaterial({ roughness: 0.5, clearcoat: 0.25, clearcoatRoughness: 0.4 }, BREAD(h, base))));

  add(bread(slab(0.272, 0.08, 0.02, 0.035, 0.012, seed), 0.11, -0.045), { thick: 0.08, least: 0.16, stiff: 0.35, spread: 1.22 });

  // Lettuce: a leaf disc whose edge ruffles more the further out it goes.
  const leafGeo = keep(new THREE.RingGeometry(0.02, 1, 220, 16));
  const lp = leafGeo.attributes.position as THREE.BufferAttribute;
  for (let i = 0; i < lp.count; i++) {
    const a = Math.atan2(lp.getY(i), lp.getX(i));
    const u = Math.hypot(lp.getX(i), lp.getY(i));
    const r = u * (0.302 + 0.02 * Math.sin(a * 5 + seed) + 0.014 * Math.sin(a * 11 + seed * 2));
    const ruffle = Math.max(0, (u - 0.72) / 0.28) ** 1.3;
    lp.setXYZ(i, Math.cos(a) * r, 0.012 + ruffle * (0.02 * Math.sin(a * 19 + seed) + 0.013 * Math.sin(a * 31 + seed * 3) - 0.012), Math.sin(a) * r);
  }
  leafGeo.computeVertexNormals();
  const leaf = new THREE.Mesh(
    setRest(leafGeo),
    keep(
      solidMaterial(
        { roughness: 0.42, side: THREE.DoubleSide, clearcoat: 0.3 },
        /* glsl */ `
        float r = length(p.xz);
        float a = atan(p.z, p.x);
        float vein = smoothstep(0.86, 0.98, abs(sin(a * 9.0 + 3.0 * sNoise(p * 12.0))));
        color = mix(${lin(0xb9d96a)}, ${lin(0x4f9a24)}, smoothstep(0.2, 0.31, r + 0.03 * sNoise(p * 30.0)));
        color = mix(color, ${lin(0xd9eba0)}, vein * 0.5);
        h = 0.003 * sNoise(p * 60.0) + 0.002 * vein;
      `,
      ),
    ),
  );
  add(leaf, { thick: 0.02, least: 0.2, stiff: 0.3, spread: 1.3 });

  const pattyGeo = keep(setRest(slab(0.282, 0.085, 0.03, 0.03, 0.035, seed * 1.7)));
  const patty = new THREE.Mesh(
    pattyGeo,
    keep(
      solidMaterial(
        { roughness: 0.5, clearcoat: 0.55, clearcoatRoughness: 0.35 },
        /* glsl */ `
        float n = sFbm(p * 26.0);
        color = mix(${lin(0x2a1209)}, ${lin(0x7a4325)}, smoothstep(0.3, 0.72, n));
        rough = mix(0.28, 0.7, sNoise(p * 40.0));
        h = 0.011 * n;
      `,
      ),
    ),
  );
  add(patty, { thick: 0.085, least: 0.3, stiff: 2.4, spread: 1.42 });

  // Cheese: a square slice, its corners sagging over the patty.
  const cheeseGeo = keep(new THREE.BoxGeometry(0.5, 0.012, 0.5, 44, 1, 44));
  const cp = cheeseGeo.attributes.position as THREE.BufferAttribute;
  for (let i = 0; i < cp.count; i++) {
    const over = Math.max(0, Math.hypot(cp.getX(i), cp.getZ(i)) - 0.262);
    const pull = 1 - over * 1.6;
    cp.setXYZ(i, cp.getX(i) * pull, cp.getY(i) + 0.006 - over * 0.95 - over * over * 4, cp.getZ(i) * pull);
  }
  cheeseGeo.computeVertexNormals();
  const cheese = new THREE.Mesh(cheeseGeo, keep(new THREE.MeshPhysicalMaterial({ color: 0xf7a313, roughness: 0.34, clearcoat: 0.4, clearcoatRoughness: 0.3, emissive: 0x6b2a00, emissiveIntensity: 0.15 })));
  cheese.rotation.y = 0.62 + v.rand() * 0.3;
  add(cheese, { thick: 0.012, least: 0.35, stiff: 0.8, spread: 1.4 });

  const slices = new THREE.Group();
  const sliceMat = keep(
    solidMaterial(
      { roughness: 0.22, clearcoat: 1, clearcoatRoughness: 0.08 },
      /* glsl */ `
      float r = length(p.xz);
      color = mix(${lin(0xe8463a)}, ${lin(0xc01712)}, smoothstep(0.1, 0.128, r));
      color = mix(color, ${lin(0xf08a6a)}, 0.6 * smoothstep(0.6, 0.75, sNoise(p * 34.0)) * (1.0 - smoothstep(0.09, 0.11, r)));
    `,
    ),
  );
  const sliceGeo = keep(setRest(slab(0.135, 0.024, 0.008, 0.008, 0.01, seed)));
  for (const [x, z, t] of [
    [-0.135, 0.07, 0.05],
    [0.13, 0.09, -0.04],
    [0.0, -0.13, 0.02],
  ]) {
    const m = new THREE.Mesh(sliceGeo, sliceMat);
    m.position.set(x, 0, z);
    m.rotation.z = t;
    slices.add(m);
  }
  add(slices, { thick: 0.028, least: 0.12, stiff: 0.6, spread: 1.5 });

  const domeH = H - y;
  const dome = bread(slab(0.29, domeH, 0, 0.045, 0.01, seed * 1.3, 1), domeH, 0);
  // Sesame seeds, each lying on the crust.
  const seedGeo = keep(new THREE.SphereGeometry(1, 10, 8).scale(0.0075, 0.0042, 0.0115));
  const seeds = keep(new THREE.InstancedMesh(seedGeo, keep(new THREE.MeshStandardMaterial({ color: 0xf6e6bd, roughness: 0.5 })), 120));
  const ray = new THREE.Raycaster();
  dome.updateMatrixWorld();
  const m4 = new THREE.Matrix4();
  const q = new THREE.Quaternion();
  let placed = 0;
  for (let i = 0; i < 500 && placed < seeds.count; i++) {
    const a = v.rand() * Math.PI * 2;
    const r = Math.sqrt(v.rand()) * 0.245;
    ray.set(new THREE.Vector3(Math.cos(a) * r, 1, Math.sin(a) * r), new THREE.Vector3(0, -1, 0));
    const hit = ray.intersectObject(dome)[0];
    if (!hit?.face) continue;
    q.setFromUnitVectors(new THREE.Vector3(0, 1, 0), hit.face.normal).multiply(new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(0, 1, 0), v.rand() * 6));
    seeds.setMatrixAt(placed++, m4.compose(hit.point, q, new THREE.Vector3(1, 1, 1)));
  }
  const top = new THREE.Group();
  top.add(dome, seeds);
  add(top, { thick: domeH, least: 0.1, stiff: 0.22, spread: 1.24 });
  placeRoot(root, at);

  const sauce = [0xb5140f, 0xd32a1c, 0xf4ecd2, 0xe8a91a].map((c) => new THREE.Color(c));
  const first = [new Drops(ctx.free, at, { colors: sauce, count: 40, r: 0.3, y: 0.12, speed: 0.9, up: 0.8, size: 0.75 })];
  const second: Effect[] = [
    new Drops(ctx.free, at, { colors: sauce, count: 54, r: 0.34, y: 0.06, speed: 1.35, up: 0.8, size: 0.8 }),
    new Puddle(ctx.free, at, { color: 0xa5150d, r: 0.5, opacity: 0.95, seconds: 1.2, lift: 0.01 }),
  ];
  const effects = [...first, ...second];

  const least = layers.reduce((a, l) => a + l.thick * l.least, 0);
  const thickAt = (l: Layer, p: number) => l.thick * (l.least + (1 - l.least) / (1 + p / l.stiff));
  let now = H;
  let stage = 0;
  let rest = 0;
  /** Squeezes the whole stack to a height: every layer feels the same pressure, and the soft ones give first. */
  const squeeze = (h: number) => {
    now = h;
    let lo = 0;
    let hi = 1e4;
    for (let i = 0; i < 40; i++) {
      const p = (lo + hi) / 2;
      if (layers.reduce((a, l) => a + thickAt(l, p), 0) > h) lo = p;
      else hi = p;
    }
    const c = 1 - h / H;
    let at = 0;
    layers.forEach((l, i) => {
      const t = h >= H - 1e-4 ? l.thick : thickAt(l, hi);
      const k = t / l.thick;
      const wide = 1 + (l.spread - 1) * smoothstep(0, 1, 1 - k) * 1.05;
      l.obj.scale.set(wide * (1 + 0.04 * c * Math.sin(i * 2.1)), k, wide * (1 + 0.04 * c * Math.cos(i * 1.7)));
      l.obj.position.set(0.02 * c * Math.sin(i * 4.1), at, 0.02 * c * Math.cos(i * 2.9));
      at += t;
    });
  };

  return {
    root,
    press(want, _dt, pushing) {
      if (want >= now) return { floor: -Infinity, kg: 0 };
      if (pushing) {
        squeeze(Math.max(least * 1.02, want));
        const c = 1 - now / H;
        if (stage === 0 && c > 0.42) {
          stage = 1;
          for (const e of first) e.start();
          sfx.squish(0.9, 'squish');
        } else if (stage === 1 && c > 0.68) {
          stage = 2;
          for (const e of second) e.start();
          sfx.squish(1.5, 'tomato');
          ctx.shake(0.006);
        }
      }
      const c = 1 - now / H;
      return { floor: now, kg: item.failKg * clamp(c / 0.68, 0, 1.3) ** 2.2, done: now <= least * 1.03 };
    },
    update(dt, plateY) {
      // Bread springs back a little once the plate lifts off.
      if (stage === 2 && plateY > now + 0.02 && rest < 1) {
        rest = Math.min(1, rest + dt / 0.9);
        squeeze(Math.max(now, least * (1.02 + 0.45 * smoothstep(0, 1, rest))));
      }
      for (const e of effects) e.update(dt);
    },
    bounds: () => ({ r: (item.width / 2) * (1 + 0.2 * (1 - now / H)), h: Math.max(0.02, now) }),
    dispose() {
      for (const e of effects) e.dispose();
      for (const j of junk) j.dispose();
    },
  };
};
