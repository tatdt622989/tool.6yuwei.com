import * as THREE from 'three';
import { P0, lerp, smoothstep, wrapBurst } from '../logic';
import * as sfx from '../sfx';
import { clearMaterial, disposeTree, glassy, noise3, type Make } from './parts';

const R = 0.25;
const H = 0.58;
const AROUND = 13;
const ROWS = 6;

/** Half a ball, its flat side on the wrap; crumpled for a bubble that has burst. */
function dome(crumpled: boolean): THREE.BufferGeometry {
  const g = new THREE.SphereGeometry(1, 22, 9, 0, Math.PI * 2, 0, Math.PI / 2);
  if (!crumpled) return g;
  const p = g.attributes.position as THREE.BufferAttribute;
  for (let i = 0; i < p.count; i++) {
    const x = p.getX(i);
    const z = p.getZ(i);
    const r = Math.hypot(x, z);
    p.setY(i, Math.max(0, p.getY(i) * (0.16 + 0.22 * noise3(x * 2.6 + 3, 1, z * 2.6)) + 0.1 * noise3(x * 6, 4, z * 6) * (1 - r)));
  }
  g.computeVertexNormals();
  return g;
}

/** A roll of bubble wrap standing on end: every bubble is sealed air, and each gives up at its own moment. */
export const make: Make = (ctx) => {
  const { rand } = ctx;
  const root = new THREE.Group();
  const film = () => clearMaterial({ tint: 0xbfe0f0, face: 0.1, edge: 0.9, roughness: 0.08, env: 2.3, side: THREE.DoubleSide });
  const sheet = glassy(new THREE.Mesh(new THREE.CylinderGeometry(R, R, H, 72, 1, true), film()), 2);
  // Layers of wrap round a cardboard tube: milky, so the bubbles on the outside stand out.
  const roll = new THREE.Mesh(
    new THREE.LatheGeometry([[0.08, 0.004], [R - 0.006, 0.004], [R - 0.003, 0.01], [R - 0.003, H - 0.006], [R - 0.008, H], [0.08, H]].map(([x, y]) => new THREE.Vector2(x, y)), 72),
    new THREE.MeshPhysicalMaterial({ color: 0x4f8fb0, roughness: 0.42, clearcoat: 0.5, clearcoatRoughness: 0.3 }),
  );
  const tube = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.08, H + 0.012, 48, 1, true), new THREE.MeshStandardMaterial({ color: 0x9a7448, roughness: 0.9, side: THREE.DoubleSide }));
  tube.position.y = H / 2 + 0.006;
  for (const m of [roll, tube]) m.castShadow = m.receiveShadow = true;
  sheet.position.y = H / 2;
  root.add(roll, tube, sheet);
  const list: { a: number; y: number; at: number; burst: boolean; k: number }[] = [];
  for (let row = 0; row < ROWS; row++)
    for (let i = 0; i < AROUND; i++) list.push({ a: ((i + (row % 2) / 2) / AROUND) * Math.PI * 2, y: ((row + 0.5) / ROWS) * H, at: wrapBurst(rand()), burst: false, k: 0.92 + rand() * 0.16 });
  const whole = glassy(new THREE.InstancedMesh(dome(false), film(), list.length), 3);
  const flat = glassy(new THREE.InstancedMesh(dome(true), film(), list.length), 3);
  for (const m of [whole, flat]) m.frustumCulled = false;
  root.add(whole, flat);
  const none = new THREE.Matrix4().makeScale(0, 0, 0);
  const m4 = new THREE.Matrix4();
  const q = new THREE.Quaternion();
  const Y = new THREE.Vector3(0, 1, 0);
  const n = new THREE.Vector3();
  const p = new THREE.Vector3();
  const s = new THREE.Vector3();
  const r0 = Math.min((Math.PI * R) / AROUND, H / ROWS / 1.85) * 0.97;
  let puff = 0;
  let left = list.length;
  let drawn = -1;

  const draw = () => {
    list.forEach((b, i) => {
      n.set(Math.cos(b.a), 0, Math.sin(b.a));
      q.setFromUnitVectors(Y, n);
      p.copy(n).multiplyScalar(R + 0.001).setY(b.y);
      const r = r0 * lerp(0.93, 1.05, puff) * b.k;
      m4.compose(p, q, s.set(r, b.burst ? r : r * lerp(0.5, 1.45, puff), r));
      whole.setMatrixAt(i, b.burst ? none : m4);
      flat.setMatrixAt(i, b.burst ? m4 : none);
    });
    whole.instanceMatrix.needsUpdate = flat.instanceMatrix.needsUpdate = true;
  };
  draw();

  return {
    root,
    update(_dt, kPa) {
      puff = smoothstep(P0, 8, kPa);
      let pops = 0;
      for (const b of list)
        if (!b.burst && kPa < b.at) {
          b.burst = true;
          left--;
          pops++;
        }
      if (pops) sfx.pop('bubble', kPa);
      if (pops || Math.abs(puff - drawn) > 0.002) {
        drawn = puff;
        draw();
      }
    },
    size: () => lerp(1, 2.6, puff) * (0.25 + 0.75 * (left / list.length)),
    reading: () => ({ kind: 'size', value: lerp(1, 2.6, puff) * (0.25 + 0.75 * (left / list.length)) }),
    top: () => H,
    happened: () => left < list.length,
    dispose: () => disposeTree(root),
  };
};
