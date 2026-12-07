// Procedural PBR maps: tileable noise turned into colour, roughness/metalness and normal maps on canvases, so surfaces
// get the small imperfections (brush marks, orange peel, scratches, smudges, aggregate) that make metal, paint and
// concrete read as real. Nothing is downloaded. Maps follow three.js conventions: roughness in G, metalness in B.
import * as THREE from 'three';
import { mulberry32, type Rand } from './fracture';

type Field = Float32Array;

/** Tileable value noise with separate cell counts across and down (unequal counts stretch it into streaks). */
function valueNoise(size: number, cx: number, cy: number, rand: Rand): Field {
  const grid = new Float32Array(cx * cy);
  for (let i = 0; i < grid.length; i++) grid[i] = rand();
  const out = new Float32Array(size * size);
  for (let y = 0; y < size; y++) {
    const fy = (y / size) * cy;
    const y0 = Math.floor(fy);
    const ty = fy - y0;
    const sy = ty * ty * (3 - 2 * ty);
    const r0 = (y0 % cy) * cx;
    const r1 = ((y0 + 1) % cy) * cx;
    for (let x = 0; x < size; x++) {
      const fx = (x / size) * cx;
      const x0 = Math.floor(fx);
      const tx = fx - x0;
      const sx = tx * tx * (3 - 2 * tx);
      const c0 = x0 % cx;
      const c1 = (x0 + 1) % cx;
      const a = grid[r0 + c0] + (grid[r0 + c1] - grid[r0 + c0]) * sx;
      const b = grid[r1 + c0] + (grid[r1 + c1] - grid[r1 + c0]) * sx;
      out[y * size + x] = a + (b - a) * sy;
    }
  }
  return out;
}

/** Fractal noise, 0–1. */
function fbm(size: number, cells: number, octaves: number, rand: Rand, stretch = 1): Field {
  const out = new Float32Array(size * size);
  let amp = 0.5;
  let total = 0;
  for (let o = 0; o < octaves; o++) {
    const c = cells << o;
    const n = valueNoise(size, Math.max(1, Math.round(c / stretch)), c, rand);
    for (let i = 0; i < out.length; i++) out[i] += n[i] * amp;
    total += amp;
    amp *= 0.5;
  }
  for (let i = 0; i < out.length; i++) out[i] /= total;
  return out;
}

/** Thin random lines added into a field (scratches). */
function scratches(f: Field, size: number, count: number, rand: Rand, depth: number, maxLen = 0.25) {
  for (let s = 0; s < count; s++) {
    let x = rand() * size;
    let y = rand() * size;
    const a = rand() * Math.PI * 2;
    const len = rand() * maxLen * size;
    const d = depth * (0.4 + rand() * 0.6);
    for (let t = 0; t < len; t++) {
      x += Math.cos(a + Math.sin(t * 0.05) * 0.1);
      y += Math.sin(a + Math.sin(t * 0.05) * 0.1);
      const i = ((Math.floor(y) % size) + size) % size;
      const j = ((Math.floor(x) % size) + size) % size;
      f[i * size + j] += d;
    }
  }
}

function canvasFrom(size: number, px: (i: number) => [number, number, number]): HTMLCanvasElement {
  const c = document.createElement('canvas');
  c.width = c.height = size;
  const g = c.getContext('2d')!;
  const img = g.createImageData(size, size);
  for (let i = 0; i < size * size; i++) {
    const [r, gg, b] = px(i);
    img.data[i * 4] = r;
    img.data[i * 4 + 1] = gg;
    img.data[i * 4 + 2] = b;
    img.data[i * 4 + 3] = 255;
  }
  g.putImageData(img, 0, 0);
  return c;
}

/** Normal map from a height field (wrapping at the edges, so it tiles). */
function normalCanvas(h: Field, size: number, strength: number): HTMLCanvasElement {
  return canvasFrom(size, (i) => {
    const x = i % size;
    const y = (i / size) | 0;
    const l = h[y * size + ((x - 1 + size) % size)];
    const r = h[y * size + ((x + 1) % size)];
    const u = h[((y - 1 + size) % size) * size + x];
    const d = h[((y + 1) % size) * size + x];
    let nx = (l - r) * strength;
    let ny = (d - u) * strength;
    let nz = 1;
    const len = Math.hypot(nx, ny, nz);
    nx /= len;
    ny /= len;
    nz /= len;
    return [(nx * 0.5 + 0.5) * 255, (ny * 0.5 + 0.5) * 255, (nz * 0.5 + 0.5) * 255];
  });
}

const to255 = (v: number) => Math.max(0, Math.min(255, v * 255));

function tex(c: HTMLCanvasElement, srgb: boolean, repeat: [number, number] = [1, 1]): THREE.CanvasTexture {
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = srgb ? THREE.SRGBColorSpace : THREE.NoColorSpace;
  t.wrapS = t.wrapT = THREE.RepeatWrapping;
  t.repeat.set(repeat[0], repeat[1]);
  t.anisotropy = 8;
  return t;
}

export interface PbrSet {
  map?: THREE.Texture;
  roughnessMap: THREE.Texture;
  metalnessMap?: THREE.Texture;
  normalMap: THREE.Texture;
  dispose(): void;
}

function set(map: THREE.Texture | undefined, rm: THREE.Texture, normal: THREE.Texture, metal = false): PbrSet {
  return {
    map,
    roughnessMap: rm,
    metalnessMap: metal ? rm : undefined,
    normalMap: normal,
    dispose() {
      map?.dispose();
      rm.dispose();
      normal.dispose();
    },
  };
}

/** Machined / brushed steel: fine streaks along u, a few smudges and scratches. */
export function brushedSteel(seed: number, repeat: [number, number] = [1, 1]): PbrSet {
  const S = 512;
  const rand = mulberry32(seed);
  const streak = fbm(S, 64, 3, rand, 48);
  const smudge = fbm(S, 4, 4, rand);
  const h = new Float32Array(S * S);
  for (let i = 0; i < h.length; i++) h[i] = streak[i];
  scratches(h, S, 60, rand, 0.35, 0.15);
  const rm = canvasFrom(S, (i) => [255, to255(0.22 + streak[i] * 0.16 + smudge[i] * 0.18 + Math.max(0, h[i] - streak[i]) * 0.5), 255]);
  return set(undefined, tex(rm, false, repeat), tex(normalCanvas(h, S, 1.2), false, repeat), true);
}

/** Polished chrome: almost mirror, with faint wiping marks. */
export function chrome(seed: number, repeat: [number, number] = [1, 1]): PbrSet {
  const S = 256;
  const rand = mulberry32(seed);
  const wipe = fbm(S, 3, 4, rand, 6);
  const h = fbm(S, 32, 2, rand);
  const rm = canvasFrom(S, (i) => [255, to255(0.04 + Math.max(0, wipe[i] - 0.45) * 0.35), 255]);
  return set(undefined, tex(rm, false, repeat), tex(normalCanvas(h, S, 0.15), false, repeat), true);
}

/** Industrial enamel paint: orange-peel texture, colour drift, worn spots and scratches showing bare metal. */
export function paintedMetal(seed: number, color: THREE.Color, repeat: [number, number] = [1, 1]): PbrSet {
  const S = 512;
  const rand = mulberry32(seed);
  const peel = fbm(S, 48, 2, rand);
  const drift = fbm(S, 3, 4, rand);
  const wear = fbm(S, 10, 5, rand);
  const scr = new Float32Array(S * S);
  scratches(scr, S, 30, rand, 1, 0.05);
  const hsl = { h: 0, s: 0, l: 0 };
  color.getHSL(hsl);
  const c = new THREE.Color();
  const bare = (i: number) => Math.min(1, Math.max(0, (wear[i] - 0.8) * 12) + scr[i] * 0.5);
  const map = canvasFrom(S, (i) => {
    const b = bare(i);
    c.setHSL(hsl.h, hsl.s * (0.92 + drift[i] * 0.12), hsl.l * (0.88 + drift[i] * 0.24));
    const g = 0.42 + peel[i] * 0.05;
    return [to255(c.r * (1 - b) + g * b), to255(c.g * (1 - b) + g * b), to255(c.b * (1 - b) + g * b)];
  });
  const rm = canvasFrom(S, (i) => {
    const b = bare(i);
    return [255, to255(0.38 + peel[i] * 0.1 + drift[i] * 0.12 - b * 0.12), to255(b * 0.9)];
  });
  const h = new Float32Array(S * S);
  for (let i = 0; i < h.length; i++) h[i] = peel[i] * 0.35 - bare(i) * 0.6;
  return set(tex(map, true, repeat), tex(rm, false, repeat), tex(normalCanvas(h, S, 2.2), false, repeat), true);
}

/** Polished concrete floor: aggregate specks, stains, roughness variation and pits. */
export function concrete(seed: number, repeat: [number, number]): PbrSet {
  const S = 1024;
  const rand = mulberry32(seed);
  const base = fbm(S, 6, 6, rand);
  const stain = fbm(S, 2, 4, rand);
  const grain = fbm(S, 256, 1, rand);
  const map = canvasFrom(S, (i) => {
    const v = 0.26 + base[i] * 0.12 - Math.max(0, stain[i] - 0.55) * 0.25 + (grain[i] > 0.83 ? 0.08 : grain[i] < 0.12 ? -0.05 : 0);
    return [to255(v * 0.98), to255(v), to255(v * 1.03)];
  });
  const rm = canvasFrom(S, (i) => [255, to255(0.55 + base[i] * 0.25 - Math.max(0, stain[i] - 0.5) * 0.4), 0]);
  const h = new Float32Array(S * S);
  for (let i = 0; i < h.length; i++) h[i] = base[i] * 0.4 + (grain[i] < 0.08 ? -0.6 : 0) + grain[i] * 0.15;
  return set(tex(map, true, repeat), tex(rm, false, repeat), tex(normalCanvas(h, S, 2), false, repeat));
}

/** A soft round sprite for dust and spray particles. */
export function softDot(): THREE.Texture {
  const c = document.createElement('canvas');
  c.width = c.height = 64;
  const g = c.getContext('2d')!;
  const grad = g.createRadialGradient(32, 32, 0, 32, 32, 32);
  grad.addColorStop(0, 'rgba(255,255,255,1)');
  grad.addColorStop(0.35, 'rgba(255,255,255,0.55)');
  grad.addColorStop(1, 'rgba(255,255,255,0)');
  g.fillStyle = grad;
  g.fillRect(0, 0, 64, 64);
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  return t;
}

/** A tangent-space normal map from a grey height canvas drawn by hand (white = raised), for embossing and grooves. */
export function normalFromHeight(c: HTMLCanvasElement, strength: number): THREE.CanvasTexture {
  const S = c.width;
  const px = c.getContext('2d')!.getImageData(0, 0, S, S).data;
  const h = new Float32Array(S * S);
  for (let i = 0; i < h.length; i++) h[i] = px[i * 4] / 255;
  const t = new THREE.CanvasTexture(normalCanvas(h, S, strength));
  t.colorSpace = THREE.NoColorSpace;
  t.anisotropy = 8;
  return t;
}
