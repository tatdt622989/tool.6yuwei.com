import * as THREE from 'three';
import { ITEMS } from '../logic';
import { makeSoft, type SoftLook } from './soft';
import { restLathe, type Make, type Variant } from './parts';

function puddingLook(H: number, v: Variant): SoftLook {
  // A custard pudding turned out of its cup: a frustum that sags a little at the foot, a soft rounded shoulder and a
  // slightly domed top under the caramel.
  const prof: THREE.Vector2[] = [new THREE.Vector2(0, 0)];
  for (let i = 0; i <= 6; i++) {
    const a = (i / 6) * (Math.PI / 2);
    prof.push(new THREE.Vector2(0.296 + 0.012 * Math.sin(a), 0.012 - 0.012 * Math.cos(a)));
  }
  const sideTop = 0.355;
  for (let i = 1; i <= 48; i++) {
    const t = i / 48;
    const y = 0.012 + (sideTop - 0.012) * t;
    const sag = 0.007 * Math.exp(-(((y - 0.02) / 0.035) ** 2));
    prof.push(new THREE.Vector2(0.308 - 0.07 * t - 0.006 * Math.sin(Math.PI * t) + sag, y));
  }
  const R0 = 0.238;
  const rs = 0.05;
  for (let i = 1; i <= 16; i++) {
    const a = (i / 16) * (Math.PI / 2);
    prof.push(new THREE.Vector2(R0 - rs + rs * Math.cos(a), sideTop + (H - 0.008 - sideTop) * Math.sin(a)));
  }
  for (let i = 1; i <= 10; i++) {
    const t = i / 10;
    const r = (R0 - rs) * (1 - t);
    prof.push(new THREE.Vector2(r, H - 0.008 + 0.012 * (1 - (r / (R0 - rs)) ** 2)));
  }
  const SEG = 128;
  const { geo, rest } = restLathe(prof, SEG);
  // The shader needs the angle round the axis without atan2's jump from π to −π, which would smear a line down the
  // triangles that straddle it: count it from the lathe column instead (same convention: x = r·cos, z = r·sin).
  const shade = new Float32Array(rest.length);
  for (let i = 0; i < rest.length / 3; i++) {
    shade[i * 3] = rest[i * 3];
    shade[i * 3 + 1] = rest[i * 3 + 1];
    shade[i * 3 + 2] = Math.PI / 2 - (Math.floor(i / prof.length) / SEG) * Math.PI * 2;
  }
  geo.setAttribute('aRest', new THREE.BufferAttribute(shade, 3));

  const custard = new THREE.Color([0xf4c552, 0xf7d066, 0xedb93f][v.k % 3]);
  const caramel = new THREE.Color([0x3d1404, 0x2e0e02, 0x52200a][v.k % 3]);
  const amber = new THREE.Color([0xa3510f, 0x8c3f0a, 0xb8661a][v.k % 3]);
  // Where the caramel runs down: a few tongues of different length round the top edge.
  const drips: THREE.Vector4[] = [];
  const n = v.k === 0 ? 7 : 5 + Math.floor(v.rand() * 4);
  const turn = v.k === 0 ? 0.4 : v.rand() * Math.PI * 2;
  for (let i = 0; i < 8; i++) {
    const r = v.k === 0 ? [0.6, 0.2, 0.9, 0.4, 0.75, 0.1, 0.5, 0.3][i] : v.rand();
    // angle, length, sharpness (narrower when long), on/off
    drips.push(new THREE.Vector4(turn + (i / n) * Math.PI * 2 + (r - 0.5) * 0.5, 0.03 + 0.11 * r, 60 + 90 * (1 - r), i < n ? 1 : 0));
  }
  const edge = sideTop - 0.012;

  // Custard lets some light through; the caramel is glossier and darker. The caramel line is worked out per pixel from
  // the rest shape, so it stays a clean edge however the pudding is squashed.
  const mat = new THREE.MeshPhysicalMaterial({
    color: 0xffffff,
    roughness: 0.3,
    transmission: 0.22,
    thickness: 0.6,
    ior: 1.36,
    attenuationColor: new THREE.Color(0xe8921e),
    attenuationDistance: 0.25,
    clearcoat: 0.35,
    clearcoatRoughness: 0.1,
    sheen: 0.12,
    sheenRoughness: 0.6,
    sheenColor: new THREE.Color(0xffe6a0),
    envMapIntensity: 0.8,
  });
  const mess = { value: 0 };
  mat.onBeforeCompile = (sh) => {
    sh.uniforms.uMess = mess;
    sh.uniforms.uCustard = { value: custard };
    sh.uniforms.uCaramel = { value: caramel };
    sh.uniforms.uAmber = { value: amber };
    sh.uniforms.uDrips = { value: drips };
    sh.uniforms.uEdge = { value: edge };
    sh.uniforms.uH = { value: H };
    sh.vertexShader = sh.vertexShader
      .replace('#include <common>', '#include <common>\nattribute vec3 aRest;\nvarying vec3 vRest;')
      .replace('#include <begin_vertex>', '#include <begin_vertex>\nvRest = aRest;');
    sh.fragmentShader = sh.fragmentShader
      .replace(
        '#include <common>',
        `#include <common>
varying vec3 vRest;
uniform vec3 uCustard, uCaramel, uAmber;
uniform vec4 uDrips[8];
uniform float uEdge, uH, uMess;
float pudHash(vec2 p) { return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
float pudNoise(vec2 p) {
  vec2 i = floor(p), f = fract(p);
  f = f * f * (3.0 - 2.0 * f);
  return mix(mix(pudHash(i), pudHash(i + vec2(1, 0)), f.x), mix(pudHash(i + vec2(0, 1)), pudHash(i + vec2(1, 1)), f.x), f.y);
}
float pudCaramel() {
  float th = vRest.z;
  float line = uEdge + 0.006 * sin(th * 9.0) + 0.004 * sin(th * 17.0 + 1.3);
  for (int k = 0; k < 8; k++) {
    vec4 d = uDrips[k];
    float c = max(0.0, cos(th - d.x));
    line -= d.w * d.y * pow(c, d.z);
  }
  return line;
}`,
      )
      .replace(
        '#include <color_fragment>',
        `#include <color_fragment>
float pLine = pudCaramel();
float pY = vRest.y;
float pAA = max(fwidth(pY), 0.0008) * 1.2;
float pMask = smoothstep(pLine - pAA, pLine + pAA, pY);
// Squashed flat, the caramel skin tears and custard pushes up through it in patches and streaks.
vec2 pXZ = vec2(cos(vRest.z), sin(vRest.z)) * vRest.x * 24.0;
float pTear = pudNoise(pXZ + 2.5 * vec2(pudNoise(pXZ * 0.5 + 7.0), pudNoise(pXZ * 0.5 + 3.0)));
pMask *= 1.0 - smoothstep(0.62 - 0.3 * uMess, 0.7 - 0.3 * uMess, pTear) * step(0.001, uMess);
float pThick = smoothstep(pLine, pLine + 0.05, pY);
float pGrain = pudNoise(vec2(vRest.z * 60.0, pY * 220.0));
vec3 pCustard = uCustard * (0.93 + 0.07 * smoothstep(0.0, uEdge, pY)) * (0.97 + 0.05 * pGrain);
vec3 pTop = mix(uAmber, uCaramel, pThick);
diffuseColor.rgb = mix(pCustard, pTop, pMask);`,
      )
      .replace('#include <roughnessmap_fragment>', '#include <roughnessmap_fragment>\nroughnessFactor = mix(0.34 + 0.08 * pGrain, 0.07, pMask);')
      .replace(
        '#include <transmission_fragment>',
        THREE.ShaderChunk.transmission_fragment.replace('material.transmission = transmission;', 'material.transmission = transmission * (1.0 - 0.8 * pMask);'),
      );
  };
  mat.customProgramCacheKey = () => 'pudding';
  return {
    clip: 'squish',
    geo,
    rest,
    mat,
    drops: [custard, custard, custard, custard, amber],
    stiff: 90,
    damp: 7,
    spreadCap: 2.3,
    setMess: (m) => (mess.value = m),
    extra: [],
  };
}

export const make: Make = (ctx, v, at) => makeSoft(ctx, ITEMS.pudding, at, puddingLook(ITEMS.pudding.height, v));
