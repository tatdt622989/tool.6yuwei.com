import * as THREE from 'three';
import { smoothstep } from '../logic';
import { chill, coldLook, disposeTree, noise3 } from '../parts';
import { tick } from '../sfx';
import { Skin, fit } from './shape';
import type { Make } from './thing';

const R = 0.022;

/** A brown egg on its side. Water expands as it freezes, so the shell cracks in the nitrogen. */
export const make: Make = (ctx) => {
  const root = new THREE.Group();
  const look = coldLook(0xf2e2a8, 90);
  const mat = chill(new THREE.MeshPhysicalMaterial({ vertexColors: true, roughness: 0.62, clearcoat: 0.12, clearcoatRoughness: 0.6 }), look);
  const skin = new Skin(ctx.high ? 5 : 4, mat);
  // Egg-shaped: the long axis along y, narrower at the top.
  skin.shape((x, y, z, out) => {
    const k = 1 - 0.13 * y;
    out.set(x * R * k, y * R * 1.3, z * R * k);
  });
  const shell = new THREE.Color(0xe2b48a);
  const speck = new THREE.Color(0xa86f45);
  skin.paint((x, y, z, c) => {
    const n = noise3(x * 40, y * 40, z * 40);
    c.copy(shell).multiplyScalar(0.97 + 0.04 * noise3(x * 3, y * 3, z * 3));
    if (n > 0.7) c.lerp(speck, (n - 0.7) * 0.8);
  });
  const inner = new THREE.Group();
  inner.add(skin.mesh);
  // Cracks: thin dark lines that wander over the shell, drawn a little more at a time as the egg freezes.
  const crackMat = new THREE.MeshStandardMaterial({ color: 0x3a2414, roughness: 0.9 });
  const cracks: THREE.Mesh[] = [];
  for (let k = 0; k < 4; k++) {
    let dir = new THREE.Vector3(ctx.rand() - 0.5, (ctx.rand() - 0.5) * 0.6, ctx.rand() - 0.5).normalize();
    const heading = new THREE.Vector3().randomDirection();
    const pts: THREE.Vector3[] = [];
    for (let i = 0; i < 26; i++) {
      const kk = 1 - 0.13 * dir.y;
      pts.push(new THREE.Vector3(dir.x * R * kk, dir.y * R * 1.3, dir.z * R * kk).multiplyScalar(1.004));
      heading.add(new THREE.Vector3().randomDirection().multiplyScalar(0.9)).normalize();
      dir = dir.clone().addScaledVector(heading.clone().projectOnPlane(dir), 0.09).normalize();
    }
    const m = new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 60, 0.00045, 4, false), crackMat);
    m.geometry.setDrawRange(0, 0);
    m.userData.noSample = true;
    cracks.push(m);
    skin.mesh.add(m);
  }
  inner.rotation.z = Math.PI / 2 - 0.12;
  inner.rotation.y = 0.5;
  root.add(inner);
  const size = fit(inner);
  let shown = 0;
  return {
    id: 'egg',
    root,
    size,
    look,
    solid: true,
    chip: { flake: true, rough: 0.6 },
    juice: 0xf2c23a,
    update(_dt, s) {
      const k = smoothstep(0.15, 0.75, s.ice);
      // Cracks only grow.
      if (k <= shown + 0.04) return;
      tick();
      shown = k;
      cracks.forEach((m, i) => {
        const part = smoothstep(i * 0.18, i * 0.18 + 0.5, k);
        m.geometry.setDrawRange(0, Math.floor(part * (m.geometry.index?.count ?? 0) / 6) * 6);
      });
    },
    dispose: () => disposeTree(root),
  };
};
