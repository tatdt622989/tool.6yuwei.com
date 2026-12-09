// The shredder: a yellow cutting box on a stand, two shafts of hooked cutter discs turning towards each other inside it,
// combs that keep the gaps clean, a hopper on top with a clear front so the cutters can be seen, the gearbox and motor on
// the right, a small control box with lamps, and a steel bin under it all. Only the look lives here.
import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { brushedSteel, paintedMetal, type PbrSet } from '../../lib/studio3d/pbr';
import { CHAMBER, DISC_R, HOOK_R, HOOKS, NIP_Y, SHAFT_Z } from './logic';
import { canvasTexture, clearPanel, disposeTree } from './kit';

/** Studio floor. */
export const FLOOR_Y = 0;
/** Bottom and top of the cutting box, top of the hopper and how far its top opening reaches. */
export const BOX = { bottom: 0.98, top: 1.98 };
export const HOPPER = { top: 2.74, x: 1.38, z: 1.04 };
/** Inside of the bin under the machine: x and z half sizes, floor and rim height. */
export const BIN = { x: 0.9, z: 0.62, floor: 0.13, rim: 0.78 };
/** Width of one cutter disc's slot: discs and spacers take turns along each shaft. */
export const PITCH = 0.1;
const SPACER_R = 0.17;

export interface Machine {
  group: THREE.Group;
  /** Shafts to this angle (radians, the front one turns the other way); `buzz` shakes the machine; lamps. */
  set(angle: number, buzz: number, lamp: 'off' | 'run' | 'warn' | 'fault', t: number): void;
  dispose(): void;
}

/** One cutter disc's outline: a hub with big hooked teeth that lean the way it turns, like a claw. */
function discShape(): THREE.Shape {
  const pts: THREE.Vector2[] = [];
  // Gullet between the teeth, a little above the spacers.
  const rg = DISC_R - 0.13;
  const n = 360;
  for (let i = 0; i < n; i++) {
    const a = (i / n) * Math.PI * 2;
    // Within each tooth (0–1 of its sector, in the direction it turns): the back of the tooth rises in a long arc to the
    // tip, then the hooked face drops steeply back into a round gullet.
    const k = ((a / (Math.PI * 2)) * HOOKS) % 1;
    let r: number;
    let lean = 0;
    if (k < 0.7) {
      const u = k / 0.7;
      r = rg + (HOOK_R - rg) * (1 - (1 - u) * (1 - u)) * (0.75 + 0.25 * u);
    } else if (k < 0.8) {
      // The face runs back under its tip, so the tip overhangs the gullet.
      const u = (k - 0.7) / 0.1;
      r = HOOK_R - (HOOK_R - rg) * u;
      lean = -0.42 * Math.sin(u * Math.PI * 0.5);
    } else {
      const u = (k - 0.8) / 0.2;
      r = rg - 0.025 * Math.sin(u * Math.PI);
      lean = -0.42 * (1 - u) * (1 - u);
    }
    pts.push(new THREE.Vector2(Math.cos(a + lean) * r, Math.sin(a + lean) * r));
  }
  const shape = new THREE.Shape(pts);
  const hole = new THREE.Path();
  // A hexagonal bore: it sits on a hex shaft.
  for (let i = 0; i <= 6; i++) {
    const a = (i / 6) * Math.PI * 2;
    hole.lineTo(Math.cos(a) * 0.075, Math.sin(a) * 0.075);
  }
  shape.holes.push(hole);
  return shape;
}

/** All discs and spacers of one shaft, merged: discs at every other slot, `first` says which. */
function shaftGeometry(first: 0 | 1, thick: number): { discs: THREE.BufferGeometry; spacers: THREE.BufferGeometry } {
  const disc = new THREE.ExtrudeGeometry(discShape(), { depth: thick - 0.012, bevelEnabled: true, bevelThickness: 0.006, bevelSize: 0.006, bevelSegments: 2, curveSegments: 4 });
  disc.translate(0, 0, -(thick - 0.012) / 2);
  // The disc lies in the y–z plane and turns about x.
  disc.rotateY(Math.PI / 2);
  const spacer = new THREE.CylinderGeometry(SPACER_R, SPACER_R, PITCH - 0.004, 48, 1);
  spacer.rotateZ(Math.PI / 2);
  const discs: THREE.BufferGeometry[] = [];
  const spacers: THREE.BufferGeometry[] = [];
  const slots = Math.round((CHAMBER.x * 2) / PITCH);
  for (let i = 0; i < slots; i++) {
    const x = -CHAMBER.x + PITCH * (i + 0.5);
    if (i % 2 === first) {
      // Each disc is turned a little further than the last, so the hooks bite one after another, not all at once.
      const g = disc.clone().rotateX((i * 0.55) % ((Math.PI * 2) / HOOKS));
      discs.push(g.translate(x, 0, 0));
    } else spacers.push(spacer.clone().translate(x, 0, 0));
  }
  // The hex shaft runs through both walls.
  const hex = new THREE.CylinderGeometry(0.085, 0.085, CHAMBER.x * 2 + 0.5, 6, 1);
  hex.rotateZ(Math.PI / 2);
  spacers.push(hex);
  const out = { discs: mergeGeometries(discs)!, spacers: mergeGeometries(spacers)! };
  disc.dispose();
  spacer.dispose();
  for (const g of [...discs, ...spacers]) g.dispose();
  return out;
}

/** A sign with a plain warning triangle (no pictures of hands), for the side of the box. */
function warningSign(): THREE.CanvasTexture {
  return canvasTexture(256, 256, (g) => {
    g.fillStyle = '#f2c400';
    g.fillRect(0, 0, 256, 256);
    g.strokeStyle = '#111';
    g.lineWidth = 14;
    g.strokeRect(7, 7, 242, 242);
    g.beginPath();
    g.moveTo(128, 40);
    g.lineTo(222, 206);
    g.lineTo(34, 206);
    g.closePath();
    g.lineJoin = 'round';
    g.lineWidth = 16;
    g.stroke();
    g.fillStyle = '#111';
    g.fillRect(118, 92, 20, 64);
    g.beginPath();
    g.arc(128, 180, 12, 0, Math.PI * 2);
    g.fill();
  });
}

/** Yellow and black stripes for the hopper's rim. */
function hazardStripes(): THREE.CanvasTexture {
  const t = canvasTexture(256, 64, (g) => {
    g.fillStyle = '#f2b81c';
    g.fillRect(0, 0, 256, 64);
    g.fillStyle = '#16171a';
    for (let x = -64; x < 256 + 64; x += 64) {
      g.beginPath();
      g.moveTo(x, 64);
      g.lineTo(x + 32, 64);
      g.lineTo(x + 64, 0);
      g.lineTo(x + 32, 0);
      g.closePath();
      g.fill();
    }
  });
  t.wrapS = THREE.RepeatWrapping;
  return t;
}

export function buildMachine(high: boolean): Machine {
  const group = new THREE.Group();
  const sets: PbrSet[] = [];
  const maps = (s: PbrSet) => {
    sets.push(s);
    const { map, roughnessMap, metalnessMap, normalMap } = s;
    return map ? { map, roughnessMap, metalnessMap, normalMap } : { roughnessMap, metalnessMap, normalMap };
  };
  // Safety yellow. The paint's own colour map streaks like wood grain on long parts, so only its roughness and dents.
  const paint = paintedMetal(31, new THREE.Color(0xffc61a), [3, 3]);
  sets.push(paint);
  const yellow = new THREE.MeshPhysicalMaterial({ color: 0xeaa300, roughnessMap: paint.roughnessMap, normalMap: paint.normalMap, normalScale: new THREE.Vector2(0.25, 0.25), roughness: 0.75, metalness: 0, clearcoat: 0.25, clearcoatRoughness: 0.45 });
  // Inside the box the paint is worn off by years of material going through.
  const worn = new THREE.MeshStandardMaterial({ ...maps(paintedMetal(37, new THREE.Color(0x6d6c68), [2, 2])), color: 0xd8d4cc, normalScale: new THREE.Vector2(0.8, 0.8), roughness: 1.1, metalness: 1 });
  const cutter = new THREE.MeshStandardMaterial({ ...maps(brushedSteel(41, [3, 3])), color: 0x737a82, normalScale: new THREE.Vector2(0.3, 0.3), roughness: 1.15, metalness: 1 });
  const spacerMat = new THREE.MeshStandardMaterial({ ...maps(brushedSteel(43, [2, 2])), color: 0x5d6268, roughness: 1.2, metalness: 1 });
  const dark = new THREE.MeshPhysicalMaterial({ ...maps(paintedMetal(47, new THREE.Color(0x2b2e33), [2, 2])), roughness: 1, metalness: 1, clearcoat: 0.2, clearcoatRoughness: 0.5 });
  const motorPaint = new THREE.MeshPhysicalMaterial({ ...maps(paintedMetal(53, new THREE.Color(0x2f5f86), [2, 2])), roughness: 1, metalness: 1, clearcoat: 0.35, clearcoatRoughness: 0.4 });
  const bolt = new THREE.MeshStandardMaterial({ color: 0xc9cdd2, metalness: 1, roughness: 0.3 });
  const rubber = new THREE.MeshStandardMaterial({ color: 0x111214, roughness: 0.8 });
  const stripes = hazardStripes();
  const rim = new THREE.MeshPhysicalMaterial({ map: stripes, roughness: 0.55, metalness: 0.2, clearcoat: 0.4, clearcoatRoughness: 0.35 });
  const sign = new THREE.MeshStandardMaterial({ map: warningSign(), roughness: 0.6 });
  const pane = clearPanel();

  // Static parts are gathered by material and merged, so the whole machine is a few draw calls.
  const parts = new Map<THREE.Material, THREE.BufferGeometry[]>();
  const put = (geo: THREE.BufferGeometry, mat: THREE.Material, x = 0, y = 0, z = 0) => {
    geo.translate(x, y, z);
    const list = parts.get(mat) ?? [];
    list.push(geo.index ? geo.toNonIndexed() : geo);
    if (geo.index) geo.dispose();
    parts.set(mat, list);
    return geo;
  };
  const box = (w: number, h: number, d: number, mat: THREE.Material, x: number, y: number, z: number, r = 0.012) => put(new RoundedBoxGeometry(w, h, d, 2, Math.min(r, w / 2.2, h / 2.2, d / 2.2)), mat, x, y, z);
  const cyl = (r: number, h: number, mat: THREE.Material, x: number, y: number, z: number, axis: 'x' | 'y' | 'z' = 'y', seg = 32) => {
    const g = new THREE.CylinderGeometry(r, r, h, seg);
    if (axis === 'x') g.rotateZ(Math.PI / 2);
    if (axis === 'z') g.rotateX(Math.PI / 2);
    return put(g, mat, x, y, z);
  };
  const boltRing = (x: number, y: number, z: number, axis: 'x' | 'z', r: number, n: number) => {
    for (let i = 0; i < n; i++) {
      const a = (i / n) * Math.PI * 2;
      const [dx, dy] = [Math.cos(a) * r, Math.sin(a) * r];
      if (axis === 'x') cyl(0.016, 0.03, bolt, x, y + dy, z + dx, 'x', 6);
      else cyl(0.016, 0.03, bolt, x + dx, y + dy, z, 'z', 6);
    }
  };

  const X = CHAMBER.x;
  const Z = CHAMBER.z;
  const T = 0.08;
  const midY = (BOX.bottom + BOX.top) / 2;
  const boxH = BOX.top - BOX.bottom;

  // ----- Cutting box -----
  // Side walls, thick enough to carry the shafts.
  for (const s of [-1, 1]) {
    box(0.14, boxH, Z * 2 + T * 2 + 0.02, yellow, s * (X + 0.07), midY, 0);
    // Bearing housings round both shaft ends, with their bolts.
    for (const z of [-SHAFT_Z, SHAFT_Z]) {
      if (s > 0) continue;
      cyl(0.16, 0.12, dark, s * (X + 0.2), NIP_Y, z, 'x', 48);
      cyl(0.1, 0.05, bolt, s * (X + 0.28), NIP_Y, z, 'x', 6);
      boltRing(s * (X + 0.265), NIP_Y, z, 'x', 0.125, 6);
    }
    // Stiffening ribs on the outside.
    box(0.05, boxH - 0.08, 0.06, yellow, s * (X + 0.16), midY, s > 0 ? 0 : 0);
  }
  // Back wall, and the front frame round the window.
  box(X * 2 + 0.28, boxH, T, worn, 0, midY, -Z - T / 2);
  box(X * 2 + 0.28, boxH, 0.02, yellow, 0, midY, -Z - T - 0.01);
  box(X * 2 + 0.28, 0.12, T + 0.04, yellow, 0, BOX.bottom + 0.06, Z + T / 2);
  box(X * 2 + 0.28, 0.1, T + 0.04, yellow, 0, BOX.top - 0.05, Z + T / 2);
  for (const s of [-1, 1]) box(0.12, boxH, T + 0.04, yellow, s * (X + 0.08), midY, Z + T / 2);
  // Inside faces of the side walls: worn.
  for (const s of [-1, 1]) box(0.02, boxH - 0.02, Z * 2, worn, s * (X - 0.01), midY, 0, 0.005);
  // Flanges top and bottom, open in the middle, with bolts.
  const flange = (y: number) => {
    const w = X * 2 + 0.42;
    const d = Z * 2 + 0.42;
    const rimW = 0.21;
    box(w, 0.06, rimW, yellow, 0, y, -(d - rimW) / 2);
    box(w, 0.06, rimW, yellow, 0, y, (d - rimW) / 2);
    box(rimW, 0.06, d - rimW * 2, yellow, -(w - rimW) / 2, y, 0);
    box(rimW, 0.06, d - rimW * 2, yellow, (w - rimW) / 2, y, 0);
  };
  flange(BOX.top + 0.03);
  flange(BOX.bottom - 0.03);
  for (let i = 0; i < 9; i++) {
    const x = -X - 0.1 + (i / 8) * (X * 2 + 0.2);
    for (const z of [-Z - 0.16, Z + 0.16]) cyl(0.018, 0.03, bolt, x, BOX.top + 0.075, z, 'y', 6);
  }

  // Combs between the discs keep the spacers clean: fingers from the front wall reach the front shaft, from the back
  // wall the back one.
  const slots = Math.round((X * 2) / PITCH);
  for (let i = 0; i < slots; i++) {
    const x = -X + PITCH * (i + 0.5);
    // Front discs are in the odd slots, so the front fingers ride on the spacers between them.
    const front = i % 2 === 0;
    const zs = front ? SHAFT_Z : -SHAFT_Z;
    const inner = zs + (front ? 1 : -1) * (SPACER_R + 0.012);
    const outer = front ? Z : -Z;
    const len = Math.abs(outer - inner);
    const finger = new THREE.BoxGeometry(PITCH - 0.03, 0.09, len);
    // A wedge: thinner at the tip.
    const pos = finger.attributes.position as THREE.BufferAttribute;
    for (let k = 0; k < pos.count; k++) {
      const tipSide = front ? pos.getZ(k) < 0 : pos.getZ(k) > 0;
      if (tipSide) pos.setY(k, pos.getY(k) * 0.4 - 0.02);
    }
    finger.computeVertexNormals();
    put(finger, dark, x, NIP_Y - 0.16, (inner + outer) / 2);
  }

  // ----- Hopper: painted steel on three sides, clear at the front -----
  const hopperWall = (side: 'back' | 'left' | 'right' | 'front') => {
    const b = { x: X + 0.02, z: Z + 0.02 };
    const t = { x: HOPPER.x, z: HOPPER.z };
    const y0 = BOX.top + 0.06;
    const y1 = HOPPER.top;
    let quad: [number, number, number][];
    if (side === 'back') quad = [[-b.x, y0, -b.z], [b.x, y0, -b.z], [t.x, y1, -t.z], [-t.x, y1, -t.z]];
    else if (side === 'front') quad = [[b.x, y0, b.z], [-b.x, y0, b.z], [-t.x, y1, t.z], [t.x, y1, t.z]];
    else if (side === 'left') quad = [[-b.x, y0, b.z], [-b.x, y0, -b.z], [-t.x, y1, -t.z], [-t.x, y1, t.z]];
    else quad = [[b.x, y0, -b.z], [b.x, y0, b.z], [t.x, y1, t.z], [t.x, y1, -t.z]];
    return quad.map(([x, y, z]) => new THREE.Vector3(x, y, z));
  };
  const plate = (q: THREE.Vector3[], thick: number, mat: THREE.Material) => {
    // A slab between the four corners, `thick` outwards.
    const n = new THREE.Vector3().subVectors(q[1], q[0]).cross(new THREE.Vector3().subVectors(q[3], q[0])).normalize();
    const out = q.map((p) => p.clone().addScaledVector(n, -thick));
    const v = [...q, ...out];
    const f = [0, 1, 2, 0, 2, 3, 4, 6, 5, 4, 7, 6, 0, 4, 5, 0, 5, 1, 1, 5, 6, 1, 6, 2, 2, 6, 7, 2, 7, 3, 3, 7, 4, 3, 4, 0];
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.Float32BufferAttribute(f.flatMap((i) => [v[i].x, v[i].y, v[i].z]), 3));
    // Planar UVs, so the paint texture does not smear.
    g.setAttribute('uv', new THREE.Float32BufferAttribute(f.flatMap((i) => [v[i].x + v[i].z, v[i].y]), 2));
    g.computeVertexNormals();
    return put(g, mat);
  };
  for (const side of ['back', 'left', 'right'] as const) plate(hopperWall(side), 0.035, yellow);
  // Inside of the hopper: the same walls, worn.
  for (const side of ['back', 'left', 'right'] as const) {
    const q = hopperWall(side);
    const n = new THREE.Vector3().subVectors(q[1], q[0]).cross(new THREE.Vector3().subVectors(q[3], q[0])).normalize();
    plate(q.map((p) => p.clone().addScaledVector(n, 0.008)), 0.006, worn);
  }
  // The window: a clear sheet in a frame.
  const front = hopperWall('front');
  const window = new THREE.Mesh(
    (() => {
      const g = new THREE.BufferGeometry().setFromPoints([front[0], front[1], front[2], front[0], front[2], front[3]]);
      g.computeVertexNormals();
      return g;
    })(),
    pane,
  );
  window.renderOrder = 5;
  window.userData.noAO = true;
  group.add(window);
  const chamberPane = new THREE.Mesh(new THREE.PlaneGeometry(X * 2, boxH - 0.2), pane);
  chamberPane.position.set(0, midY, Z + 0.03);
  chamberPane.renderOrder = 5;
  chamberPane.userData.noAO = true;
  group.add(chamberPane);
  // Frame bars down the sloping sides of the window, and a bar across its middle.
  const bar = (a: THREE.Vector3, b: THREE.Vector3, r: number, mat: THREE.Material) => {
    const len = a.distanceTo(b);
    const g = new RoundedBoxGeometry(r, r, len, 2, r * 0.3);
    g.lookAt(new THREE.Vector3().subVectors(b, a));
    const mid = a.clone().add(b).multiplyScalar(0.5);
    return put(g, mat, mid.x, mid.y, mid.z);
  };
  bar(front[0], front[3], 0.07, yellow);
  bar(front[1], front[2], 0.07, yellow);
  // Rim all round the top, striped.
  const rimGeo = (a: THREE.Vector3, b: THREE.Vector3) => {
    const len = a.distanceTo(b);
    const g = new THREE.BoxGeometry(len + 0.1, 0.09, 0.1);
    const uv = g.attributes.uv as THREE.BufferAttribute;
    for (let i = 0; i < uv.count; i++) uv.setX(i, uv.getX(i) * (len / 0.36));
    const dir = new THREE.Vector3().subVectors(b, a).normalize();
    g.rotateY(-Math.atan2(dir.z, dir.x));
    const mid = a.clone().add(b).multiplyScalar(0.5);
    return put(g, rim, mid.x, mid.y + 0.04, mid.z);
  };
  const top = [new THREE.Vector3(-HOPPER.x, HOPPER.top, -HOPPER.z), new THREE.Vector3(HOPPER.x, HOPPER.top, -HOPPER.z), new THREE.Vector3(HOPPER.x, HOPPER.top, HOPPER.z), new THREE.Vector3(-HOPPER.x, HOPPER.top, HOPPER.z)];
  // Not along the front: the clear side stays clear, so nothing crosses the view of the cutters.
  for (let i = 0; i < 2; i++) rimGeo(top[i], top[i + 1]);
  rimGeo(top[3], top[0]);

  // ----- Gearbox and motor on the right -----
  const gx = X + 0.14;
  box(0.46, 0.86, 1.18, yellow, gx + 0.23, NIP_Y - 0.02, 0, 0.04);
  for (let i = 0; i < 5; i++) box(0.48, 0.025, 1.0, yellow, gx + 0.23, NIP_Y - 0.33 + i * 0.13, 0, 0.008);
  for (const z of [-SHAFT_Z, SHAFT_Z]) {
    cyl(0.13, 0.06, dark, gx + 0.48, NIP_Y, z, 'x', 40);
    boltRing(gx + 0.515, NIP_Y, z, 'x', 0.095, 6);
  }
  cyl(0.06, 0.06, bolt, gx + 0.23, NIP_Y + 0.44, 0.3, 'y', 16);
  // Motor behind the gearbox, its fan cover at the far end.
  const mx = gx + 0.23;
  const my = NIP_Y - 0.12;
  cyl(0.24, 0.12, dark, mx, my, -0.65, 'z', 48);
  cyl(0.25, 0.62, motorPaint, mx, my, -0.98, 'z', 48);
  for (let i = 0; i < 20; i++) {
    const a = (i / 20) * Math.PI * 2;
    const fin = new THREE.BoxGeometry(0.03, 0.03, 0.56);
    fin.rotateZ(a);
    put(fin, motorPaint, mx + Math.cos(a) * 0.255, my + Math.sin(a) * 0.255, -0.98);
  }
  cyl(0.255, 0.2, dark, mx, my, -1.38, 'z', 48);
  cyl(0.18, 0.02, rubber, mx, my, -1.485, 'z', 32);
  box(0.2, 0.12, 0.24, motorPaint, mx, my + 0.31, -0.95, 0.02);
  // Feet of the motor bracket.
  box(0.5, 0.06, 0.7, dark, mx, my - 0.29, -0.98);

  // ----- Stand -----
  const legs: [number, number][] = [[-X - 0.06, -Z - 0.02], [-X - 0.06, Z + 0.02], [gx + 0.23, -Z + 0.05], [gx + 0.23, Z - 0.05]];
  for (const [x, z] of legs) {
    box(0.1, BOX.bottom - FLOOR_Y - 0.03, 0.1, yellow, x, (BOX.bottom + FLOOR_Y) / 2 - 0.015, z, 0.01);
    box(0.2, 0.025, 0.2, dark, x, FLOOR_Y + 0.0125, z, 0.005);
    for (const [dx, dz] of [[-0.07, -0.07], [0.07, -0.07], [-0.07, 0.07], [0.07, 0.07]]) cyl(0.012, 0.02, bolt, x + dx, FLOOR_Y + 0.03, z + dz, 'y', 6);
  }
  // Braces at the sides and the back, low down: the front stays open for the bin.
  for (const x of [-X - 0.06, gx + 0.23]) box(0.06, 0.06, Z * 2, yellow, x, 0.18, 0);
  box(gx + 0.23 + X + 0.06, 0.06, 0.06, yellow, (gx + 0.23 - X - 0.06) / 2, 0.18, -Z);
  // Under the gearbox, a plate.
  box(0.5, 0.05, Z * 2 + 0.1, yellow, gx + 0.23, BOX.bottom - 0.04, 0);

  // ----- Control box on the left leg -----
  const cb = new THREE.Vector3(-X - 0.06, 0.74, Z + 0.17);
  box(0.36, 0.42, 0.16, dark, cb.x, cb.y, cb.z, 0.025);
  put(new THREE.PlaneGeometry(0.2, 0.2), sign, -X - 0.07, midY + 0.12, Z + T + 0.045);
  cyl(0.045, 0.03, new THREE.MeshStandardMaterial({ color: 0xf2c400, roughness: 0.5 }), cb.x, cb.y - 0.08, cb.z + 0.085, 'z');
  // The red emergency stop.
  const estop = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.045, 0.04, 32).rotateX(Math.PI / 2), new THREE.MeshPhysicalMaterial({ color: 0xc8180e, roughness: 0.3, clearcoat: 1 }));
  estop.position.set(cb.x, cb.y - 0.08, cb.z + 0.115);
  estop.castShadow = true;
  group.add(estop);
  // Lamps: green running, amber overload, red fault.
  const lampMats = [0x1fd463, 0xffa31a, 0xff2a1a].map((c) => new THREE.MeshStandardMaterial({ color: 0x111111, emissive: c, emissiveIntensity: 0, roughness: 0.25 }));
  lampMats.forEach((m, i) => {
    const l = new THREE.Mesh(new THREE.SphereGeometry(0.03, 24, 12, 0, Math.PI * 2, 0, Math.PI / 2).rotateX(Math.PI / 2), m);
    l.position.set(cb.x - 0.1 + i * 0.1, cb.y + 0.1, cb.z + 0.08);
    group.add(l);
  });

  // ----- Bin -----
  const bin = paintedMetal(59, new THREE.Color(0x52585f), [2, 2]);
  sets.push(bin);
  const binMat = new THREE.MeshStandardMaterial({ ...maps(bin), roughness: 1, metalness: 1, side: THREE.DoubleSide });
  const lip = 0.04;
  const binTop = BIN.rim;
  const wall = (w: number, d: number, x: number, z: number) => box(w, binTop - BIN.floor + 0.02, d, binMat, x, (binTop + BIN.floor) / 2, z, 0.006);
  wall(BIN.x * 2 + lip * 2, lip, 0, BIN.z + lip / 2);
  wall(BIN.x * 2 + lip * 2, lip, 0, -BIN.z - lip / 2);
  wall(lip, BIN.z * 2, BIN.x + lip / 2, 0);
  wall(lip, BIN.z * 2, -BIN.x - lip / 2, 0);
  box(BIN.x * 2 + lip * 2, 0.03, BIN.z * 2 + lip * 2, binMat, 0, BIN.floor - 0.015, 0, 0.005);
  // A rolled rim and corner ribs.
  for (const s of [-1, 1]) {
    cyl(0.025, BIN.x * 2 + lip * 2 + 0.04, binMat, 0, binTop + 0.01, s * (BIN.z + lip), 'x', 12);
    cyl(0.025, BIN.z * 2 + lip * 2, binMat, s * (BIN.x + lip), binTop + 0.01, 0, 'z', 12);
  }
  // Wheels.
  for (const [x, z] of [[-BIN.x + 0.08, -BIN.z + 0.08], [BIN.x - 0.08, -BIN.z + 0.08], [-BIN.x + 0.08, BIN.z - 0.08], [BIN.x - 0.08, BIN.z - 0.08]]) {
    cyl(0.05, 0.04, rubber, x, 0.05, z, 'x', 24);
    box(0.06, 0.05, 0.06, bolt, x, 0.1, z, 0.008);
  }

  // ----- Merge -----
  for (const [mat, list] of parts) {
    const geo = mergeGeometries(list)!;
    for (const g of list) g.dispose();
    const m = new THREE.Mesh(geo, mat);
    m.castShadow = mat !== pane;
    m.receiveShadow = true;
    group.add(m);
  }

  // ----- Shafts: the moving parts -----
  const thick = PITCH - 0.016;
  const shafts = [0, 1].map((i) => {
    // Discs in the even slots; the front shaft is turned round, which puts its discs in the odd ones.
    const g = shaftGeometry(0, thick);
    const s = new THREE.Group();
    const d = new THREE.Mesh(g.discs, cutter);
    const sp = new THREE.Mesh(g.spacers, spacerMat);
    for (const m of [d, sp]) {
      m.castShadow = m.receiveShadow = true;
      s.add(m);
    }
    // The front shaft is the back one turned round, so it turns the other way and its hooks lean the other way.
    const holder = new THREE.Group();
    holder.position.set(0, NIP_Y, i === 0 ? SHAFT_Z : -SHAFT_Z);
    holder.rotation.y = i === 0 ? Math.PI : 0;
    holder.add(s);
    group.add(holder);
    return { holder, s };
  });

  const base = group.position.clone();
  void high;
  return {
    group,
    set(angle, buzz, lamp, t) {
      // Seen from the right, the back shaft turns anticlockwise and the front one clockwise: both pull down in the middle.
      shafts[0].s.rotation.x = angle;
      shafts[1].s.rotation.x = angle;
      group.position.set(base.x + Math.sin(t * 173) * 0.0016 * buzz, base.y + Math.sin(t * 211) * 0.0012 * buzz, base.z);
      const on = [lamp === 'run' || lamp === 'warn', lamp === 'warn' && Math.sin(t * 18) > 0, lamp === 'fault' && Math.sin(t * 9) > -0.3];
      lampMats.forEach((m, i) => {
        // Bright enough to glow a little, not so bright that tone mapping bleaches it white.
        m.emissiveIntensity = on[i] ? 1.3 : 0;
        m.color.set(on[i] ? 0x333333 : 0x151515);
      });
    },
    dispose() {
      disposeTree(group);
      for (const s of sets) s.dispose();
      stripes.dispose();
    },
  };
}
