import * as THREE from 'three';
import { chill, coldLook, disposeTree } from '../parts';
import type { Make } from './thing';

const R = 0.0335;

/** A plain tennis ball: yellow felt over a hollow rubber core, with its white seam. */
export const make: Make = (ctx) => {
  const root = new THREE.Group();
  const look = coldLook(0x4a4a46, 110);
  const felt = chill(new THREE.MeshPhysicalMaterial({ color: 0xc2ee00, roughness: 0.95, sheen: 0.3, sheenRoughness: 0.7, sheenColor: new THREE.Color(0xd8ff00) }), look);
  const ball = new THREE.Mesh(new THREE.SphereGeometry(R, ctx.high ? 64 : 44, ctx.high ? 40 : 28), felt);
  ball.position.y = R;
  ball.castShadow = ball.receiveShadow = true;
  // The seam: the classic curve of two lobes, as a thin white groove.
  const pts: THREE.Vector3[] = [];
  const a = 0.74;
  const b = 0.26;
  const c = 2 * Math.sqrt(a * b);
  for (let i = 0; i < 160; i++) {
    const t = (i / 160) * Math.PI * 2;
    pts.push(new THREE.Vector3(a * Math.cos(t) + b * Math.cos(3 * t), a * Math.sin(t) - b * Math.sin(3 * t), c * Math.sin(2 * t)).normalize().multiplyScalar(R * 1.002));
  }
  const seam = new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts, true), 240, R * 0.035, 6, true), chill(new THREE.MeshPhysicalMaterial({ color: 0xf2f2ea, roughness: 0.9, sheen: 0.5, sheenColor: new THREE.Color(0xffffff) }), look));
  seam.userData.noSample = true;
  ball.add(seam);
  ball.rotation.set(0.5, 0.3, 0.2);
  root.add(ball);
  return { id: 'tennis', root, size: { r: R, h: 2 * R }, look, solid: true, chip: { flake: true, rough: 0.9, sheen: 0.8 }, dispose: () => disposeTree(root) };
};
