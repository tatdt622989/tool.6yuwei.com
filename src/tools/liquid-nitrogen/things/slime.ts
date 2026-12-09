import * as THREE from 'three';
import { clamp, smoothstep } from '../logic';
import { chill, coldLook, disposeTree, noise3 } from '../parts';
import { Skin } from './shape';
import type { Make } from './thing';

const R = 0.055;

/** A glossy pink blob of slime that wobbles. Mostly water: frozen, it is a lump of ice; thawed, it spreads out again. */
export const make: Make = (ctx) => {
  const root = new THREE.Group();
  const look = coldLook(0xff8cc6, 50);
  const mat = chill(new THREE.MeshPhysicalMaterial({ color: 0xff4fa8, roughness: 0.08, clearcoat: 1, clearcoatRoughness: 0.05, emissive: 0x6a0a3a, emissiveIntensity: 0.35, sheen: 0.3, sheenColor: new THREE.Color(0xffc0e0) }), look);
  const skin = new Skin(ctx.high ? 5 : 4, mat);
  const lump = skin.map((x, y, z) => noise3(x * 1.8 + 2, y * 1.8, z * 1.8));
  root.add(skin.mesh);
  let t = ctx.rand() * 10;
  let spread = 0;
  let height = R;
  const draw = (wobble: number) => {
    let top = 0;
    skin.shape((x, y, z, out, i) => {
      // A slumped dome: flat underneath, round on top, a little lopsided, wobbling while soft.
      const w = wobble * 0.05 * Math.sin(t * 5 + x * 3 + z * 2);
      const r = R * (1 + 0.12 * lump[i] + spread * 0.25) * (1 + w);
      const h = (y > 0 ? y * (0.62 - 0.22 * spread) : y * 0.12) * R * (1 - w);
      out.set(x * r, h + 0.13 * R, z * r);
      top = Math.max(top, out.y);
    });
    height = top;
  };
  draw(0);
  return {
    id: 'slime',
    root,
    size: { r: R * 1.2, h: height },
    look,
    solid: true,
    chip: { flake: false, rough: 0.1, clearcoat: 1 },
    juice: 0xff4fa8,
    height: () => height,
    update(dt, s) {
      // Wobbles while soft; stiff once frozen.
      const soft = clamp(1 - s.frozen * 1.4);
      t += dt;
      spread = s.thaw > 0 ? smoothstep(0, 1, s.thaw) * clamp(1 - s.ice) : 0;
      draw(soft);
    },
    dispose: () => disposeTree(root),
  };
};
