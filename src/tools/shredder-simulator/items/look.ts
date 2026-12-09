// What every thing that goes into the shredder shares: its 3D model, what it breaks into, what flies off it and how it
// sounds. Each thing is modelled the way it goes in: the way in is down (-y), its lowest point at y = 0, centred on x and z,
// at real size (1 unit = 40 cm).
import * as THREE from 'three';
import type { Rand } from '../../../lib/studio3d/shapes';
import type { BitKind, SprayKind } from '../debris';

export interface Ctx {
  rand: Rand;
  high: boolean;
}

/** What it sounds like being cut. */
export type Voice = 'fruit' | 'wood' | 'plastic' | 'metal' | 'glass' | 'paper' | 'foam' | 'rubber' | 'fabric' | 'ice' | 'can' | 'steel' | 'ball' | 'shell';

/** How a run looks from the thing's side, for the few that change shape (a ball that bursts). */
export interface SideView {
  p: number;
  burst: boolean;
  load: number;
}

export interface Look {
  root: THREE.Group;
  /** What it breaks into under the shafts. */
  bits: BitKind[];
  /** Roughly how much of it there is (units³): sets how many bits. */
  volume: number;
  /** Bits thrown up out of the gap while it is cut. */
  fly?: { kind: BitKind; count: number };
  /** A spray while it is cut: how many a second at full bite. */
  spray?: { kind: SprayKind; rate: number };
  /** A thing that breaks at the first bite: its pieces, and points on it to start them from. */
  shards?: { kind: BitKind; points: THREE.Vector3[] };
  voice: Voice;
  /** How much it comes apart in strips as the hooks pull it in, 0–1 (default 1; 0 for solid metal). */
  tear?: number;
  update?(dt: number, s: SideView): void;
}

export type Make = (ctx: Ctx) => Look;

/** A material that knows its inside colour (shown where it is torn open). */
export function mat<T extends THREE.Material>(m: T, inside: THREE.ColorRepresentation): T {
  m.userData.inside = inside;
  return m;
}

export function mesh(geo: THREE.BufferGeometry, material: THREE.Material | THREE.Material[], parent?: THREE.Object3D): THREE.Mesh {
  const m = new THREE.Mesh(geo, material);
  m.castShadow = m.receiveShadow = true;
  parent?.add(m);
  return m;
}

/**
 * A lathe from [radius, height] points, turned about y. Its texture runs up by height (three.js spaces it by point
 * count, which would squeeze a can's long straight side into a thin band of its picture).
 */
export function lathe(pts: [number, number][], seg = 64): THREE.LatheGeometry {
  const g = new THREE.LatheGeometry(pts.map(([r, y]) => new THREE.Vector2(Math.max(0, r), y)), seg);
  const ys = pts.map((p) => p[1]);
  const y0 = Math.min(...ys);
  const span = Math.max(...ys) - y0 || 1;
  const pos = g.attributes.position;
  const uv = g.attributes.uv;
  for (let i = 0; i < uv.count; i++) uv.setY(i, (pos.getY(i) - y0) / span);
  return g;
}
