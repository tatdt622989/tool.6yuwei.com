import * as THREE from 'three';
import { BALL_PALETTES, drawBallSwirl } from '../art';
import { voronoiFracture } from '../fracture';
import { ITEMS } from '../logic';
import { makeBrittle, type BrittleLook, type LookArgs } from './brittle';
import { texture, type Make } from './parts';

function ballLook({ H, rand, v }: LookArgs): BrittleLook {
  const r = H / 2;
  const center = new THREE.Vector3(0, r, 0);
  const geo = new THREE.SphereGeometry(r, 96, 64);
  geo.translate(0, r, 0);
  const hull = new THREE.IcosahedronGeometry(r, 5);
  const pts: THREE.Vector3[] = [];
  const seen = new Set<string>();
  const ha = hull.attributes.position as THREE.BufferAttribute;
  for (let i = 0; i < ha.count; i++) {
    const p = new THREE.Vector3().fromBufferAttribute(ha, i).add(center);
    const key = `${p.x.toFixed(4)},${p.y.toFixed(4)},${p.z.toFixed(4)}`;
    if (!seen.has(key)) {
      seen.add(key);
      pts.push(p);
    }
  }
  hull.dispose();
  const swirl = texture(drawBallSwirl(BALL_PALETTES[v.k % BALL_PALETTES.length], 7 + v.k * 13));
  const mat = new THREE.MeshPhysicalMaterial({ map: swirl, roughness: 0.12, clearcoat: 1, clearcoatRoughness: 0.03 });
  return {
    intact: new THREE.Mesh(geo, mat),
    frags: voronoiFracture(pts, 26, rand, { at: new THREE.Vector3(0, H * 0.92, 0), radius: r * 0.3, share: 0.35 }),
    mat,
    textures: [swirl],
    geos: [geo],
    clip: 'ball',
    density: 1.4,
    dust: { count: 260, colors: BALL_PALETTES[v.k % BALL_PALETTES.length].slice(0, 3).map((c) => Number.parseInt(c.slice(1), 16)), glitter: false },
    clear: false,
    sphereUV: center,
  };
}

export const make: Make = (ctx, v, at) => makeBrittle(ctx, ITEMS.ball, v, at, 31, ballLook);
