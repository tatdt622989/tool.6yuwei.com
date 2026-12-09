import * as THREE from 'three';
import { clamp } from '../logic';
import { chill, coldLook, disposeTree } from '../parts';
import { fit } from './shape';
import type { Make } from './thing';

/** A small bunch of red grapes on their stalks, lying down. Frozen, each one is an icy marble. */
export const make: Make = (ctx) => {
  const root = new THREE.Group();
  const look = coldLook(0xc7d69a, 140);
  const skin = chill(new THREE.MeshPhysicalMaterial({ color: 0x4a1838, roughness: 0.42, clearcoat: 0.35, clearcoatRoughness: 0.35, sheen: 0.6, sheenRoughness: 0.6, sheenColor: new THREE.Color(0x8d84a8) }), look);
  const stalkMat = chill(new THREE.MeshStandardMaterial({ color: 0x6c6a34, roughness: 0.8 }), look);
  const bunch = new THREE.Group();
  const ball = new THREE.SphereGeometry(1, ctx.high ? 28 : 20, ctx.high ? 20 : 14);
  // Layers from the top of the bunch down to its tip.
  const layers = [
    { n: 6, r: 0.024, y: -0.012 },
    { n: 5, r: 0.019, y: -0.031 },
    { n: 4, r: 0.012, y: -0.048 },
    { n: 2, r: 0.006, y: -0.063 },
    { n: 1, r: 0, y: -0.075 },
  ];
  const centres: THREE.Vector3[] = [];
  const stalks: THREE.Vector3[][] = [];
  const top = new THREE.Vector3(0, 0.012, 0);
  layers.forEach((l, k) => {
    for (let i = 0; i < l.n; i++) {
      const a = (i / l.n) * Math.PI * 2 + k * 0.6 + (ctx.rand() - 0.5) * 0.4;
      const c = new THREE.Vector3(Math.cos(a) * l.r, l.y + (ctx.rand() - 0.5) * 0.004, Math.sin(a) * l.r);
      const r = 0.0105 * (0.9 + ctx.rand() * 0.18);
      const m = new THREE.Mesh(ball, skin);
      m.position.copy(c);
      m.scale.set(r, r * 1.12, r);
      m.rotation.set(ctx.rand() * 0.5, 0, ctx.rand() * 0.5);
      m.castShadow = m.receiveShadow = true;
      bunch.add(m);
      centres.push(c);
      // A stalk from the main stem to the top of each grape.
      const tip = c.clone().add(new THREE.Vector3(0, r * 1.05, 0));
      const joint = new THREE.Vector3(0, Math.min(0.004, c.y + 0.016), 0);
      stalks.push([joint, joint.clone().lerp(tip, 0.6).add(new THREE.Vector3(0, 0.003, 0)), tip]);
    }
  });
  const stalkGeo = stalks.map((pts) => new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 6, 0.0011, 5, false));
  for (const g of stalkGeo) {
    const m = new THREE.Mesh(g, stalkMat);
    m.castShadow = true;
    bunch.add(m);
  }
  const main = new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3([new THREE.Vector3(0, -0.06, 0), new THREE.Vector3(0, 0, 0), top, new THREE.Vector3(0.004, 0.026, 0.002)]), 16, 0.0019, 6, false), stalkMat);
  main.castShadow = true;
  bunch.add(main);
  bunch.rotation.z = Math.PI / 2 - 0.25;
  bunch.rotation.y = 0.4;
  root.add(bunch);
  const size = fit(bunch);
  root.updateMatrixWorld(true);
  return {
    id: 'grapes',
    root,
    size,
    look,
    solid: true,
    chip: { flake: false, rough: 0.4, clearcoat: 0.3 },
    juice: 0x5a1a3c,
    joints: () => centres.map((c) => c.clone().applyMatrix4(bunch.matrix)),
    update(_dt, s) {
      // Thawed grapes go soft and wrinkly: a little duller.
      const k = s.thaw > 0 ? clamp(s.thaw * 3) * clamp(1 - s.ice) : 0;
      skin.roughness = 0.42 + 0.3 * k;
    },
    dispose: () => {
      disposeTree(root);
      ball.dispose();
    },
  };
};
