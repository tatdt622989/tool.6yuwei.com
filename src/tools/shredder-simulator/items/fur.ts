// Fur for stuffed toys, drawn as shells: the body once, dark like the roots of the pile, then again in thin layers pushed
// out along its normals and combed down a little, each layer keeping fewer and thinner strands. That gives a fuzzy
// outline and light that sinks into the pile, which a smooth surface with a bump map never does.
import * as THREE from 'three';
import { mergeGeometries, mergeVertices } from 'three/addons/utils/BufferGeometryUtils.js';
import { noise3 } from '../kit';
import { mat } from './look';

/** The colour and pile length (0–1 of the full length) at one point. */
export interface Pile {
  color: THREE.Color;
  len: number;
}

/** One stuffed piece: a unit sphere bent by `shape` (in its own unit space), then scaled, turned and placed. */
export interface FurPart {
  scale: [number, number, number];
  at: [number, number, number];
  rot?: [number, number, number];
  shape?: (v: THREE.Vector3) => void;
  /** The pile at a point of the unit sphere, before `shape`. */
  paint?: (v: THREE.Vector3) => Pile;
}

const matrixOf = (p: FurPart) =>
  new THREE.Matrix4().compose(new THREE.Vector3(...p.at), new THREE.Quaternion().setFromEuler(new THREE.Euler(...(p.rot ?? [0, 0, 0]))), new THREE.Vector3(...p.scale));

/** Where a point of the unit sphere ends up on the piece, and which way the surface faces there. */
export function onPart(p: FurPart, u: THREE.Vector3, lift = 0): { at: THREE.Vector3; normal: THREE.Vector3 } {
  const m = matrixOf(p);
  const f = (v: THREE.Vector3) => {
    const w = v.clone().normalize();
    p.shape?.(w);
    return w.applyMatrix4(m);
  };
  const dir = u.clone().normalize();
  const t1 = new THREE.Vector3().crossVectors(dir, Math.abs(dir.y) < 0.9 ? new THREE.Vector3(0, 1, 0) : new THREE.Vector3(1, 0, 0)).normalize();
  const t2 = new THREE.Vector3().crossVectors(dir, t1);
  const at = f(dir);
  const normal = new THREE.Vector3().crossVectors(f(dir.clone().addScaledVector(t1, 0.01)).sub(at), f(dir.clone().addScaledVector(t2, 0.01)).sub(at)).normalize();
  if (normal.dot(at.clone().sub(new THREE.Vector3(...p.at))) < 0) normal.negate();
  return { at: at.addScaledVector(normal, lift), normal };
}

/** One piece as geometry, in the toy's space, with its pile as vertex colour and an `aLen` attribute. */
function partGeometry(p: FurPart, seg: [number, number], pile: Pile, lump: number): THREE.BufferGeometry {
  let g: THREE.BufferGeometry = new THREE.SphereGeometry(1, seg[0], seg[1]);
  g.deleteAttribute('uv');
  const pos = g.attributes.position as THREE.BufferAttribute;
  const color = new Float32Array(pos.count * 3);
  const len = new Float32Array(pos.count);
  const v = new THREE.Vector3();
  for (let i = 0; i < pos.count; i++) {
    v.fromBufferAttribute(pos, i);
    const here = p.paint?.(v.clone()) ?? pile;
    color.set([here.color.r, here.color.g, here.color.b], i * 3);
    len[i] = here.len;
    p.shape?.(v);
    // A little lumpy, like stuffed cloth.
    v.multiplyScalar(1 + lump * noise3(v.x * 2.2 + p.at[0] * 9, v.y * 2.2 + p.at[1] * 9, v.z * 2.2 + p.at[2] * 9));
    pos.setXYZ(i, v.x, v.y, v.z);
  }
  g.setAttribute('color', new THREE.BufferAttribute(color, 3));
  g.setAttribute('aLen', new THREE.BufferAttribute(len, 1));
  // Close the sphere's seam and poles, so the normals run smoothly across them.
  g = mergeVertices(g, 1e-5);
  g.computeVertexNormals();
  g.applyMatrix4(matrixOf(p));
  return g;
}

const NOISE = /* glsl */ `
float furHash(vec3 p) {
  p = fract(p * 0.3183099 + 0.1);
  p *= 17.0;
  return fract(p.x * p.y * p.z * (p.x + p.y + p.z));
}
float furNoise(vec3 x) {
  vec3 i = floor(x), f = fract(x);
  f = f * f * (3.0 - 2.0 * f);
  return mix(mix(mix(furHash(i), furHash(i + vec3(1, 0, 0)), f.x), mix(furHash(i + vec3(0, 1, 0)), furHash(i + vec3(1, 1, 0)), f.x), f.y),
             mix(mix(furHash(i + vec3(0, 0, 1)), furHash(i + vec3(1, 0, 1)), f.x), mix(furHash(i + vec3(0, 1, 1)), furHash(i + vec3(1, 1, 1)), f.x), f.y), f.z);
}`;

export interface CoatOptions {
  /** Full pile length (units). */
  length: number;
  /** Strand clumps per unit. */
  density: number;
  layers: number;
  seg: [number, number];
  /** How lumpy the stuffing is. */
  lump?: number;
  /** What shows where it is torn open. */
  inside: THREE.ColorRepresentation;
  /** The pile where a part paints none. */
  pile: Pile;
}

/** Every furry piece of a toy under one coat: the dark undercoat, and the shells drawn in one call. */
export function furCoat(parts: FurPart[], o: CoatOptions, parent: THREE.Object3D): { base: THREE.Mesh; shells: THREE.InstancedMesh } {
  const geo = mergeGeometries(parts.map((p) => partGeometry(p, o.seg, o.pile, o.lump ?? 0.03)));
  const under = mat(new THREE.MeshStandardMaterial({ vertexColors: true, color: new THREE.Color().setScalar(0.62), roughness: 1 }), o.inside);
  const base = new THREE.Mesh(geo, under);
  base.castShadow = base.receiveShadow = true;
  parent.add(base);

  const shellGeo = new THREE.BufferGeometry();
  for (const [k, a] of Object.entries(geo.attributes)) shellGeo.setAttribute(k, a);
  shellGeo.setIndex(geo.index);
  const layer = new Float32Array(o.layers);
  for (let i = 0; i < o.layers; i++) layer[i] = (i + 1) / o.layers;
  shellGeo.setAttribute('aLayer', new THREE.InstancedBufferAttribute(layer, 1));
  const furLen = { value: o.length };
  const density = { value: o.density };
  const strands = mat(new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 1, alphaTest: 0.5, alphaToCoverage: true }), o.pile.color);
  strands.onBeforeCompile = (sh) => {
    Object.assign(sh.uniforms, { uFurLen: furLen, uFurDensity: density });
    sh.vertexShader = sh.vertexShader
      .replace('#include <common>', `#include <common>\nattribute float aLayer;\nattribute float aLen;\nuniform float uFurLen;\nvarying float vFurLayer;\nvarying float vFurLen;\nvarying vec3 vFurRest;`)
      .replace(
        '#include <begin_vertex>',
        // Out along the normal, bending down towards the tips as combed pile does.
        `#include <begin_vertex>
vFurRest = position;
vFurLayer = aLayer;
vFurLen = aLen;
float furH = uFurLen * aLen * aLayer;
transformed += normalize(objectNormal) * furH + vec3(0.0, -0.4, 0.0) * furH * aLayer;`,
      );
    sh.fragmentShader = sh.fragmentShader
      .replace('#include <common>', `#include <common>\nuniform float uFurDensity;\nvarying float vFurLayer;\nvarying float vFurLen;\nvarying vec3 vFurRest;\n${NOISE}`)
      .replace(
        '#include <alphatest_fragment>',
        // Fewer, thinner strands the further out; darker deep in the pile, lighter and a little uneven at the tips. The
        // colour is set again here, after the cut's own, so the outline never shows the inside colour.
        `float furN = 0.62 * furNoise(vFurRest * uFurDensity) + 0.38 * furNoise(vFurRest * uFurDensity * 2.3 + 17.0);
float furT = mix(0.2, 0.84, vFurLayer);
diffuseColor.a = vFurLen < 0.04 ? 0.0 : clamp((furN - furT) * 7.0 + 0.5, 0.0, 1.0);
diffuseColor.rgb = diffuse * vColor.rgb * mix(0.66, 1.1, vFurLayer) * (0.86 + 0.28 * furNoise(vFurRest * 9.0));
#include <alphatest_fragment>`,
      );
  };
  strands.customProgramCacheKey = () => 'fur-shell';
  const shells = new THREE.InstancedMesh(shellGeo, strands, o.layers);
  shells.castShadow = false;
  shells.receiveShadow = true;
  shells.userData.noAO = true;
  // Alpha to coverage smooths the strands where there are samples to cover; drawn straight onto a canvas without them
  // (the thumbnails) it washes the colour out, so it follows what is being drawn into.
  shells.onBeforeRender = (renderer) => {
    const target = renderer.getRenderTarget();
    const msaa = target ? target.samples > 0 : !!renderer.getContext().getContextAttributes()?.antialias;
    if (strands.alphaToCoverage !== msaa) {
      strands.alphaToCoverage = msaa;
      strands.needsUpdate = true;
    }
  };
  parent.add(shells);
  return { base, shells };
}
