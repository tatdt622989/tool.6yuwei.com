import * as THREE from 'three';
import { chill, coldLook, disposeTree } from '../parts';
import type { Make } from './thing';

const R = 0.115;

/** A hollow rubber ball like a racquetball: bouncy at room temperature, glass once the rubber passes −65 °C. */
export const make: Make = (ctx) => {
  const root = new THREE.Group();
  const look = coldLook(0x1b2a5c, 50);
  const mat = chill(new THREE.MeshPhysicalMaterial({ color: 0x1d4fd6, roughness: 0.36, clearcoat: 0.45, clearcoatRoughness: 0.3 }), look);
  const ball = new THREE.Mesh(new THREE.SphereGeometry(R, ctx.high ? 64 : 44, ctx.high ? 40 : 28), mat);
  ball.position.y = R;
  ball.castShadow = ball.receiveShadow = true;
  // The moulding seam round its middle.
  const seam = new THREE.Mesh(new THREE.TorusGeometry(R * 0.998, 0.0022, 8, 96), chill(new THREE.MeshPhysicalMaterial({ color: 0x173fae, roughness: 0.5 }), look));
  seam.rotation.set(Math.PI / 2 + 0.5, 0, 0.3);
  seam.userData.noSample = true;
  ball.add(seam);
  root.add(ball);
  return { id: 'ball', root, size: { r: R, h: 2 * R }, look, solid: true, chip: { flake: true, rough: 0.4, clearcoat: 0.3 }, dispose: () => disposeTree(root) };
};
