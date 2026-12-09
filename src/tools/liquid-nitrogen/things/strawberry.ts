import * as THREE from 'three';
import { clamp, smoothstep } from '../logic';
import { chill, coldLook, disposeTree, noise3 } from '../parts';
import { Skin, fit, sheet } from './shape';
import type { Make } from './thing';

const R = 0.017;

/** A big ripe strawberry with its green cap, on its side. */
export const make: Make = (ctx) => {
  const root = new THREE.Group();
  const look = coldLook(0xf5b8b4, 110);
  const mat = chill(new THREE.MeshPhysicalMaterial({ vertexColors: true, roughness: 0.32, clearcoat: 0.6, clearcoatRoughness: 0.2 }), look);
  const skin = new Skin(ctx.high ? 5 : 4, mat);
  // Seeds on a spiral, each in a small pit.
  const seeds: THREE.Vector3[] = [];
  const N = 110;
  for (let i = 0; i < N; i++) {
    const y = 1 - ((i + 0.5) / N) * 1.85;
    const rr = Math.sqrt(Math.max(0, 1 - y * y));
    const a = i * 2.39996;
    seeds.push(new THREE.Vector3(Math.cos(a) * rr, y, Math.sin(a) * rr));
  }
  const near = skin.map((x, y, z) => {
    let best = 9;
    for (const s of seeds) best = Math.min(best, (x - s.x) ** 2 + (y - s.y) ** 2 + (z - s.z) ** 2);
    return best;
  });
  /** Broad shoulders, a pointed tip and a flattish top. */
  const shapeAt = (x: number, y: number, z: number, out: THREE.Vector3, pit = 1) => {
    const f = 0.4 + 0.6 * Math.sqrt(smoothstep(-1.25, 0.3, y));
    const r = R * pit * (1 + 0.03 * noise3(x * 3, y * 3, z * 3));
    return out.set(x * r * f, (y > 0 ? y * 0.5 : y * 1.18) * r, z * r * f);
  };
  skin.shape((x, y, z, out, i) => shapeAt(x, y, z, out, near[i] < 0.004 ? 0.975 : 1));
  const red = new THREE.Color(0xc80f1c);
  const pale = new THREE.Color(0xf05a52);
  const seed = new THREE.Color(0xe0b84a);
  skin.paint((x, y, z, c, i) => {
    c.lerpColors(red, pale, smoothstep(0.55, 0.95, y) * 0.6).multiplyScalar(0.9 + 0.12 * noise3(x * 5, y * 5, z * 5));
    if (near[i] < 0.004) c.multiplyScalar(0.8);
  });
  const inner = new THREE.Group();
  inner.add(skin.mesh);
  // The seeds: small yellow grains sitting in their pits.
  const seedMesh = new THREE.InstancedMesh(new THREE.SphereGeometry(1, 8, 6), chill(new THREE.MeshStandardMaterial({ color: seed, roughness: 0.5 }), look), seeds.length);
  const m4 = new THREE.Matrix4();
  const q = new THREE.Quaternion();
  const at = new THREE.Vector3();
  seeds.forEach((d, i) => {
    shapeAt(d.x, d.y, d.z, at, 0.975);
    q.setFromUnitVectors(new THREE.Vector3(0, 1, 0), d);
    m4.compose(at, q, new THREE.Vector3(R * 0.03, R * 0.042, R * 0.03));
    seedMesh.setMatrixAt(i, m4);
  });
  skin.mesh.add(seedMesh);
  const green = chill(new THREE.MeshPhysicalMaterial({ color: 0x3f7f24, roughness: 0.5, sheen: 0.4, sheenColor: new THREE.Color(0x9fdc6a), side: THREE.DoubleSide }), look);
  const cap = new THREE.Group();
  cap.position.y = R * 0.46;
  for (let i = 0; i < 9; i++) {
    const m = new THREE.Mesh(
      sheet(R * (0.75 + ctx.rand() * 0.25), (t) => R * 0.26 * Math.sin(Math.PI * Math.min(1, t * 1.1 + 0.05)) + 0.0006, (t, s, o) => {
        o.y = -t * t * R * 0.28 + s * s * R * 0.05 + t * R * 0.05;
      }),
      green,
    );
    m.rotation.y = (i / 9) * Math.PI * 2 + ctx.rand() * 0.2;
    m.castShadow = true;
    cap.add(m);
  }
  const stem = new THREE.Mesh(new THREE.CylinderGeometry(0.0016, 0.0022, R * 0.8, 8), green);
  stem.position.y = R * 0.4;
  stem.rotation.z = 0.3;
  cap.add(stem);
  inner.add(cap);
  // On its side, cap to the left, tip to the right and a little towards the front.
  inner.rotation.z = Math.PI / 2 - 0.3;
  inner.rotation.y = 0.55;
  root.add(inner);
  const size = fit(inner);
  return {
    id: 'strawberry',
    root,
    size,
    look,
    solid: true,
    chip: { flake: false, rough: 0.4, clearcoat: 0.4 },
    juice: 0xb5101c,
    update(_dt, s) {
      const k = s.thaw > 0 ? clamp(s.thaw * 3) * clamp(1 - s.ice) : 0;
      mat.color.setRGB(1 - 0.3 * k, 1 - 0.38 * k, 1 - 0.38 * k);
    },
    dispose: () => disposeTree(root),
  };
};
