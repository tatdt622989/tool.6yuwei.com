// What the house is made of, to look at: the shaking table, floors that can break into three, bars that bend, joints,
// furniture and the water tank. Everything is in storey units; the stage scales it down to the size of the studio.
import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { brushedSteel, chrome, concrete, paintedMetal, type PbrSet } from '../../lib/studio3d/pbr';
import { mulberry32 } from '../../lib/studio3d/shapes';
import { HOUSE } from './logic';
import { BAR_W, GROUND, SLAB, TABLE, TANK, type Thing, type Vec } from './physics';

const std = (p: PbrSet | null, o: THREE.MeshStandardMaterialParameters = {}) =>
  new THREE.MeshStandardMaterial({ ...(p?.map ? { map: p.map } : {}), ...(p ? { roughnessMap: p.roughnessMap, normalMap: p.normalMap } : {}), ...o });

const shade = <T extends THREE.Object3D>(o: T, cast = true, receive = true): T => {
  o.traverse((m) => {
    m.castShadow = cast;
    m.receiveShadow = receive;
  });
  return o;
};
const box = (w: number, h: number, d: number, mat: THREE.Material, x = 0, y = 0, z = 0, r = 0.02) => {
  const m = new THREE.Mesh(new RoundedBoxGeometry(w, h, d, 2, Math.min(r, w / 2.01, h / 2.01, d / 2.01)), mat);
  m.position.set(x, y, z);
  return m;
};
const rod = (r: number, h: number, mat: THREE.Material, x = 0, y = 0, z = 0, seg = 20, top = r) => {
  const m = new THREE.Mesh(new THREE.CylinderGeometry(top, r, h, seg), mat);
  m.position.set(x, y, z);
  return m;
};

// ---------- The shaking table ----------

export interface TableRig {
  still: THREE.Group;
  moving: THREE.Group;
  /** Table moved sideways by x: stretches the ram. */
  set(x: number): void;
}

export function buildTable(): TableRig {
  const steel = brushedSteel(5, [2, 1]);
  const paint = paintedMetal(9, new THREE.Color(0x3a4654), [2, 1]);
  const yellow = paintedMetal(12, new THREE.Color(0xe9a411), [1, 1]);
  const shiny = chrome(3);
  const dark = std(paint, { metalness: 0.5 });
  const still = new THREE.Group();
  const moving = new THREE.Group();
  const top = -TABLE.h;

  moving.add(box(TABLE.w, TABLE.h, TABLE.d, std(steel, { metalness: 1, color: 0x9aa3ad }), 0, top / 2, 0, 0.025));
  // A yellow warning edge along the front and back, and the bolts along the top.
  for (const z of [1, -1]) moving.add(box(TABLE.w + 0.012, 0.07, 0.03, std(yellow, { metalness: 0.2 }), 0, top / 2, z * (TABLE.d / 2), 0.01));
  // The fixed bed: two rails, the beams under them, and the ram on the left that does the pushing.
  for (const z of [0.55, -0.55]) {
    still.add(box(TABLE.w + 0.5, 0.06, 0.12, std(shiny, { metalness: 1 }), 0, top - 0.05, z, 0.015));
    still.add(box(TABLE.w + 0.5, Math.abs(GROUND - top) - 0.08, 0.26, dark, 0, (GROUND + top - 0.08) / 2, z, 0.02));
  }
  const bodyX = -TABLE.w / 2 - 0.62;
  const y = top / 2 - 0.02;
  still.add(box(0.2, 0.5, 0.5, dark, bodyX - 0.3, GROUND + 0.25, 0, 0.03));
  const barrel = rod(0.13, 0.56, std(yellow, { metalness: 0.25 }), bodyX, y, 0, 28);
  barrel.rotation.z = Math.PI / 2;
  still.add(barrel);
  const ram = rod(0.06, 1, std(shiny, { metalness: 1 }), 0, y, 0, 20);
  ram.rotation.z = Math.PI / 2;
  still.add(ram);
  return {
    still: shade(still),
    moving: shade(moving),
    set(x) {
      const from = bodyX + 0.2;
      const to = -TABLE.w / 2 + x + 0.02;
      ram.position.x = (from + to) / 2;
      ram.scale.y = to - from;
      moving.position.x = x;
    },
  };
}

// ---------- Floors ----------

const BAYS = HOUSE[1] - HOUSE[0];
export const PIECE_W = SLAB.w / BAYS;

/** Where the break between two bays runs, so both sides of it fit together. */
function jag(edge: number, y: number, z: number) {
  return 0.045 * Math.sin(z * 9 + edge * 4) + 0.03 * Math.sin(z * 23 + y * 31 + edge) + 0.02 * Math.sin(y * 60 + z * 41);
}

function pieceGeometry(bay: number): THREE.BufferGeometry {
  const g = new THREE.BoxGeometry(PIECE_W, SLAB.h, SLAB.d, 2, 3, 18);
  const p = g.attributes.position;
  for (let i = 0; i < p.count; i++) {
    const x = p.getX(i);
    const edge = x > PIECE_W / 2 - 0.001 ? bay + 1 : x < -PIECE_W / 2 + 0.001 ? bay : 0;
    if (edge > 0 && edge < BAYS) p.setX(i, x + jag(edge, p.getY(i), p.getZ(i)));
  }
  // One texture over the whole floor, so no seam shows while it is in one piece.
  const n = g.attributes.normal;
  const uv = g.attributes.uv;
  for (let i = 0; i < p.count; i++) {
    const x = p.getX(i) + (bay - (BAYS - 1) / 2) * PIECE_W;
    if (Math.abs(n.getY(i)) > 0.5) uv.setXY(i, x / 1.6, p.getZ(i) / 1.6);
    else if (Math.abs(n.getZ(i)) > 0.5) uv.setXY(i, x / 1.6, p.getY(i) / 1.6);
    else uv.setXY(i, p.getZ(i) / 1.6, p.getY(i) / 1.6);
  }
  g.computeVertexNormals();
  return g;
}

/** Boards (or roof paint) laid on a floor, cut along the same break. */
function coverGeometry(bay: number): THREE.BufferGeometry {
  const g = new THREE.BoxGeometry(PIECE_W, 0.014, SLAB.d - 0.1, 2, 1, 18);
  const p = g.attributes.position;
  const uv = g.attributes.uv;
  for (let i = 0; i < p.count; i++) {
    const x = p.getX(i);
    const right = x > PIECE_W / 2 - 0.001;
    const left = x < -PIECE_W / 2 + 0.001;
    const edge = right ? bay + 1 : left ? bay : 0;
    if (edge > 0 && edge < BAYS) p.setX(i, x + jag(edge, SLAB.h / 2, p.getZ(i)));
    else if (right) p.setX(i, x - 0.05);
    else if (left) p.setX(i, x + 0.05);
    uv.setXY(i, (p.getX(i) + bay * PIECE_W) / 1.2, p.getZ(i) / 1.2);
  }
  return g;
}

function boards(): THREE.CanvasTexture {
  const c = Object.assign(document.createElement('canvas'), { width: 512, height: 512 });
  const g = c.getContext('2d')!;
  const rand = mulberry32(31);
  for (let r = 0; r < 8; r++) {
    let x = -rand() * 200;
    while (x < 512) {
      const w = 170 + rand() * 130;
      g.fillStyle = `hsl(${26 + rand() * 6} ${42 + rand() * 10}% ${44 + rand() * 12}%)`;
      g.fillRect(x, r * 64, w - 2, 62);
      g.strokeStyle = 'rgb(70 38 14 / 0.16)';
      for (let k = 0; k < 7; k++) {
        const y = r * 64 + rand() * 62;
        g.beginPath();
        g.moveTo(x, y);
        g.bezierCurveTo(x + w / 3, y + rand() * 6 - 3, x + w / 1.5, y + rand() * 6 - 3, x + w, y);
        g.stroke();
      }
      x += w;
    }
  }
  const t = new THREE.CanvasTexture(c);
  t.wrapS = t.wrapT = THREE.RepeatWrapping;
  t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = 8;
  return t;
}

export interface SlabKit {
  /** The three pieces of a floor, each centred on itself. */
  make(roof: boolean): THREE.Group[];
}

export function slabKit(): SlabKit {
  const pbr = concrete(23, [1, 1]);
  const body = new THREE.MeshStandardMaterial({ color: 0xcfc8bb, roughness: 0.9, normalMap: pbr.normalMap, normalScale: new THREE.Vector2(0.5, 0.5) });
  const wood = std(null, { map: boards(), roughness: 0.55 });
  const roofing = std(null, { color: 0x4c8a6a, roughness: 0.8 });
  const bodies = Array.from({ length: BAYS }, (_, b) => pieceGeometry(b));
  const covers = Array.from({ length: BAYS }, (_, b) => coverGeometry(b));
  return {
    make: (roof) =>
      bodies.map((g, b) => {
        const piece = new THREE.Group();
        const top = new THREE.Mesh(covers[b], roof ? roofing : wood);
        top.position.y = SLAB.h / 2 + 0.004;
        piece.add(new THREE.Mesh(g, body), top);
        return shade(piece);
      }),
  };
}

// ---------- Bars ----------

const RINGS = 13;
const SIDES = 4;
/** One mesh for every bar that still holds. Each is a square tube along a curve, redrawn every frame. */
export class BarMesh {
  readonly mesh: THREE.Mesh;
  private pos: Float32Array;
  private nor: Float32Array;
  private col: Float32Array;
  private geo = new THREE.BufferGeometry();
  private n = 0;
  /** Vertices and indices in one bar: four flat sides and two caps. */
  private static V = RINGS * SIDES * 2 + 8;
  private static I = (RINGS - 1) * SIDES * 6 + 12;

  constructor(private max: number) {
    const { V, I } = BarMesh;
    this.pos = new Float32Array(max * V * 3);
    this.nor = new Float32Array(max * V * 3);
    this.col = new Float32Array(max * V * 3);
    const idx = new Uint32Array(max * I);
    for (let b = 0; b < max; b++) {
      let k = b * I;
      const v0 = b * V;
      for (let r = 0; r + 1 < RINGS; r++) {
        for (let s = 0; s < SIDES; s++) {
          const a = v0 + (r * SIDES + s) * 2;
          const c = a + SIDES * 2;
          idx.set([a, a + 1, c, a + 1, c + 1, c], k);
          k += 6;
        }
      }
      const cap = v0 + RINGS * SIDES * 2;
      idx.set([cap, cap + 2, cap + 1, cap, cap + 3, cap + 2, cap + 4, cap + 5, cap + 6, cap + 4, cap + 6, cap + 7], k);
    }
    const attr = (a: Float32Array) => new THREE.BufferAttribute(a, 3).setUsage(THREE.DynamicDrawUsage);
    this.geo.setAttribute('position', attr(this.pos));
    this.geo.setAttribute('normal', attr(this.nor));
    this.geo.setAttribute('color', attr(this.col));
    this.geo.setIndex(new THREE.BufferAttribute(idx, 1));
    const mat = new THREE.MeshStandardMaterial({ vertexColors: true, metalness: 0.35, roughness: 0.42 });
    this.mesh = shade(new THREE.Mesh(this.geo, mat));
    this.mesh.frustumCulled = false;
  }

  begin() {
    this.n = 0;
  }

  /** A bar from a to b that leaves a along da and arrives at b along db, bowed out sideways by `bow`. */
  add(a: Vec, b: Vec, da: Vec, db: Vec, bow: number, color: THREE.Color, w = BAR_W) {
    if (this.n >= this.max) return;
    const { pos, nor, col } = this;
    let o = this.n * BarMesh.V * 3;
    const L = Math.hypot(b[0] - a[0], b[1] - a[1], b[2] - a[2]) || 1;
    const cx = (b[0] - a[0]) / L;
    const cy = (b[1] - a[1]) / L;
    const h = w / 2;
    const put = (x: number, y: number, z: number, nx: number, ny: number, nz: number) => {
      pos[o] = x;
      pos[o + 1] = y;
      pos[o + 2] = z;
      nor[o] = nx;
      nor[o + 1] = ny;
      nor[o + 2] = nz;
      col[o] = color.r;
      col[o + 1] = color.g;
      col[o + 2] = color.b;
      o += 3;
    };
    const first: number[][] = [];
    const last: number[][] = [];
    for (let r = 0; r < RINGS; r++) {
      const t = r / (RINGS - 1);
      const t2 = t * t;
      const t3 = t2 * t;
      // Cubic between the two ends, with the end directions as slopes; a buckled bar adds a half wave.
      const h0 = 2 * t3 - 3 * t2 + 1;
      const h1 = t3 - 2 * t2 + t;
      const h2 = -2 * t3 + 3 * t2;
      const h3 = t3 - t2;
      const s = bow * Math.sin(Math.PI * t) ** 2;
      const ds = bow * Math.PI * Math.sin(2 * Math.PI * t);
      const x = h0 * a[0] + h1 * da[0] * L + h2 * b[0] + h3 * db[0] * L - cy * s;
      const y = h0 * a[1] + h1 * da[1] * L + h2 * b[1] + h3 * db[1] * L + cx * s;
      const z = h0 * a[2] + h1 * da[2] * L + h2 * b[2] + h3 * db[2] * L;
      let tx = (6 * t2 - 6 * t) * (a[0] - b[0]) + (3 * t2 - 4 * t + 1) * da[0] * L + (3 * t2 - 2 * t) * db[0] * L - cy * ds;
      let ty = (6 * t2 - 6 * t) * (a[1] - b[1]) + (3 * t2 - 4 * t + 1) * da[1] * L + (3 * t2 - 2 * t) * db[1] * L + cx * ds;
      const l = Math.hypot(tx, ty) || 1;
      tx /= l;
      ty /= l;
      // Corners in order round the bar: n is across it in the picture plane, z towards the viewer.
      const nx = -ty;
      const ny = tx;
      const corners = [
        [x + nx * h, y + ny * h, z + h],
        [x - nx * h, y - ny * h, z + h],
        [x - nx * h, y - ny * h, z - h],
        [x + nx * h, y + ny * h, z - h],
      ];
      const faces = [
        [0, 0, 1],
        [-nx, -ny, 0],
        [0, 0, -1],
        [nx, ny, 0],
      ];
      for (let k = 0; k < SIDES; k++) {
        const p = corners[k];
        const q = corners[(k + 1) % SIDES];
        const f = faces[k];
        put(p[0], p[1], p[2], f[0], f[1], f[2]);
        put(q[0], q[1], q[2], f[0], f[1], f[2]);
      }
      if (r === 0) first.push(...corners);
      if (r === RINGS - 1) last.push(...corners);
    }
    for (const p of first) put(p[0], p[1], p[2], -cx, -cy, 0);
    for (const p of last) put(p[0], p[1], p[2], cx, cy, 0);
    this.n++;
  }

  end() {
    this.geo.setDrawRange(0, this.n * BarMesh.I);
    for (const k of ['position', 'normal', 'color']) {
      const a = this.geo.attributes[k] as THREE.BufferAttribute;
      a.clearUpdateRanges();
      a.addUpdateRange(0, this.n * BarMesh.V * 3);
      a.needsUpdate = true;
    }
  }
}

// ---------- Furniture and the tank ----------

export function makeThing(th: Thing): THREE.Group {
  const [w, h, d] = th.size;
  const g = new THREE.Group();
  const m = (color: number, roughness = 0.7, metalness = 0) => std(null, { color, roughness, metalness });
  const bottom = -h / 2;
  if (th.name === 'sofa') {
    const cloth = m(0xd9603b, 0.95);
    g.add(box(w, h * 0.45, d, cloth, 0, bottom + h * 0.3, 0, 0.04), box(w, h * 0.75, d * 0.28, cloth, 0, bottom + h * 0.62, -d * 0.36, 0.04));
    for (const s of [1, -1]) g.add(box(w * 0.13, h * 0.62, d, cloth, s * w * 0.435, bottom + h * 0.36, 0, 0.04), box(w * 0.36, h * 0.18, d * 0.66, m(0xe8784f, 0.95), s * w * 0.185, bottom + h * 0.58, d * 0.12, 0.03));
  } else if (th.name === 'fridge') {
    const body = m(0xdfe5ea, 0.35, 0.1);
    g.add(box(w, h, d, body, 0, 0, 0, 0.025), box(w * 0.96, 0.008, 0.01, m(0x59636d), 0, h * 0.18, d / 2, 0.002));
    for (const y of [0.27, 0.04]) g.add(box(0.015, h * 0.15, 0.02, m(0x8d99a5, 0.3, 0.9), -w * 0.36, h * y, d / 2 + 0.01, 0.005));
  } else if (th.name === 'counter') {
    g.add(box(w, h * 0.88, d * 0.86, m(0x2f7f86, 0.6), 0, -h * 0.06, 0, 0.015), box(w * 1.0, h * 0.12, d, m(0xf1e6d2, 0.4), 0, h * 0.44, 0, 0.01));
    g.add(box(w * 0.2, h * 0.3, d * 0.4, m(0x333b45, 0.5), w * 0.28, h * 0.62, 0, 0.01));
    for (let i = 0; i < 3; i++) g.add(box(w * 0.26, h * 0.6, 0.012, m(0x27696f, 0.6), (i - 1) * w * 0.31, -h * 0.06, d * 0.43, 0.004));
  } else if (th.name === 'stool') {
    g.add(rod(w * 0.5, h * 0.18, m(0xd43d3d, 0.5), 0, h * 0.41, 0, 20, w * 0.48));
    for (let i = 0; i < 4; i++) {
      const a = (i + 0.5) * (Math.PI / 2);
      g.add(rod(0.01, h * 0.84, m(0xb52f2f, 0.5), Math.cos(a) * w * 0.4, bottom + h * 0.42, Math.sin(a) * w * 0.4, 8));
    }
  } else if (th.name === 'tv') {
    g.add(box(w, h * 0.34, d, m(0x8a5a34, 0.6), 0, bottom + h * 0.17, 0, 0.012), box(w * 0.96, h * 0.58, 0.025, m(0x15181d, 0.2, 0.3), 0, bottom + h * 0.7, 0, 0.008));
    const screen = new THREE.Mesh(new THREE.PlaneGeometry(w * 0.88, h * 0.5), new THREE.MeshBasicMaterial({ color: 0x3f7fc4 }));
    screen.position.set(0, bottom + h * 0.7, 0.014);
    g.add(screen);
  } else if (th.name === 'plant') {
    g.add(rod(w * 0.34, h * 0.32, m(0xc9683c, 0.85), 0, bottom + h * 0.16, 0, 16, w * 0.46));
    const leaf = m(0x3f9a52, 0.8);
    for (let i = 0; i < 7; i++) {
      const a = i * 2.4;
      const l = new THREE.Mesh(new THREE.SphereGeometry(w * 0.3, 10, 8), leaf);
      l.scale.set(0.5, 1.15, 0.5);
      l.position.set(Math.cos(a) * w * 0.24, bottom + h * (0.5 + 0.05 * i), Math.sin(a) * w * 0.24);
      l.rotation.set(Math.sin(a) * 0.5, 0, -Math.cos(a) * 0.5);
      g.add(l);
    }
  } else if (th.name === 'shelf') {
    const wood = m(0x9a6a3e, 0.65);
    for (const s of [1, -1]) g.add(box(0.02, h, d, wood, s * (w / 2 - 0.01), 0, 0, 0.004));
    for (let i = 0; i < 4; i++) g.add(box(w, 0.02, d, wood, 0, bottom + 0.01 + (i * (h - 0.02)) / 3, 0, 0.004));
    g.add(box(w, h, 0.01, m(0x7d5430, 0.7), 0, 0, -d / 2 + 0.005, 0.002));
    const inks = [0xd94f45, 0x3f78c9, 0xe0b23c, 0x4b9c63, 0xede4d3, 0x7c5aa8];
    for (let row = 0; row < 3; row++) {
      for (let i = 0; i < 6; i++) g.add(box(w * 0.1, h * (0.18 + 0.03 * ((i * 7 + row) % 3)), d * 0.7, m(inks[(i * 5 + row * 2) % 6], 0.8), (i - 2.5) * w * 0.14, bottom + 0.02 + (row * (h - 0.02)) / 3 + h * 0.11, 0, 0.003));
    }
  } else if (th.name === 'bed') {
    g.add(box(w, h * 0.45, d, m(0x8a5a34, 0.6), 0, bottom + h * 0.24, 0, 0.012), box(w * 0.96, h * 0.42, d * 0.94, m(0xf4f1ea, 0.95), 0, bottom + h * 0.62, 0, 0.03));
    g.add(box(w * 0.62, h * 0.2, d * 0.97, m(0x4a7fc0, 0.95), w * 0.18, bottom + h * 0.84, 0, 0.03), box(w * 0.2, h * 0.26, d * 0.6, m(0xffffff, 0.95), -w * 0.34, bottom + h * 0.92, 0, 0.03));
    g.add(box(0.03, h * 1.9, d, m(0x7a4d2b, 0.6), -w / 2, bottom + h * 0.95, 0, 0.012));
  } else if (th.name === 'lamp') {
    g.add(rod(w * 0.42, 0.015, m(0x3b4149, 0.4, 0.6), 0, bottom + 0.008), rod(0.009, h * 0.72, m(0x3b4149, 0.4, 0.6), 0, bottom + h * 0.36, 0, 8));
    g.add(rod(w * 0.5, h * 0.3, new THREE.MeshStandardMaterial({ color: 0xffe2a8, emissive: 0xffb45a, emissiveIntensity: 0.9, roughness: 0.9 }), 0, h * 0.34, 0, 20, w * 0.3));
  } else {
    const wood = m(0xb98350, 0.55);
    g.add(box(w, h * 0.14, d, wood, 0, h * 0.43, 0, 0.012));
    for (const x of [1, -1]) for (const z of [1, -1]) g.add(box(0.026, h * 0.86, 0.026, wood, x * w * 0.43, -h * 0.07, z * d * 0.4, 0.004));
    g.add(box(w * 0.34, 0.012, d * 0.5, m(0xe9edf1, 0.6), -w * 0.12, h * 0.52, 0, 0.003), rod(0.022, 0.05, m(0xd94f45, 0.5), w * 0.25, h * 0.6, 0.02, 14));
  }
  return shade(g);
}

/** The steel water tank every Taiwanese roof has. */
export function makeTank(): THREE.Group {
  const g = new THREE.Group();
  const steel = std(brushedSteel(41, [2, 1]), { metalness: 1, color: 0xd5dce2, roughness: 0.8 });
  const { r, h } = TANK;
  const pts: THREE.Vector2[] = [new THREE.Vector2(0, -h / 2 + 0.07)];
  const steps = 40;
  for (let i = 0; i <= steps; i++) {
    const t = i / steps;
    const rib = 0.006 * (Math.abs(((t * 5) % 1) - 0.5) < 0.12 ? 1 : 0);
    pts.push(new THREE.Vector2(r * 0.94 + rib, -h / 2 + 0.07 + t * (h * 0.66)));
  }
  for (let i = 1; i <= 8; i++) {
    const a = (i / 8) * (Math.PI / 2);
    pts.push(new THREE.Vector2(r * 0.94 * Math.cos(a), -h / 2 + 0.07 + h * 0.66 + Math.sin(a) * h * 0.13));
  }
  g.add(new THREE.Mesh(new THREE.LatheGeometry(pts, 40), steel), rod(r * 0.22, 0.03, steel, 0, h / 2 - 0.02, 0, 20));
  for (let i = 0; i < 4; i++) {
    const a = (i + 0.5) * (Math.PI / 2);
    g.add(box(0.03, 0.1, 0.03, std(null, { color: 0x77828d, metalness: 0.8, roughness: 0.5 }), Math.cos(a) * r * 0.7, -h / 2 + 0.05, Math.sin(a) * r * 0.7, 0.004));
  }
  return shade(g);
}
