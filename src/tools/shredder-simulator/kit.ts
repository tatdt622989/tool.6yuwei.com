// Small shared pieces for the machine and the things: canvas textures, a clear sheet, freeing what was built, and the
// shapes of the bits that come out under the shafts.
import * as THREE from 'three';
import { mergeVertices } from 'three/addons/utils/BufferGeometryUtils.js';
import { normalFromHeight } from '../../lib/studio3d/pbr';
import type { Rand } from '../../lib/studio3d/shapes';

/** A texture drawn on a canvas. */
export function canvasTexture(w: number, h: number, draw: (g: CanvasRenderingContext2D, w: number, h: number) => void, srgb = true): THREE.CanvasTexture {
  const c = Object.assign(document.createElement('canvas'), { width: w, height: h });
  draw(c.getContext('2d')!, w, h);
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = srgb ? THREE.SRGBColorSpace : THREE.NoColorSpace;
  t.anisotropy = 4;
  return t;
}

/** Frees every geometry, material and texture under a root. */
export function disposeTree(root: THREE.Object3D) {
  const mats = new Set<THREE.Material>();
  root.traverse((o) => {
    if (!(o instanceof THREE.Mesh || o instanceof THREE.Points)) return;
    o.geometry.dispose();
    for (const m of Array.isArray(o.material) ? o.material : [o.material]) mats.add(m);
    if (o instanceof THREE.InstancedMesh) o.dispose();
  });
  for (const m of mats) {
    for (const v of Object.values(m)) if (v instanceof THREE.Texture) v.dispose();
    m.dispose();
  }
}

/**
 * A clear plastic sheet: mostly its reflections, a little tint that thickens at grazing angles, so what is behind it
 * stays easy to see.
 */
export function clearPanel(): THREE.MeshPhysicalMaterial {
  const mat = new THREE.MeshPhysicalMaterial({
    color: 0x000000,
    roughness: 0.08,
    envMapIntensity: 0.55,
    side: THREE.DoubleSide,
    transparent: true,
    depthWrite: false,
    blending: THREE.CustomBlending,
    blendSrc: THREE.OneFactor,
    blendDst: THREE.OneMinusSrcAlphaFactor,
  });
  mat.onBeforeCompile = (sh) => {
    sh.fragmentShader = sh.fragmentShader.replace(
      '#include <opaque_fragment>',
      `float cEdge = pow(1.0 - saturate(abs(dot(normal, normalize(vViewPosition)))), 3.0);
float cA = mix(0.03, 0.3, cEdge);
gl_FragColor = vec4(outgoingLight + vec3(0.55, 0.68, 0.75) * cA * 0.25, cA);`,
    );
  };
  mat.customProgramCacheKey = () => 'shred-clear';
  return mat;
}

/** Smooth noise in space, -1 to 1 (for shaping, not for the run). */
export function noise3(x: number, y: number, z: number): number {
  const hash = (a: number, b: number, c: number) => {
    const h = Math.sin(a * 127.1 + b * 311.7 + c * 74.7) * 43758.5453;
    return h - Math.floor(h);
  };
  const i = Math.floor(x);
  const j = Math.floor(y);
  const k = Math.floor(z);
  const s = (t: number) => t * t * (3 - 2 * t);
  const u = s(x - i);
  const v = s(y - j);
  const w = s(z - k);
  const mix = (a: number, b: number, t: number) => a + (b - a) * t;
  const row = (dj: number, dk: number) => mix(hash(i, j + dj, k + dk), hash(i + 1, j + dj, k + dk), u);
  return mix(mix(row(0, 0), row(1, 0), v), mix(row(0, 1), row(1, 1), v), w) * 2 - 1;
}

// ---------- Shapes of the bits ----------

/** Kinds of bits: lumps, strips torn along the discs, flat shards, small cubes and flat flakes. */
export type BitShape = 'chunk' | 'strip' | 'shard' | 'cube' | 'flake' | 'key' | 'stick';

/** One shape, a few rough variants merged as separate instances later; here just one, made unit-sized. */
export function bitGeometry(shape: BitShape, rand: Rand): THREE.BufferGeometry {
  let g: THREE.BufferGeometry;
  if (shape === 'chunk') {
    // A lumpy stone: an icosahedron pushed in and out.
    const raw = new THREE.IcosahedronGeometry(0.5, 1);
    raw.deleteAttribute('normal');
    raw.deleteAttribute('uv');
    g = mergeVertices(raw);
    raw.dispose();
    const p = g.attributes.position as THREE.BufferAttribute;
    const sx = 0.75 + rand() * 0.5;
    const sy = 0.6 + rand() * 0.3;
    for (let i = 0; i < p.count; i++) {
      const k = 0.78 + 0.4 * rand();
      p.setXYZ(i, p.getX(i) * k * sx, p.getY(i) * k * sy, p.getZ(i) * k);
    }
    g = g.toNonIndexed();
  } else if (shape === 'strip') {
    // Torn off between two discs: long, thin and curled.
    g = new THREE.BoxGeometry(0.28, 0.06, 1, 1, 1, 6);
    const p = g.attributes.position as THREE.BufferAttribute;
    const curl = 0.8 + rand() * 1.4;
    for (let i = 0; i < p.count; i++) {
      const z = p.getZ(i);
      const a = z * curl;
      const r = 1 / curl;
      p.setXYZ(i, p.getX(i) * (1 - 0.3 * Math.abs(z)), (r - p.getY(i)) * (1 - Math.cos(a)) * 0.9 + p.getY(i), Math.sin(a) * (r - p.getY(i)));
    }
  } else if (shape === 'shard') {
    // A flat broken piece with three to five corners.
    const n = 3 + Math.floor(rand() * 3);
    const s = new THREE.Shape();
    for (let i = 0; i < n; i++) {
      const a = (i / n) * Math.PI * 2 + rand() * 0.6;
      const r = 0.35 + rand() * 0.25;
      if (i === 0) s.moveTo(Math.cos(a) * r, Math.sin(a) * r);
      else s.lineTo(Math.cos(a) * r, Math.sin(a) * r);
    }
    g = new THREE.ExtrudeGeometry(s, { depth: 0.06, bevelEnabled: false });
    g.translate(0, 0, -0.03);
    g.rotateX(Math.PI / 2);
    // Long and curved like a piece of a bottle's wall, with its corners off the flat, so its faces catch the light
    // at different angles.
    const p = g.attributes.position as THREE.BufferAttribute;
    const long = 1.2 + rand() * 0.5;
    const bend = 0.5 + rand() * 0.6;
    const lift = Array.from({ length: n }, () => (rand() - 0.5) * 0.14);
    for (let i = 0; i < p.count; i++) {
      const x = p.getX(i) * long;
      const z = p.getZ(i);
      const a = Math.atan2(z, x);
      const corner = Math.round((((a / (Math.PI * 2)) % 1) + 1) % 1 * n) % n;
      p.setXYZ(i, x, p.getY(i) + x * x * bend * 0.5 + lift[corner], z);
    }
    g = g.index ? g.toNonIndexed() : g;
  } else if (shape === 'cube') {
    g = new THREE.BoxGeometry(0.8 + rand() * 0.3, 0.7 + rand() * 0.3, 0.8 + rand() * 0.3);
  } else if (shape === 'flake') {
    g = new THREE.BoxGeometry(1, 0.025, 0.55 + rand() * 0.4, 3, 1, 2);
    const p = g.attributes.position as THREE.BufferAttribute;
    const bend = (rand() - 0.5) * 0.5;
    for (let i = 0; i < p.count; i++) p.setY(i, p.getY(i) + p.getX(i) * p.getX(i) * bend);
  } else if (shape === 'key') {
    // A keycap: a short tapered box.
    g = new THREE.CylinderGeometry(0.36, 0.5, 0.55, 4, 1);
    g.rotateY(Math.PI / 4);
  } else {
    g = new THREE.CylinderGeometry(0.12, 0.12, 1, 6);
    g.rotateZ(Math.PI / 2);
  }
  g.computeVertexNormals();
  return g;
}

/** A bump map drawn in grey on a square canvas (white is high), as a normal map. */
export function bumpTexture(size: number, strength: number, draw: (g: CanvasRenderingContext2D, s: number) => void, repeat: [number, number] = [1, 1]): THREE.CanvasTexture {
  const c = Object.assign(document.createElement('canvas'), { width: size, height: size });
  const g = c.getContext('2d')!;
  g.fillStyle = '#808080';
  g.fillRect(0, 0, size, size);
  draw(g, size);
  const t = normalFromHeight(c, strength);
  t.wrapS = t.wrapT = THREE.RepeatWrapping;
  t.repeat.set(...repeat);
  return t;
}
