import * as THREE from 'three';
import { clamp, smoothstep } from '../logic';
import { chill, coldLook, disposeTree, noise3 } from '../parts';
import { fit } from './shape';
import type { Make } from './thing';

/** A ripe banana on its back, ends up. Frozen it is as hard as wood; thawed, its peel goes black. */
export const make: Make = (ctx) => {
  const root = new THREE.Group();
  const look = coldLook(0xf3ebc6, 60);
  const mat = chill(new THREE.MeshPhysicalMaterial({ vertexColors: true, roughness: 0.45, clearcoat: 0.25, clearcoatRoughness: 0.5 }), look);
  // Swept along an arc, five-sided like a real one, thick in the middle, a neck and stem at one end and a dark tip at the other.
  const ALONG = ctx.high ? 72 : 48;
  const AROUND = 30;
  const R = 0.16;
  const span = 1.25;
  const pos: number[] = [];
  const col: number[] = [];
  const idx: number[] = [];
  const yellow = new THREE.Color(0xf0c832);
  const green = new THREE.Color(0x98ae34);
  const brown = new THREE.Color(0x5a3a1a);
  const c = new THREE.Color();
  for (let i = 0; i <= ALONG; i++) {
    const t = i / ALONG;
    const a = -span / 2 + span * t;
    // On the arc, bowed down in the middle (lying on its back), in the x–y plane.
    const cx = Math.sin(a) * R;
    const cy = R - Math.cos(a) * R;
    const nx = -Math.sin(a);
    const ny = Math.cos(a);
    const body = Math.pow(Math.sin(Math.PI * clamp((t - 0.07) / 0.9)), 0.42);
    const neck = t < 0.12 ? 0.32 + 0.68 * smoothstep(0.02, 0.12, t) : 1;
    const rad = 0.019 * (t < 0.07 ? 0.3 : t > 0.97 ? 0.5 + 0.5 * body : Math.max(0.3, body)) * neck;
    for (let j = 0; j <= AROUND; j++) {
      const th = (j / AROUND) * Math.PI * 2;
      const ridge = 1 + 0.07 * Math.cos(5 * th) * smoothstep(0.1, 0.25, t) * smoothstep(0.98, 0.85, t);
      const rr = rad * ridge;
      pos.push(cx + nx * Math.cos(th) * rr, cy + ny * Math.cos(th) * rr, Math.sin(th) * rr);
      c.lerpColors(green, yellow, smoothstep(0.04, 0.24, t));
      const spot = noise3(t * 30, Math.cos(th) * 3, Math.sin(th) * 3);
      if (spot > 0.55) c.lerp(brown, (spot - 0.55) * 1.4);
      if (t < 0.035 || t > 0.975) c.copy(brown).multiplyScalar(0.7);
      c.multiplyScalar(0.94 + 0.08 * Math.cos(5 * th));
      col.push(c.r, c.g, c.b);
    }
  }
  for (let i = 0; i < ALONG; i++)
    for (let j = 0; j < AROUND; j++) {
      const a = i * (AROUND + 1) + j;
      const b = a + AROUND + 1;
      idx.push(a, b, a + 1, b, b + 1, a + 1);
    }
  // End caps.
  const ends = [0, ALONG].map((i) => {
    const centre = pos.length / 3;
    const first = i * (AROUND + 1);
    let x = 0;
    let y = 0;
    let z = 0;
    for (let j = 0; j < AROUND; j++) {
      x += pos[(first + j) * 3];
      y += pos[(first + j) * 3 + 1];
      z += pos[(first + j) * 3 + 2];
    }
    pos.push(x / AROUND, y / AROUND, z / AROUND);
    col.push(brown.r * 0.6, brown.g * 0.6, brown.b * 0.6);
    for (let j = 0; j < AROUND; j++) i === 0 ? idx.push(centre, first + j + 1, first + j) : idx.push(centre, first + j, first + j + 1);
    return centre;
  });
  void ends;
  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  geo.setAttribute('color', new THREE.Float32BufferAttribute(col, 3));
  geo.setIndex(idx);
  geo.computeVertexNormals();
  const peel = new THREE.Mesh(geo, mat);
  peel.castShadow = peel.receiveShadow = true;
  // The stem's cut end.
  const a0 = -span / 2;
  const stem = new THREE.Mesh(new THREE.CylinderGeometry(0.0045, 0.0055, 0.016, 10), chill(new THREE.MeshStandardMaterial({ color: 0x6b5a2a, roughness: 0.8 }), look));
  stem.position.set(Math.sin(a0) * R - Math.cos(a0) * 0.007, R - Math.cos(a0) * R - Math.sin(a0) * 0.007 + 0.004, 0);
  stem.rotation.z = a0 + Math.PI / 2;
  stem.castShadow = true;
  const inner = new THREE.Group();
  inner.add(peel, stem);
  inner.rotation.y = 0.25;
  inner.rotation.x = 0.35;
  root.add(inner);
  const size = fit(inner);
  let black = -1;
  return {
    id: 'banana',
    root,
    size,
    look,
    solid: true,
    chip: { flake: false, rough: 0.5 },
    update(_dt, s) {
      // Cells in the peel broke as it froze: thawed, it goes brown, then black.
      const k = s.thaw > 0 ? clamp(s.thaw * 3) * clamp(1 - s.ice) : 0;
      if (Math.abs(k - black) < 0.01) return;
      black = k;
      mat.color.setRGB(1 - 0.78 * k, 1 - 0.84 * k, 1 - 0.85 * k);
    },
    dispose: () => disposeTree(root),
  };
};
