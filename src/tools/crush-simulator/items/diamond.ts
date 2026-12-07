import * as THREE from 'three';
import { brilliantPoints, voronoiFracture } from '../fracture';
import { gemMesh } from '../gem';
import { ITEMS } from '../logic';
import { makeBrittle, type BrittleLook, type LookArgs } from './brittle';
import type { Make } from './parts';

/** How much red, green and blue a stone swallows on the way through. */
const GEM_TINTS: [number, number, number][] = [
  [0, 0, 0],
  [0.05, 0.25, 1.5],
  [0.05, 0.75, 0.35],
  [0.9, 0.35, 0.05],
];


function diamondLook({ ctx, H, rand, v }: LookArgs): BrittleLook {
  // Diamond. Colourless first, then the faint yellow, pink and blue of fancy-coloured stones.
  const pts = brilliantPoints(H);
  const absorb = new THREE.Vector3(...GEM_TINTS[v.k % GEM_TINTS.length]);
  const gem = gemMesh(pts, absorb, ctx.high);
  const frags = voronoiFracture(pts, 30, rand, { at: new THREE.Vector3(0, H * 0.9, -H * 0.6), radius: H * 0.3, share: 0.4 });
  // Every shard is a little stone of its own, with its own facets to bounce the light around.
  const shards = new Map(frags.map((f) => [f, gemMesh(f.points, absorb, false)]));
  return {
    intact: gem,
    frags,
    mat: gem.material,
    textures: [],
    geos: [gem.geometry],
    piece: (f) => shards.get(f)!,
    extra: [...shards.values()].map((m) => m.material),
    clip: 'gem',
  density: 3.5,
    dust: { count: 420, colors: [0xffffff, 0xaee8ff, 0xffb3f0, 0xfff3a0, 0xb8ffcf], glitter: true },
    clear: false,
  };
}

export const make: Make = (ctx, v, at) => makeBrittle(ctx, ITEMS.diamond, v, at, 29, diamondLook);
