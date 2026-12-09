import * as THREE from 'three';
import { clamp, smoothstep } from '../logic';
import { chill, coldLook, disposeTree, noise3 } from '../parts';
import { fit, sheet, tint } from './shape';
import type { Make } from './thing';

/** Two crisp lettuce leaves with ruffled edges. A fraction of a millimetre thick, they freeze in seconds into thin glass. */
export const make: Make = (ctx) => {
  const root = new THREE.Group();
  const look = coldLook(0xc9e3a2, 160);
  const mat = chill(new THREE.MeshPhysicalMaterial({ vertexColors: true, roughness: 0.4, clearcoat: 0.3, clearcoatRoughness: 0.4, sheen: 0.3, sheenColor: new THREE.Color(0xd8f5a8), side: THREE.DoubleSide }), look);
  const inner = new THREE.Group();
  const leaves: { geo: THREE.BufferGeometry; base: Float32Array; flat: Float32Array }[] = [];
  const pale = new THREE.Color(0xe9f2c6);
  const mid = new THREE.Color(0x78bd34);
  const edge = new THREE.Color(0x3c8a1a);
  [
    { len: 0.2, w: 0.085, rot: 0, x: 0, ph: 0 },
    { len: 0.17, w: 0.075, rot: 0.55, x: 0.035, ph: 2 },
  ].forEach((l) => {
    const width = (t: number) => l.w * Math.pow(Math.sin(Math.PI * (0.08 + 0.92 * t)), 0.55) + 0.006;
    const shape = (ruffle: number) => (t: number, s: number, o: THREE.Vector3) => {
      // Cupped, the rib arching, and the edges frilled.
      const e = Math.abs(s) ** 3;
      o.y = 0.035 * s * s + 0.02 * Math.sin(Math.PI * t) + ruffle * e * 0.009 * Math.sin(t * 24 + l.ph) + ruffle * e * 0.006 * noise3(t * 7, s * 2, l.ph);
      o.x += ruffle * e * 0.003 * Math.sin(t * 17 + l.ph);
    };
    const geo = sheet(l.len, width, shape(1), ctx.high ? 48 : 34, ctx.high ? 26 : 18);
    const base = Float32Array.from(geo.attributes.position.array);
    const flat = Float32Array.from(sheet(l.len, width, (t, s, o) => {
      shape(0.25)(t, s, o);
      o.y *= 0.55;
    }, ctx.high ? 48 : 34, ctx.high ? 26 : 18).attributes.position.array);
    tint(geo, (_p, uv, c) => {
      const s = Math.abs(uv.x - 0.5) * 2;
      c.lerpColors(pale, mid, smoothstep(0.04, 0.3, s)).lerp(edge, smoothstep(0.55, 1, s) * 0.8);
      if (s < 0.06) c.copy(pale);
      c.lerp(pale, smoothstep(0.25, 0, uv.y) * 0.6);
    });
    const m = new THREE.Mesh(geo, mat);
    m.position.set(l.x, 0, 0);
    m.rotation.y = l.rot;
    m.castShadow = m.receiveShadow = true;
    inner.add(m);
    leaves.push({ geo, base, flat });
  });
  root.add(inner);
  const size = fit(inner);
  let limp = -1;
  return {
    id: 'lettuce',
    root,
    size,
    look,
    solid: false,
    chip: { flake: true, rough: 0.4, clearcoat: 0.3 },
    update(_dt, s) {
      // Thawed, the leaves go limp, flat and dark.
      const k = s.thaw > 0 ? clamp(s.thaw * 3) * clamp(1 - s.ice) : 0;
      if (Math.abs(k - limp) < 0.01) return;
      limp = k;
      for (const l of leaves) {
        const p = l.geo.attributes.position as THREE.BufferAttribute;
        for (let i = 0; i < p.array.length; i++) (p.array as Float32Array)[i] = l.base[i] + (l.flat[i] - l.base[i]) * k;
        p.needsUpdate = true;
        l.geo.computeVertexNormals();
      }
      mat.color.setRGB(1 - 0.45 * k, 1 - 0.35 * k, 1 - 0.5 * k);
    },
    dispose: () => disposeTree(root),
  };
};
