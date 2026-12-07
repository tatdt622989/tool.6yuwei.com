// What every thing on the press shares: the world it lives in, the interface the stage drives it through, and the
// dust, drops and crumbs it leaves behind.
import * as THREE from 'three';
import type RAPIER from '@dimforge/rapier3d-compat';
import { mergeVertices } from 'three/addons/utils/BufferGeometryUtils.js';
import type { Rand } from '../fracture';
import { clamp } from '../logic';
import { softDot } from '../pbr';

/** Scene units are about 4× real size; gravity is scaled up to match so falling looks right. */
export const GRAVITY = -9.81 * 2.4;
/** Bottom of the ram plate when fully up, and the lowest it goes. */
export const PLATE_TOP = 1.0;
export const PLATE_MIN = 0.03;
export const PLATE_H = 0.22;
/** Depth of the ram plate, front to back: deep enough for two rows of things. */
export const PLATE_D = 1.24;
export const PRESS_SPEED = 0.32;
export const RAISE_SPEED = 0.9;
export const FLOOR_Y = -0.55;
export const STEP = 1 / 120;

export interface Physics {
  R: typeof RAPIER;
  world: RAPIER.World;
}

export interface Ctx {
  scene: THREE.Scene;
  /** The physics engine, once it has loaded (it is the biggest download, so it only starts when someone plays). */
  physics: Physics | null;
  env: THREE.Texture;
  /** A strong device: the finest settings. */
  high: boolean;
  shake(amount: number): void;
  /** Press speed multiplier (brittle objects load faster on a faster press). */
  speed: number;
  /** Untransformed group for pieces and droplets that leave their object, positioned in world space. */
  free: THREE.Group;
}

/** One copy's own look: `k` picks its colourway (the first copy of each thing gets the usual one), `rand` its shape
 * and how it breaks, so several of the same thing never look identical. */
export interface Variant {
  k: number;
  rand: Rand;
}

/** Where a copy stands on the plate and which way it is turned. */
export interface Place {
  x: number;
  z: number;
  turn: number;
}

/** Puts a prop's root at its place on the plate. */
export function placeRoot(root: THREE.Object3D, at: Place) {
  root.position.set(at.x, 0, at.z);
  root.rotation.y = at.turn;
  root.updateMatrixWorld(true);
}

export interface PressResult {
  /** Lowest the plate may go this frame. */
  floor: number;
  kg: number;
  /** The object can take no more: stop and raise. */
  done?: boolean;
  /** It never gives way: stop once the press pushes with all it has. */
  solid?: boolean;
}

export interface Prop {
  root: THREE.Object3D;
  /** The plate wants to move its bottom to `want`. */
  press(want: number, dt: number, pushing: boolean): PressResult;
  update(dt: number, plateY: number): void;
  /** The room it takes up now, as an upright cylinder (radius, height), so flying pieces bounce off it; null once
   * nothing is left standing. */
  bounds(): { r: number; h: number } | null;
  dispose(): void;
}

/** Builds one thing on the press. Each lives in its own file, loaded the first time someone picks it. */
export type Make = (ctx: Ctx, v: Variant, at: Place) => Prop;

// ---------- Shared helpers ----------

export function texture(c: HTMLCanvasElement, srgb = true): THREE.CanvasTexture {
  const t = new THREE.CanvasTexture(c);
  if (srgb) t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = 4;
  return t;
}

/** Averages the normals of a lathe's first and last columns, which share a seam, so recomputed normals show no line. */
export function weldSeam(geo: THREE.BufferGeometry, count: number) {
  const nrm = geo.attributes.normal as THREE.BufferAttribute;
  const P = geo.userData.profileLength as number;
  if (!P) return;
  const last = count - P;
  for (let j = 0; j < P; j++) {
    const x = nrm.getX(j) + nrm.getX(last + j);
    const y = nrm.getY(j) + nrm.getY(last + j);
    const z = nrm.getZ(j) + nrm.getZ(last + j);
    const l = Math.hypot(x, y, z) || 1;
    nrm.setXYZ(j, x / l, y / l, z / l);
    nrm.setXYZ(last + j, x / l, y / l, z / l);
  }
  nrm.needsUpdate = true;
}

/** A Lathe whose vertices remember their rest radius, height and angle, for objects that deform. */
export function restLathe(profile: THREE.Vector2[], segments: number) {
  const geo = new THREE.LatheGeometry(profile, segments);
  geo.userData.profileLength = profile.length;
  const pos = geo.attributes.position as THREE.BufferAttribute;
  const rest = new Float32Array(pos.count * 3);
  for (let i = 0; i < pos.count; i++) {
    const x = pos.getX(i);
    const z = pos.getZ(i);
    rest[i * 3] = Math.hypot(x, z);
    rest[i * 3 + 1] = pos.getY(i);
    rest[i * 3 + 2] = Math.atan2(z, x);
  }
  return { geo, rest };
}

// ---------- What breaking leaves behind ----------

/** Something that happens when a thing gives way. Built with the thing and hidden until then, so its shaders are ready
 * and the moment itself does not stutter. */
export interface Effect {
  start(): void;
  update(dt: number, plateY?: number): void;
  dispose(): void;
}

let dot: THREE.Texture | undefined;
/** A soft round dot for particles, shared by everything on the page. */
const dotTexture = () => (dot ??= softDot());

/** Whether a point is over the press's bed, and so lands on it rather than on the floor. */
export const groundAt = (x: number, z: number) => (Math.abs(x) < 1.1 && Math.abs(z) < 0.7 ? 0 : FLOOR_Y);

/** Bursts of dust or glitter when something breaks. */
export class Dust implements Effect {
  private points: THREE.Points;
  private vel: Float32Array;
  private life = 0;
  constructor(parent: THREE.Object3D, count: number, at: THREE.Vector3, spread: number, colors: THREE.Color[], additive: boolean) {
    const pos = new Float32Array(count * 3);
    const col = new Float32Array(count * 3);
    this.vel = new Float32Array(count * 3);
    for (let i = 0; i < count; i++) {
      pos[i * 3] = at.x + (Math.random() - 0.5) * spread;
      pos[i * 3 + 1] = at.y + (Math.random() - 0.5) * spread;
      pos[i * 3 + 2] = at.z + (Math.random() - 0.5) * spread;
      const a = Math.random() * Math.PI * 2;
      const s = 0.6 + Math.random() * 2.4;
      this.vel[i * 3] = Math.cos(a) * s;
      this.vel[i * 3 + 1] = Math.random() * 1.8;
      this.vel[i * 3 + 2] = Math.sin(a) * s;
      const c = colors[i % colors.length];
      col.set([c.r, c.g, c.b], i * 3);
    }
    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
    geo.setAttribute('color', new THREE.BufferAttribute(col, 3));
    const mat = new THREE.PointsMaterial({
      map: dotTexture(),
      alphaTest: 0.01,
      size: additive ? 0.03 : 0.02,
      vertexColors: true,
      transparent: true,
      depthWrite: false,
      blending: additive ? THREE.AdditiveBlending : THREE.NormalBlending,
    });
    this.points = new THREE.Points(geo, mat);
    this.points.frustumCulled = false;
    this.points.visible = false;
    parent.add(this.points);
  }
  start() {
    this.points.visible = true;
  }
  update(dt: number) {
    if (!this.points.visible) return;
    this.life += dt;
    const pos = this.points.geometry.attributes.position as THREE.BufferAttribute;
    const a = pos.array as Float32Array;
    for (let i = 0; i < a.length / 3; i++) {
      this.vel[i * 3 + 1] += GRAVITY * 0.25 * dt;
      for (let k = 0; k < 3; k++) this.vel[i * 3 + k] *= 1 - 1.8 * dt;
      a[i * 3] += this.vel[i * 3] * dt;
      a[i * 3 + 1] = Math.max(0.004, a[i * 3 + 1] + this.vel[i * 3 + 1] * dt);
      a[i * 3 + 2] += this.vel[i * 3 + 2] * dt;
    }
    pos.needsUpdate = true;
    (this.points.material as THREE.PointsMaterial).opacity = clamp(1.6 - this.life);
    if (this.life >= 1.6) this.points.visible = false;
  }
  dispose() {
    this.points.removeFromParent();
    this.points.geometry.dispose();
    (this.points.material as THREE.Material).dispose();
  }
}

/** Small bits that spill out and stay where they land (crushed ice, crumbs), drawn as one instanced mesh in world space. */
export class Granules implements Effect {
  private mesh: THREE.InstancedMesh;
  private p: Float32Array;
  private v: Float32Array;
  private size: Float32Array;
  private rot: THREE.Quaternion[];
  private landed: Uint8Array;
  private m = new THREE.Matrix4();
  private pos = new THREE.Vector3();
  private scl = new THREE.Vector3();

  constructor(parent: THREE.Object3D, mat: THREE.Material, count: number, at: THREE.Vector3, spread: number, size: number, colors?: THREE.Color[]) {
    const geo = new THREE.IcosahedronGeometry(1, 0);
    this.mesh = new THREE.InstancedMesh(geo, mat, count);
    this.mesh.frustumCulled = false;
    this.mesh.receiveShadow = true;
    this.mesh.visible = false;
    parent.add(this.mesh);
    this.p = new Float32Array(count * 3);
    this.v = new Float32Array(count * 3);
    this.size = new Float32Array(count);
    this.landed = new Uint8Array(count);
    this.rot = [];
    for (let i = 0; i < count; i++) {
      const a = Math.random() * Math.PI * 2;
      const r = Math.random() * spread;
      const sp = 0.4 + Math.random() * 1.8;
      this.p.set([at.x + Math.cos(a) * r, at.y * (0.3 + Math.random() * 0.7), at.z + Math.sin(a) * r], i * 3);
      this.v.set([Math.cos(a) * sp, Math.random() * 1.4, Math.sin(a) * sp], i * 3);
      // Mostly tiny grains, a few bigger nuggets.
      this.size[i] = size * (0.25 + Math.random() ** 3 * 1.2);
      this.rot.push(new THREE.Quaternion().setFromEuler(new THREE.Euler(Math.random() * 6, Math.random() * 6, Math.random() * 6)));
      if (colors) this.mesh.setColorAt(i, colors[i % colors.length]);
    }
  }

  start() {
    this.mesh.visible = true;
  }

  update(dt: number) {
    if (!this.mesh.visible) return;
    const n = this.size.length;
    for (let i = 0; i < n; i++) {
      const k = i * 3;
      if (!this.landed[i]) {
        this.v[k + 1] += GRAVITY * dt;
        for (let j = 0; j < 3; j++) this.p[k + j] += this.v[k + j] * dt;
        const ground = groundAt(this.p[k], this.p[k + 2]) + this.size[i] * 0.6;
        if (this.p[k + 1] <= ground) {
          this.p[k + 1] = ground;
          this.landed[i] = 1;
        }
      }
      const sz = this.size[i];
      this.pos.set(this.p[k], this.p[k + 1], this.p[k + 2]);
      this.scl.set(sz, sz * (0.6 + (i % 4) * 0.15), sz * (0.8 + (i % 3) * 0.15));
      this.m.compose(this.pos, this.rot[i], this.scl);
      this.mesh.setMatrixAt(i, this.m);
    }
    this.mesh.instanceMatrix.needsUpdate = true;
  }

  dispose() {
    this.mesh.removeFromParent();
    this.mesh.geometry.dispose();
    this.mesh.dispose();
  }
}

/** A droplet with a lumpy outline, so the landed splats read as spilled goo rather than coins. */
function splatBlob(): THREE.BufferGeometry {
  const g = mergeVertices(new THREE.IcosahedronGeometry(0.034, 3));
  const p = g.attributes.position as THREE.BufferAttribute;
  for (let i = 0; i < p.count; i++) {
    const x = p.getX(i);
    const y = p.getY(i);
    const z = p.getZ(i);
    const a = Math.atan2(z, x);
    const rim = 1 + 0.22 * Math.sin(a * 3 + 0.7) + 0.14 * Math.sin(a * 5 + 2.1) + 0.08 * Math.sin(a * 9 + 0.3);
    const k = 1 - Math.abs(y) / 0.034;
    p.setXYZ(i, x * (1 + (rim - 1) * k), y, z * (1 + (rim - 1) * k));
  }
  g.computeVertexNormals();
  return g;
}

export interface DropOptions {
  colors: THREE.Color[];
  count?: number;
  /** How far from the middle and how high they start. */
  r?: number;
  y?: number;
  /** Speed outwards and upwards, and size, as multiples of a tomato's. */
  speed?: number;
  up?: number;
  size?: number;
}

/** Wet droplets that fly out in world space and stay as splats where they land. */
export class Drops implements Effect {
  private mesh: THREE.InstancedMesh;
  private p: Float32Array;
  private v: Float32Array;
  private landed: Uint8Array;
  /** Each landed drop spreads into its own uneven blob, turned its own way. */
  private blob: Float32Array;
  private spin: THREE.Quaternion[] = [];
  private flying = new THREE.Quaternion();
  private up = new THREE.Vector3(0, 1, 0);
  private dir = new THREE.Vector3();
  private m = new THREE.Matrix4();
  private pos = new THREE.Vector3();
  private scl = new THREE.Vector3();
  private size: number;

  constructor(parent: THREE.Object3D, at: { x: number; z: number }, o: DropOptions) {
    const n = o.count ?? 46;
    this.size = o.size ?? 1;
    this.mesh = new THREE.InstancedMesh(splatBlob(), new THREE.MeshPhysicalMaterial({ roughness: 0.2, clearcoat: 1, clearcoatRoughness: 0.05 }), n);
    this.mesh.castShadow = true;
    this.mesh.visible = false;
    this.mesh.frustumCulled = false;
    parent.add(this.mesh);
    this.p = new Float32Array(n * 3);
    this.v = new Float32Array(n * 3);
    this.landed = new Uint8Array(n);
    this.blob = new Float32Array(n * 3);
    for (let i = 0; i < n; i++) {
      const a = Math.random() * Math.PI * 2;
      const s = (1.2 + Math.random() * 2.2) * (o.speed ?? 1);
      const r = o.r ?? 0.3;
      this.p.set([at.x + Math.cos(a) * r, (o.y ?? 0.07) * (0.6 + Math.random() * 0.8), at.z + Math.sin(a) * r], i * 3);
      this.v.set([Math.cos(a) * s, (0.6 + Math.random() * 1.6) * (o.up ?? 1), Math.sin(a) * s], i * 3);
      this.mesh.setColorAt(i, o.colors[i % o.colors.length]);
      this.blob.set([1.3 + Math.random() * 1.3, 0.12 + Math.random() * 0.1, 0.8 + Math.random() * 0.8], i * 3);
      this.spin.push(new THREE.Quaternion().setFromAxisAngle(this.up, Math.random() * Math.PI * 2));
    }
  }

  start() {
    this.mesh.visible = true;
  }

  update(dt: number) {
    if (!this.mesh.visible) return;
    for (let i = 0; i < this.landed.length; i++) {
      const k = i * 3;
      if (!this.landed[i]) {
        this.v[k + 1] += GRAVITY * dt;
        for (let j = 0; j < 3; j++) this.p[k + j] += this.v[k + j] * dt;
        const ground = groundAt(this.p[k], this.p[k + 2]) + 0.006;
        if (this.p[k + 1] <= ground) {
          this.p[k + 1] = ground;
          this.landed[i] = 1;
        }
      }
      this.pos.set(this.p[k], this.p[k + 1], this.p[k + 2]);
      if (this.landed[i]) this.scl.set(this.blob[k], this.blob[k + 1], this.blob[k + 2]);
      else {
        // In the air a drop is pulled out along its path.
        this.dir.fromArray(this.v, k);
        const pull = 1 + Math.min(1.1, this.dir.length() * 0.22);
        this.flying.setFromUnitVectors(this.up, this.dir.normalize());
        this.scl.set(0.72 / Math.sqrt(pull), 0.8 * pull, 0.72 / Math.sqrt(pull));
      }
      this.scl.multiplyScalar((0.3 + ((i * 7) % 10) * 0.085) * this.size);
      this.m.compose(this.pos, this.landed[i] ? this.spin[i] : this.flying, this.scl);
      this.mesh.setMatrixAt(i, this.m);
    }
    this.mesh.instanceMatrix.needsUpdate = true;
  }

  dispose() {
    this.mesh.removeFromParent();
    this.mesh.geometry.dispose();
    (this.mesh.material as THREE.Material).dispose();
    this.mesh.dispose();
  }
}
