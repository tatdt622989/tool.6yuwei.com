// What the 3D pieces share: clear glass that other glass and fog can be seen through, the cold look every thing can take
// on (frost, a wet sheen, the silvery vapour film in the nitrogen, pale insides where it breaks), and points picked over a
// thing's surface for bubbles, fog and pieces.
import * as THREE from 'three';
import type { Rand } from '../../lib/studio3d/shapes';

export type { Rand };

/** Scene units are about 4× real size; gravity is scaled down a little from that so falls read well on a small screen. */
export const GRAVITY = -9.81 * 2.4;

/** Frees every geometry, material and texture under a root. */
export function disposeTree(root: THREE.Object3D) {
  root.traverse((o) => {
    if (!(o instanceof THREE.Mesh || o instanceof THREE.Points || o instanceof THREE.LineSegments)) return;
    o.geometry.dispose();
    for (const m of Array.isArray(o.material) ? o.material : [o.material]) {
      for (const v of Object.values(m)) if (v instanceof THREE.Texture) v.dispose();
      m.dispose();
    }
    if (o instanceof THREE.InstancedMesh) o.dispose();
  });
}

export function canvas(w: number, h: number): [HTMLCanvasElement, CanvasRenderingContext2D] {
  const c = Object.assign(document.createElement('canvas'), { width: w, height: h });
  return [c, c.getContext('2d')!];
}

export function texture(c: HTMLCanvasElement, srgb = true): THREE.CanvasTexture {
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = srgb ? THREE.SRGBColorSpace : THREE.NoColorSpace;
  t.anisotropy = 4;
  return t;
}

/** Marks see-through things so ambient occlusion does not darken what is behind them. */
export function glassy<T extends THREE.Object3D>(o: T, order = 2): T {
  o.userData.noAO = true;
  o.renderOrder = order;
  return o;
}

/**
 * Clear glass drawn as its reflections plus a tint that thickens towards the edges. Unlike three's own transmission it
 * can be seen through other glass and through fog, and it costs no extra pass.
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
  mat.customProgramCacheKey = () => 'ln-clear';
  return mat;
}

const NOISE_GLSL = `
float lnHash(vec3 p) { p = fract(p * 0.3183099 + 0.1); p *= 17.0; return fract(p.x * p.y * p.z * (p.x + p.y + p.z)); }
float lnNoise(vec3 x) {
  vec3 i = floor(x); vec3 f = fract(x); f = f * f * (3.0 - 2.0 * f);
  return mix(mix(mix(lnHash(i), lnHash(i + vec3(1,0,0)), f.x), mix(lnHash(i + vec3(0,1,0)), lnHash(i + vec3(1,1,0)), f.x), f.y),
             mix(mix(lnHash(i + vec3(0,0,1)), lnHash(i + vec3(1,0,1)), f.x), mix(lnHash(i + vec3(0,1,1)), lnHash(i + vec3(1,1,1)), f.x), f.y), f.z);
}`;

/** The cold look of one thing, shared by all its materials: one set of numbers the stage moves. */
export interface ColdLook {
  /** Frost cover, 0–1. */
  frost: { value: number };
  /** Melted frost and thawing: darker and glossy, 0–1. */
  wet: { value: number };
  /** The vapour film in the nitrogen, which makes it look like polished silver, 0–1. */
  film: { value: number };
  /** Colour inside, seen where a piece is cut. */
  inside: { value: THREE.Color };
  /** How fine the frost grains are, per unit of the thing's own size. */
  grain: { value: number };
}

export function coldLook(inside: THREE.ColorRepresentation, grain = 28): ColdLook {
  return { frost: { value: 0 }, wet: { value: 0 }, film: { value: 0 }, inside: { value: new THREE.Color(inside) }, grain: { value: grain } };
}

/**
 * Lets a lit material take on the cold look. Its own shader changes (if any) run first. `cut` turns back faces into its
 * insides, for copies clipped into broken pieces of a closed shape.
 */
export function chill<T extends THREE.MeshStandardMaterial>(mat: T, look: ColdLook, cut = false): T {
  const before = mat.onBeforeCompile.bind(mat);
  const key = mat.customProgramCacheKey();
  mat.onBeforeCompile = (sh, r) => {
    before(sh, r);
    sh.uniforms.uFrost = look.frost;
    sh.uniforms.uWet = look.wet;
    sh.uniforms.uFilm = look.film;
    sh.uniforms.uInside = look.inside;
    sh.uniforms.uGrain = look.grain;
    sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vColdP;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvColdP = position;');
    sh.fragmentShader = sh.fragmentShader
      .replace('#include <common>', `#include <common>\nvarying vec3 vColdP;\nuniform float uFrost, uWet, uFilm, uGrain;\nuniform vec3 uInside;\n${NOISE_GLSL}`)
      .replace(
        '#include <metalnessmap_fragment>',
        `#include <metalnessmap_fragment>
float cN = lnNoise(vColdP * uGrain) * 0.62 + lnNoise(vColdP * uGrain * 3.3 + 7.0) * 0.38;
float cFine = lnNoise(vColdP * uGrain * 11.0 + 3.0);
// A fine, even bloom that thickens with uFrost, a little uneven, never in hard patches.
float cFrost = clamp(uFrost * (0.55 + 0.7 * cN) * (0.8 + 0.4 * cFine), 0.0, 1.0);
${cut ? 'if (!gl_FrontFacing) { diffuseColor.rgb = uInside * (0.55 + 0.2 * cN); roughnessFactor = 0.7; metalnessFactor = 0.0; cFrost = 0.0; }' : ''}
vec3 cRime = vec3(0.84, 0.88, 0.93) * (0.86 + 0.2 * lnNoise(vColdP * uGrain * 9.0));
diffuseColor.rgb = mix(diffuseColor.rgb, cRime, cFrost * 0.75);
roughnessFactor = mix(roughnessFactor, 0.92, cFrost);
metalnessFactor = mix(metalnessFactor, 0.0, cFrost);
float cWet = uWet * (1.0 - cFrost);
diffuseColor.rgb *= 1.0 - 0.16 * cWet;
roughnessFactor = mix(roughnessFactor, 0.1, cWet);
diffuseColor.rgb *= 1.0 - 0.7 * uFilm;
roughnessFactor = mix(roughnessFactor, 0.05, uFilm);
metalnessFactor = mix(metalnessFactor, 1.0, uFilm * 0.75);`,
      )
      .replace('#include <emissivemap_fragment>', cut ? '#include <emissivemap_fragment>\nif (!gl_FrontFacing) totalEmissiveRadiance += uInside * 0.3;' : '#include <emissivemap_fragment>')
      .replace(
        '#include <normal_fragment_maps>',
        cut ? '#include <normal_fragment_maps>\nif (!gl_FrontFacing) normal = vec3(0.0, 0.0, 1.0);' : '#include <normal_fragment_maps>',
      )
      .replace(
        '#include <lights_physical_fragment>',
        `#include <lights_physical_fragment>
#ifdef USE_CLEARCOAT
material.clearcoat *= 1.0 - cFrost;
#endif
#ifdef USE_SHEEN
material.sheenColor *= 1.0 - cFrost;
#endif`,
      );
  };
  mat.customProgramCacheKey = () => `${key}|cold${cut ? 'cut' : ''}`;
  return mat;
}

/** Smooth noise in space, -1 to 1. */
export function noise3(x: number, y: number, z: number): number {
  const hash = (a: number, b: number, c: number) => {
    const h = Math.sin(a * 127.1 + b * 311.7 + c * 74.7) * 43758.5453;
    return h - Math.floor(h);
  };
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

/** A point on a thing's surface, in the thing's own space, with the way it faces and its colour there. */
export interface SurfacePoint {
  p: THREE.Vector3;
  n: THREE.Vector3;
  color: THREE.Color;
}

/**
 * Points spread over the surface of everything under `root` by area, in root's own space. A mesh can say what colour its
 * pieces are (`userData.chip`) when its look comes from a texture, or opt out (`userData.noSample`).
 */
export function sampleSurface(root: THREE.Object3D, count: number, rand: Rand): SurfacePoint[] {
  root.updateWorldMatrix(true, true);
  const inv = new THREE.Matrix4().copy(root.matrixWorld).invert();
  const tris: { a: THREE.Vector3; b: THREE.Vector3; c: THREE.Vector3; n: THREE.Vector3; color: THREE.Color; ca?: THREE.Color[] }[] = [];
  const areas: number[] = [];
  root.traverse((o) => {
    if (!(o instanceof THREE.Mesh) || o instanceof THREE.InstancedMesh || o.userData.noSample || !o.visible) return;
    let hidden = false;
    for (let p = o.parent; p && p !== root; p = p.parent) if (!p.visible) hidden = true;
    if (hidden) return;
    const m = new THREE.Matrix4().multiplyMatrices(inv, o.matrixWorld);
    const geo = o.geometry as THREE.BufferGeometry;
    const pos = geo.attributes.position as THREE.BufferAttribute;
    const col = geo.attributes.color as THREE.BufferAttribute | undefined;
    const mat = (Array.isArray(o.material) ? o.material[0] : o.material) as THREE.MeshStandardMaterial;
    const base = new THREE.Color(o.userData.chip ?? mat.color ?? 0xffffff);
    const idx = geo.index;
    const n = idx ? idx.count : pos.count;
    for (let i = 0; i + 2 < n; i += 3) {
      const ia = idx ? idx.getX(i) : i;
      const ib = idx ? idx.getX(i + 1) : i + 1;
      const ic = idx ? idx.getX(i + 2) : i + 2;
      const a = new THREE.Vector3().fromBufferAttribute(pos, ia).applyMatrix4(m);
      const b = new THREE.Vector3().fromBufferAttribute(pos, ib).applyMatrix4(m);
      const c = new THREE.Vector3().fromBufferAttribute(pos, ic).applyMatrix4(m);
      const nn = new THREE.Vector3().subVectors(b, a).cross(new THREE.Vector3().subVectors(c, a));
      const area = nn.length() / 2;
      if (area < 1e-9) continue;
      tris.push({ a, b, c, n: nn.normalize(), color: base, ca: col && !o.userData.chip ? [ia, ib, ic].map((k) => new THREE.Color().fromBufferAttribute(col, k).multiply(base)) : undefined });
      areas.push(area);
    }
  });
  if (!tris.length) return [];
  const sum: number[] = [];
  let total = 0;
  for (const a of areas) sum.push((total += a));
  const out: SurfacePoint[] = [];
  for (let k = 0; k < count; k++) {
    const r = rand() * total;
    let lo = 0;
    let hi = sum.length - 1;
    while (lo < hi) {
      const mid = (lo + hi) >> 1;
      if (sum[mid] < r) lo = mid + 1;
      else hi = mid;
    }
    const t = tris[lo];
    let u = rand();
    let v = rand();
    if (u + v > 1) {
      u = 1 - u;
      v = 1 - v;
    }
    const p = t.a.clone().multiplyScalar(1 - u - v).addScaledVector(t.b, u).addScaledVector(t.c, v);
    const color = t.ca ? t.ca[0].clone().multiplyScalar(1 - u - v).add(t.ca[1].clone().multiplyScalar(u)).add(t.ca[2].clone().multiplyScalar(v)) : t.color.clone();
    out.push({ p, n: t.n.clone(), color });
  }
  return out;
}

/** A lathe from [radius, height] pairs. */
export const lathe = (pts: [number, number][], seg = 64) => new THREE.LatheGeometry(pts.map(([x, y]) => new THREE.Vector2(x, y)), seg);
