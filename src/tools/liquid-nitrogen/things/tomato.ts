import * as THREE from 'three';
import { clamp, smoothstep } from '../logic';
import { chill, coldLook, disposeTree, noise3 } from '../parts';
import { Skin, sheet } from './shape';
import type { Make } from './thing';

const R = 0.13;
const H = R * 1.62;

/** A ripe tomato with its green top: glossy, slightly lobed. Frozen it shatters; thawed it slumps, splits and weeps. */
export const make: Make = (ctx) => {
  const root = new THREE.Group();
  const look = coldLook(0xd8665a, 45);
  const mat = chill(new THREE.MeshPhysicalMaterial({ vertexColors: true, roughness: 0.28, clearcoat: 0.9, clearcoatRoughness: 0.12 }), look);
  const skin = new Skin(ctx.high ? 5 : 4, mat);
  const lump = skin.map((x, y, z) => noise3(x * 2.2 + 3, y * 2.2, z * 2.2) * 0.03 + 0.012 * Math.cos(5 * Math.atan2(z, x)) * (1 - y * y) * Math.max(0, y + 0.3));
  const wrinkle = skin.map((x, y, z) => noise3(x * 9, y * 9 + 5, z * 9));
  const fresh = new THREE.Color(0xd2200f);
  const top = new THREE.Color(0xe0581a);
  const dull = new THREE.Color(0x7a1a12);
  let slump = -1;
  const draw = (k: number) => {
    if (Math.abs(k - slump) < 0.004) return;
    slump = k;
    skin.shape((x, y, z, out, i) => {
      // Oblate, dimpled where the stem was, lobed, and slumped as it thaws.
      const dimple = 0.22 * Math.exp(-((1 - y) ** 2) / 0.02);
      const r = R * (1 + lump[i] + k * 0.02 * wrinkle[i]);
      const flat = 0.86 - 0.16 * k;
      out.set(x * r * (1 + 0.08 * k), (y * flat - dimple * Math.max(0, y)) * r + flat * R, z * r * (1 + 0.08 * k));
      out.y = Math.max(out.y, 0.002 + 0.01 * (1 - Math.abs(y)) * k);
    });
    skin.paint((x, y, z, c) => c.lerpColors(fresh, top, smoothstep(0.4, 0.95, y) * 0.5).lerp(dull, k * 0.55 * (0.6 + 0.4 * noise3(x * 4, y * 4, z * 4))));
  };
  draw(0);
  root.add(skin.mesh);
  // The calyx: six thin sepals and a short stem.
  const green = chill(new THREE.MeshPhysicalMaterial({ color: 0x3d7a1f, roughness: 0.55, sheen: 0.5, sheenColor: new THREE.Color(0x9fd36a), side: THREE.DoubleSide }), look);
  const calyx = new THREE.Group();
  calyx.position.y = R * 0.86 * 2 - R * 0.17;
  for (let i = 0; i < 6; i++) {
    const sep = new THREE.Mesh(
      sheet(R * 0.62, (t) => 0.018 * Math.sin(Math.PI * Math.min(1, t * 1.15)) + 0.003, (t, s, o) => {
        o.y = -t * t * 0.06 + 0.006 * Math.abs(s) + 0.01 * Math.sin(t * 9 + i) * t;
      }),
      green,
    );
    sep.rotation.y = (i / 6) * Math.PI * 2 + ctx.rand() * 0.3;
    sep.castShadow = true;
    calyx.add(sep);
  }
  const stem = new THREE.Mesh(new THREE.CylinderGeometry(0.008, 0.011, 0.045, 12), green);
  stem.position.y = 0.018;
  stem.rotation.z = 0.25;
  stem.castShadow = true;
  calyx.add(stem);
  root.add(calyx);

  return {
    id: 'tomato',
    root,
    size: { r: R * 1.08, h: H },
    look,
    solid: true,
    chip: { flake: false, rough: 0.35, clearcoat: 0.6 },
    juice: 0xb51d10,
    update(_dt, s) {
      draw(s.thaw > 0 ? clamp(1 - s.ice) * clamp(s.thaw * 3) : 0);
    },
    dispose: () => disposeTree(root),
  };
};
