import * as THREE from 'three';
import { FOAM, clamp, lerp, smoothstep, stepSponge } from '../logic';
import { Skin, disposeTree, grain, noise3, type Make } from './parts';

export const make: Make = (ctx) => {
  const root = new THREE.Group();
  const dish = new THREE.Mesh(
    new THREE.LatheGeometry(
      [
        [0, 0],
        [0.2, 0],
        [0.27, 0.02],
        [0.31, 0.045],
        [0.315, 0.05],
        [0.305, 0.052],
        [0.26, 0.032],
        [0.19, 0.016],
        [0, 0.014],
      ].map(([x, y]) => new THREE.Vector2(x, y)),
      72,
    ),
    new THREE.MeshPhysicalMaterial({ color: 0x1c4f86, roughness: 0.25, clearcoat: 1, clearcoatRoughness: 0.08, side: THREE.DoubleSide }),
  );
  dish.castShadow = dish.receiveShadow = true;
  const mat = new THREE.MeshPhysicalMaterial({ color: 0xdde1e4, roughness: 0.62, sheen: 0.35, sheenRoughness: 0.5, sheenColor: new THREE.Color(0xffffff), clearcoat: 0.15, envMapIntensity: 0.95 });
  const grains = { value: 75 };
  grain(mat, grains, 0.06);
  const skin = new Skin(ctx.high ? 44 : 28, mat);
  skin.mesh.position.y = 0.02;
  root.add(dish, skin.mesh);
  let s = { size: 1, gas: 1 };
  let peak = 1;
  let drawn = 0;
  let high = 0.27;

  // Billows: round swellings with soft valleys between them.
  const lumps = skin.map((x, y, z) => noise3(x * 1.9 + 1, y * 1.9 + 5, z * 1.9) * 0.5 + 0.75 * Math.abs(noise3(x * 2.6, y * 2.6, z * 2.6 + 2)) ** 0.8 - 0.315 + noise3(x * 5.5, y * 5.5, z * 5.5) * 0.12);

  const draw = () => {
    if (Math.abs(s.size - drawn) < 0.0015) return;
    drawn = s.size;
    const f = Math.cbrt(s.size);
    const puffed = smoothstep(1, 4.5, s.size);
    const flat = smoothstep(1.4, 0.35, s.size) * clamp((1 - s.gas) * 1.5);
    const a = 0.185 * f * lerp(1, 1.75, flat);
    const b = 0.27 * f * lerp(lerp(1, 0.84, puffed), 0.3, flat);
    high = b;
    skin.shape((x, y, z, out, i) => {
      const up = Math.max(0, y);
      const rr = Math.hypot(x, z);
      const th = Math.atan2(z, x);
      // Straight from the can it is a swirl that winds up to a point; as it swells, the swirl blurs into billows.
      const point = lerp(1.25, 2, clamp(puffed + flat));
      const k = ((rr / a) ** point + (up / b) ** point) ** (-1 / point);
      const swirl = Math.abs(Math.sin((up * k * 11.5) / f - th * 0.5)) - 0.5;
      const g = k * (1 + 0.24 * swirl * (1 - puffed) * (1 - flat) * smoothstep(0, 0.2, up) + lumps[i] * (0.03 + 0.2 * puffed + 0.22 * flat) * smoothstep(0, 0.22, up));
      // The underside is tucked into the dish.
      out.set(x * g, y < 0 ? -0.012 * Math.min(1, -y * 8) : up * g, z * g);
    });
    grains.value = 75 / f;
    mat.roughness = lerp(0.62, 0.22, flat);
    mat.clearcoat = lerp(0.15, 1, flat);
  };
  draw();

  return {
    root,
    update(dt, kPa) {
      s = stepSponge(s, kPa, dt, FOAM);
      peak = Math.max(peak, s.size);
    },
    draw,
    size: () => s.size,
    reading: () => ({ kind: 'size', value: s.size }),
    top: () => high + 0.02,
    happened: () => peak > 2,
    dispose: () => disposeTree(root),
  };
};
