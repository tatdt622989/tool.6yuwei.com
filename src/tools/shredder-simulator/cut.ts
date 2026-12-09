// What makes a thing look cut: every material of it is drawn only above the gap between the shafts, with a torn edge,
// and its inside faces show what it is made of inside (red flesh, white foam, raw wood). Soft things are also squeezed
// into the gap and crumpled as they near it. Shadows get the same treatment, so nothing below the cut casts one.
import * as THREE from 'three';
import { NIP_Y } from './logic';

/** Shared by every material of one thing. */
export interface CutUniforms {
  /** How much it is squeezed into the gap and crumpled, 0–1 (grows once the hooks have it). */
  uSqueeze: { value: number };
  /** A small shake while the hooks work on it (units). */
  uShake: { value: THREE.Vector3 };
  /** Drawn only above this height (world y). */
  uCut: { value: number };
  /** How far the hooks have torn it into strips, 0–1: slits open up from the cut along the discs' faces. */
  uTear: { value: number };
}

export const cutUniforms = (): CutUniforms => ({ uSqueeze: { value: 0 }, uShake: { value: new THREE.Vector3() }, uCut: { value: NIP_Y }, uTear: { value: 0 } });

const NOISE = /* glsl */ `
float cutHash(vec3 p) {
  p = fract(p * 0.3183099 + 0.1);
  p *= 17.0;
  return fract(p.x * p.y * p.z * (p.x + p.y + p.z));
}
float cutNoise(vec3 x) {
  vec3 i = floor(x), f = fract(x);
  f = f * f * (3.0 - 2.0 * f);
  return mix(mix(mix(cutHash(i), cutHash(i + vec3(1, 0, 0)), f.x), mix(cutHash(i + vec3(0, 1, 0)), cutHash(i + vec3(1, 1, 0)), f.x), f.y),
             mix(mix(cutHash(i + vec3(0, 0, 1)), cutHash(i + vec3(1, 0, 1)), f.x), mix(cutHash(i + vec3(0, 1, 1)), cutHash(i + vec3(1, 1, 1)), f.x), f.y), f.z);
}`;

const VERTEX_HEAD = /* glsl */ `
uniform float uSqueeze;
uniform vec3 uShake;
uniform float uCut;
uniform float uTear;
varying vec3 vCutW;
${NOISE}
vec3 cutWarp(vec3 w) {
  // Pulled towards the gap between the shafts as it gets near them, and crumpled on the way.
  float k = uSqueeze * smoothstep(uCut + 0.62, uCut + 0.04, w.y);
  w.z *= 1.0 - 0.72 * k;
  w += (vec3(cutNoise(w * 9.0), cutNoise(w * 9.0 + 7.1), cutNoise(w * 9.0 + 3.7)) - 0.5) * 0.09 * k;
  // The strips the discs hold are dragged down further than the ones between them.
  float near = smoothstep(uCut + 0.12 + 0.4 * uTear, uCut, w.y);
  w.y -= uTear * near * 0.07 * step(0.0, sin(w.x * 31.4159));
  return w + uShake;
}`;

const VERTEX_BODY = /* glsl */ `
vec4 cutW = vec4(transformed, 1.0);
#ifdef USE_INSTANCING
  cutW = instanceMatrix * cutW;
#endif
cutW = modelMatrix * cutW;
cutW.xyz = cutWarp(cutW.xyz);
vCutW = cutW.xyz;
vec4 mvPosition = viewMatrix * cutW;
gl_Position = projectionMatrix * mvPosition;`;

const FRAGMENT_HEAD = /* glsl */ `
uniform float uCut;
uniform float uTear;
uniform vec3 uInside;
varying vec3 vCutW;
${NOISE}`;

/**
 * Torn, not sliced: the edge steps with the cutter discs (one every 10 cm) and frays, and once the hooks have it, slits
 * open up from below along the faces of the discs, so it comes apart in strips.
 */
const DISCARD = /* glsl */ `
float cutEdge = uCut + 0.035 * sign(sin(vCutW.x * 31.4159)) + 0.05 * (cutNoise(vCutW * 22.0) - 0.5);
if (vCutW.y < cutEdge) discard;
if (uTear > 0.0) {
  float slot = fract(vCutW.x * 10.0 + 0.5 + 0.18 * (cutNoise(vCutW * vec3(4.0, 9.0, 4.0)) - 0.5));
  float gap = abs(slot - 0.5);
  float reach = uCut + uTear * (0.1 + 0.5 * cutHash(vec3(floor(vCutW.x * 10.0 + 0.5), 1.7, 3.1)));
  if (gap < uTear * 0.2 * smoothstep(reach, uCut, vCutW.y)) discard;
}`;

/**
 * Makes `mat` draw only what is left above the cut, with `inside` on its inner faces. Returns the same material. `key`
 * keeps the shader apart from materials that are not cut.
 */
export function cuttable<T extends THREE.Material>(mat: T, u: CutUniforms, inside: THREE.ColorRepresentation): T {
  const insideU = { value: new THREE.Color(inside) };
  mat.side = THREE.DoubleSide;
  const before = mat.onBeforeCompile;
  mat.onBeforeCompile = (sh, r) => {
    before.call(mat, sh, r);
    Object.assign(sh.uniforms, u, { uInside: insideU });
    sh.vertexShader = sh.vertexShader.replace('#include <common>', `#include <common>\n${VERTEX_HEAD}`).replace('#include <project_vertex>', VERTEX_BODY);
    sh.fragmentShader = sh.fragmentShader
      .replace('#include <common>', `#include <common>\n${FRAGMENT_HEAD}`)
      .replace('#include <clipping_planes_fragment>', `#include <clipping_planes_fragment>\n${DISCARD}`)
      // Inside faces are seen only through the torn edge: they show the inside, a little darker towards the middle.
      .replace('#include <color_fragment>', '#include <color_fragment>\nif (!gl_FrontFacing) diffuseColor.rgb = uInside * (0.85 + 0.3 * cutNoise(vCutW * 40.0));');
  };
  const key = mat.customProgramCacheKey.bind(mat);
  mat.customProgramCacheKey = () => `cut|${key()}`;
  return mat;
}

/** A shadow caster for everything of one thing: the same squeeze and cut. */
export function cutDepth(u: CutUniforms): THREE.MeshDepthMaterial {
  const m = new THREE.MeshDepthMaterial({ depthPacking: THREE.RGBADepthPacking });
  m.onBeforeCompile = (sh) => {
    Object.assign(sh.uniforms, u);
    sh.vertexShader = sh.vertexShader.replace('#include <common>', `#include <common>\n${VERTEX_HEAD}`).replace('#include <project_vertex>', VERTEX_BODY);
    sh.fragmentShader = sh.fragmentShader.replace('#include <common>', `#include <common>\nuniform float uCut;\nuniform float uTear;\nvarying vec3 vCutW;\n${NOISE}`).replace('#include <clipping_planes_fragment>', `#include <clipping_planes_fragment>\n${DISCARD}`);
  };
  m.customProgramCacheKey = () => 'cut-depth';
  return m;
}

/** Patches every mesh under `root` (each material with its own inside colour from `insideOf`). */
export function makeCuttable(root: THREE.Object3D, u: CutUniforms, insideOf: (m: THREE.Material) => THREE.ColorRepresentation): THREE.MeshDepthMaterial {
  const depth = cutDepth(u);
  const done = new Set<THREE.Material>();
  root.traverse((o) => {
    if (!(o instanceof THREE.Mesh)) return;
    o.customDepthMaterial = depth;
    for (const m of Array.isArray(o.material) ? o.material : [o.material]) {
      if (done.has(m) || m.userData.uncut) continue;
      done.add(m);
      cuttable(m, u, insideOf(m));
    }
  });
  return depth;
}
