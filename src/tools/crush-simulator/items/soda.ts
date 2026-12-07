import * as THREE from 'three';
import type { CanPalette } from '../art';
import { ITEMS } from '../logic';
import * as sfx from '../sfx';
import { canLook } from './can';
import { Puddle, Smoke, Spray } from './effects';
import { makeFolding } from './folding';
import { Drops, type Make } from './parts';

/** Full cans, with the colour of what is inside. */
const FLAVOURS: { can: CanPalette; foam: number; drink: number }[] = [
  { can: { top: '#d5182c', bottom: '#8d0718', band: '#ffffff', dots: '#ffffff', name: 'COLA', sub: 'SHAKE ME · 355 ml', subColor: '#ffd9d9' }, foam: 0xd9b48a, drink: 0x3a1608 },
  { can: { top: '#ff8a1f', bottom: '#d4520a', band: '#fff3d6', dots: '#ffe14a', name: 'MANGO', sub: 'SHAKE ME · 355 ml', subColor: '#fff2c2' }, foam: 0xffd08a, drink: 0xf07c12 },
  { can: { top: '#7a35b0', bottom: '#4a1a75', band: '#f3e9ff', dots: '#ff7ac6', name: 'GRAPE', sub: 'SHAKE ME · 355 ml', subColor: '#ffd6f0' }, foam: 0xd9b5ef, drink: 0x5a1c82 },
  { can: { top: '#23a354', bottom: '#116335', band: '#f6ffe9', dots: '#d7f75b', name: 'MELON', sub: 'SHAKE ME · 355 ml', subColor: '#fff6b0' }, foam: 0xd2f5b0, drink: 0x4fbf3a },
];

/** Unopened and shaken: it holds far longer than an empty can, then the side splits and it sprays everywhere. */
export const make: Make = (ctx, v, at) => {
  const item = ITEMS.soda;
  const H = item.height;
  const f = FLAVOURS[v.k % FLAVOURS.length];
  // The same can as the empty one, with its own label.
  const look = canLook(H, f.can);
  const foam = new THREE.Color(f.foam);
  const drink = new THREE.Color(f.drink);
  const effects = [
    new Spray(ctx.free, new THREE.Vector3(at.x, H * 0.92, at.z), ctx.high ? 3200 : 1600, [foam, foam.clone().lerp(new THREE.Color(0xffffff), 0.6), foam.clone().lerp(drink, 0.35)], v.rand),
    new Drops(ctx.free, at, { colors: [drink], count: 90, r: 0.17, y: 0.4, speed: 1.3, up: 1.6, size: 0.45 }),
    new Puddle(ctx.free, at, { color: f.drink, r: 0.66, opacity: 0.72, seconds: 2.4 }),
    new Puddle(ctx.free, at, { color: f.foam, r: 0.36, opacity: 0.9, seconds: 1.6, lift: 0.028 }),
    new Smoke(ctx.free, new THREE.Vector3(at.x, H * 0.5, at.z), 8, f.foam, 0.2),
  ];
  // Cold from the fridge: beads of water on the outside.
  const n = 150;
  const beads = new THREE.InstancedMesh(
    new THREE.SphereGeometry(1, 10, 8),
    new THREE.MeshPhysicalMaterial({ color: 0xffffff, transparent: true, opacity: 0.42, roughness: 0.02, envMapIntensity: 2 }),
    n,
  );
  const m = new THREE.Matrix4();
  const q = new THREE.Quaternion();
  for (let i = 0; i < n; i++) {
    const a = v.rand() * Math.PI * 2;
    const s = 0.0025 + v.rand() ** 4 * 0.006;
    q.setFromAxisAngle(new THREE.Vector3(0, 1, 0), -a);
    m.compose(new THREE.Vector3(Math.cos(a) * look.wallR, H * (0.12 + v.rand() * 0.7), Math.sin(a) * look.wallR), q, new THREE.Vector3(s * 0.5, s * 1.2, s));
    beads.setMatrixAt(i, m);
  }
  beads.userData.noAO = true;
  const prop = makeFolding(ctx, item, at, look);
  prop.root.add(beads);
  let load = 0;
  let open = false;
  return {
    ...prop,
    press(want, dt, pushing) {
      if (open) return prop.press(want, dt, pushing);
      if (want >= H) return { floor: -Infinity, kg: 0 };
      if (pushing) {
        load += (dt * ctx.speed) / 1.7;
        if (load > 0.4 && Math.random() < dt * 9 * load) sfx.crumple(0.35, 'crush');
        // The ends bulge and the whole can strains.
        const wide = 1 + 0.035 * load;
        prop.root.scale.set(wide + Math.sin(load * 160) * 0.004 * load, 1, wide);
        if (load >= 1) {
          open = true;
          beads.visible = false;
          prop.root.scale.set(1, 1, 1);
          for (const e of effects) e.start();
          sfx.shatter(1, 'fizz');
          sfx.crumple(1.4, 'crush');
          ctx.shake(0.03);
        }
      }
      return { floor: H, kg: item.failKg * load };
    },
    update(dt, plateY) {
      prop.update(dt, plateY);
      for (const e of effects) e.update(dt);
    },
    dispose() {
      for (const e of effects) e.dispose();
      beads.geometry.dispose();
      (beads.material as THREE.Material).dispose();
      beads.dispose();
      prop.dispose();
    },
  };
};
