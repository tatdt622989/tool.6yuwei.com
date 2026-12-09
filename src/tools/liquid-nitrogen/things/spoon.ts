import * as THREE from 'three';
import { chill, coldLook, disposeTree } from '../parts';
import type { Make } from './thing';

const L = 0.72;

/** A stainless steel soup spoon, the control: it frosts over and rings, but stays tough all the way down. */
export const make: Make = () => {
  const root = new THREE.Group();
  const look = coldLook(0xb8bec6, 60);
  const mat = chill(new THREE.MeshPhysicalMaterial({ color: 0xd4d8dd, metalness: 1, roughness: 0.18, side: THREE.DoubleSide }), look);
  // One sheet from the tip of the bowl to the end of the handle, bent into shape.
  const g = new THREE.PlaneGeometry(1, 1, 18, 90);
  const p = g.attributes.position as THREE.BufferAttribute;
  const bowl = 0.3;
  for (let i = 0; i < p.count; i++) {
    const s = p.getX(i) * 2;
    const t = p.getY(i) + 0.5;
    let w: number;
    let y: number;
    if (t < bowl) {
      // The bowl: an oval dish.
      const u = t / bowl;
      w = 0.105 * Math.sqrt(Math.max(0, 1 - (2 * u - 1) ** 2)) ** 0.9;
      const r = Math.min(1, Math.hypot(s, 2 * u - 1));
      y = 0.026 * (1 - Math.cos((Math.PI / 2) * (1 - r * r))) + 0.006;
    } else {
      // The neck narrows, then the handle widens to a rounded end and rises.
      const u = (t - bowl) / (1 - bowl);
      w = 0.012 + 0.03 * u ** 1.6 * Math.sqrt(Math.max(0, 1 - ((u - 0.6) / 0.42) ** 8));
      y = 0.006 + 0.1 * Math.sin(Math.min(1, u * 1.3) * Math.PI * 0.5) ** 2 + 0.006 * s * s;
    }
    p.setXYZ(i, s * w, y, t * L - L / 2);
  }
  g.computeVertexNormals();
  const m = new THREE.Mesh(g, mat);
  m.castShadow = m.receiveShadow = true;
  m.rotation.y = 1.4;
  root.add(m);
  return { id: 'spoon', root, size: { r: L / 2, h: 0.09 }, look, solid: false, chip: { flake: true, rough: 0.2 }, dispose: () => disposeTree(root) };
};
