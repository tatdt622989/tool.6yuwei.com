// Soft things: they wobble and squash with their volume kept, then split and splat past their limit.
import * as THREE from 'three';
import { PUDDING_MAX, clamp, puddingForce, puddingSpread, smoothstep, type Item } from '../logic';
import * as sfx from '../sfx';
import { Drops, placeRoot, weldSeam, type Ctx, type Place, type Prop } from './parts';

/** What a soft object looks like and how springy it is. */
export interface SoftLook {
  clip: 'squish' | 'tomato';
  geo: THREE.LatheGeometry;
  rest: Float32Array;
  mat: THREE.Material;
  /** Colours of the droplets the splat throws. */
  drops: THREE.Color[];
  /** Spring stiffness and damping of the wobble before it splats. */
  stiff: number;
  damp: number;
  /** Widest the puddle gets, as a multiple of the width (the rest has flown off as droplets). */
  spreadCap: number;
  /** Rides on the top (the tomato's green calyx), flattening with it. */
  topper?: THREE.Object3D;
  /** How far past the splat it is, 0–1, for looks that change as it breaks up. */
  setMess?: (m: number) => void;
  extra: { dispose(): void }[];
}

/** Pudding or tomato: wobbles and squashes with its volume kept, then splits and splats past its limit. */
export function makeSoft(ctx: Ctx, item: Item, at: Place, look: SoftLook): Prop {
  const H = item.height;
  const splatAt = item.splatAt ?? 0.4;
  const { geo, rest, mat } = look;
  const mesh = new THREE.Mesh(geo, mat);
  mesh.castShadow = true;
  mesh.receiveShadow = true;
  const root = new THREE.Group();
  root.add(mesh);
  const topY = H * 0.94;
  if (look.topper) {
    look.topper.position.y = topY;
    root.add(look.topper);
  }
  placeRoot(root, at);
  const pos = geo.attributes.position as THREE.BufferAttribute;

  // Squash state: c is the visible squash (spring-driven before the splat), v its speed.
  let c = 0;
  let v = 0;
  let plateC = 0;
  let splat = false;
  const drops = new Drops(ctx.free, at, { colors: look.drops });

  const lobes = (th: number) => 0.5 * Math.sin(th * 3 + 0.4) + 0.3 * Math.sin(th * 7 + 1.3) + 0.2 * Math.sin(th * 11 + 2.1);
  const deform = () => {
    // Past the splat, part of it has flown off as droplets, so the puddle stops growing.
    const spread = Math.min(puddingSpread(c), look.spreadCap);
    const mess = splat ? smoothstep(splatAt, PUDDING_MAX, c) : 0;
    for (let i = 0; i < pos.count; i++) {
      const r0 = rest[i * 3];
      const y0 = rest[i * 3 + 1];
      const th = rest[i * 3 + 2];
      const u = y0 / H;
      let r = r0 * spread * (1 + 0.22 * Math.max(0, c) * Math.sin(Math.PI * u));
      let y = y0 * (1 - c);
      if (splat) {
        r *= 1 + mess * 0.45 * lobes(th) * (0.4 + 0.6 * (1 - u));
        // Lumps and ridges where it was squeezed out, highest in the middle of the top.
        const x0 = Math.cos(th) * r0;
        const z0 = Math.sin(th) * r0;
        y += mess * u * 0.016 * (1 - 0.6 * (r0 / 0.31)) * (0.6 + 0.5 * Math.sin(x0 * 31 + 1.7) * Math.sin(z0 * 27 - 0.6) + 0.25 * Math.sin((x0 + z0) * 53));
      }
      pos.setXYZ(i, Math.cos(th) * r, y, Math.sin(th) * r);
    }
    look.setMess?.(mess);
    pos.needsUpdate = true;
    geo.computeVertexNormals();
    weldSeam(geo, rest.length / 3);
    if (look.topper) {
      look.topper.position.y = topY * (1 - c);
      look.topper.scale.set(1 + c * 0.6, 1 - c * 0.8, 1 + c * 0.6);
    }
  };

  return {
    root,
    press(want, _dt, pushing) {
      const top = H * (1 - Math.max(c, plateC));
      if (want >= top && !pushing) return { floor: -Infinity, kg: 0 };
      plateC = clamp((H - want) / H, 0, PUDDING_MAX);
      if (!splat && plateC >= splatAt) {
        splat = true;
        drops.start();
        sfx.squish(1.4, look.clip);
        ctx.shake(0.006);
      }
      return { floor: H * (1 - PUDDING_MAX), kg: puddingForce(plateC, splatAt) * item.failKg, done: plateC >= PUDDING_MAX - 1e-4 };
    },
    update(dt, plateY) {
      plateC = clamp((H - plateY) / H, -1, PUDDING_MAX);
      if (splat) {
        if (plateC > c) c = plateC;
      } else {
        // Spring: pulled back to its rest shape, pushed down by the plate.
        const a = -look.stiff * c - look.damp * v;
        v += a * dt;
        c += v * dt;
        if (c < plateC) {
          if (v < -0.4) sfx.squish(Math.min(1, -v * 0.15), look.clip);
          c = plateC;
          v = Math.max(v, 0);
        }
      }
      deform();
      drops.update(dt);
    },
    bounds: () => ({ r: (item.width / 2) * Math.min(puddingSpread(Math.max(0, c)), look.spreadCap), h: Math.max(0.02, H * (1 - Math.max(0, c))) }),
    dispose() {
      geo.dispose();
      mat.dispose();
      for (const e of look.extra) e.dispose();
      drops.dispose();
    },
  };
}
