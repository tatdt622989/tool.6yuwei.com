// What the buildings are made of, to look at: the shaking table, floors that can break, bars that bend, furniture, cars
// and what stands on the roofs. Everything is in storey units; the stage scales it down to the size of the studio.
import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { brushedSteel, chrome, concrete, paintedMetal, type PbrSet } from '../../lib/studio3d/pbr';
import { mulberry32 } from '../../lib/studio3d/shapes';
import { groundAt, levels, lineX, type Deck, type Plan, type Rock } from './logic';
import { BALL, BAR_W, GROUND, PADS, SLAB, TABLE, deckW, piecesOf, plateEdges, rockEdges, tableW, type Vec } from './physics';
import type { Thing, Top } from './sites';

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

/** Painted once and shared by every table. */
let metals: { steel: PbrSet; paint: PbrSet; yellow: PbrSet; shiny: PbrSet } | null = null;

export function buildTable(plan: Plan): TableRig {
  metals ??= { steel: brushedSteel(5, [2, 1]), paint: paintedMetal(9, new THREE.Color(0x3a4654), [2, 1]), yellow: paintedMetal(12, new THREE.Color(0xe9a411), [1, 1]), shiny: chrome(3) };
  const { steel, paint, yellow, shiny } = metals;
  const dark = std(paint, { metalness: 0.5 });
  const wide = tableW(plan);
  const still = new THREE.Group();
  const moving = new THREE.Group();
  const top = -TABLE.h;

  moving.add(box(wide, TABLE.h, TABLE.d, std(steel, { metalness: 1, color: 0x9aa3ad }), 0, top / 2, 0, 0.025));
  // A yellow warning edge along the front and back, and the bolts along the top.
  for (const z of [1, -1]) moving.add(box(wide + 0.012, 0.07, 0.03, std(yellow, { metalness: 0.2 }), 0, top / 2, z * (TABLE.d / 2), 0.01));
  if (plan.rocks.length) moving.add(...plan.rocks.map((rock) => makeRock(plan, rock)), makeRiver(plan));
  // The fixed bed: two rails, the beams under them, and the ram on the left that does the pushing.
  for (const z of [0.55, -0.55]) {
    still.add(box(wide + 0.5, 0.06, 0.12, std(shiny, { metalness: 1 }), 0, top - 0.05, z, 0.015));
    still.add(box(wide + 0.5, Math.abs(GROUND - top) - 0.08, 0.26, dark, 0, (GROUND + top - 0.08) / 2, z, 0.02));
  }
  const bodyX = -wide / 2 - 0.62;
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
      const to = -wide / 2 + x + 0.02;
      ram.position.x = (from + to) / 2;
      ram.scale.y = to - from;
      moving.position.x = x;
    },
  };
}

/** A cliff in layers of earth, with grass on top. Its front stays flat enough for the bars that stand on it. */
function makeRock(plan: Plan, rock: Rock): THREE.Group {
  const [left, right] = rockEdges(plan, rock);
  const [w, h, d] = [right - left, rock.floor, SLAB.d];
  const g = new THREE.BoxGeometry(w, h, d, Math.round(w * 9), Math.round(h * 9), 10).toNonIndexed();
  const p = g.attributes.position;
  const col = new Float32Array(p.count * 3);
  const wave = (x: number, y: number, z: number) => Math.sin(x * 7 + y * 11 + rock.floor) * 0.5 + Math.sin(y * 17 + z * 9 + x * 3) * 0.3 + Math.sin(z * 19 + x * 13 - y * 5) * 0.2;
  const layers = [0x8a6a4a, 0xa27e57, 0x7a6350, 0x94785c].map((c) => new THREE.Color(c));
  for (let i = 0; i < p.count; i++) {
    const [x, y, z] = [p.getX(i), p.getY(i), p.getZ(i)];
    const n = 0.5 + 0.5 * wave(x, y, z);
    if (Math.abs(x) > w / 2 - 0.001) p.setX(i, x - Math.sign(x) * n * 0.16 * (Math.sign(x) === (rock.from === 0 ? 1 : -1) ? 1 : 0.1));
    if (Math.abs(z) > d / 2 - 0.001) p.setZ(i, z - Math.sign(z) * n * 0.09);
  }
  for (let i = 0; i < p.count; i += 3) {
    const y = (p.getY(i) + p.getY(i + 1) + p.getY(i + 2)) / 3 + 0.05 * wave(p.getX(i), 0, 1);
    const c = layers[Math.abs(Math.floor((y + 3) * 4.2)) % 4];
    for (let k = 0; k < 3; k++) c.toArray(col, (i + k) * 3);
  }
  g.setAttribute('color', new THREE.BufferAttribute(col, 3));
  g.computeVertexNormals();
  const out = new THREE.Group();
  out.position.set((left + right) / 2, h / 2, 0);
  out.add(new THREE.Mesh(g, std(null, { vertexColors: true, roughness: 0.95, flatShading: true })), box(w, 0.07, d - 0.02, std(null, { color: 0x5f9b45, roughness: 0.95 }), 0, h / 2 - 0.034, 0, 0.03));
  return out;
}

/** The water at the bottom of the valley. */
function makeRiver(plan: Plan): THREE.Mesh {
  const [left, right] = [rockEdges(plan, plan.rocks[0])[1], rockEdges(plan, plan.rocks[1])[0]];
  return box(right - left + 0.3, 0.012, TABLE.d - 0.34, std(null, { color: 0x3f8fc0, roughness: 0.12, metalness: 0.1 }), (left + right) / 2, 0.004, 0, 0.004);
}

// ---------- Pads under the feet, and the ball ----------

export interface PadRig {
  group: THREE.Group;
  /** The plates are at `base`, the table at `table`, and the gap between them is `gap` high. */
  set(base: number, table: number, gap: number): void;
}

const SHIMS = 4;
/** A plate on every stretch of ground, on stacks of rubber and steel that lean as the table slides underneath. */
export function buildPads(plan: Plan): PadRig {
  const group = new THREE.Group();
  const plates = new THREE.Group();
  const steel = std(null, { color: 0x2f7fd0, roughness: 0.45, metalness: 0.25 });
  for (const l of levels(plan)) {
    const [left, right] = plateEdges(plan, l);
    plates.add(box(right - left, PADS.plate, SLAB.d + 0.14, steel, (left + right) / 2, l.floor - PADS.plate / 2, 0, 0.012));
  }
  const spots = Array.from({ length: plan.lines }, (_, c) => [0.5, -0.5].map((z) => ({ x: lineX(plan, c), y: groundAt(plan, c), z }))).flat();
  const disc = new THREE.CylinderGeometry(0.13, 0.13, 1, 24);
  const rubber = new THREE.InstancedMesh(disc, std(null, { color: 0x24262a, roughness: 0.85 }), spots.length);
  const shim = new THREE.InstancedMesh(new THREE.CylinderGeometry(0.145, 0.145, 1, 24), std(null, { color: 0xc9d0d6, roughness: 0.35, metalness: 0.7 }), spots.length * SHIMS);
  rubber.frustumCulled = shim.frustumCulled = false;
  group.add(plates, rubber, shim);
  shade(group);
  const m = new THREE.Matrix4();
  return {
    group,
    set(base, table, gap) {
      plates.position.x = base;
      const h = Math.max(0.001, gap - PADS.plate);
      const lean = base - table;
      spots.forEach((s, i) => {
        // Leaning over without getting any lower: every slice moves sideways in proportion to its height.
        rubber.setMatrixAt(i, m.set(1, lean, 0, s.x + table + lean / 2, 0, h, 0, s.y - gap + h / 2, 0, 0, 1, s.z, 0, 0, 0, 1));
        for (let k = 0; k < SHIMS; k++) {
          const t = (k + 1) / (SHIMS + 1);
          shim.setMatrixAt(i * SHIMS + k, m.makeScale(1, h * 0.05, 1).setPosition(s.x + table + lean * t, s.y - gap + h * t, s.z));
        }
      });
      rubber.instanceMatrix.needsUpdate = shim.instanceMatrix.needsUpdate = true;
    },
  };
}

export interface BallRig {
  ball: THREE.Group;
  ropes: THREE.Group;
  /** Strings the ropes from a point under the roof to the ball. */
  hang(from: Vec, to: Vec): void;
}

/** A golden ball of stacked steel plates, like the one at the top of Taipei 101. */
export function buildBall(): BallRig {
  const { r } = BALL;
  const ball = new THREE.Group();
  const gold = std(null, { color: 0xe2a92e, roughness: 0.32, metalness: 0.75 });
  const n = 9;
  for (let i = 0; i < n; i++) {
    const y = ((i + 0.5) / n) * 2 - 1;
    ball.add(rod(r * Math.sqrt(1 - y * y), (2 * r) / n - 0.008, gold, 0, y * r, 0, 36));
  }
  ball.add(rod(r * 0.3, r * 1.96, std(null, { color: 0x8d6414, roughness: 0.5, metalness: 0.6 }), 0, 0, 0, 20));
  const ropes = new THREE.Group();
  const cable = std(null, { color: 0x3b4149, roughness: 0.5, metalness: 0.6 });
  const ends = [-1, 1].flatMap((x) => [-1, 1].map((z) => ({ x: x * r * 0.75, z: z * r * 0.75 })));
  for (const _ of ends) ropes.add(rod(0.011, 1, cable, 0, 0, 0, 8));
  const [a, b, up] = [new THREE.Vector3(), new THREE.Vector3(), new THREE.Vector3(0, 1, 0)];
  return {
    ball: shade(ball),
    ropes: shade(ropes),
    hang(from, to) {
      ends.forEach((e, i) => {
        a.set(from[0] + e.x, from[1], from[2] + e.z);
        b.set(to[0] + e.x, to[1], to[2] + e.z);
        const rope = ropes.children[i];
        rope.position.lerpVectors(a, b, 0.5);
        rope.scale.y = a.distanceTo(b);
        rope.quaternion.setFromUnitVectors(up, a.sub(b).normalize());
      });
    },
  };
}

// ---------- Floors ----------

/** Where the break between two pieces runs, so both sides of it fit together. */
function jag(edge: number, y: number, z: number) {
  return 0.045 * Math.sin(z * 9 + edge * 4) + 0.03 * Math.sin(z * 23 + y * 31 + edge) + 0.02 * Math.sin(y * 60 + z * 41);
}

/** Piece number `i` of a plate that is `w` wide and breaks into `n`. */
function pieceGeometry(w: number, n: number, i: number): THREE.BufferGeometry {
  const pw = w / n;
  const g = new THREE.BoxGeometry(pw, SLAB.h, SLAB.d, 2, 3, 18);
  const p = g.attributes.position;
  for (let k = 0; k < p.count; k++) {
    const x = p.getX(k);
    const edge = x > pw / 2 - 0.001 ? i + 1 : x < -pw / 2 + 0.001 ? i : 0;
    if (edge > 0 && edge < n) p.setX(k, x + jag(edge, p.getY(k), p.getZ(k)));
  }
  // One texture over the whole plate, so no seam shows while it is in one piece.
  const normal = g.attributes.normal;
  const uv = g.attributes.uv;
  for (let k = 0; k < p.count; k++) {
    const x = p.getX(k) + (i - (n - 1) / 2) * pw;
    if (Math.abs(normal.getY(k)) > 0.5) uv.setXY(k, x / 1.6, p.getZ(k) / 1.6);
    else if (Math.abs(normal.getZ(k)) > 0.5) uv.setXY(k, x / 1.6, p.getY(k) / 1.6);
    else uv.setXY(k, p.getZ(k) / 1.6, p.getY(k) / 1.6);
  }
  g.computeVertexNormals();
  return g;
}

/** What lies on a plate, cut along the same break. */
function coverGeometry(w: number, n: number, i: number): THREE.BufferGeometry {
  const pw = w / n;
  const g = new THREE.BoxGeometry(pw, 0.014, SLAB.d - 0.1, 2, 1, 18);
  const p = g.attributes.position;
  const uv = g.attributes.uv;
  for (let k = 0; k < p.count; k++) {
    const x = p.getX(k);
    const right = x > pw / 2 - 0.001;
    const left = x < -pw / 2 + 0.001;
    const edge = right ? i + 1 : left ? i : 0;
    if (edge > 0 && edge < n) p.setX(k, x + jag(edge, SLAB.h / 2, p.getZ(k)));
    else if (right) p.setX(k, x - 0.05);
    else if (left) p.setX(k, x + 0.05);
    uv.setXY(k, (p.getX(k) + i * pw) / 1.2, p.getZ(k) / (SLAB.d - 0.1) + 0.5);
  }
  return g;
}

/** A painted square of floor. */
function floorTexture(paint: (g: CanvasRenderingContext2D, rand: () => number) => void): THREE.CanvasTexture {
  const c = Object.assign(document.createElement('canvas'), { width: 512, height: 512 });
  paint(c.getContext('2d')!, mulberry32(31));
  const t = new THREE.CanvasTexture(c);
  t.wrapS = t.wrapT = THREE.RepeatWrapping;
  t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = 8;
  return t;
}

const speckle = (g: CanvasRenderingContext2D, rand: () => number, n: number, light: string, dark: string, size = 3) => {
  for (let i = 0; i < n; i++) {
    g.fillStyle = rand() < 0.5 ? light : dark;
    g.fillRect(rand() * 512, rand() * 512, 1 + rand() * size, 1 + rand() * size);
  }
};

const FLOORING: Record<Exclude<Deck['look'], 'ring'>, () => THREE.MeshStandardMaterial> = {
  wood: () =>
    std(null, {
      roughness: 0.55,
      map: floorTexture((g, rand) => {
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
      }),
    }),
  office: () => std(null, { color: 0x6f8fae, roughness: 0.95 }),
  stone: () =>
    std(null, {
      roughness: 0.25,
      map: floorTexture((g, rand) => {
        for (let i = 0; i < 16; i++) {
          g.fillStyle = (i + Math.floor(i / 4)) % 2 ? '#efe9dd' : '#d8cdb9';
          g.fillRect((i % 4) * 128, Math.floor(i / 4) * 128, 127, 127);
        }
        speckle(g, rand, 900, 'rgb(255 255 255 / 0.3)', 'rgb(120 100 80 / 0.18)');
      }),
    }),
  roof: () => std(null, { color: 0x4c8a6a, roughness: 0.8 }),
  garden: () =>
    std(null, {
      roughness: 1,
      map: floorTexture((g, rand) => {
        g.fillStyle = '#5f9b45';
        g.fillRect(0, 0, 512, 512);
        speckle(g, rand, 5000, 'rgb(150 205 100 / 0.5)', 'rgb(40 90 30 / 0.5)', 5);
      }),
    }),
  steel: () => std(null, { color: 0xe0a51c, roughness: 0.6, metalness: 0.2 }),
  road: () =>
    std(null, {
      roughness: 0.9,
      map: floorTexture((g, rand) => {
        g.fillStyle = '#4a4e54';
        g.fillRect(0, 0, 512, 512);
        speckle(g, rand, 5000, 'rgb(255 255 255 / 0.1)', 'rgb(0 0 0 / 0.2)');
        g.fillStyle = '#f4f2ea';
        g.fillRect(0, 36, 512, 14);
        g.fillRect(0, 462, 512, 14);
        g.fillStyle = '#ffc93c';
        g.fillRect(60, 249, 250, 14);
      }),
    }),
};

export interface SlabKit {
  /** The pieces of a plate, each centred on itself. */
  make(deck: Deck): THREE.Group[];
}

export function slabKit(): SlabKit {
  const pbr = concrete(23, [1, 1]);
  const body = new THREE.MeshStandardMaterial({ color: 0xcfc8bb, roughness: 0.9, normalMap: pbr.normalMap, normalScale: new THREE.Vector2(0.5, 0.5) });
  const girder = std(null, { color: 0x77828d, roughness: 0.5, metalness: 0.6 });
  const rail = std(null, { color: 0xdfe5ea, roughness: 0.4, metalness: 0.5 });
  const floors = new Map<string, THREE.MeshStandardMaterial>();
  return {
    make: (deck) => {
      const n = piecesOf(deck);
      const w = deckW(deck);
      const pw = w / n;
      const { look } = deck;
      return Array.from({ length: n }, (_, i) => {
        const piece = new THREE.Group();
        if (look === 'ring') {
          // An open frame that ties the legs together.
          for (const z of [1, -1]) piece.add(box(pw, SLAB.h * 0.8, 0.09, girder, 0, 0, z * (SLAB.d / 2 - 0.05), 0.008));
          const end = i === 0 ? -1 : i === n - 1 ? 1 : 0;
          if (end) piece.add(box(0.09, SLAB.h * 0.8, SLAB.d - 0.1, girder, end * (pw / 2 - 0.045), 0, 0, 0.008));
          return shade(piece);
        }
        if (!floors.has(look)) floors.set(look, FLOORING[look]());
        const top = new THREE.Mesh(coverGeometry(w, n, i), floors.get(look));
        top.position.y = SLAB.h / 2 + 0.004;
        piece.add(new THREE.Mesh(pieceGeometry(w, n, i), look === 'steel' ? girder : body), top);
        if (look === 'road') {
          for (const z of [1, -1]) {
            piece.add(box(pw - 0.02, 0.025, 0.02, rail, 0, SLAB.h / 2 + 0.15, z * (SLAB.d / 2 - 0.03), 0.005));
            for (const x of [-0.33, 0, 0.33]) piece.add(box(0.022, 0.15, 0.02, rail, x * pw, SLAB.h / 2 + 0.075, z * (SLAB.d / 2 - 0.03), 0.004));
          }
        }
        return shade(piece);
      });
    },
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

// ---------- Furniture, cars and what stands on the roofs ----------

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
  } else if (th.name === 'desk') {
    g.add(box(w, 0.025, d, m(0xe8dcc4, 0.5), 0, h * 0.12, 0, 0.006));
    for (const x of [1, -1]) g.add(box(0.02, h * 0.6, d * 0.9, m(0x59636d, 0.5, 0.4), x * w * 0.46, bottom + h * 0.3, 0, 0.004));
    g.add(box(w * 0.46, h * 0.36, 0.018, m(0x1a1d22, 0.3, 0.3), 0, h * 0.32, -d * 0.18, 0.005), box(w * 0.06, h * 0.1, 0.02, m(0x3b4149, 0.4, 0.5), 0, h * 0.16, -d * 0.2, 0.003));
    const screen = new THREE.Mesh(new THREE.PlaneGeometry(w * 0.42, h * 0.31), new THREE.MeshBasicMaterial({ color: 0x57b894 }));
    screen.position.set(0, h * 0.32, -d * 0.18 + 0.011);
    g.add(screen, box(w * 0.34, 0.012, d * 0.22, m(0x9aa5b1, 0.5), 0, h * 0.16, d * 0.2, 0.003));
  } else if (th.name === 'statue') {
    const marble = m(0xf3efe6, 0.35);
    g.add(box(w, h * 0.28, d, m(0x6b5d50, 0.5), 0, bottom + h * 0.14, 0, 0.01));
    const pts = [0.3, 0.36, 0.2, 0.13, 0.16, 0.3, 0.34, 0.22, 0.1, 0.12].map((r, i) => new THREE.Vector2(r * w, (i / 9) * h * 0.62));
    const vase = new THREE.Mesh(new THREE.LatheGeometry(new THREE.SplineCurve(pts).getPoints(40), 28), marble);
    (vase.material as THREE.MeshStandardMaterial).side = THREE.DoubleSide;
    vase.position.y = bottom + h * 0.28;
    g.add(vase, rod(w * 0.1, 0.01, marble, 0, bottom + h * 0.89, 0, 20));
  } else if (th.name === 'tree') {
    g.add(box(w * 0.7, h * 0.22, d * 0.7, m(0xb4683f, 0.85), 0, bottom + h * 0.11, 0, 0.01), rod(0.02, h * 0.4, m(0x6f4a2c, 0.9), 0, bottom + h * 0.38, 0, 10));
    for (const [x, y, z, r, c] of [
      [0, 0.28, 0, 0.42, 0x4da256],
      [-0.2, 0.14, 0.08, 0.33, 0x3f9048],
      [0.21, 0.13, -0.05, 0.33, 0x58ad5f],
    ]) {
      const leaf = new THREE.Mesh(new THREE.IcosahedronGeometry(r * w, 2), m(c, 0.9));
      leaf.position.set(x * w, y * h, z * w);
      g.add(leaf);
    }
  } else if (th.name === 'car' || th.name === 'bus' || th.name === 'truck') {
    const glass = m(0x1f2c3a, 0.15, 0.4);
    const tyre = m(0x1b1c1f, 0.8);
    const r = th.name === 'car' ? h * 0.2 : h * 0.15;
    for (const x of th.name === 'truck' ? [-0.36, -0.2, 0.34] : [-0.3, 0.3]) {
      for (const z of [1, -1]) {
        const wheel = rod(r, 0.05, tyre, x * w, bottom + r, z * (d / 2 - 0.026), 20);
        wheel.rotation.x = Math.PI / 2;
        const cap = rod(r * 0.5, 0.054, m(0xc9d0d6, 0.3, 0.8), x * w, bottom + r, z * (d / 2 - 0.026), 14);
        cap.rotation.x = Math.PI / 2;
        g.add(wheel, cap);
      }
    }
    if (th.name === 'car') {
      const paint = m(th.x > 1 ? 0x3d7fd0 : 0xd8362e, 0.25, 0.2);
      g.add(box(w, h * 0.42, d * 0.94, paint, 0, bottom + h * 0.4, 0, 0.035), box(w * 0.54, h * 0.4, d * 0.82, glass, -w * 0.04, bottom + h * 0.74, 0, 0.035), box(w * 0.46, h * 0.06, d * 0.78, paint, -w * 0.04, h * 0.46, 0, 0.012));
      for (const z of [0.3, -0.3]) g.add(box(0.012, h * 0.12, d * 0.18, m(0xfff3c9, 0.2), w / 2, bottom + h * 0.44, z * d, 0.004));
    } else if (th.name === 'bus') {
      g.add(box(w, h * 0.82, d * 0.94, m(0xf2b61f, 0.35, 0.1), 0, bottom + h * 0.55, 0, 0.03), box(w * 1.004, h * 0.07, d * 0.95, m(0x2f7f5b, 0.4), 0, bottom + h * 0.34, 0, 0.01));
      for (const z of [1, -1]) for (let i = 0; i < 6; i++) g.add(box(w * 0.13, h * 0.3, 0.012, glass, (i - 2.5) * w * 0.155, bottom + h * 0.67, z * d * 0.47, 0.005));
      g.add(box(0.012, h * 0.4, d * 0.8, glass, w / 2, bottom + h * 0.66, 0, 0.005));
    } else {
      g.add(box(w * 0.7, h * 0.78, d * 0.96, m(0xeef1f4, 0.5), -w * 0.15, bottom + h * 0.61, 0, 0.012), box(w * 0.7, h * 0.1, d * 0.965, m(0xd8362e, 0.5), -w * 0.15, bottom + h * 0.45, 0, 0.005));
      g.add(box(w * 0.25, h * 0.6, d * 0.9, m(0x2f6fbd, 0.3, 0.1), w * 0.36, bottom + h * 0.46, 0, 0.025), box(0.012, h * 0.24, d * 0.74, glass, w * 0.485, bottom + h * 0.6, 0, 0.005), box(w, h * 0.08, d * 0.5, tyre, 0, bottom + h * 0.2, 0, 0.005));
    }
  } else {
    const wood = m(0xb98350, 0.55);
    g.add(box(w, h * 0.14, d, wood, 0, h * 0.43, 0, 0.012));
    for (const x of [1, -1]) for (const z of [1, -1]) g.add(box(0.026, h * 0.86, 0.026, wood, x * w * 0.43, -h * 0.07, z * d * 0.4, 0.004));
    g.add(box(w * 0.34, 0.012, d * 0.5, m(0xe9edf1, 0.6), -w * 0.12, h * 0.52, 0, 0.003), rod(0.022, 0.05, m(0xd94f45, 0.5), w * 0.25, h * 0.6, 0.02, 14));
  }
  return shade(g);
}

/** The steel water tank every Taiwanese roof has. */
function makeTank({ r, h }: Top): THREE.Group {
  const g = new THREE.Group();
  const steel = std(brushedSteel(41, [2, 1]), { metalness: 1, color: 0xd5dce2, roughness: 0.8 });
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

/** The round tank of a water tower, with a walkway round its waist. */
function makeBall({ r }: Top): THREE.Group {
  const g = new THREE.Group();
  const white = std(null, { color: 0xf1f4f6, roughness: 0.35, metalness: 0.1 });
  const blue = std(null, { color: 0x2c86c9, roughness: 0.35, metalness: 0.1 });
  g.add(new THREE.Mesh(new THREE.SphereGeometry(r, 48, 32), white));
  g.add(new THREE.Mesh(new THREE.SphereGeometry(r * 1.004, 48, 12, 0, Math.PI * 2, Math.PI * 0.4, Math.PI * 0.2), blue));
  g.add(rod(r * 0.14, 0.05, blue, 0, r + 0.01, 0, 24), rod(r * 0.36, r * 0.16, blue, 0, -r * 0.93, 0, 32, r * 0.42));
  return shade(g);
}

/** A red and white aerial. */
function makeMast({ r, h }: Top): THREE.Group {
  const g = new THREE.Group();
  for (let i = 0; i < 5; i++) g.add(rod(r * (0.5 - i * 0.07), h / 5, std(null, { color: i % 2 ? 0xf4f4f2 : 0xd8362e, roughness: 0.4 }), 0, -h / 2 + (i + 0.5) * (h / 5), 0, 12));
  g.add(rod(r, 0.03, std(null, { color: 0x77828d, metalness: 0.8, roughness: 0.5 }), 0, -h / 2 + 0.015, 0, 16));
  return shade(g);
}

export const makeTop = (top: Top) => ({ tank: makeTank, ball: makeBall, mast: makeMast })[top.look](top);
