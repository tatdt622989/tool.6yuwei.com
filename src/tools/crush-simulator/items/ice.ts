import * as THREE from 'three';
import { mergeVertices } from 'three/addons/utils/BufferGeometryUtils.js';
import { mulberry32, voronoiFracture, type Rand } from '../fracture';
import { clamp, ITEMS } from '../logic';
import { makeBrittle, type BrittleLook, type LookArgs } from './brittle';
import type { Make } from './parts';

/** Smooth value noise in -1..1. */
function noise3(x: number, y: number, z: number): number {
  const h = (i: number, j: number, k: number) => {
    const v = Math.sin(i * 127.1 + j * 311.7 + k * 74.7) * 43758.5453;
    return (v - Math.floor(v)) * 2 - 1;
  };
  const xi = Math.floor(x);
  const yi = Math.floor(y);
  const zi = Math.floor(z);
  const f = (t: number) => t * t * (3 - 2 * t);
  const u = f(x - xi);
  const v = f(y - yi);
  const w = f(z - zi);
  const l = (a: number, b: number, t: number) => a + (b - a) * t;
  const plane = (k: number) => l(l(h(xi, yi, k), h(xi + 1, yi, k), u), l(h(xi, yi + 1, k), h(xi + 1, yi + 1, k), u), v);
  return l(plane(zi), plane(zi + 1), w);
}

/** The outside of a freezer ice cube, `n` cells along each edge, standing on y = 0 and `height` tall. */
function iceBody(size: number, height: number, seed: number, n: number): THREE.BufferGeometry {
  const box = new THREE.BoxGeometry(2, 2, 2, n, n, n);
  box.deleteAttribute('normal');
  box.deleteAttribute('uv');
  const geo = mergeVertices(box);
  box.dispose();
  const pos = geo.attributes.position as THREE.BufferAttribute;
  const v = new THREE.Vector3();
  const inner = new THREE.Vector3();
  const out = new THREE.Vector3();
  for (let i = 0; i < pos.count; i++) {
    v.fromBufferAttribute(pos, i);
    // Some edges melt rounder than others.
    const r = 0.2 + 0.16 * (noise3(v.x * 1.4 + seed, v.y * 1.4, v.z * 1.4) * 0.5 + 0.5);
    inner.set(clamp(v.x, -1 + r, 1 - r), clamp(v.y, -1 + r, 1 - r), clamp(v.z, -1 + r, 1 - r));
    out.subVectors(v, inner).normalize();
    const p = inner.addScaledVector(out, r);
    // Broad waves on the faces, then fine melt ripples.
    const wave =
      0.05 * noise3(p.x * 1.7 + seed, p.y * 1.7 - seed, p.z * 1.7) +
      0.016 * noise3(p.x * 5 - seed, p.y * 5, p.z * 5 + seed) +
      0.006 * noise3(p.x * 14, p.y * 14 + seed, p.z * 14);
    p.addScaledVector(out, wave);
    // The dip in the top face.
    if (out.y > 0) p.y -= 0.1 * out.y * out.y * Math.max(0, 1 - (p.x * p.x + p.z * p.z) / 0.75);
    // Tray cubes are a little wider at the top.
    const t = (p.y + 1) / 2;
    p.x *= 0.91 + 0.1 * t;
    p.z *= 0.91 + 0.1 * t;
    pos.setXYZ(i, p.x, p.y, p.z);
  }
  geo.computeBoundingBox();
  const b = geo.boundingBox!;
  geo.translate(-(b.min.x + b.max.x) / 2, -b.min.y, -(b.min.z + b.max.z) / 2);
  geo.scale((size * 1.04) / (b.max.x - b.min.x), height / (b.max.y - b.min.y), (size * 0.95) / (b.max.z - b.min.z));
  geo.computeVertexNormals();
  return geo;
}

/** What is frozen inside: a cloudy white core of air pushed to the middle, streaks of bubbles and a couple of
 * internal cracks. Drawn opaque with dithered (hashed) alpha so it shows through the ice's refraction. */
function iceInside(size: number, height: number, rand: Rand) {
  const group = new THREE.Group();
  const geos: THREE.BufferGeometry[] = [];
  const mats: THREE.Material[] = [];
  const cy = height * 0.44;
  // Cloudy core: nested lumpy shells, densest in the middle.
  for (const [r, o] of [
    [0.13, 0.55],
    [0.19, 0.28],
    [0.25, 0.12],
  ] as const) {
    const g = new THREE.IcosahedronGeometry(size * r, 3);
    const p = g.attributes.position as THREE.BufferAttribute;
    const off = rand() * 10;
    for (let i = 0; i < p.count; i++) {
      const x = p.getX(i);
      const y = p.getY(i);
      const z = p.getZ(i);
      const k = 1 + 0.35 * noise3(x * 14 + off, y * 14, z * 14 - off);
      p.setXYZ(i, x * k * 1.15, y * k * 0.85, z * k);
    }
    g.computeVertexNormals();
    g.translate(0, cy, 0);
    const m = new THREE.MeshStandardMaterial({ color: 0xf6fbff, roughness: 1, opacity: o, alphaHash: true });
    group.add(new THREE.Mesh(g, m));
    geos.push(g);
    mats.push(m);
  }
  // Bubbles in streaks running out from the core, smaller towards the faces.
  const bubbleGeo = new THREE.SphereGeometry(1, 8, 6);
  const bubbleMat = new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.25, opacity: 0.85, alphaHash: true });
  const list: THREE.Matrix4[] = [];
  const m4 = new THREE.Matrix4();
  for (let s = 0; s < 16; s++) {
    const a = rand() * Math.PI * 2;
    const e = (rand() - 0.5) * 1.2;
    const dir = new THREE.Vector3(Math.cos(a) * Math.cos(e), Math.sin(e), Math.sin(a) * Math.cos(e));
    const count = 5 + Math.floor(rand() * 8);
    for (let i = 0; i < count; i++) {
      const t = 0.08 + (i / count) * 0.28 + rand() * 0.02;
      const r = size * (0.009 - t * 0.014) * (0.6 + rand() * 0.6);
      m4.makeScale(r, r, r).setPosition(dir.x * t * size, cy + dir.y * t * size * 0.8, dir.z * t * size);
      list.push(m4.clone());
    }
  }
  for (let i = 0; i < 40; i++) {
    const r = size * (0.002 + rand() * 0.004);
    m4.makeScale(r, r, r).setPosition((rand() - 0.5) * size * 0.4, cy + (rand() - 0.5) * size * 0.35, (rand() - 0.5) * size * 0.4);
    list.push(m4.clone());
  }
  const bubbles = new THREE.InstancedMesh(bubbleGeo, bubbleMat, list.length);
  list.forEach((m, i) => bubbles.setMatrixAt(i, m));
  group.add(bubbles);
  geos.push(bubbleGeo);
  mats.push(bubbleMat);
  // Two internal cracks: thin irregular sheets that catch the light.
  const crackMat = new THREE.MeshStandardMaterial({
    color: 0xeaf6ff,
    roughness: 0.08,
    metalness: 0.2,
    envMapIntensity: 2,
    opacity: 0.45,
    alphaHash: true,
    side: THREE.DoubleSide,
  });
  mats.push(crackMat);
  for (let c = 0; c < 2; c++) {
    const shape = new THREE.Shape();
    const sides = 9;
    const rad = size * (0.12 + rand() * 0.06);
    for (let i = 0; i < sides; i++) {
      const a = (i / sides) * Math.PI * 2;
      const r = rad * (0.55 + rand() * 0.6);
      if (i === 0) shape.moveTo(Math.cos(a) * r, Math.sin(a) * r);
      else shape.lineTo(Math.cos(a) * r, Math.sin(a) * r);
    }
    const g = new THREE.ShapeGeometry(shape);
    const mesh = new THREE.Mesh(g, crackMat);
    mesh.rotation.set(rand() * Math.PI, rand() * Math.PI, rand() * Math.PI);
    mesh.position.set((rand() - 0.5) * size * 0.25, cy + (rand() - 0.3) * size * 0.25, (rand() - 0.5) * size * 0.25);
    group.add(mesh);
    geos.push(g);
  }
  return { group, geos, mats };
}

function iceLook({ H, rand, v }: LookArgs): BrittleLook {
  const s = H;
  // Freezer ice is never a neat cube: melted, uneven edges, wavy faces, a dip on top where it froze last, slightly
  // wider at the top like the tray, and turned a little on the plate.
  const turn = 0.32;
  const seed = 3.7 + v.k * 13.1;
  const geo = iceBody(s, H, seed, 30);
  geo.rotateY(turn);
  const hullGeo = iceBody(s, H, seed, 7);
  hullGeo.rotateY(turn);
  const pts: THREE.Vector3[] = [];
  const pa = hullGeo.attributes.position as THREE.BufferAttribute;
  for (let i = 0; i < pa.count; i++) pts.push(new THREE.Vector3().fromBufferAttribute(pa, i));
  hullGeo.dispose();
  // Mostly clear with a faint cold tint; wet and glossy on the surface.
  const mat = new THREE.MeshPhysicalMaterial({
    color: 0xffffff,
    transmission: 1,
    roughness: 0.07,
    thickness: 0.32,
    ior: 1.31,
    attenuationColor: new THREE.Color(0xd2ecff),
    attenuationDistance: 0.9,
    specularIntensity: 1,
    clearcoat: 0.6,
    clearcoatRoughness: 0.1,
    envMapIntensity: 1.3,
  });
  const inside = iceInside(s, H, mulberry32(77 + v.k * 31));
  inside.group.rotation.y = turn;
  const intact = new THREE.Group();
  intact.add(new THREE.Mesh(geo, mat), inside.group);
  // Broken ice is full of tiny cracks that scatter light, so the pieces turn frosty white, and the ones from the
  // cloudy middle are almost opaque, like crushed ice or snow.
  const frost = new THREE.MeshPhysicalMaterial({
    color: 0xffffff,
    transmission: 0.72,
    roughness: 0.1,
    thickness: 0.18,
    ior: 1.31,
    attenuationColor: new THREE.Color(0xe2f1ff),
    attenuationDistance: 0.3,
    specularIntensity: 1,
    clearcoat: 1,
    clearcoatRoughness: 0.04,
    sheen: 0.6,
    sheenColor: new THREE.Color(0xffffff),
    sheenRoughness: 0.5,
    envMapIntensity: 1.6,
  });
  const snow = new THREE.MeshPhysicalMaterial({
    color: 0xfdfeff,
    transmission: 0.35,
    roughness: 0.22,
    thickness: 0.1,
    ior: 1.31,
    attenuationColor: new THREE.Color(0xf2f9ff),
    attenuationDistance: 0.2,
    clearcoat: 1,
    clearcoatRoughness: 0.08,
    sheen: 1,
    sheenColor: new THREE.Color(0xffffff),
    sheenRoughness: 0.4,
    envMapIntensity: 1.5,
  });
  const core = new THREE.Vector3(0, H * 0.44, 0);
  return {
    intact,
    // More, smaller pieces than glass: ice crumbles.
    frags: voronoiFracture(pts, 38, rand, { at: new THREE.Vector3(0, s * 0.9, 0), radius: s * 0.3, share: 0.5 }),
    mat,
    textures: [],
    geos: [geo, ...inside.geos],
    extra: [...inside.mats, frost, snow],
    clip: 'ice',
    density: 0.92,
    dust: { count: 700, colors: [0xffffff, 0xeef8ff, 0xd8efff], glitter: true },
    clear: true,
    broken: (f) => (f.center.distanceTo(core) < s * 0.24 ? snow : frost),
    granules: { count: 220, mat: snow, size: 0.034 },
  };
}

export const make: Make = (ctx, v, at) => makeBrittle(ctx, ITEMS.ice, v, at, 23, iceLook);
