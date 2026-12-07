import * as THREE from 'three';
import { drawMugPattern, MUG_STYLES } from '../art';
import { shellFracture } from '../fracture';
import { clamp, ITEMS } from '../logic';
import { fragmentOf, makeBrittle, type BrittleLook, type LookArgs } from './brittle';
import { texture, type Make } from './parts';

/** Points on a torus tube between two angles of its sweep, for the convex hull of one handle piece. */
function torusPiece(R: number, r: number, a0: number, a1: number, place: (p: THREE.Vector3) => THREE.Vector3): THREE.Vector3[] {
  const pts: THREE.Vector3[] = [];
  for (let i = 0; i <= 5; i++) {
    const a = a0 + ((a1 - a0) * i) / 5;
    for (let j = 0; j < 10; j++) {
      const b = (j / 10) * Math.PI * 2;
      const p = new THREE.Vector3((R + r * Math.cos(b)) * Math.cos(a), (R + r * Math.cos(b)) * Math.sin(a), r * Math.sin(b));
      pts.push(place(p));
    }
  }
  return pts;
}

function mugLook({ H, rand, v }: LookArgs): BrittleLook {
  // A thick-walled glazed stoneware mug with a loop handle on the right. Copies differ in shape (straight, tapered,
  // short and wide, tall and narrow), handle and glaze.
  const shape = [
    { rb: 0.2, rt: 0.2, h: H, hr: 0.115, ht: 0.026 },
    { rb: 0.165, rt: 0.2, h: H, hr: 0.11, ht: 0.024 },
    { rb: 0.2, rt: 0.2, h: 0.4, hr: 0.092, ht: 0.03 },
    { rb: 0.178, rt: 0.178, h: 0.54, hr: 0.125, ht: 0.022 },
  ][v.k % 4];
  const { rb, rt, hr, ht } = shape;
  const MH = shape.h;
  const base = 0.04;
  const wall = 0.024;
  const rAt = (y: number) => rb + ((rt - rb) * y) / MH;
  const prof = [
    new THREE.Vector2(0, 0.006),
    new THREE.Vector2(rb - 0.03, 0),
    new THREE.Vector2(rb - 0.008, 0.004),
    new THREE.Vector2(rAt(0.02), 0.02),
    new THREE.Vector2(rt, MH - 0.008),
    new THREE.Vector2(rt - wall / 2, MH),
    new THREE.Vector2(rt - wall, MH - 0.008),
    new THREE.Vector2(rAt(base + 0.012) - wall, base + 0.012),
    new THREE.Vector2(rAt(base) - wall - 0.014, base),
    new THREE.Vector2(0, base),
  ];
  const body = new THREE.LatheGeometry(prof, 96);
  // Pattern coordinates: outside from foot to rim, the inside on the plain-glaze strip.
  const buv = body.attributes.uv as THREE.BufferAttribute;
  const bpos = body.attributes.position as THREE.BufferAttribute;
  for (let i = 0; i < buv.count; i++) {
    const j = i % prof.length;
    buv.setY(i, j >= 1 && j <= 5 ? clamp(bpos.getY(i) / MH) * 0.9 : 0.95);
  }
  const handleAt = new THREE.Vector3(rAt(MH * 0.52) - 0.012, MH * 0.52, 0);
  // The handle is the right half of a torus standing in the x/y plane.
  const handle = new THREE.TorusGeometry(hr, ht, 18, 40, Math.PI);
  handle.rotateZ(-Math.PI / 2);
  handle.translate(handleAt.x, handleAt.y, handleAt.z);
  const huv = handle.attributes.uv as THREE.BufferAttribute;
  for (let i = 0; i < huv.count; i++) huv.setXY(i, 0.5, 0.95);
  const place = (p: THREE.Vector3) => p.applyAxisAngle(new THREE.Vector3(0, 0, 1), -Math.PI / 2).add(handleAt);
  const style = MUG_STYLES[v.k % MUG_STYLES.length];
  const map = texture(drawMugPattern(style, 11 + v.k * 97));
  map.wrapS = THREE.RepeatWrapping;
  const mat = new THREE.MeshPhysicalMaterial({ map, roughness: 0.22, clearcoat: 1, clearcoatRoughness: 0.04, sheen: 0 });
  const intact = new THREE.Group();
  intact.add(new THREE.Mesh(body, mat), new THREE.Mesh(handle, mat));
  const frags = shellFracture({ radiusBottom: rb, radiusTop: rt, height: MH, base, wall, around: 10, up: shape.h < 0.45 ? 4 : 5 }, rand);
  const cuts = [0.06, 0.38, 0.62, 0.94].map((t) => t * Math.PI);
  for (let k = 0; k + 1 < cuts.length; k++) frags.push(fragmentOf(torusPiece(hr, ht, cuts[k], cuts[k + 1], place)));
  return {
    intact,
    frags,
    mat,
    textures: [map],
    geos: [body, handle],
    height: MH,
    cylUV: { height: MH, radius: rAt, wall },
    clip: 'mug',
    density: 2.4,
    dust: { count: 200, colors: [0xf2efe8, 0xd9d4ca], glitter: false },
    clear: false,
  };
}

export const make: Make = (ctx, v, at) => makeBrittle(ctx, ITEMS.mug, v, at, 17, mugLook);
