import * as THREE from 'three';
import { CANDLE_OUT, P0, airLeft, clamp, lerp, smoothstep } from '../logic';
import { Haze, disposeTree, glassy, noise3, type Make } from './parts';

const R = 0.12;
const H = 0.4;
const WICK = H + 0.052;

/** A candle: its flame shrinks, turns blue and goes out as the air thins, and then its smoke sinks instead of rising. */
export const make: Make = (ctx) => {
  const root = new THREE.Group();
  const add = (geo: THREE.BufferGeometry, mat: THREE.Material, y = 0) => {
    const m = new THREE.Mesh(geo, mat);
    m.position.y = y;
    m.castShadow = m.receiveShadow = true;
    root.add(m);
    return m;
  };
  add(
    new THREE.LatheGeometry([[0, 0], [0.17, 0], [0.2, 0.014], [0.212, 0.034], [0.206, 0.036], [0.19, 0.018], [0.165, 0.011], [0, 0.011]].map(([x, y]) => new THREE.Vector2(x, y)), 72),
    new THREE.MeshStandardMaterial({ color: 0xc9a25a, metalness: 1, roughness: 0.28, side: THREE.DoubleSide }),
  );
  // Wax: a hollow round the wick, a rim melted lower on one side, and a few runs down the side.
  const prof: THREE.Vector2[] = [];
  for (let i = 0; i <= 26; i++) prof.push(new THREE.Vector2(R, lerp(0.011, H - 0.012, i / 26)));
  for (const [x, y] of [[R - 0.003, H - 0.004], [R - 0.012, H], [R - 0.024, H - 0.006], [R - 0.05, H - 0.022], [0.04, H - 0.028], [0, H - 0.029]]) prof.push(new THREE.Vector2(x, y));
  const waxGeo = new THREE.LatheGeometry(prof, 96);
  const wp = waxGeo.attributes.position as THREE.BufferAttribute;
  const glow = new Float32Array(wp.count * 3);
  const runs = [[0.5, 0.2, 0.2], [1.25, 0.11, 0.13], [2.9, 0.26, 0.17], [4.4, 0.16, 0.15], [5.5, 0.07, 0.12]];
  for (let i = 0; i < wp.count; i++) {
    const [x, y, z] = [wp.getX(i), wp.getY(i), wp.getZ(i)];
    const r = Math.hypot(x, z);
    const th = (Math.atan2(z, x) + 6.283) % 6.283;
    let out = 0.0025 * noise3(x * 12, y * 7, z * 12);
    for (const [a, low, w] of runs) {
      const d = Math.min(Math.abs(th - a), 6.283 - Math.abs(th - a)) / w;
      if (d < 1 && r > R - 0.03) out = Math.max(out, 0.015 * (1 - d * d) * smoothstep(low - 0.03, low + 0.015, y) * (1 + 0.5 * smoothstep(low + 0.06, low, y)));
    }
    const k = r > 0.001 ? 1 + (out * smoothstep(0.04, R - 0.02, r)) / r : 1;
    wp.setXYZ(i, x * k, y, z * k);
    // Lit from inside by the flame, most near the top.
    const g = smoothstep(H - 0.2, H, y) ** 1.6;
    glow.set([g, g * 0.42, g * 0.09], i * 3);
  }
  waxGeo.computeVertexNormals();
  waxGeo.setAttribute('aGlow', new THREE.Float32BufferAttribute(glow, 3));
  const wax = new THREE.MeshPhysicalMaterial({ color: 0xe9e0cc, roughness: 0.48, clearcoat: 0.35, clearcoatRoughness: 0.35, sheen: 0.4, sheenColor: new THREE.Color(0xfff2da) });
  const lit = { value: 1 };
  wax.onBeforeCompile = (sh) => {
    sh.uniforms.uLit = lit;
    sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nattribute vec3 aGlow;\nvarying vec3 vGlow;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvGlow = aGlow;');
    sh.fragmentShader = sh.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec3 vGlow;\nuniform float uLit;').replace('#include <emissivemap_fragment>', '#include <emissivemap_fragment>\ntotalEmissiveRadiance += vGlow * uLit * 0.75;');
  };
  add(waxGeo, wax);
  const wickMat = new THREE.MeshStandardMaterial({ color: 0x17130f, roughness: 0.95 });
  const wick = add(new THREE.CylinderGeometry(0.0055, 0.0065, 0.085, 12), wickMat, H + 0.012);
  wick.rotation.z = -0.1;
  // The tip glows on for a while after the flame is out.
  const emberMat = new THREE.MeshStandardMaterial({ color: 0x17130f, roughness: 0.95, emissive: 0xff2c04, emissiveIntensity: 0 });
  const ember = add(new THREE.SphereGeometry(0.0066, 14, 10).scale(1, 1.5, 1).translate(0, 0.038, 0), emberMat, H + 0.012);
  ember.rotation.z = wick.rotation.z;

  const size = { value: 1 };
  const blue = { value: 0 };
  const time = { value: 0 };
  const flame = glassy(
    new THREE.Mesh(
      new THREE.PlaneGeometry(0.2, 0.36).translate(0, 0.18, 0),
      new THREE.ShaderMaterial({
        uniforms: { uSize: size, uBlue: blue, uTime: time },
        // Turns with the camera, but stays upright.
        vertexShader: `varying vec2 vP; 
void main() {
  vP = vec2(position.x / 0.1, position.y / 0.36);
  vec4 mid = modelViewMatrix * vec4(0.0, position.y, 0.0, 1.0);
  mid.x += position.x * length(modelMatrix[0].xyz);
  gl_Position = projectionMatrix * mid;
}`,
        fragmentShader: `varying vec2 vP; uniform float uSize, uBlue, uTime;
void main() {
  // y runs from the foot of the flame (0) to its tip (1); thin air makes it short and round.
  float y = (vP.y - 0.03) / (0.82 * mix(0.16, 1.0, uSize));
  float sway = (sin(uTime * 5.1 + vP.y * 5.0) * 0.06 + sin(uTime * 11.0 + vP.y * 9.0) * 0.03) * y * uSize;
  float x = vP.x + sway;
  float w = mix(0.3, 0.4, uSize) * sqrt(clamp(y * 3.2, 0.0, 1.0)) * pow(clamp(1.0 - y, 0.0, 1.0), mix(0.5, 0.85, uSize)) * 1.25;
  float d = abs(x) / max(w, 0.001);
  float inside = step(0.0, y) * step(y, 1.0) * smoothstep(1.0, 0.45, d);
  vec3 hot = mix(vec3(1.0, 0.2, 0.01), vec3(1.0, 0.56, 0.1), smoothstep(0.95, 0.25, d)) * mix(2.4, 1.3, y);
  // Dim round the wick, blue at the foot.
  hot *= smoothstep(0.02, 0.3, y + d * 0.12);
  vec3 cold = vec3(0.02, 0.16, 1.0) * 0.8;
  // Blue climbs from the foot; mixed all over, the two would make pink.
  float b = smoothstep(-0.16, 0.16, uBlue * 1.32 - 0.16 - y);
  vec3 c = mix(hot * (1.0 - 0.7 * b), cold, b) + cold * smoothstep(0.26, 0.0, y) * 0.8;
  float halo = exp(-4.5 * length(vec2(vP.x, (vP.y - 0.3 * uSize) * 2.2))) * 0.22;
  halo *= smoothstep(1.0, 0.6, abs(vP.x)) * smoothstep(0.0, 0.1, vP.y) * smoothstep(1.0, 0.7, vP.y);
  gl_FragColor = vec4((c * inside + mix(vec3(1.0, 0.5, 0.15), cold, uBlue) * halo) * smoothstep(0.0, 0.12, uSize), 0.85 * inside * smoothstep(0.0, 0.12, uSize));
}`,
        // Covers what is behind it, and its glow adds to it.
        blending: THREE.CustomBlending,
        blendSrc: THREE.OneFactor,
        blendDst: THREE.OneMinusSrcAlphaFactor,
        transparent: true,
        depthWrite: false,
      }),
    ),
    6,
  );
  flame.position.y = H + 0.014;
  flame.frustumCulled = false;
  root.add(flame);
  const smoke = new Haze(ctx.rand, 0xb4bac2, 130);
  root.add(smoke.mesh);

  let out = false;
  let since = 0;
  let burn = 1;
  let air = 1;
  let t = ctx.rand() * 9;
  const from = new THREE.Vector3(0.004, WICK, 0);
  return {
    root,
    update(dt, kPa) {
      t += dt;
      time.value = t;
      air = airLeft(kPa);
      if (!out) {
        const k = clamp((kPa - CANDLE_OUT) / (P0 - CANDLE_OUT));
        // Sputters before it dies.
        burn = lerp(0.14, 1, k ** 0.75) * (1 + 0.16 * smoothstep(0.2, 0, k) * Math.sin(t * 37));
        if (kPa <= CANDLE_OUT) out = true;
      } else {
        since += dt;
        burn = Math.max(0, burn - dt * 1.2);
      }
      size.value = burn;
      blue.value = smoothstep(0.62, 0.2, burn);
      flame.visible = burn > 0.005;
      lit.value = burn * (1 - 0.7 * blue.value) * (0.94 + 0.06 * Math.sin(t * 13) * Math.sin(t * 7.3));
      emberMat.emissiveIntensity = out ? 2.2 * Math.exp(-since * 0.5) : 0;
      smoke.emit(dt, out && since < 8 ? 48 * Math.exp(-since * 0.16) : 0, from, 0.006, 0.05, 0.34, 2.6);
      // Hot smoke floats on the air round it. With hardly any air left, it just falls.
      const up = lerp(-0.34, 0.42, smoothstep(5, 26, kPa));
      smoke.update(dt, (p, age, v, i) => {
        v.x = 0.07 * Math.sin(t * 2 + p.y * 9) * smoothstep(0, 0.3, age) + (up < 0 ? 0.16 * Math.sin(i * 2.4) : 0);
        v.z = up < 0 ? 0.16 * Math.cos(i * 2.4) : 0.02;
        v.y += ((p.y < 0.03 ? Math.max(0, up) : up) - v.y) * (1 - Math.exp(-dt * 3));
        if (age < 0.05) v.y = Math.max(v.y, 0.18);
      });
    },
    size: () => 1,
    reading: () => ({ kind: 'air', value: air }),
    top: () => H + 0.05 + 0.3 * burn,
    happened: () => out,
    dispose: () => disposeTree(root),
  };
};
