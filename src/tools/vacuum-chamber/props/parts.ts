// What every thing in the chamber shares: the interface the stage drives it through, clear glass that can sit inside
// other glass, a soft body that changes shape, and small pieces that fly, bounce and settle inside the jar.
import * as THREE from 'three';
import { mergeVertices } from 'three/addons/utils/BufferGeometryUtils.js';
import type { Rand } from '../../../lib/studio3d/shapes';

/** Scene units are about 4× real size; gravity is scaled to match so falling looks right. */
export const GRAVITY = -9.81 * 2.2;

export interface Ctx {
  /** A strong device: the finest settings. */
  high: boolean;
  rand: Rand;
  shake(amount: number): void;
  /** The jar as this thing sees it, in its own units: where the middle is, how wide and how high. */
  jar: { x: number; r: number; h: number };
}

/** The third number on the display: how big it is, or what else there is to watch. */
export interface Reading {
  kind: 'size' | 'temp' | 'sound' | 'grip' | 'air' | 'motor' | 'left' | 'bottle';
  value: number;
}

export interface Prop {
  root: THREE.Group;
  /** One step at this air pressure (kPa). */
  update(dt: number, kPa: number): void;
  /** Reshapes it to match, once a frame after its steps. */
  draw?(): void;
  /** Volume now, as a multiple of what it started with. */
  size(): number;
  reading(): Reading;
  /** Height of its top now, in its own units. */
  top(): number;
  /** Whether what it is known for has happened (it burst, boiled, fell…). */
  happened(): boolean;
  /** Vapour it gives off, which holds the pressure up (kPa). */
  vapour?(): number;
  /** It has a bell, which the stage switches on for the length of a run. */
  bell?: { on: boolean };
  /** It has motors: how hard they work, 0–1, for the sound. */
  readonly motor?: number;
  /** The pump has gone as far as it goes. */
  finish?(): void;
  /** How hard it bubbles now, 0–1, for the sound. */
  readonly boiling?: number;
  dispose(): void;
}

export type Make = (ctx: Ctx) => Prop;

/** Frees every geometry, material and texture under a root. */
export function disposeTree(root: THREE.Object3D) {
  root.traverse((o) => {
    if (!(o instanceof THREE.Mesh)) return;
    o.geometry.dispose();
    for (const m of Array.isArray(o.material) ? o.material : [o.material]) {
      for (const v of Object.values(m)) if (v instanceof THREE.Texture) v.dispose();
      m.dispose();
    }
    if (o instanceof THREE.InstancedMesh) o.dispose();
  });
}

export function texture(c: HTMLCanvasElement): THREE.CanvasTexture {
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = 4;
  return t;
}

export function canvas(w: number, h: number): [HTMLCanvasElement, CanvasRenderingContext2D] {
  const c = Object.assign(document.createElement('canvas'), { width: w, height: h });
  return [c, c.getContext('2d')!];
}

/**
 * Clear glass or plastic drawn as its reflections plus a tint that thickens towards the edges. Unlike three's own
 * transmission it can be seen through other glass, and it costs no extra pass.
 */
export function clearMaterial(o: { tint?: number; face?: number; edge?: number; roughness?: number; env?: number; side?: THREE.Side } = {}): THREE.MeshPhysicalMaterial {
  const mat = new THREE.MeshPhysicalMaterial({
    color: 0x000000,
    roughness: o.roughness ?? 0.03,
    ior: 1.5,
    envMapIntensity: o.env ?? 1,
    side: o.side ?? THREE.FrontSide,
    transparent: true,
    depthWrite: false,
    blending: THREE.CustomBlending,
    blendSrc: THREE.OneFactor,
    blendDst: THREE.OneMinusSrcAlphaFactor,
  });
  const tint = { value: new THREE.Color(o.tint ?? 0x9fc4d8) };
  const amount = { value: new THREE.Vector2(o.face ?? 0.02, o.edge ?? 0.4) };
  mat.onBeforeCompile = (sh) => {
    sh.uniforms.uTint = tint;
    sh.uniforms.uAmount = amount;
    sh.fragmentShader = sh.fragmentShader.replace('#include <common>', '#include <common>\nuniform vec3 uTint;\nuniform vec2 uAmount;').replace(
      '#include <opaque_fragment>',
      `float cEdge = pow(1.0 - saturate(abs(dot(normal, normalize(vViewPosition)))), 3.0);
float cA = mix(uAmount.x, uAmount.y, cEdge);
gl_FragColor = vec4(outgoingLight + uTint * cA * 0.35, cA);`,
    );
  };
  mat.customProgramCacheKey = () => 'clear';
  return mat;
}

/**
 * Fine bubbly grain on a soft surface without UVs: tilts the normal by noise in the thing's own space. `size.value` is
 * how many grains fit in one unit; lower it as the thing swells and its bubbles grow with it.
 */
export function grain(mat: THREE.MeshPhysicalMaterial, size: { value: number }, amount: number) {
  mat.onBeforeCompile = (sh) => {
    sh.uniforms.uGrain = size;
    sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vGrain;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvGrain = position;');
    sh.fragmentShader = sh.fragmentShader
      .replace(
        '#include <common>',
        `#include <common>
varying vec3 vGrain;
uniform float uGrain;
vec3 gHash(vec3 p) {
  p = vec3(dot(p, vec3(127.1, 311.7, 74.7)), dot(p, vec3(269.5, 183.3, 246.1)), dot(p, vec3(113.5, 271.9, 124.6)));
  return fract(sin(p) * 43758.5453) * 2.0 - 1.0;
}
vec3 gNoise(vec3 p) {
  vec3 i = floor(p), f = fract(p);
  f = f * f * (3.0 - 2.0 * f);
  vec3 a = mix(mix(gHash(i), gHash(i + vec3(1, 0, 0)), f.x), mix(gHash(i + vec3(0, 1, 0)), gHash(i + vec3(1, 1, 0)), f.x), f.y);
  vec3 b = mix(mix(gHash(i + vec3(0, 0, 1)), gHash(i + vec3(1, 0, 1)), f.x), mix(gHash(i + vec3(0, 1, 1)), gHash(i + vec3(1, 1, 1)), f.x), f.y);
  return mix(a, b, f.z);
}`,
      )
      .replace('#include <normal_fragment_maps>', `#include <normal_fragment_maps>\nnormal = normalize(normal + (gNoise(vGrain * uGrain) + 0.6 * gNoise(vGrain * uGrain * 2.3)) * ${amount.toFixed(3)});`);
  };
  mat.customProgramCacheKey = () => `grain${amount}`;
}

/** Marks glass so ambient occlusion does not darken what is behind it. */
export function glassy<T extends THREE.Object3D>(o: T, order = 2): T {
  o.userData.noAO = true;
  o.renderOrder = order;
  return o;
}

const hash = (x: number, y: number, z: number) => {
  const h = Math.sin(x * 127.1 + y * 311.7 + z * 74.7) * 43758.5453;
  return h - Math.floor(h);
};

/** Smooth noise in space, -1 to 1. */
export function noise3(x: number, y: number, z: number): number {
  const i = Math.floor(x);
  const j = Math.floor(y);
  const k = Math.floor(z);
  const s = (t: number) => t * t * (3 - 2 * t);
  const u = s(x - i);
  const v = s(y - j);
  const w = s(z - k);
  const mix = (a: number, b: number, t: number) => a + (b - a) * t;
  const row = (dj: number, dk: number) => mix(hash(i, j + dj, k + dk), hash(i + 1, j + dj, k + dk), u);
  return mix(mix(row(0, 0), row(1, 0), v), mix(row(0, 1), row(1, 1), v), w) * 2 - 1;
}

/** A closed skin whose points each belong to a direction from the middle; `shape` says how far out each one goes. */
export class Skin {
  readonly mesh: THREE.Mesh;
  private dirs: Float32Array;
  private pos: THREE.BufferAttribute;
  private out = new THREE.Vector3();

  constructor(detail: number, mat: THREE.Material) {
    const raw = new THREE.IcosahedronGeometry(1, detail);
    raw.deleteAttribute('uv');
    raw.deleteAttribute('normal');
    const geo = mergeVertices(raw, 1e-5);
    raw.dispose();
    geo.computeVertexNormals();
    this.pos = geo.attributes.position as THREE.BufferAttribute;
    this.dirs = Float32Array.from(this.pos.array);
    this.mesh = new THREE.Mesh(geo, mat);
    this.mesh.castShadow = true;
    this.mesh.receiveShadow = true;
    this.mesh.frustumCulled = false;
  }

  /** A number for every point, worked out once: noise is too slow to redo each frame. */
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
  }
}

/** Pieces that fly off, bounce off the glass and the floor, and lie flat where they stop. Hidden until `launch`. */
export class Pieces {
  readonly mesh: THREE.InstancedMesh;
  private bits: { p: THREE.Vector3; v: THREE.Vector3; q: THREE.Quaternion; axis: THREE.Vector3; spin: number; flat: THREE.Quaternion; s: number; rest: boolean }[] = [];
  private m = new THREE.Matrix4();
  private dq = new THREE.Quaternion();
  private scl = new THREE.Vector3();

  constructor(
    private ctx: Ctx,
    geo: THREE.BufferGeometry,
    mat: THREE.Material,
    private count: number,
    /** Height their middle rests at. */
    private lift: number,
    colors?: THREE.Color[],
  ) {
    this.mesh = new THREE.InstancedMesh(geo, mat, count);
    this.mesh.castShadow = true;
    this.mesh.receiveShadow = true;
    this.mesh.frustumCulled = false;
    this.mesh.visible = false;
    if (colors) for (let i = 0; i < count; i++) this.mesh.setColorAt(i, colors[i % colors.length]);
  }

  /** Throws them from around `at`: `out` sideways, `up` upwards. */
  launch(at: THREE.Vector3, spread: number, out: number, up: number, size = 1) {
    const { rand } = this.ctx;
    const Y = new THREE.Vector3(0, 1, 0);
    for (let i = 0; i < this.count; i++) {
      const a = rand() * Math.PI * 2;
      const r = Math.sqrt(rand()) * spread;
      const sp = out * (0.35 + rand() * 0.9);
      this.bits.push({
        p: new THREE.Vector3(at.x + Math.cos(a) * r, at.y + (rand() - 0.5) * spread, at.z + Math.sin(a) * r),
        v: new THREE.Vector3(Math.cos(a) * sp, up * (0.45 + rand() * 0.75), Math.sin(a) * sp),
        q: new THREE.Quaternion().setFromEuler(new THREE.Euler(rand() * 6, rand() * 6, rand() * 6)),
        axis: new THREE.Vector3(rand() - 0.5, rand() - 0.5, rand() - 0.5).normalize(),
        spin: 4 + rand() * 14,
        // Nearly flat: pieces lie on each other.
        flat: new THREE.Quaternion().setFromEuler(new THREE.Euler((rand() - 0.5) * 0.5, 0, (rand() - 0.5) * 0.5)).multiply(new THREE.Quaternion().setFromAxisAngle(Y, rand() * 6.3)),
        s: size * (0.75 + rand() * 0.5),
        rest: false,
      });
    }
    this.mesh.visible = true;
  }

  update(dt: number) {
    if (!this.mesh.visible) return;
    const { jar } = this.ctx;
    this.bits.forEach((b, i) => {
      if (!b.rest) {
        b.v.y += GRAVITY * dt;
        b.p.addScaledVector(b.v, dt);
        const dx = b.p.x - jar.x;
        const d = Math.hypot(dx, b.p.z);
        const wall = jar.r - 0.06;
        if (d > wall) {
          const nx = dx / d;
          const nz = b.p.z / d;
          b.p.x = jar.x + nx * wall;
          b.p.z = nz * wall;
          const vn = b.v.x * nx + b.v.z * nz;
          if (vn > 0) {
            b.v.x -= 1.45 * vn * nx;
            b.v.z -= 1.45 * vn * nz;
          }
        }
        if (b.p.y > jar.h - 0.12 && b.v.y > 0) b.v.y *= -0.4;
        if (b.p.y < this.lift) {
          b.p.y = this.lift;
          b.v.set(b.v.x * 0.55, -b.v.y * 0.28, b.v.z * 0.55);
          b.spin *= 0.4;
          if (Math.abs(b.v.y) < 0.35) b.rest = true;
        }
        b.q.premultiply(this.dq.setFromAxisAngle(b.axis, b.spin * dt));
      } else b.q.slerp(b.flat, 1 - Math.exp(-dt * 14));
      this.m.compose(b.p, b.q, this.scl.setScalar(b.s));
      this.mesh.setMatrixAt(i, this.m);
    });
    this.mesh.instanceMatrix.needsUpdate = true;
  }
}

/** A drinking glass standing on y = 0: thick base, thin wall, rounded rim. */
export function tumbler(r0: number, r1: number, h: number): THREE.Mesh {
  const t = 0.012;
  const at = (y: number) => r0 + (r1 - r0) * (y / h);
  const p: THREE.Vector2[] = [new THREE.Vector2(0, 0), new THREE.Vector2(r0 - 0.018, 0), new THREE.Vector2(r0 - 0.012, 0.001), new THREE.Vector2(r0 - 0.003, 0.006), new THREE.Vector2(r0, 0.014)];
  for (let i = 1; i <= 10; i++) p.push(new THREE.Vector2(at((h * i) / 10), (h * i) / 10));
  p.push(new THREE.Vector2(r1 - t / 2, h + t / 2));
  for (let i = 10; i >= 1; i--) if ((h * i) / 10 > 0.05) p.push(new THREE.Vector2(at((h * i) / 10) - t, (h * i) / 10));
  // Points close to the corner keep its bend to itself, so the floor reflects as a flat floor.
  const c = r0 - t;
  for (const [x, y] of [[0, 0.043], [0, 0.0375], [0.0015, 0.035], [0.006, 0.035], [0.012, 0.035], [c, 0.035]]) p.push(new THREE.Vector2(c - x, y));
  const m = new THREE.Mesh(new THREE.LatheGeometry(p, 72), clearMaterial({ face: 0.03, edge: 0.55, side: THREE.DoubleSide }));
  return glassy(m, 3);
}

/** A round body made of rings: `shape` places the point `k` of the way from its top to its bottom (0–1), all round. */
export class Rings {
  readonly mesh: THREE.Mesh;
  private pos: THREE.BufferAttribute;
  private out = new THREE.Vector3();

  constructor(
    private seg: number,
    private rows: number,
    mat: THREE.Material,
  ) {
    const geo = new THREE.BufferGeometry();
    this.pos = new THREE.Float32BufferAttribute(new Float32Array(seg * (rows + 1) * 3), 3);
    const idx: number[] = [];
    for (let row = 0; row < rows; row++)
      for (let i = 0; i < seg; i++) {
        const a = row * seg + i;
        const b = row * seg + ((i + 1) % seg);
        idx.push(a, a + seg, b, b, a + seg, b + seg);
      }
    geo.setAttribute('position', this.pos);
    geo.setIndex(idx);
    this.mesh = new THREE.Mesh(geo, mat);
    this.mesh.castShadow = this.mesh.receiveShadow = true;
    this.mesh.frustumCulled = false;
  }

  /** `at` gets the share of the way down, and the direction as its sine and cosine. */
  shape(at: (k: number, cx: number, cz: number, out: THREE.Vector3) => void) {
    for (let i = 0; i < this.pos.count; i++) {
      const th = -((i % this.seg) / this.seg) * Math.PI * 2;
      at(Math.floor(i / this.seg) / this.rows, Math.cos(th), Math.sin(th), this.out);
      this.pos.setXYZ(i, this.out.x, this.out.y, this.out.z);
    }
    this.pos.needsUpdate = true;
    this.mesh.geometry.computeVertexNormals();
  }
}

/** Soft puffs that always face the camera: steam and smoke. Each is moved by `drift` and gone after its life. */
export class Haze {
  readonly mesh: THREE.Mesh;
  private puffs: { p: THREE.Vector3; v: THREE.Vector3; age: number; life: number; size: number; a: number }[];
  private at: THREE.InstancedBufferAttribute;
  private alpha: THREE.InstancedBufferAttribute;
  private next = 0;

  constructor(
    private rand: Rand,
    color: number,
    count: number,
  ) {
    const geo = new THREE.InstancedBufferGeometry();
    const quad = new THREE.PlaneGeometry(1, 1);
    geo.index = quad.index;
    geo.setAttribute('position', quad.attributes.position);
    geo.setAttribute('uv', quad.attributes.uv);
    geo.setAttribute('aAt', (this.at = new THREE.InstancedBufferAttribute(new Float32Array(count * 4), 4)));
    geo.setAttribute('aAlpha', (this.alpha = new THREE.InstancedBufferAttribute(new Float32Array(count), 1)));
    geo.instanceCount = count;
    const mat = new THREE.ShaderMaterial({
      uniforms: { uColor: { value: new THREE.Color(color) } },
      vertexShader: `attribute vec4 aAt; attribute float aAlpha; varying vec2 vUv; varying float vAlpha;
void main() {
  vUv = uv; vAlpha = aAlpha;
  vec4 mv = modelViewMatrix * vec4(aAt.xyz, 1.0);
  mv.xy += position.xy * aAt.w * length(modelMatrix[0].xyz);
  gl_Position = projectionMatrix * mv;
}`,
      fragmentShader: `uniform vec3 uColor; varying vec2 vUv; varying float vAlpha;
void main() {
  float d = max(0.0, 1.0 - 2.0 * length(vUv - 0.5));
  gl_FragColor = vec4(uColor, d * d * vAlpha);
}`,
      transparent: true,
      depthWrite: false,
    });
    this.mesh = glassy(new THREE.Mesh(geo, mat), 5);
    this.mesh.frustumCulled = false;
    this.puffs = Array.from({ length: count }, () => ({ p: new THREE.Vector3(), v: new THREE.Vector3(), age: 1, life: 1, size: 0, a: 0 }));
  }

  /** Lets off `rate` puffs a second from around `from`, each `size` wide to begin with and `a` opaque. */
  emit(dt: number, rate: number, from: THREE.Vector3, spread: number, size: number, a: number, life: number) {
    this.next += rate * dt;
    while (this.next >= 1) {
      this.next--;
      const o = this.puffs.find((x) => x.age >= x.life);
      if (!o) return;
      const r = this.rand;
      o.p.set(from.x + (r() - 0.5) * spread, from.y, from.z + (r() - 0.5) * spread);
      o.v.set(0, 0, 0);
      Object.assign(o, { age: 0, life: life * (0.7 + r() * 0.6), size: size * (0.8 + r() * 0.5), a });
    }
  }

  update(dt: number, drift: (p: THREE.Vector3, age: number, v: THREE.Vector3, i: number) => void) {
    let any = false;
    this.puffs.forEach((o, i) => {
      o.age += dt;
      const k = Math.min(1, o.age / o.life);
      if (k < 1) {
        any = true;
        drift(o.p, k, o.v, i);
        o.p.addScaledVector(o.v, dt);
      }
      this.at.setXYZW(i, o.p.x, o.p.y, o.p.z, o.size * (1 + 2.6 * k));
      this.alpha.setX(i, k < 1 ? o.a * Math.min(1, k * 6) * (1 - k) ** 1.3 : 0);
    });
    this.mesh.visible = any;
    this.at.needsUpdate = this.alpha.needsUpdate = true;
  }
}
