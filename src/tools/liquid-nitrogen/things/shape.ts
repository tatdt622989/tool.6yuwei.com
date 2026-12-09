// Helpers for building things: a closed skin whose points each belong to a direction from the middle, so a shape can be
// given as "how far out in this direction", reshaped every frame (a balloon going flat, a tomato slumping).
import * as THREE from 'three';
import { mergeVertices } from 'three/addons/utils/BufferGeometryUtils.js';

export class Skin {
  readonly mesh: THREE.Mesh;
  readonly dirs: Float32Array;
  private pos: THREE.BufferAttribute;
  private out = new THREE.Vector3();

  constructor(detail: number, mat: THREE.Material) {
    const raw = new THREE.IcosahedronGeometry(1, detail);
    raw.deleteAttribute('uv');
    raw.deleteAttribute('normal');
    const geo = mergeVertices(raw, 1e-5);
    raw.dispose();
    this.pos = geo.attributes.position as THREE.BufferAttribute;
    this.dirs = Float32Array.from(this.pos.array);
    geo.computeVertexNormals();
    this.mesh = new THREE.Mesh(geo, mat);
    this.mesh.castShadow = true;
    this.mesh.receiveShadow = true;
  }

  get count() {
    return this.pos.count;
  }

  /** A number for every point, worked out once. */
  map(at: (x: number, y: number, z: number) => number): Float32Array {
    const d = this.dirs;
    return Float32Array.from({ length: this.pos.count }, (_, i) => at(d[i * 3], d[i * 3 + 1], d[i * 3 + 2]));
  }

  shape(at: (x: number, y: number, z: number, out: THREE.Vector3, i: number) => void) {
    const d = this.dirs;
    for (let i = 0; i < this.pos.count; i++) {
      at(d[i * 3], d[i * 3 + 1], d[i * 3 + 2], this.out, i);
      this.pos.setXYZ(i, this.out.x, this.out.y, this.out.z);
    }
    this.pos.needsUpdate = true;
    this.mesh.geometry.computeVertexNormals();
    this.mesh.geometry.computeBoundingSphere();
    this.mesh.geometry.computeBoundingBox();
  }

  /** Per-point colours, from a function of each direction. */
  paint(at: (x: number, y: number, z: number, out: THREE.Color, i: number) => void): THREE.BufferAttribute {
    const geo = this.mesh.geometry;
    let attr = geo.attributes.color as THREE.BufferAttribute | undefined;
    if (!attr) {
      attr = new THREE.BufferAttribute(new Float32Array(this.pos.count * 3), 3);
      geo.setAttribute('color', attr);
    }
    const c = new THREE.Color();
    const d = this.dirs;
    for (let i = 0; i < this.pos.count; i++) {
      at(d[i * 3], d[i * 3 + 1], d[i * 3 + 2], c, i);
      attr.setXYZ(i, c.r, c.g, c.b);
    }
    attr.needsUpdate = true;
    return attr;
  }
}

/** A thin leaf-like sheet: an outline given as half-width along its length (0–1), bent by `bend`. Lies along +z, facing +y. */
export function sheet(len: number, width: (t: number) => number, bend: (t: number, s: number, out: THREE.Vector3) => void, rows = 16, cols = 8): THREE.BufferGeometry {
  const g = new THREE.PlaneGeometry(1, 1, cols, rows);
  const p = g.attributes.position as THREE.BufferAttribute;
  const o = new THREE.Vector3();
  for (let i = 0; i < p.count; i++) {
    const s = p.getX(i) * 2;
    const t = p.getY(i) + 0.5;
    o.set(s * width(t), 0, t * len);
    bend(t, s, o);
    p.setXYZ(i, o.x, o.y, o.z);
  }
  g.computeVertexNormals();
  return g;
}

/** Moves `inner` so its bottom sits on y = 0, centred over the origin; returns its footprint radius and height. */
export function fit(inner: THREE.Object3D): { r: number; h: number } {
  inner.updateMatrixWorld(true);
  const box = new THREE.Box3().setFromObject(inner, true);
  const mid = box.getCenter(new THREE.Vector3());
  inner.position.x -= mid.x;
  inner.position.z -= mid.z;
  inner.position.y -= box.min.y;
  inner.updateMatrixWorld(true);
  const ext = box.getSize(new THREE.Vector3());
  return { r: Math.max(ext.x, ext.z) / 2, h: ext.y };
}

/** Per-vertex colours for any geometry, from its own position and uv. */
export function tint(geo: THREE.BufferGeometry, at: (p: THREE.Vector3, uv: THREE.Vector2, out: THREE.Color) => void) {
  const pos = geo.attributes.position as THREE.BufferAttribute;
  const uvs = geo.attributes.uv as THREE.BufferAttribute | undefined;
  const col = new Float32Array(pos.count * 3);
  const p = new THREE.Vector3();
  const uv = new THREE.Vector2();
  const c = new THREE.Color();
  for (let i = 0; i < pos.count; i++) {
    p.fromBufferAttribute(pos, i);
    if (uvs) uv.fromBufferAttribute(uvs, i);
    at(p, uv, c);
    col[i * 3] = c.r;
    col[i * 3 + 1] = c.g;
    col[i * 3 + 2] = c.b;
  }
  geo.setAttribute('color', new THREE.BufferAttribute(col, 3));
}
