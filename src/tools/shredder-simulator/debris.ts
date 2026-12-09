// What comes out: bits torn off under the shafts fall into the bin and heap up there; bits thrown up in the hopper (keys,
// splinters, shards) bounce on the cutters until the hooks pull them through; and sprays of juice, dust, fluff, beads
// and sparks. Everything moves in fixed steps, so a slow phone sees the same heap, only fewer pictures of it.
import * as THREE from 'three';
import type { Rand } from '../../lib/studio3d/shapes';
import { CHAMBER, G, NIP_Y, envelope } from './logic';
import { bitGeometry, type BitShape } from './kit';
import { BIN, BOX, HOPPER } from './machine';

/** A kind of bit one thing breaks into. */
export interface BitKind {
  shape: BitShape;
  /** Size of a bit (units); each one is 75–125 % of it. */
  size: number;
  colors: number[];
  rough: number;
  metal?: number;
  /** Clear like glass, ice or a plastic bottle. */
  clear?: boolean;
  /** Rainbow sheen, like a CD. */
  irid?: boolean;
  /** Its share of the bits. */
  share: number;
  /** Floats down slowly and sways, like paper. */
  flutter?: boolean;
  /** How much of its speed it keeps in a bounce, 0–1. */
  bounce?: number;
}

export type SprayKind = 'juice' | 'water' | 'dust' | 'fluff' | 'beads' | 'sparks' | 'mist';

const enum State {
  Off,
  /** Loose in the hopper, on top of the cutters. */
  Top,
  /** Being pulled down between the shafts. */
  Nip,
  /** Falling under the shafts. */
  Fall,
  Rest,
}

const tmpM = new THREE.Matrix4();
const tmpQ = new THREE.Quaternion();
const tmpS = new THREE.Vector3();
const tmpP = new THREE.Vector3();
const AXIS = new THREE.Vector3();
const Y = new THREE.Vector3(0, 1, 0);

/** The heap in the bin: how high it is over each little square of the bin's floor. */
class Heap {
  readonly nx = 24;
  readonly nz = 16;
  h = new Float32Array(this.nx * this.nz);
  private cell(x: number, z: number): number {
    const i = Math.min(this.nx - 1, Math.max(0, Math.floor(((x + BIN.x) / (BIN.x * 2)) * this.nx)));
    const j = Math.min(this.nz - 1, Math.max(0, Math.floor(((z + BIN.z) / (BIN.z * 2)) * this.nz)));
    return j * this.nx + i;
  }
  at(x: number, z: number) {
    return this.h[this.cell(x, z)];
  }
  /** Settles something of this size landing at (x, z): it rolls down to a lower neighbour while the slope is steep. Returns where it ends up. */
  land(x: number, z: number, size: number, vol: number): { x: number; z: number; y: number } {
    let c = this.cell(x, z);
    const dx = (BIN.x * 2) / this.nx;
    const dz = (BIN.z * 2) / this.nz;
    for (let step = 0; step < 6; step++) {
      const i = c % this.nx;
      const j = (c / this.nx) | 0;
      let best = c;
      for (const [a, b] of [[1, 0], [-1, 0], [0, 1], [0, -1], [1, 1], [-1, -1], [1, -1], [-1, 1]]) {
        const ii = i + a;
        const jj = j + b;
        if (ii < 0 || jj < 0 || ii >= this.nx || jj >= this.nz) continue;
        const n = jj * this.nx + ii;
        if (this.h[n] < this.h[best] - size * 0.4) best = n;
      }
      if (best === c) break;
      x += ((best % this.nx) - i) * dx;
      z += (((best / this.nx) | 0) - j) * dz;
      c = best;
    }
    const y = this.h[c];
    // It covers a few squares: the heap rises a little under all of them (loosely packed, so more than its volume).
    const i = c % this.nx;
    const j = (c / this.nx) | 0;
    const rx = Math.max(0, Math.round(size / dx));
    const rz = Math.max(0, Math.round(size / dz));
    const per = (vol * 1.6) / (dx * dz * (2 * rx + 1) * (2 * rz + 1));
    for (let a = -rx; a <= rx; a++)
      for (let b = -rz; b <= rz; b++) {
        const ii = i + a;
        const jj = j + b;
        if (ii < 0 || jj < 0 || ii >= this.nx || jj >= this.nz) continue;
        const n = jj * this.nx + ii;
        this.h[n] = Math.max(this.h[n], y - size * 0.3) + per;
      }
    return { x, z, y };
  }
}

/** All bits of one kind, for one thing. */
class Bits {
  readonly mesh: THREE.InstancedMesh;
  private n = 0;
  private st: Uint8Array;
  private p: Float32Array;
  private v: Float32Array;
  private q: THREE.Quaternion[];
  private axis: Float32Array;
  private spin: Float32Array;
  private s: Float32Array;
  private flat: THREE.Quaternion[];
  private hits: Uint8Array;
  private dirty = true;
  /** Bits that landed in the last update, for the sound. */
  landed = 0;

  constructor(
    readonly kind: BitKind,
    readonly cap: number,
    private rand: Rand,
    env: THREE.Texture,
  ) {
    const geo = bitGeometry(kind.shape, rand);
    const mat = new THREE.MeshPhysicalMaterial({
      color: 0xffffff,
      roughness: kind.rough,
      metalness: kind.metal ?? 0,
      envMap: env,
      side: kind.shape === 'strip' || kind.shape === 'flake' || kind.shape === 'shard' ? THREE.DoubleSide : THREE.FrontSide,
    });
    if (kind.clear) Object.assign(mat, { transparent: true, opacity: 0.6, roughness: 0.05, envMapIntensity: 2.2, clearcoat: 1, clearcoatRoughness: 0.04, specularIntensity: 1, depthWrite: false });
    if (kind.irid) Object.assign(mat, { iridescence: 1, iridescenceIOR: 1.6, iridescenceThicknessMinimum: 200, iridescenceThicknessMaximum: 700, metalness: 0.75, roughness: 0.2, envMapIntensity: 2 });
    this.mesh = new THREE.InstancedMesh(geo, mat, cap);
    this.mesh.count = 0;
    this.mesh.castShadow = !kind.clear;
    this.mesh.receiveShadow = true;
    this.mesh.frustumCulled = false;
    if (kind.clear) this.mesh.renderOrder = 4;
    const c = new THREE.Color();
    for (let i = 0; i < cap; i++) this.mesh.setColorAt(i, c.set(kind.colors[Math.floor(rand() * kind.colors.length)]).multiplyScalar(0.85 + rand() * 0.3));
    this.st = new Uint8Array(cap);
    this.p = new Float32Array(cap * 3);
    this.v = new Float32Array(cap * 3);
    this.axis = new Float32Array(cap * 3);
    this.spin = new Float32Array(cap);
    this.s = new Float32Array(cap);
    this.hits = new Uint8Array(cap);
    this.q = Array.from({ length: cap }, () => new THREE.Quaternion());
    this.flat = Array.from({ length: cap }, () => new THREE.Quaternion());
  }

  get full() {
    return this.n >= this.cap;
  }

  /** A new bit at (x, y, z) moving at (vx, vy, vz). */
  add(state: State, x: number, y: number, z: number, vx: number, vy: number, vz: number, scale = 1): boolean {
    if (this.n >= this.cap) return false;
    const i = this.n++;
    const r = this.rand;
    this.st[i] = state;
    this.p.set([x, y, z], i * 3);
    this.v.set([vx, vy, vz], i * 3);
    AXIS.set(r() - 0.5, r() - 0.5, r() - 0.5).normalize();
    this.axis.set([AXIS.x, AXIS.y, AXIS.z], i * 3);
    this.spin[i] = (3 + r() * 12) * (this.kind.flutter ? 0.4 : 1);
    this.s[i] = this.kind.size * (0.75 + r() * 0.5) * scale;
    this.q[i].setFromEuler(new THREE.Euler(r() * 6.3, r() * 6.3, r() * 6.3));
    // Lying nearly flat once it stops, turned any way.
    this.flat[i].setFromEuler(new THREE.Euler((r() - 0.5) * 0.6, 0, (r() - 0.5) * 0.6)).multiply(tmpQ.setFromAxisAngle(Y, r() * 6.3));
    this.hits[i] = 0;
    this.mesh.count = this.n;
    this.dirty = true;
    return true;
  }

  update(dt: number, speed: number, heap: Heap, feed: number) {
    const { p, v, st, s } = this;
    const r = this.rand;
    const flutter = !!this.kind.flutter;
    const bounce = this.kind.bounce ?? 0.25;
    this.landed = 0;
    let moving = false;
    for (let i = 0; i < this.n; i++) {
      const k = i * 3;
      const size = s[i];
      const half = size * 0.45;
      if (st[i] === State.Rest) continue;
      moving = true;
      if (st[i] === State.Nip) {
        // Pulled down between the discs at the speed the hooks turn, squeezed into the middle.
        p[k + 1] -= Math.max(0.15, Math.abs(speed)) * feed * dt * (speed < -0.05 ? -0.4 : 1);
        p[k + 2] *= 1 - Math.min(1, dt * 8);
        if (speed < -0.05 && p[k + 1] > NIP_Y + 0.3) {
          // Backing up throws it out again.
          st[i] = State.Top;
          v[k + 1] = 1.2 + r() * 1.2;
          v[k + 2] = (r() - 0.5) * 1.4;
        }
        if (p[k + 1] < NIP_Y - 0.32) {
          st[i] = State.Fall;
          v[k] = (r() - 0.5) * 0.3;
          v[k + 1] = -0.6 - r() * 0.8;
          v[k + 2] = (r() - 0.5) * 0.9;
        }
      } else {
        const g = flutter ? G * 0.18 : G;
        v[k + 1] -= g * dt;
        if (flutter) {
          const d = Math.min(1, dt * 3.5);
          v[k] += (Math.sin(p[k + 1] * 9 + i) * 0.5 - v[k]) * d;
          v[k + 2] += (Math.cos(p[k + 1] * 7 + i * 1.7) * 0.4 - v[k + 2]) * d;
          v[k + 1] = Math.max(v[k + 1], -1.1);
        }
        p[k] += v[k] * dt;
        p[k + 1] += v[k + 1] * dt;
        p[k + 2] += v[k + 2] * dt;
        const y = p[k + 1];
        if (st[i] === State.Top) {
          // Walls of the box, then of the hopper, which opens out towards its top.
          const open = Math.max(0, Math.min(1, (y - BOX.top) / (HOPPER.top - BOX.top)));
          const wx = CHAMBER.x + (HOPPER.x - CHAMBER.x) * open - half;
          const wz = CHAMBER.z + (HOPPER.z - CHAMBER.z) * open - half;
          if (Math.abs(p[k]) > wx) {
            p[k] = Math.sign(p[k]) * wx;
            v[k] *= -0.4;
          }
          if (Math.abs(p[k + 2]) > wz) {
            p[k + 2] = Math.sign(p[k + 2]) * wz;
            v[k + 2] *= -0.4;
          }
          // On the cutters: the hooks knock it about and work it towards the middle, where they pull it in.
          const floor = NIP_Y + envelope(p[k + 2]) + half * 0.6;
          if (p[k + 1] < floor) {
            p[k + 1] = floor;
            const knock = speed !== 0 && r() < 0.25 ? (0.4 + r() * 1.2) * Math.min(1, Math.abs(speed)) : 0;
            v[k + 1] = Math.max(0, -v[k + 1] * bounce) + knock;
            v[k] *= 0.7;
            v[k + 2] = v[k + 2] * 0.5 - Math.sign(p[k + 2]) * (speed > 0 ? 1.6 * speed : speed < 0 ? -0.8 : 0);
            this.spin[i] *= 0.7;
            if (Math.abs(p[k + 2]) < 0.07 && speed > 0.1) st[i] = State.Nip;
          }
        } else if (st[i] === State.Fall) {
          // Inside the box it stays inside its walls; below, inside the bin.
          if (y > BOX.bottom) {
            const wx = CHAMBER.x - half;
            const wz = CHAMBER.z - half;
            if (Math.abs(p[k]) > wx) {
              p[k] = Math.sign(p[k]) * wx;
              v[k] *= -0.3;
            }
            if (Math.abs(p[k + 2]) > wz) {
              p[k + 2] = Math.sign(p[k + 2]) * wz;
              v[k + 2] *= -0.3;
            }
          } else {
            const wx = BIN.x - half;
            const wz = BIN.z - half;
            if (Math.abs(p[k]) > wx) {
              p[k] = Math.sign(p[k]) * wx;
              v[k] *= -0.35;
            }
            if (Math.abs(p[k + 2]) > wz) {
              p[k + 2] = Math.sign(p[k + 2]) * wz;
              v[k + 2] *= -0.35;
            }
            const top = BIN.floor + heap.at(p[k], p[k + 2]) + half * 0.5;
            if (p[k + 1] < top) {
              if (this.hits[i] < 1 && v[k + 1] < -2.5 && bounce > 0.2) {
                // One bounce off the heap.
                this.hits[i]++;
                p[k + 1] = top;
                v[k + 1] *= -bounce;
                v[k] += (r() - 0.5) * 1.2;
                v[k + 2] += (r() - 0.5) * 1.2;
              } else {
                const at = heap.land(p[k], p[k + 2], size * 0.5, size * size * size * 0.3);
                p[k] = at.x;
                p[k + 2] = at.z;
                p[k + 1] = BIN.floor + at.y + half * 0.4;
                st[i] = State.Rest;
                this.landed++;
              }
            }
          }
        }
        if (st[i] !== State.Rest) {
          AXIS.fromArray(this.axis, k);
          this.q[i].premultiply(tmpQ.setFromAxisAngle(AXIS, this.spin[i] * dt));
        } else this.q[i].copy(this.flat[i]);
      }
      tmpM.compose(tmpP.fromArray(p, k), this.q[i], tmpS.setScalar(size));
      this.mesh.setMatrixAt(i, tmpM);
    }
    if (moving || this.dirty) {
      this.mesh.instanceMatrix.needsUpdate = true;
      if (this.mesh.instanceColor) this.mesh.instanceColor.needsUpdate = this.dirty;
      this.dirty = false;
    }
  }

  /** Throws whatever is still loose on the cutters through, quickly (when the run is over). */
  flush() {
    for (let i = 0; i < this.n; i++) if (this.st[i] === State.Top) this.st[i] = State.Nip;
  }

  /** How many are still on top of the cutters. */
  get onTop(): number {
    let c = 0;
    for (let i = 0; i < this.n; i++) if (this.st[i] === State.Top || this.st[i] === State.Nip) c++;
    return c;
  }

  dispose() {
    this.mesh.geometry.dispose();
    (this.mesh.material as THREE.Material).dispose();
    this.mesh.dispose();
  }
}

// ---------- Sprays ----------

interface SprayLook {
  colors: number[];
  size: number;
  gravity: number;
  drag: number;
  life: number;
  glow?: boolean;
  /** Sticks to the window and runs down it. */
  sticks?: boolean;
  /** Drops are not lit, so this stands in for the light they would get in the box (1 = as bright as their colour). */
  light?: number;
  /** How ragged a drop's edge is: 0 round, about 0.5 a tuft. */
  rough?: number;
}

const SPRAYS: Record<SprayKind, SprayLook> = {
  juice: { colors: [0xd81c2a, 0xe8323c, 0xb5121f], size: 0.02, gravity: 1, drag: 0.4, life: 2.2, sticks: true, light: 0.85, rough: 0.12 },
  water: { colors: [0xe8f2f6, 0xd6e8ef], size: 0.018, gravity: 1, drag: 0.4, life: 1.6, sticks: true, light: 0.6, rough: 0.12 },
  dust: { colors: [0xc8a46a, 0xb8925a, 0xd8bd88], size: 0.016, gravity: 0.06, drag: 2.4, life: 1.6, light: 0.7, rough: 0.35 },
  fluff: { colors: [0xe8e6e0, 0xdedad2, 0xd4d0c8], size: 0.04, gravity: 0.08, drag: 2.2, life: 3.6, light: 0.5, rough: 0.45 },
  beads: { colors: [0xdedcd6, 0xd4d2cc], size: 0.022, gravity: 0.45, drag: 1.2, life: 2.6, light: 0.55 },
  sparks: { colors: [0xffd27a, 0xffb347, 0xfff1c4], size: 0.022, gravity: 0.6, drag: 0.6, life: 0.5, glow: true },
  mist: { colors: [0xdcebf4, 0xeef4f8], size: 0.026, gravity: 0.3, drag: 2.0, life: 1.0, light: 0.55, rough: 0.5 },
};

class Spray {
  readonly points: THREE.Points;
  private n: number;
  private p: Float32Array;
  private v: Float32Array;
  private age: Float32Array;
  private life: Float32Array;
  private stuck: Uint8Array;
  private pos: THREE.BufferAttribute;
  private alpha: THREE.BufferAttribute;
  private next = 0;
  private look: SprayLook;

  constructor(
    kind: SprayKind,
    private rand: Rand,
    cap = 360,
  ) {
    this.look = SPRAYS[kind];
    this.n = cap;
    this.p = new Float32Array(cap * 3);
    this.v = new Float32Array(cap * 3);
    this.age = new Float32Array(cap).fill(1e9);
    this.life = new Float32Array(cap).fill(1);
    this.stuck = new Uint8Array(cap);
    const geo = new THREE.BufferGeometry();
    this.pos = new THREE.BufferAttribute(this.p, 3);
    this.pos.setUsage(THREE.DynamicDrawUsage);
    this.alpha = new THREE.BufferAttribute(new Float32Array(cap), 1);
    this.alpha.setUsage(THREE.DynamicDrawUsage);
    const color = new Float32Array(cap * 3);
    const size = new Float32Array(cap);
    const c = new THREE.Color();
    for (let i = 0; i < cap; i++) {
      c.set(this.look.colors[i % this.look.colors.length]);
      color.set([c.r, c.g, c.b], i * 3);
      size[i] = this.look.size * (0.6 + rand() * 0.8);
    }
    geo.setAttribute('position', this.pos);
    geo.setAttribute('aAlpha', this.alpha);
    geo.setAttribute('aColor', new THREE.BufferAttribute(color, 3));
    geo.setAttribute('aSize', new THREE.BufferAttribute(size, 1));
    const glow = !!this.look.glow;
    const mat = new THREE.ShaderMaterial({
      uniforms: { uScale: { value: 600 }, uLight: { value: this.look.light ?? 1 }, uRough: { value: this.look.rough ?? 0 } },
      vertexShader: `attribute float aAlpha; attribute vec3 aColor; attribute float aSize; uniform float uScale; varying float vA; varying vec3 vC; varying float vSeed;
void main() {
  vA = aAlpha; vC = aColor;
  // Each slot keeps its own shape, so a drop does not change outline as it flies.
  vSeed = fract(sin(float(gl_VertexID) * 12.9898) * 43758.5453);
  vec4 mv = modelViewMatrix * vec4(position, 1.0);
  gl_Position = projectionMatrix * mv;
  gl_PointSize = aAlpha > 0.0 ? aSize * uScale / -mv.z : 0.0;
}`,
      fragmentShader: `uniform float uLight; uniform float uRough; varying float vA; varying vec3 vC; varying float vSeed;
void main() {
  vec2 d = gl_PointCoord - 0.5;
  float r = length(d) * 2.0;
  // A ragged, lopsided outline: a stretch and three uneven bumps, each set by the drop's own seed, so no two match.
  float a = atan(d.y, d.x);
  float s1 = vSeed * 6.283, s2 = fract(vSeed * 7.13) * 6.283, s3 = fract(vSeed * 13.7) * 6.283;
  float bumps = 0.45 * sin(2.0 * a + s1) + 0.3 * sin(5.0 * a + s2) + 0.25 * sin(9.0 * a + s3);
  r /= 1.0 - uRough * (0.5 + 0.5 * bumps);
  if (r > 1.0) discard;
  ${glow ? 'gl_FragColor = vec4(vC * 3.0 * (1.0 - r * r), vA * (1.0 - r));' : 'float shade = (0.75 + 0.35 * (0.5 - d.y) - 0.25 * r * r) * uLight; gl_FragColor = vec4(vC * shade, vA * smoothstep(1.0, 0.7, r));'}
  #include <colorspace_fragment>
}`,
      transparent: true,
      depthWrite: false,
      blending: glow ? THREE.AdditiveBlending : THREE.NormalBlending,
    });
    this.points = new THREE.Points(geo, mat);
    this.points.frustumCulled = false;
    this.points.renderOrder = 6;
  }

  /** Lets off `rate` drops a second (fractions carry over) from around `at`. */
  emit(dt: number, rate: number, at: THREE.Vector3, spread: THREE.Vector3, vel: (out: THREE.Vector3) => void) {
    this.next += rate * dt;
    const out = new THREE.Vector3();
    while (this.next >= 1) {
      this.next--;
      let i = -1;
      for (let j = 0; j < this.n; j++)
        if (this.age[j] >= this.life[j]) {
          i = j;
          break;
        }
      if (i < 0) return;
      const r = this.rand;
      this.p.set([at.x + (r() - 0.5) * spread.x, at.y + (r() - 0.5) * spread.y, at.z + (r() - 0.5) * spread.z], i * 3);
      vel(out);
      this.v.set([out.x, out.y, out.z], i * 3);
      this.age[i] = 0;
      this.life[i] = this.look.life * (0.6 + r() * 0.8);
      this.stuck[i] = 0;
    }
  }

  update(dt: number, scale: number) {
    (this.points.material as THREE.ShaderMaterial).uniforms.uScale.value = scale;
    const { p, v, look } = this;
    const a = this.alpha.array as Float32Array;
    const drag = Math.max(0, 1 - look.drag * dt);
    const paneZ = CHAMBER.z + 0.02;
    for (let i = 0; i < this.n; i++) {
      if (this.age[i] >= this.life[i]) {
        a[i] = 0;
        continue;
      }
      this.age[i] += dt;
      const k = i * 3;
      if (this.stuck[i]) {
        // Runs slowly down the window.
        p[k + 1] -= 0.05 * dt;
      } else {
        v[k + 1] -= G * look.gravity * dt;
        v[k] *= drag;
        v[k + 1] *= look.gravity < 0.5 ? drag : 1;
        v[k + 2] *= drag;
        p[k] += v[k] * dt;
        p[k + 1] += v[k + 1] * dt;
        p[k + 2] += v[k + 2] * dt;
        // Drops that reach the window stick to it for a while.
        if (look.sticks && p[k + 2] > paneZ && p[k + 1] > BOX.bottom + 0.1 && p[k + 1] < BOX.top && Math.abs(p[k]) < CHAMBER.x) {
          p[k + 2] = paneZ;
          this.stuck[i] = 1;
          this.life[i] = 4 + this.rand() * 3;
        }
        if (p[k + 1] < BIN.floor) this.age[i] = this.life[i];
      }
      const t = this.age[i] / this.life[i];
      a[i] = Math.min(1, t * 12) * (1 - t * t);
    }
    this.pos.needsUpdate = true;
    this.alpha.needsUpdate = true;
  }

  dispose() {
    this.points.geometry.dispose();
    (this.points.material as THREE.Material).dispose();
  }
}

// ---------- Everything that comes out of one run ----------

export class Debris {
  readonly group = new THREE.Group();
  private heap = new Heap();
  private sets: Bits[][] = [];
  private sprays = new Map<SprayKind, Spray>();

  constructor(
    private rand: Rand,
    private env: THREE.Texture,
  ) {}

  /** Bits for one more thing: `count` in all, shared between its kinds. Returns its index. */
  addThing(kinds: BitKind[], count: number): number {
    const total = kinds.reduce((a, k) => a + k.share, 0);
    const set = kinds.map((k) => new Bits(k, Math.max(4, Math.round((count * k.share) / total)), this.rand, this.env));
    for (const b of set) this.group.add(b.mesh);
    this.sets.push(set);
    return this.sets.length - 1;
  }

  /** Bits that sit on top of the cutters (thrown up, or a broken bottle's pieces). */
  addLoose(kind: BitKind, count: number): number {
    return this.addThing([kind], count);
  }

  spray(kind: SprayKind): Spray {
    let s = this.sprays.get(kind);
    if (!s) {
      s = new Spray(kind, this.rand, kind === 'fluff' ? 260 : 380);
      this.sprays.set(kind, s);
      this.group.add(s.points);
    }
    return s;
  }

  /** Drops `n` bits of thing `t` out from under the shafts, across x0–x1. Returns how many could still come. */
  drop(t: number, n: number, x0: number, x1: number) {
    const set = this.sets[t];
    if (!set) return;
    const r = this.rand;
    for (let j = 0; j < n; j++) {
      // Pick a kind by its share, skipping those used up.
      const open = set.filter((b) => !b.full);
      if (!open.length) return;
      const total = open.reduce((a, b) => a + b.kind.share, 0);
      let pick = r() * total;
      const b = open.find((x) => (pick -= x.kind.share) <= 0) ?? open[0];
      b.add(State.Fall, x0 + (x1 - x0) * r(), NIP_Y - 0.34 - r() * 0.08, (r() - 0.5) * 0.12, (r() - 0.5) * 0.4, -0.8 - r() * 0.9, (r() - 0.5) * 1.1);
    }
  }

  /** Throws `n` bits of thing `t` up out of the gap, across x0–x1. */
  throwUp(t: number, n: number, x0: number, x1: number, power = 1) {
    const set = this.sets[t];
    if (!set) return;
    const r = this.rand;
    for (let j = 0; j < n; j++) {
      const b = set.find((x) => !x.full);
      if (!b) return;
      b.add(State.Top, x0 + (x1 - x0) * r(), NIP_Y + 0.32, (r() - 0.5) * 0.2, (r() - 0.5) * 1.6 * power, (2.2 + r() * 3.2) * power, (r() - 0.5) * 1.8 * power);
    }
  }

  /** Puts bits of thing `t` loose at these points (a bottle that broke), moving outwards a little. */
  scatter(t: number, at: THREE.Vector3[], centre: THREE.Vector3) {
    const set = this.sets[t];
    if (!set) return;
    const r = this.rand;
    for (const p of at) {
      const b = set.find((x) => !x.full);
      if (!b) return;
      const d = p.clone().sub(centre);
      b.add(State.Top, p.x, p.y, p.z, d.x * 3 + (r() - 0.5) * 0.6, 0.8 + r() * 1.6, d.z * 3 + (r() - 0.5) * 0.6, 1);
    }
  }

  /** Everything still loose on top goes through now. */
  flush() {
    for (const set of this.sets) for (const b of set) b.flush();
  }

  /** How many bits of thing `t` are still on top of the cutters. */
  onTop(t: number): number {
    return (this.sets[t] ?? []).reduce((a, b) => a + b.onTop, 0);
  }

  /** One fixed step of everything. Returns how many bits landed in the bin. */
  update(dt: number, speed: number): number {
    let landed = 0;
    for (const set of this.sets)
      for (const b of set) {
        b.update(dt, speed, this.heap, 1.1);
        landed += b.landed;
      }
    return landed;
  }

  /** Sprays move once a frame; `scale` turns their sizes into pixels. */
  draw(dt: number, scale: number) {
    for (const s of this.sprays.values()) s.update(dt, scale);
  }

  dispose() {
    for (const set of this.sets) for (const b of set) b.dispose();
    for (const s of this.sprays.values()) s.dispose();
    this.group.clear();
    this.sets = [];
    this.sprays.clear();
  }
}
