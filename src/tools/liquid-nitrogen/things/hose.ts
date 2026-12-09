import * as THREE from 'three';
import { chill, coldLook, disposeTree } from '../parts';
import { fit } from './shape';
import type { Make } from './thing';

/** A coil of green garden hose, cut at both ends so its hollow shows. Below about −50 °C it cannot bend at all. */
export const make: Make = (ctx) => {
  const root = new THREE.Group();
  const look = coldLook(0x1d4a22, 90);
  const rubber = chill(new THREE.MeshPhysicalMaterial({ vertexColors: true, roughness: 0.38, clearcoat: 0.45, clearcoatRoughness: 0.3 }), look);
  const OUT = 0.0105;
  const IN = 0.0072;
  // A loose coil, a turn and a quarter, lying down and rising a little as it overlaps.
  const pts: THREE.Vector3[] = [];
  for (let i = 0; i <= 60; i++) {
    const t = i / 60;
    const a = t * Math.PI * 2 * 1.25;
    const r = 0.085 - 0.012 * t;
    pts.push(new THREE.Vector3(Math.cos(a) * r, OUT + Math.max(0, t - 0.78) * 0.1, Math.sin(a) * r));
  }
  const curve = new THREE.CatmullRomCurve3(pts);
  const SEG = ctx.high ? 220 : 150;
  const RAD = 24;
  const outer = new THREE.TubeGeometry(curve, SEG, OUT, RAD, false);
  // Ribs along its length, and a darker stripe down one side.
  const p = outer.attributes.position as THREE.BufferAttribute;
  const n = outer.attributes.normal as THREE.BufferAttribute;
  const col = new Float32Array(p.count * 3);
  const green = new THREE.Color(0x2f9a3c);
  const stripe = new THREE.Color(0xe8d23a);
  const c = new THREE.Color();
  for (let i = 0; i < p.count; i++) {
    const j = i % (RAD + 1);
    const th = (j / RAD) * Math.PI * 2;
    const rib = 0.00045 * Math.cos(th * 12);
    p.setXYZ(i, p.getX(i) + n.getX(i) * rib, p.getY(i) + n.getY(i) * rib, p.getZ(i) + n.getZ(i) * rib);
    c.copy(green).multiplyScalar(0.92 + 0.1 * Math.cos(th * 12));
    if (Math.abs(Math.sin(th * 0.5 - 0.6)) < 0.07) c.copy(stripe);
    col.set([c.r, c.g, c.b], i * 3);
  }
  outer.setAttribute('color', new THREE.BufferAttribute(col, 3));
  outer.computeVertexNormals();
  const skin = new THREE.Mesh(outer, rubber);
  skin.castShadow = skin.receiveShadow = true;
  const inMat = chill(new THREE.MeshStandardMaterial({ color: 0x1f5a28, roughness: 0.6, side: THREE.BackSide }), look);
  const bore = new THREE.Mesh(new THREE.TubeGeometry(curve, SEG, IN, 16, false), inMat);
  bore.userData.noSample = true;
  const inner = new THREE.Group();
  inner.add(skin, bore);
  // The cut ends: rings of rubber facing along the hose.
  for (const t of [0, 1]) {
    const ring = new THREE.Mesh(new THREE.RingGeometry(IN, OUT, 28, 1), chill(new THREE.MeshStandardMaterial({ color: 0x2a7a34, roughness: 0.55, side: THREE.DoubleSide }), look));
    const at = curve.getPointAt(t);
    const tan = curve.getTangentAt(t);
    ring.position.copy(at);
    ring.quaternion.setFromUnitVectors(new THREE.Vector3(0, 0, 1), tan);
    inner.add(ring);
  }
  root.add(inner);
  const size = fit(inner);
  return { id: 'hose', root, size, look, solid: false, chip: { flake: false, rough: 0.4, clearcoat: 0.4 }, dispose: () => disposeTree(root) };
};
