import * as THREE from 'three';
import { ITEMS, smoothstep } from '../logic';
import { makeSoft, type SoftLook } from './soft';
import { restLathe, type Make, type Variant } from './parts';

function tomatoLook(H: number, v: Variant): SoftLook {
  // A round tomato, a little flattened, with broad shoulders that dip into the stem and shallow ribs that fade out
  // toward the bottom; every tomato a little different in size, ribs and ripeness.
  const R = 0.27 * (v.k === 0 ? 1 : 0.95 + v.rand() * 0.08);
  const lobeN = v.k === 0 ? 6 : 5 + Math.floor(v.rand() * 3);
  const lobePhase = v.k === 0 ? 0 : v.rand() * Math.PI * 2;
  const tone = v.k % 3;
  const prof: THREE.Vector2[] = [];
  const N = 64;
  for (let i = 0; i <= N; i++) {
    const t = i / N;
    const a = -Math.PI / 2 + t * Math.PI;
    const c = Math.cos(a);
    const sn = Math.sin(a);
    // Superellipse: fuller shoulders and a flatter seat than a plain ellipse.
    const x = i === 0 || i === N ? 0 : Math.abs(c) ** 0.9 * R;
    let y = (H / 2) * (1 + Math.sign(sn) * Math.abs(sn) ** 0.92);
    // The stem sits in a hollow; the blossom end has a faint one too.
    y -= 0.045 * Math.exp(-(((1 - t) / 0.13) ** 2)) - 0.008 * Math.exp(-((t / 0.08) ** 2));
    prof.push(new THREE.Vector2(x, y));
  }
  const topHeight = (d: number) => {
    for (let i = N; i > N / 2; i--) {
      const a = prof[i];
      const b = prof[i - 1];
      if (d >= a.x && d <= b.x) return a.y + ((d - a.x) / Math.max(1e-6, b.x - a.x)) * (b.y - a.y);
    }
    return H / 2;
  };
  const SEG = 112;
  const { geo, rest } = restLathe(prof, SEG);
  const pos = geo.attributes.position as THREE.BufferAttribute;
  for (let i = 0; i < pos.count; i++) {
    const th = rest[i * 3 + 2];
    const y = rest[i * 3 + 1];
    const u = y / H;
    // Ribs: strongest on the shoulders, gone by the bottom.
    const w = smoothstep(0.25, 0.75, u) * (1 - smoothstep(0.93, 1, u));
    const rib = Math.cos(th * lobeN + lobePhase) + 0.35 * Math.cos(th * lobeN * 2 + lobePhase * 1.7);
    rest[i * 3] *= 1 + 0.03 * rib * w + 0.008 * Math.sin(th * 3 + 1 + lobePhase);
    pos.setXYZ(i, Math.cos(th) * rest[i * 3], y, Math.sin(th) * rest[i * 3]);
  }
  geo.computeVertexNormals();
  // Angle without atan2's jump, for the shader (see puddingLook).
  const shade = new Float32Array(rest.length);
  for (let i = 0; i < rest.length / 3; i++) {
    shade[i * 3] = rest[i * 3];
    shade[i * 3 + 1] = rest[i * 3 + 1];
    shade[i * 3 + 2] = Math.PI / 2 - (Math.floor(i / prof.length) / SEG) * Math.PI * 2;
  }
  geo.setAttribute('aRest', new THREE.BufferAttribute(shade, 3));

  // Deep red; orange-red; red with a yellow-green shoulder not quite ripe.
  // Deep values: AgX tone mapping washes bright reds toward pink.
  const red = new THREE.Color([0x800503, 0x8c0c04, 0x7c0703][tone]);
  const ripe = new THREE.Color([0xa30c05, 0xb21a07, 0x9e0f05][tone]);
  const shoulder = new THREE.Color([0xb03a0e, 0xc05a14, 0x8c7a22][tone]);
  const flesh = new THREE.Color(0x9c1608);
  const gel = new THREE.Color(0xa07a1c);
  const mess = { value: 0 };
  const mat = new THREE.MeshPhysicalMaterial({
    color: 0xffffff,
    roughness: 0.32,
    clearcoat: 0.5,
    clearcoatRoughness: 0.04,
    ior: 1.4,
    envMapIntensity: 0.6,
  });
  mat.onBeforeCompile = (sh) => {
    sh.uniforms.uMess = mess;
    sh.uniforms.uH = { value: H };
    sh.uniforms.uPhase = { value: lobePhase };
    sh.uniforms.uRed = { value: red };
    sh.uniforms.uRipe = { value: ripe };
    sh.uniforms.uShoulder = { value: shoulder };
    sh.uniforms.uFlesh = { value: flesh };
    sh.uniforms.uGel = { value: gel };
    sh.vertexShader = sh.vertexShader
      .replace('#include <common>', '#include <common>\nattribute vec3 aRest;\nvarying vec3 vRest;')
      .replace('#include <begin_vertex>', '#include <begin_vertex>\nvRest = aRest;');
    sh.fragmentShader = sh.fragmentShader
      .replace(
        '#include <common>',
        `#include <common>
varying vec3 vRest;
uniform float uMess, uH, uPhase;
uniform vec3 uRed, uRipe, uShoulder, uFlesh, uGel;
float tomHash(vec2 p) { return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
float tomNoise(vec2 p) {
  vec2 i = floor(p), f = fract(p);
  f = f * f * (3.0 - 2.0 * f);
  return mix(mix(tomHash(i), tomHash(i + vec2(1, 0)), f.x), mix(tomHash(i + vec2(0, 1)), tomHash(i + vec2(1, 1)), f.x), f.y);
}`,
      )
      .replace(
        '#include <color_fragment>',
        `#include <color_fragment>
float tU = vRest.y / uH;
vec2 tXZ = vec2(cos(vRest.z), sin(vRest.z)) * vRest.x;
vec2 tP = tXZ * 9.0 + vec2(vRest.y * 7.0, -vRest.y * 5.0) + uPhase;
float tN = tomNoise(tP) * 0.65 + tomNoise(tP * 2.7) * 0.35;
vec3 tCol = mix(uRed, uRipe, smoothstep(0.35, 0.75, tN));
// Shoulders round the stem ripen last: lighter, and pale streaks run out from the stem.
float tSh = smoothstep(0.66, 0.97, tU);
tCol = mix(tCol, uShoulder, tSh * (0.3 + 0.45 * tomNoise(tXZ * 6.0 + 3.0)));
float tStreak = pow(abs(sin(vRest.z * 7.5 + 1.8 * tomNoise(tXZ * 7.0))), 14.0) * tSh;
tCol = mix(tCol, uShoulder * 1.12, tStreak * 0.4);
// A little darker toward the blossom end.
tCol *= 0.9 + 0.1 * smoothstep(0.0, 0.35, tU);
// Squashed flat, the skin splits and the flesh, jelly and seeds show through.
vec2 tQ = tXZ * 20.0;
float tTear = tomNoise(tQ + 2.5 * vec2(tomNoise(tQ * 0.5 + 7.0), tomNoise(tQ * 0.5 + 3.0)));
float tOpen = smoothstep(0.64 - 0.38 * uMess, 0.7 - 0.38 * uMess, tTear) * step(0.001, uMess);
float tSeed = smoothstep(0.78, 0.86, tomNoise(tXZ * 70.0 + 11.0));
float tJelly = smoothstep(0.45, 0.6, tomNoise(tXZ * 14.0 + 5.0));
vec3 tIn = mix(uFlesh, uGel, tJelly * 0.4);
tIn = mix(tIn, vec3(0.93, 0.85, 0.55), tSeed * tJelly);
tCol = mix(tCol, tIn, tOpen);
diffuseColor.rgb = tCol;`,
      )
      .replace('#include <roughnessmap_fragment>', '#include <roughnessmap_fragment>\nroughnessFactor = mix(0.3 + 0.06 * tN, 0.38, tOpen);');
  };
  mat.customProgramCacheKey = () => 'tomato';

  // Calyx: narrow sepals lying on the shoulders and curling up at the tips, round a short thick stem.
  const green = new THREE.MeshPhysicalMaterial({
    color: [0x3d7a1c, 0x4a8524, 0x36701a][tone],
    roughness: 0.6,
    sheen: 0.7,
    sheenRoughness: 0.5,
    sheenColor: new THREE.Color(0xcfe8a8),
    side: THREE.DoubleSide,
  });
  const topY = H * 0.94;
  const calyx = new THREE.Group();
  const extra: { dispose(): void }[] = [green];
  const sepals = v.k === 0 ? 5 : 5 + Math.floor(v.rand() * 2);
  for (let k = 0; k < sepals; k++) {
    const rnd = v.k === 0 ? [0.5, 0.2, 0.8, 0.35, 0.65, 0.1][k] : v.rand();
    const L = 0.1 + 0.06 * rnd;
    const W = 0.028 + 0.008 * (1 - rnd);
    const curl = -0.004 + 0.03 * ((rnd * 7.3) % 1);
    const twist = (((rnd * 13.1) % 1) - 0.5) * 1.4;
    const g = new THREE.PlaneGeometry(1, 1, 16, 2);
    const gp = g.attributes.position as THREE.BufferAttribute;
    for (let i = 0; i < gp.count; i++) {
      const sAlong = gp.getX(i) + 0.5;
      const across = gp.getY(i);
      const taper = (0.55 + 0.45 * Math.sin(Math.min(sAlong / 0.3, 1) * (Math.PI / 2))) * (1 - sAlong) ** 0.75;
      const d = 0.014 + sAlong * L;
      const w = W * taper * across;
      const y = topHeight(d) - topY + 0.004 + curl * sAlong ** 2.2 + w * twist * sAlong;
      gp.setXYZ(i, d, y, w);
    }
    g.computeVertexNormals();
    const m = new THREE.Mesh(g, green);
    m.rotation.y = (k / sepals) * Math.PI * 2 + 0.3 + lobePhase + (rnd - 0.5) * 0.3;
    m.castShadow = true;
    calyx.add(m);
    extra.push(g);
  }
  // Star-shaped base where the sepals join, and the stem with a knuckle and a cut end.
  const base = new THREE.CylinderGeometry(0.026, 0.03, 0.012, 14);
  base.translate(0, topHeight(0) - topY + 0.006, 0);
  calyx.add(new THREE.Mesh(base, green));
  const stem = new THREE.CylinderGeometry(0.011, 0.014, 0.065, 12, 4);
  stem.translate(0, 0.0325, 0);
  const sp = stem.attributes.position as THREE.BufferAttribute;
  for (let i = 0; i < sp.count; i++) sp.setX(i, sp.getX(i) + 0.12 * sp.getY(i) ** 2 * 8);
  stem.computeVertexNormals();
  const stemMesh = new THREE.Mesh(stem, green);
  stemMesh.position.y = topHeight(0) - topY + 0.01;
  stemMesh.rotation.y = lobePhase;
  stemMesh.castShadow = true;
  calyx.add(stemMesh);
  const cutMat = new THREE.MeshStandardMaterial({ color: 0xa8b870, roughness: 0.8 });
  const cut = new THREE.CircleGeometry(0.0105, 12);
  cut.rotateX(-Math.PI / 2);
  const cutMesh = new THREE.Mesh(cut, cutMat);
  cutMesh.position.set(0.12 * 0.065 ** 2 * 8, 0.0655, 0);
  stemMesh.add(cutMesh);
  extra.push(base, stem, cut, cutMat);
  return {
    clip: 'tomato',
    geo,
    rest,
    mat,
    drops: [new THREE.Color(0x8a0804), flesh, new THREE.Color(0xa8180a), gel],
    stiff: 160,
    damp: 9,
    spreadCap: 2.0,
    topper: calyx,
    setMess: (m) => (mess.value = m),
    extra,
  };
}


export const make: Make = (ctx, v, at) => makeSoft(ctx, ITEMS.tomato, at, tomatoLook(ITEMS.tomato.height, v));
