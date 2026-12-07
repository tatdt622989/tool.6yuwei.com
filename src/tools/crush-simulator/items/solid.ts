// Materials coloured through and through: the colour comes from where a point sat in the whole object, not from a
// picture wrapped round it, so a piece shows the right skin outside and the right flesh on its broken faces.
import * as THREE from 'three';

/** A colour as a GLSL vec3 in the shader's linear space. */
export const lin = (hex: number) => {
  const c = new THREE.Color(hex);
  return `vec3(${c.r.toFixed(4)}, ${c.g.toFixed(4)}, ${c.b.toFixed(4)})`;
};

const NOISE = /* glsl */ `
float sHash(vec3 p) {
  p = fract(p * 0.3183099 + 0.1);
  p *= 17.0;
  return fract(p.x * p.y * p.z * (p.x + p.y + p.z));
}
/* Smooth noise, 0 to 1. */
float sNoise(vec3 x) {
  vec3 i = floor(x);
  vec3 f = fract(x);
  f = f * f * (3.0 - 2.0 * f);
  return mix(
    mix(mix(sHash(i), sHash(i + vec3(1, 0, 0)), f.x), mix(sHash(i + vec3(0, 1, 0)), sHash(i + vec3(1, 1, 0)), f.x), f.y),
    mix(mix(sHash(i + vec3(0, 0, 1)), sHash(i + vec3(1, 0, 1)), f.x), mix(sHash(i + vec3(0, 1, 1)), sHash(i + vec3(1, 1, 1)), f.x), f.y),
    f.z);
}
float sFbm(vec3 p) {
  return 0.5 * sNoise(p) + 0.27 * sNoise(p * 2.1 + 3.7) + 0.15 * sNoise(p * 4.3 + 1.9) + 0.08 * sNoise(p * 8.7);
}
`;

/**
 * A physical material with its surface written in GLSL: `body` sets `color`, `rough` and `h` (bumps, as a height in scene
 * units) from `p`, the point's place in the whole object, and may lower `sGloss` to dull the reflections. The geometry needs
 * `setRest`.
 */
export function solidMaterial(params: THREE.MeshPhysicalMaterialParameters, body: string, uniforms: Record<string, number | THREE.Color> = {}): THREE.MeshPhysicalMaterial {
  const mat = new THREE.MeshPhysicalMaterial(params);
  // What differs between copies goes in uniforms, so they all share one compiled shader.
  const declare = Object.entries(uniforms)
    .map(([k, v]) => `uniform ${typeof v === 'number' ? 'float' : 'vec3'} ${k};\n`)
    .join('');
  mat.onBeforeCompile = (shader) => {
    for (const [k, value] of Object.entries(uniforms)) shader.uniforms[k] = { value };
    shader.vertexShader = `attribute vec3 aRest;\nvarying vec3 vRest;\n${shader.vertexShader}`.replace('#include <begin_vertex>', '#include <begin_vertex>\nvRest = aRest;');
    shader.fragmentShader = `varying vec3 vRest;\nfloat sGloss = 1.0;\n${declare}${NOISE}\nvoid solid(vec3 p, inout vec3 color, inout float rough, inout float h) {\n${body}\n}\n${shader.fragmentShader}`
      .replace('#include <color_fragment>', '#include <color_fragment>\nfloat sRough = roughness;\nfloat sH = 0.0;\nsolid(vRest, diffuseColor.rgb, sRough, sH);')
      .replace('#include <roughnessmap_fragment>', 'float roughnessFactor = sRough;')
      .replace('#include <lights_physical_fragment>', '#include <lights_physical_fragment>\nmaterial.specularColor *= sGloss;\n#ifdef USE_CLEARCOAT\nmaterial.clearcoat *= sGloss;\n#endif')
      .replace(
        '#include <normal_fragment_maps>',
        `#include <normal_fragment_maps>
{
  vec3 sx = dFdx(-vViewPosition);
  vec3 sy = dFdy(-vViewPosition);
  vec3 r1 = cross(sy, normal);
  vec3 r2 = cross(normal, sx);
  float det = dot(sx, r1);
  normal = normalize(abs(det) * normal - sign(det) * (dFdx(sH) * r1 + dFdy(sH) * r2));
}`,
      );
  };
  mat.customProgramCacheKey = () => body;
  return mat;
}

/** Remembers where every vertex sits in the whole object (`offset`: where this piece's own origin was). */
export function setRest<T extends THREE.BufferGeometry>(geo: T, offset?: THREE.Vector3): T {
  const rest = (geo.attributes.position as THREE.BufferAttribute).clone();
  if (offset) for (let i = 0; i < rest.count; i++) rest.setXYZ(i, rest.getX(i) + offset.x, rest.getY(i) + offset.y, rest.getZ(i) + offset.z);
  geo.setAttribute('aRest', rest);
  return geo;
}
