import * as THREE from 'three';
import { clamp, smoothstep } from '../logic';
import { chill, coldLook, disposeTree, noise3 } from '../parts';
import { fit, sheet, tint } from './shape';
import type { Make } from './thing';

/** Petal rings from the tight bud in the middle to the open ones outside. */
const RINGS = [
  { n: 3, len: 0.026, w: 0.014, open: 0.08, cup: 1.1, r: 0.002 },
  { n: 4, len: 0.032, w: 0.018, open: 0.22, cup: 0.9, r: 0.004 },
  { n: 5, len: 0.038, w: 0.022, open: 0.42, cup: 0.7, r: 0.006 },
  { n: 5, len: 0.043, w: 0.026, open: 0.7, cup: 0.5, r: 0.007 },
  { n: 6, len: 0.046, w: 0.028, open: 1.0, cup: 0.38, r: 0.008 },
  { n: 6, len: 0.044, w: 0.028, open: 1.3, cup: 0.3, r: 0.009 },
];

/** A red rose with a short stem and a leaf, lying on its side. Thin petals freeze in seconds and shatter like glass. */
export const make: Make = (ctx) => {
  const root = new THREE.Group();
  const look = coldLook(0x7a0e1c, 120);
  const petalMat = chill(new THREE.MeshPhysicalMaterial({ vertexColors: true, roughness: 0.55, sheen: 0.7, sheenRoughness: 0.45, sheenColor: new THREE.Color(0xff5a6e), side: THREE.DoubleSide }), look);
  const greenMat = chill(new THREE.MeshPhysicalMaterial({ color: 0x2f6a24, roughness: 0.5, sheen: 0.3, sheenColor: new THREE.Color(0x8fcf6a), side: THREE.DoubleSide }), look);
  const flower = new THREE.Group();
  const head = new THREE.Group();
  flower.add(head);
  const deep = new THREE.Color(0x4e0410);
  const red = new THREE.Color(0xb5112a);
  const tips: { tilt: THREE.Group; open: number; ring: number }[] = [];
  RINGS.forEach((ring, k) => {
    for (let i = 0; i < ring.n; i++) {
      const geo = sheet(
        ring.len,
        (t) => ring.w * Math.pow(Math.sin(Math.PI * (0.12 + 0.88 * Math.min(1, t * 1.05))), 0.6) + 0.0015,
        (t, s, o) => {
          // Cupped round the middle, the edges and tip rolled back a little on the open ones.
          o.y = ring.cup * ring.w * s * s * 0.9 - (k > 1 ? (t * t * t * ring.open * 0.012 + Math.abs(s) ** 3 * t * 0.004 * k) : 0);
          o.y += noise3(s * 3 + i, t * 4, k) * 0.0012;
        },
        18,
        10,
      );
      tint(geo, (_p, uv, c) => c.lerpColors(deep, red, smoothstep(0, 0.7, uv.y)).multiplyScalar(0.9 + 0.12 * uv.y));
      const m = new THREE.Mesh(geo, petalMat);
      m.rotation.x = -Math.PI / 2;
      m.castShadow = m.receiveShadow = true;
      const tilt = new THREE.Group();
      tilt.position.set(0, -0.004 * k, ring.r);
      tilt.rotation.x = ring.open + (ctx.rand() - 0.5) * 0.1;
      tilt.add(m);
      const spin = new THREE.Group();
      spin.rotation.y = (i / ring.n) * Math.PI * 2 + k * 0.7 + (ctx.rand() - 0.5) * 0.3;
      spin.add(tilt);
      head.add(spin);
      tips.push({ tilt, open: tilt.rotation.x, ring: k });
    }
  });
  // Sepals curling down under the head, the stem and one leaf.
  for (let i = 0; i < 5; i++) {
    const m = new THREE.Mesh(
      sheet(0.03, (t) => 0.005 * Math.sin(Math.PI * Math.min(1, t * 1.1 + 0.1)) + 0.0008, (t, _s, o) => {
        o.y = -t * t * 0.012;
      }),
      greenMat,
    );
    m.rotation.x = -Math.PI / 2 - 2.3;
    m.position.set(0, -0.01, 0.004);
    const spin = new THREE.Group();
    spin.rotation.y = (i / 5) * Math.PI * 2 + 0.3;
    spin.add(m);
    head.add(spin);
  }
  const hip = new THREE.Mesh(new THREE.SphereGeometry(0.008, 16, 12), greenMat);
  hip.scale.y = 1.2;
  hip.position.y = -0.012;
  head.add(hip);
  const stemCurve = new THREE.CatmullRomCurve3([new THREE.Vector3(0, -0.012, 0), new THREE.Vector3(0.002, -0.045, 0.002), new THREE.Vector3(-0.002, -0.08, 0), new THREE.Vector3(0.002, -0.11, -0.002)]);
  const stem = new THREE.Mesh(new THREE.TubeGeometry(stemCurve, 24, 0.0032, 10, false), greenMat);
  stem.castShadow = true;
  flower.add(stem);
  const leaf = new THREE.Mesh(
    sheet(0.045, (t) => 0.014 * Math.pow(Math.sin(Math.PI * t), 0.8) * (1 + 0.08 * Math.sin(t * 60)), (t, s, o) => {
      o.y = Math.abs(s) * 0.004 + t * t * 0.01;
    }, 14, 6),
    greenMat,
  );
  leaf.position.set(0.002, -0.055, 0);
  leaf.rotation.set(-0.5, 0.4, -1.0);
  leaf.castShadow = true;
  flower.add(leaf);
  // Lying on its side, the head a little up.
  flower.rotation.z = -Math.PI / 2 + 0.22;
  flower.rotation.y = 0.35;
  root.add(flower);
  const size = fit(flower);

  let wilt = -1;
  return {
    id: 'rose',
    root,
    size,
    look,
    solid: false,
    chip: { flake: true, rough: 0.55, sheen: 0.6 },
    update(_dt, s) {
      // Thawed, the frozen petals go limp and dark.
      const k = s.thaw > 0 ? clamp(1 - s.ice) * clamp(s.thaw * 2.5) : 0;
      if (Math.abs(k - wilt) < 0.01) return;
      wilt = k;
      petalMat.color.setRGB(1 - 0.55 * k, 1 - 0.62 * k, 1 - 0.6 * k);
      petalMat.sheen = 0.7 * (1 - k);
      greenMat.color.setHex(0x2f6a24).lerp(new THREE.Color(0x3b3a1c), k);
      for (const p of tips) p.tilt.rotation.x = p.open + k * (0.15 + 0.12 * p.ring);
    },
    dispose: () => disposeTree(root),
  };
};
