import * as THREE from 'three';
import { smoothstep } from '../logic';
import { chill, coldLook, disposeTree, noise3 } from '../parts';
import { Skin, sheet } from './shape';
import type { Make } from './thing';

const R = 0.12;
/** The knot and the neck under the round part. */
const KNOT = 0.022;

/**
 * A party balloon. In the nitrogen the air inside turns mostly to liquid and it goes flat and crumpled; warmed up, it
 * fills again. Soft, a blow pops it.
 */
export const make: Make = (ctx) => {
  const root = new THREE.Group();
  const look = coldLook(0xc8303a, 70);
  const mat = chill(new THREE.MeshPhysicalMaterial({ color: 0xe8101c, roughness: 0.22, clearcoat: 1, clearcoatRoughness: 0.12, sheen: 0.25, sheenColor: new THREE.Color(0xffc38a) }), look);
  const skin = new Skin(ctx.high ? 5 : 4, mat);
  const crumple = skin.map((x, y, z) => noise3(x * 2.6 + 4, y * 2.6, z * 2.6) * 0.6 + noise3(x * 7, y * 7 + 2, z * 7) * 0.4);
  root.add(skin.mesh);
  // Knot: a small rolled lip and the tied neck.
  const knot = new THREE.Group();
  const lip = new THREE.Mesh(new THREE.TorusGeometry(0.0075, 0.0032, 10, 24), mat);
  lip.rotation.x = Math.PI / 2;
  lip.position.y = 0.004;
  const tie = new THREE.Mesh(new THREE.SphereGeometry(0.008, 16, 12), mat);
  tie.scale.set(1, 1.3, 1);
  tie.position.y = 0.014;
  knot.add(lip, tie);
  for (const m of [lip, tie]) m.castShadow = true;
  root.add(knot);
  // Scraps left after it pops.
  const scraps = new THREE.Group();
  for (let i = 0; i < 4; i++) {
    const m = new THREE.Mesh(
      sheet(0.04 + ctx.rand() * 0.03, (t) => 0.012 * Math.sin(Math.PI * t) + 0.003, (t, s, o) => {
        o.y = Math.sin(t * 7 + i) * 0.006 + s * s * 0.004;
      }),
      chill(new THREE.MeshPhysicalMaterial({ color: 0xe8101c, roughness: 0.3, clearcoat: 0.8, side: THREE.DoubleSide }), look),
    );
    m.rotation.set(-Math.PI / 2 + 0.3 + ctx.rand() * 0.4, (i / 4) * Math.PI * 2, 0);
    m.position.y = 0.012;
    scraps.add(m);
  }
  scraps.visible = false;
  root.add(scraps);

  let shown = -1;
  let height = KNOT + 2.25 * R;
  /** Shape for this much of its first size by volume. */
  const draw = (size: number) => {
    if (Math.abs(size - shown) < 0.002) return;
    shown = size;
    // Rubber does not shrink with the air: past half its volume it goes slack, crumples and sags.
    const lin = Math.cbrt(Math.max(size, 0.012));
    const slack = smoothstep(0.6, 0.03, size);
    const sag = 1 - 0.55 * slack;
    let top = 0;
    skin.shape((x, y, z, out, i) => {
      // Rounder on top, narrowing to the neck underneath.
      const under = y < 0 ? Math.pow(-y, 1.7) : 0;
      const rr = R * lin * (1 + slack * 0.42 * crumple[i]);
      out.set(x * rr * (1 - 0.72 * under), (y < 0 ? y * 1.2 : y * 0.98) * rr * sag, z * rr * (1 - 0.72 * under));
      top = Math.max(top, out.y);
    });
    skin.mesh.position.y = KNOT * 0.7 + 1.2 * R * lin * sag;
    height = skin.mesh.position.y + top;
  };
  draw(1);

  return {
    id: 'balloon',
    root,
    size: { r: R * 1.02, h: height },
    look,
    solid: false,
    chip: { flake: true, rough: 0.3, clearcoat: 0.8 },
    height: () => height,
    update(_dt, s) {
      draw(s.size);
    },
    breaks(end) {
      if (end !== 'burst') return false;
      skin.mesh.visible = false;
      scraps.visible = true;
      height = KNOT;
      return true;
    },
    dispose: () => disposeTree(root),
  };
};
