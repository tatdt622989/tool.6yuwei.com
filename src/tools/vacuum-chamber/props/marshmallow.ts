import * as THREE from 'three';
import { MARSHMALLOW, clamp, lerp, smoothstep, stepSponge } from '../logic';
import { Skin, disposeTree, grain, noise3, type Make } from './parts';

const R = 0.31;
const H = 0.47;

export const make: Make = (ctx) => {
  const mat = new THREE.MeshPhysicalMaterial({ color: 0xffffff, roughness: 0.78, sheen: 1, sheenRoughness: 0.55, sheenColor: new THREE.Color(0xffffff), envMapIntensity: 1 });
  const grains = { value: 60 };
  grain(mat, grains, 0.03);
  const skin = new Skin(ctx.high ? 48 : 30, mat);
  const root = new THREE.Group();
  root.add(skin.mesh);
  const fresh = new THREE.Color(0xf0ede6);
  const dry = new THREE.Color(0xeedfc4);
  let s = { size: 1, gas: 1 };
  let peak = 1;
  let drawn = 0;

  const lumps = skin.map((x, y, z) => noise3(x * 2.1 + 3, y * 2.1, z * 2.1) * 0.6 + noise3(x * 4.7, y * 4.7 + 9, z * 4.7) * 0.4);
  // Logs of how far each direction points sideways and up: powers of these are far cheaper than of the numbers themselves.
  const side = skin.map((x, _y, z) => Math.log(Math.sqrt(x * x + z * z)));
  const up = skin.map((_x, y) => Math.log(Math.abs(y)));
  // Soft bulges with narrow creases between them, like a raisin.
  const crease = (v: number) => 1 - Math.min(1, Math.abs(v) * 2.4);
  const folds = skin.map((x, y, z) => {
    const bend = noise3(x * 2.7, y * 2.7 + 8, z * 2.7) * 0.9;
    return 0.7 * crease(noise3(x * 3.4 + 7 + bend, y * 2.2, z * 3.4 - bend)) + 0.5 * crease(noise3(x * 7 + bend, y * 4.4 + 4, z * 7));
  });

  const draw = () => {
    if (Math.abs(s.size - drawn) < 0.0008) return;
    drawn = s.size;
    const f = Math.cbrt(s.size);
    const puffed = smoothstep(1, 2.4, s.size);
    // Once the bubbles have torn and the air is back, the skin is far too big for what is inside.
    const shrunk = smoothstep(1.25, 0.6, s.size) * clamp((1 - s.gas) * 1.6);
    const n = lerp(lerp(3.8, 2.7, puffed), 3, shrunk);
    const a = R * f;
    const b = (H / 2) * f * lerp(1, 0.86, shrunk);
    const la = Math.log(a);
    const lb = Math.log(b);
    // A rounded block: ((sideways / a)^n + (up / b)^n)^(-1/n).
    skin.shape((x, y, z, out, i) => {
      const k = Math.exp(-Math.log(Math.exp(n * (side[i] - la)) + Math.exp(n * (up[i] - lb))) / n);
      const g = k * (1 + lumps[i] * (0.012 + 0.075 * puffed + 0.14 * shrunk) + shrunk * (0.04 - 0.08 * folds[i]));
      out.set(x * g, Math.max(0, y * g + b), z * g);
    });
    grains.value = 60 / f;
    mat.color.copy(fresh).lerp(dry, shrunk * 0.8);
    mat.roughness = lerp(0.78, 0.55, shrunk);
  };
  draw();

  return {
    root,
    update(dt, kPa) {
      s = stepSponge(s, kPa, dt, MARSHMALLOW);
      peak = Math.max(peak, s.size);
    },
    draw,
    size: () => s.size,
    reading: () => ({ kind: 'size', value: s.size }),
    top: () => H * Math.cbrt(s.size),
    happened: () => peak > 1.5,
    dispose: () => disposeTree(root),
  };
};
