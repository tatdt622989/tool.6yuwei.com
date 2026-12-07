// The small hard bits a broken piece crumbles into under the plate: flat chips in layers (shell and flesh, plastic and
// colour), drawn as instances and handed to the breaking engine as `Loose`.
import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import type { Rand } from '../fracture';
import type { Loose } from './brittle';

export interface Layer {
  depth: number;
  color: number;
  /** Where it snapped. */
  side?: number;
}

/** An uneven flat chip about `r` across from its middle, its layers stacked from the bottom up. */
function chip(rand: Rand, r: number, layers: Layer[]): THREE.BufferGeometry {
  const n = 4 + Math.floor(rand() * 4);
  const rim = Array.from({ length: n }, (_, i) => {
    const a = ((i + rand() * 0.6) / n) * Math.PI * 2;
    const k = r * (0.5 + rand() * 0.75);
    return new THREE.Vector2(Math.cos(a) * k * 1.1, Math.sin(a) * k * 0.8);
  });
  const total = layers.reduce((s, l) => s + l.depth, 0);
  let z = -total / 2;
  const parts = layers.map((l, k) => {
    const g = new THREE.ExtrudeGeometry(new THREE.Shape(rim.map((p) => p.clone().multiplyScalar(1 - k * 0.05))), { depth: l.depth, bevelEnabled: false }).translate(0, 0, z);
    z += l.depth;
    const col = new Float32Array(g.attributes.position.count * 3);
    const tint = [new THREE.Color(l.color), new THREE.Color(l.side ?? l.color)];
    for (let i = 0; i < col.length / 3; i++) tint[i < g.groups[0].count ? 0 : 1].toArray(col, i * 3);
    g.setAttribute('color', new THREE.BufferAttribute(col, 3));
    return g;
  });
  return mergeGeometries(parts)!.rotateX(-Math.PI / 2);
}

/** Chips for pieces that crumble: `at` says where each sits in the whole object, which piece it is in and its tint. */
export function chips(o: {
  rand: Rand;
  kinds: number;
  r: number;
  layers: Layer[];
  mat: THREE.MeshPhysicalMaterialParameters;
  density: number;
  at: { m: THREE.Matrix4; of: number; tint?: number }[];
}): Loose[] {
  const thick = o.layers.reduce((s, l) => s + l.depth, 0);
  return Array.from({ length: o.kinds }, (_, k) => {
    const mine = o.at.filter((_a, i) => i % o.kinds === k);
    const mesh = new THREE.InstancedMesh(chip(o.rand, o.r, o.layers), new THREE.MeshPhysicalMaterial({ vertexColors: true, ...o.mat }), mine.length);
    mine.forEach((a, i) => {
      mesh.setMatrixAt(i, a.m);
      mesh.setColorAt(i, new THREE.Color(a.tint ?? 0xffffff));
    });
    return { mesh, shape: { disc: [thick / 2, o.r * 0.85] }, density: o.density, hidden: true, of: mine.map((a) => a.of) } satisfies Loose;
  });
}
