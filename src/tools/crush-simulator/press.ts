// The 20-ton H-frame shop press: welded base with levelling feet and a T-slotted bolster, two threaded tie rods with
// double nuts, a welded box-section crown carrying the cylinder, the ram with its machined platen and guide bushings,
// and a hand pump with the pressure gauge on the front of the base, joined to the cylinder by a hose with crimped
// fittings. Only the look lives here; the physics colliders are set up by the stage.
import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { drawCautionDecal, drawGaugeFace, drawHazard, drawNameplate } from './art';
import { gaugeFrac } from './logic';
import { brushedSteel, chrome as chromeMaps, paintedMetal, type PbrSet } from './pbr';

export interface PressRig {
  group: THREE.Group;
  /** Moves with the plate; its local y = 0 is the plate's bottom face. */
  ram: THREE.Group;
  /** Chrome rod between ram and cylinder; the stage scales it to length every frame. */
  rod: THREE.Mesh;
  /** Needle of the pressure gauge. */
  /** Needle to this force in kg (the dial is logarithmic, see gaugeFrac). */
  setGauge(kg: number): void;
  dispose(): void;
}

/** Where things are, for the stage: the bolster top is y = 0. */
export const PRESS = {
  /** Top of the crown's underside, where the cylinder hangs. */
  crownBottom: 2.305,
  baseFront: 0.8,
};

function texture(c: HTMLCanvasElement, srgb = true): THREE.CanvasTexture {
  const t = new THREE.CanvasTexture(c);
  if (srgb) t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = 4;
  return t;
}

/** A hex nut or bolt head with chamfered faces, standing on y = 0, flat-shaded so the six flats read. */
function hexGeo(r: number, h: number): THREE.BufferGeometry {
  const c = Math.min(r * 0.14, h * 0.3);
  const pts = [
    new THREE.Vector2(0, 0),
    new THREE.Vector2(r - c, 0),
    new THREE.Vector2(r, c),
    new THREE.Vector2(r, h - c),
    new THREE.Vector2(r - c, h),
    new THREE.Vector2(0, h),
  ];
  const g = new THREE.LatheGeometry(pts, 6).toNonIndexed();
  g.rotateY(Math.PI / 6);
  g.computeVertexNormals();
  return g;
}

/** A threaded length of rod along y from 0 to `len`: fine crests and roots that catch the light. */
function threadGeo(r: number, len: number, pitch: number): THREE.BufferGeometry {
  const pts = [new THREE.Vector2(0, 0), new THREE.Vector2(r * 0.93, 0)];
  const n = Math.floor(len / pitch);
  for (let i = 0; i < n; i++) pts.push(new THREE.Vector2(r, i * pitch + pitch * 0.5), new THREE.Vector2(r * 0.93, (i + 1) * pitch));
  pts.push(new THREE.Vector2(r * 0.88, len), new THREE.Vector2(0, len));
  return new THREE.LatheGeometry(pts, 40);
}

/** A round knob with a knurled rim (alternate vertices pulled in), its axis along y. */
function knurlGeo(r: number, h: number): THREE.BufferGeometry {
  const g = new THREE.CylinderGeometry(r, r, h, 36, 1);
  const p = g.attributes.position as THREE.BufferAttribute;
  for (let i = 0; i < p.count; i++) {
    const x = p.getX(i);
    const z = p.getZ(i);
    const rr = Math.hypot(x, z);
    if (rr < r * 0.99) continue;
    const a = Math.atan2(z, x);
    const k = Math.round((a / (Math.PI * 2)) * 36) % 2 === 0 ? 1 : 0.9;
    p.setXYZ(i, x * k, p.getY(i), z * k);
  }
  const flat = g.toNonIndexed();
  g.dispose();
  flat.computeVertexNormals();
  return flat;
}

const UP = new THREE.Vector3(0, 1, 0);

export function buildPress(plateH: number, plateD: number): PressRig {
  const group = new THREE.Group();
  const maps: PbrSet[] = [];
  const textures: THREE.Texture[] = [];
  const keep = (p: PbrSet) => (maps.push(p), p);
  const paintMaps = keep(paintedMetal(7, new THREE.Color(0x2e5b93), [2, 1]));
  const paint = new THREE.MeshPhysicalMaterial({
    map: paintMaps.map,
    roughnessMap: paintMaps.roughnessMap,
    metalnessMap: paintMaps.metalnessMap,
    normalMap: paintMaps.normalMap,
    roughness: 1,
    metalness: 1,
    clearcoat: 0.35,
    clearcoatRoughness: 0.45,
  });
  const steelMaps = keep(brushedSteel(13, [2, 1]));
  const steel = new THREE.MeshStandardMaterial({
    color: 0xb9c0c8,
    roughnessMap: steelMaps.roughnessMap,
    normalMap: steelMaps.normalMap,
    normalScale: new THREE.Vector2(0.35, 0.35),
    roughness: 1,
    metalness: 1,
  });
  // Blackened (oxide-finished) steel for nuts, bolts and fittings.
  const oxide = new THREE.MeshStandardMaterial({ color: 0x2b2d31, metalness: 0.85, roughness: 0.38 });
  // Zinc-plated hardware: washers and hose fittings.
  const zinc = new THREE.MeshStandardMaterial({ color: 0xc8ccd2, metalness: 1, roughness: 0.24 });
  const chromeMaps_ = keep(chromeMaps(19, [1, 3]));
  // Polished chrome is optically flat: smudges change its roughness, never its shape.
  const chrome = new THREE.MeshStandardMaterial({ color: 0xf3f5f8, roughnessMap: chromeMaps_.roughnessMap, roughness: 1, metalness: 1 });
  const brass = new THREE.MeshStandardMaterial({ color: 0xb8925a, metalness: 1, roughness: 0.32 });
  const slot = new THREE.MeshStandardMaterial({ color: 0x1a1c1f, metalness: 0.6, roughness: 0.6 });
  const rubber = new THREE.MeshPhysicalMaterial({ color: 0x0d0d0f, roughness: 0.62, clearcoat: 0.25, clearcoatRoughness: 0.6 });
  const red = new THREE.MeshPhysicalMaterial({ color: 0xb3261e, roughness: 0.35, clearcoat: 0.6 });
  const mats: THREE.Material[] = [paint, steel, oxide, zinc, chrome, brass, slot, rubber, red];

  const add = <T extends THREE.Mesh>(m: T, parent: THREE.Object3D = group): T => {
    m.castShadow = true;
    m.receiveShadow = true;
    parent.add(m);
    return m;
  };
  const box = (w: number, h: number, d: number, mat: THREE.Material, x: number, y: number, z: number, r = 0.008, parent: THREE.Object3D = group) => {
    const m = add(new THREE.Mesh(new RoundedBoxGeometry(w, h, d, 2, r), mat), parent);
    m.position.set(x, y, z);
    return m;
  };
  const cyl = (rt: number, rb: number, h: number, mat: THREE.Material, x: number, y: number, z: number, seg = 48, parent: THREE.Object3D = group) => {
    const m = add(new THREE.Mesh(new THREE.CylinderGeometry(rt, rb, h, seg), mat), parent);
    m.position.set(x, y, z);
    return m;
  };
  /** A rod or pipe between two points. */
  const between = (r: number, a: THREE.Vector3, b: THREE.Vector3, mat: THREE.Material, seg = 24, parent: THREE.Object3D = group) => {
    const dir = b.clone().sub(a);
    const m = add(new THREE.Mesh(new THREE.CylinderGeometry(r, r, dir.length(), seg), mat), parent);
    m.position.copy(a).add(b).multiplyScalar(0.5);
    m.quaternion.setFromUnitVectors(UP, dir.normalize());
    return m;
  };
  /** A hex head or nut sitting at (x, y, z), its axis along `axis`. */
  const hex = (r: number, h: number, x: number, y: number, z: number, axis = UP, mat: THREE.Material = oxide, parent: THREE.Object3D = group) => {
    const m = add(new THREE.Mesh(hexGeo(r, h), mat), parent);
    m.position.set(x, y, z);
    m.quaternion.setFromUnitVectors(UP, axis);
    return m;
  };
  /** A weld bead: a slightly lumpy rounded run of metal between two points. */
  const weld = (a: THREE.Vector3, b: THREE.Vector3, r = 0.011) => {
    const len = a.distanceTo(b);
    const g = new THREE.CapsuleGeometry(r, len, 4, 10);
    const p = g.attributes.position as THREE.BufferAttribute;
    for (let i = 0; i < p.count; i++) {
      const k = 1 + 0.18 * Math.sin(p.getY(i) * 260) * Math.sin(p.getY(i) * 37 + 1);
      p.setXYZ(i, p.getX(i) * k, p.getY(i), p.getZ(i) * k);
    }
    g.computeVertexNormals();
    const m = add(new THREE.Mesh(g, paint));
    m.position.copy(a).add(b).multiplyScalar(0.5);
    m.quaternion.setFromUnitVectors(UP, b.clone().sub(a).normalize());
  };
  const v = (x: number, y: number, z: number) => new THREE.Vector3(x, y, z);

  // ----- Base: welded box on four levelling feet, stiffening ribs and a warning label on the front -----
  const baseTop = -0.08;
  const baseBottom = -0.5;
  const floor = -0.55;
  const baseY = (baseTop + baseBottom) / 2;
  box(2.4, baseTop - baseBottom, 1.6, paint, 0, baseY, 0, 0.03);
  for (const x of [-1.1, 1.1])
    for (const z of [-0.68, 0.68]) {
      cyl(0.075, 0.08, 0.026, rubber, x, floor + 0.013, z, 32);
      add(new THREE.Mesh(threadGeo(0.024, 0.03, 0.006), zinc)).position.set(x, floor + 0.026, z);
      hex(0.045, 0.018, x, baseBottom - 0.018, z);
    }
  // Ribs welded across the front and back faces.
  for (const zSide of [1, -1])
    for (const x of [-0.6, 0.6]) {
      box(0.04, baseTop - baseBottom - 0.02, 0.05, paint, x, baseY, zSide * 0.825, 0.006);
      weld(v(x - 0.022, baseBottom + 0.02, zSide * 0.803), v(x - 0.022, baseTop - 0.02, zSide * 0.803), 0.008);
      weld(v(x + 0.022, baseBottom + 0.02, zSide * 0.803), v(x + 0.022, baseTop - 0.02, zSide * 0.803), 0.008);
    }
  const decalTex = texture(drawCautionDecal());
  textures.push(decalTex);
  const decal = add(new THREE.Mesh(new THREE.PlaneGeometry(0.98, 0.214), new THREE.MeshPhysicalMaterial({ map: decalTex, roughness: 0.5, clearcoat: 0.4, clearcoatRoughness: 0.3 })));
  decal.position.set(0, baseY, 0.8015);
  decal.receiveShadow = true;
  decal.castShadow = false;

  // ----- Bolster: machined plate with three T-slots running across, bolted down at the corners -----
  const bolsterH = 0.08;
  const slots = [-0.42, 0, 0.42];
  const slotW = 0.045;
  const edges = [-0.7, ...slots.flatMap((z) => [z - slotW / 2, z + slotW / 2]), 0.7];
  for (let i = 0; i < edges.length; i += 2) {
    const z0 = edges[i];
    const z1 = edges[i + 1];
    box(2.2, bolsterH, z1 - z0, steel, 0, -bolsterH / 2, (z0 + z1) / 2, 0.006);
  }
  for (const z of slots) box(2.18, 0.05, slotW + 0.004, slot, 0, -bolsterH / 2 - 0.012, z, 0.002);
  for (const x of [-0.98, 0.98]) for (const z of [-0.6, 0.6]) hex(0.03, 0.016, x, 0, z);

  // ----- Tie rods: chrome columns through bolster and crown, threaded ends and double nuts -----
  const crownBottom = PRESS.crownBottom;
  const crownTop = crownBottom + 0.45;
  for (const x of [-1, 1]) {
    cyl(0.09, 0.09, crownTop - baseTop, chrome, x, (crownTop + baseTop) / 2, 0, 48);
    // Above the bolster: washer, nut, jam nut, and thread showing.
    cyl(0.165, 0.165, 0.016, zinc, x, 0.008, 0, 40);
    hex(0.15, 0.085, x, 0.016, 0);
    hex(0.15, 0.06, x, 0.101, 0);
    add(new THREE.Mesh(threadGeo(0.092, 0.06, 0.012), steel)).position.set(x, 0.161, 0);
    // Under the crown: the nut it sits on.
    hex(0.15, 0.085, x, crownBottom - 0.101, 0);
    cyl(0.165, 0.165, 0.016, zinc, x, crownBottom - 0.008, 0, 40);
    // On top of the crown.
    cyl(0.165, 0.165, 0.016, zinc, x, crownTop + 0.008, 0, 40);
    hex(0.15, 0.085, x, crownTop + 0.016, 0);
    hex(0.15, 0.06, x, crownTop + 0.101, 0);
    add(new THREE.Mesh(threadGeo(0.092, 0.11, 0.012), steel)).position.set(x, crownTop + 0.161, 0);
  }

  // ----- Crown: a welded box section (flanges, webs, end plates, ribs) with the nameplate -----
  const cy = (crownTop + crownBottom) / 2;
  box(2.5, 0.035, 0.95, paint, 0, crownTop - 0.0175, 0, 0.006);
  box(2.5, 0.035, 0.95, paint, 0, crownBottom + 0.0175, 0, 0.006);
  const webH = crownTop - crownBottom - 0.07;
  for (const z of [0.36, -0.36]) box(2.4, webH, 0.03, paint, 0, cy, z, 0.004);
  for (const x of [-1.235, 1.235]) box(0.03, webH, 0.75, paint, x, cy, 0, 0.004);
  for (const zSide of [1, -1]) {
    for (const x of [-0.8, 0.8, -1.18, 1.18]) box(0.03, webH, 0.1, paint, x, cy, zSide * 0.425, 0.004);
    for (const y of [crownTop - 0.036, crownBottom + 0.036]) weld(v(-1.2, y, zSide * 0.376), v(1.2, y, zSide * 0.376), 0.009);
  }
  const plateTex = texture(drawNameplate());
  textures.push(plateTex);
  const nameplate = add(new THREE.Mesh(new THREE.PlaneGeometry(0.62, 0.155), new THREE.MeshStandardMaterial({ map: plateTex, metalness: 0.6, roughness: 0.38 })));
  nameplate.position.set(0, cy, 0.3765);
  mats.push(nameplate.material as THREE.Material);
  // Lifting eyes on top.
  for (const x of [-0.55, 0.55]) {
    const eye = add(new THREE.Mesh(new THREE.TorusGeometry(0.06, 0.016, 12, 32), oxide));
    eye.position.set(x, crownTop + 0.075, 0);
    hex(0.04, 0.02, x, crownTop, 0);
  }

  // ----- Cylinder: mounting flange bolted under the crown, barrel, end cap, gland nut, wiper -----
  cyl(0.37, 0.37, 0.04, steel, 0, crownBottom - 0.02, 0, 64);
  for (let k = 0; k < 8; k++) {
    const a = (k / 8) * Math.PI * 2 + Math.PI / 8;
    hex(0.026, 0.022, Math.cos(a) * 0.325, crownBottom - 0.062, Math.sin(a) * 0.325);
  }
  const barrelTop = crownBottom - 0.04;
  const barrelBottom = 1.86;
  cyl(0.29, 0.29, barrelTop - barrelBottom, paint, 0, (barrelTop + barrelBottom) / 2, 0, 64);
  for (const y of [barrelTop - 0.004, barrelBottom + 0.004]) {
    const ring = add(new THREE.Mesh(new THREE.TorusGeometry(0.292, 0.01, 8, 64), paint));
    ring.rotation.x = Math.PI / 2;
    ring.position.y = y;
  }
  cyl(0.31, 0.31, 0.06, steel, 0, barrelBottom - 0.03, 0, 64);
  const glandY = barrelBottom - 0.06 - 0.035;
  cyl(0.22, 0.22, 0.07, steel, 0, glandY, 0, 48);
  // Spanner holes round the gland nut.
  for (let k = 0; k < 6; k++) {
    const a = (k / 6) * Math.PI * 2;
    const hole = cyl(0.014, 0.014, 0.012, slot, Math.cos(a) * 0.218, glandY, Math.sin(a) * 0.218, 12);
    hole.quaternion.setFromUnitVectors(UP, v(Math.cos(a), 0, Math.sin(a)));
  }
  const wiper = add(new THREE.Mesh(new THREE.TorusGeometry(0.178, 0.014, 10, 48), rubber));
  wiper.rotation.x = Math.PI / 2;
  wiper.position.y = glandY - 0.04;
  // Hydraulic port on the barrel, facing front right, with a 90° elbow turning up and out.
  const portA = (-25 * Math.PI) / 180;
  const portDir = v(Math.cos(portA), 0, -Math.sin(portA));
  const portBase = v(0, 2.02, 0).addScaledVector(portDir, 0.27);
  const portTip = portBase.clone().addScaledVector(portDir, 0.09);
  between(0.05, portBase, portTip, steel, 24);
  const portHex = hex(0.05, 0.035, 0, 0, 0, portDir, zinc);
  portHex.position.copy(portTip);
  const elbowEnd = portTip.clone().addScaledVector(portDir, 0.06).add(v(0, 0.06, 0));
  between(0.032, portTip.clone().addScaledVector(portDir, 0.035), portTip.clone().addScaledVector(portDir, 0.06).add(v(0, 0.005, 0)), zinc, 16);
  between(0.032, portTip.clone().addScaledVector(portDir, 0.06), elbowEnd, zinc, 16);

  // ----- Hand pump on the front of the base, with the gauge and a long lever -----
  const pz = PRESS.baseFront + 0.09;
  box(0.06, 0.2, 0.07, steel, 1.0, -0.39, PRESS.baseFront + 0.035, 0.006);
  box(0.06, 0.2, 0.07, steel, 1.28, -0.39, PRESS.baseFront + 0.035, 0.006);
  box(0.34, 0.15, 0.17, red, 1.14, -0.4, pz, 0.02);
  const pumpTop = -0.325;
  for (const x of [1.0, 1.28]) for (const y of [-0.45, -0.35]) hex(0.016, 0.01, x, y, PRESS.baseFront + 0.07, v(0, 0, 1));
  // Filler cap on the reservoir, towards the back.
  hex(0.024, 0.02, 1.07, pumpTop, pz - 0.05);
  // Plunger housing with the lever's pivot link on top.
  cyl(0.034, 0.038, 0.09, steel, 1.25, pumpTop + 0.045, pz, 32);
  const pivot = v(1.25, pumpTop + 0.1, pz);
  for (const dz of [-0.03, 0.03]) box(0.05, 0.03, 0.008, oxide, pivot.x, pivot.y - 0.01, pz + dz, 0.002);
  // Release valve: knurled knob on the front.
  const knob = add(new THREE.Mesh(knurlGeo(0.032, 0.03), oxide));
  knob.quaternion.setFromUnitVectors(UP, v(0, 0, 1));
  knob.position.set(1.06, -0.42, pz + 0.1);
  between(0.012, v(1.06, -0.42, pz + 0.08), v(1.06, -0.42, pz + 0.09), zinc, 12);
  // Lever: socket, chrome handle angled up and out, rubber grip.
  cyl(0.012, 0.012, 0.075, zinc, pivot.x, pivot.y, pivot.z, 12).quaternion.setFromUnitVectors(UP, v(0, 0, 1));
  const handleEnd = v(1.7, 0.3, pz + 0.07);
  const socketEnd = pivot.clone().lerp(handleEnd, 0.14);
  between(0.032, pivot, socketEnd, oxide, 20);
  between(0.02, socketEnd, handleEnd, chrome, 20);
  const gripStart = socketEnd.clone().lerp(handleEnd, 0.78);
  between(0.029, gripStart, handleEnd.clone().lerp(gripStart, -0.04), rubber, 20);
  // Gauge on a short standpipe at the left of the pump, facing the front.
  const gaugeAt = v(1.0, -0.16, pz + 0.03);
  between(0.012, v(1.0, pumpTop, pz), v(1.0, gaugeAt.y - 0.1, pz), zinc, 12);
  const gaugeGroup = new THREE.Group();
  gaugeGroup.position.copy(gaugeAt);
  group.add(gaugeGroup);
  const r = 0.1;
  const bezel = add(new THREE.Mesh(new THREE.CylinderGeometry(r * 1.13, r * 1.13, 0.045, 48), chrome), gaugeGroup);
  bezel.rotation.x = Math.PI / 2;
  hex(0.022, 0.03, 0, -r * 1.13 - 0.02, 0, UP, zinc, gaugeGroup);
  const faceTex = texture(drawGaugeFace());
  textures.push(faceTex);
  const faceMat = new THREE.MeshStandardMaterial({ map: faceTex, roughness: 0.5 });
  mats.push(faceMat);
  const face = new THREE.Mesh(new THREE.CircleGeometry(r, 48), faceMat);
  face.position.z = 0.023;
  gaugeGroup.add(face);
  const needleMat = new THREE.MeshStandardMaterial({ color: 0xb71c1c, roughness: 0.4 });
  mats.push(needleMat);
  const needle = new THREE.Mesh(new THREE.BoxGeometry(r * 0.85, 0.006, 0.003), needleMat);
  needle.geometry.translate(r * 0.3, 0, 0);
  needle.position.z = 0.027;
  gaugeGroup.add(needle);
  const hub = cyl(0.008, 0.008, 0.006, oxide, 0, 0, 0.028, 16, gaugeGroup);
  hub.rotation.x = Math.PI / 2;
  const glassMat = new THREE.MeshPhysicalMaterial({ transparent: true, opacity: 0.12, roughness: 0, metalness: 0, clearcoat: 1, envMapIntensity: 1.5 });
  mats.push(glassMat);
  const glass = new THREE.Mesh(new THREE.CircleGeometry(r * 1.04, 48), glassMat);
  glass.position.z = 0.031;
  glass.userData.noAO = true;
  gaugeGroup.add(glass);

  // ----- Hose from the cylinder port down the right-hand side to the pump, with crimped fittings -----
  const pumpInlet = v(1.13, pumpTop, pz);
  const hoseCurve = new THREE.CatmullRomCurve3([
    elbowEnd.clone().add(v(0, 0.08, 0)),
    elbowEnd.clone().add(v(0.18, 0.2, 0.08)),
    v(1.3, 1.85, 0.45),
    v(1.4, 0.7, 0.72),
    v(1.34, 0.05, 0.92),
    pumpInlet.clone().add(v(0.02, 0.16, 0)),
  ]);
  add(new THREE.Mesh(new THREE.TubeGeometry(hoseCurve, 120, 0.03, 16), rubber));
  const fitting = (at: THREE.Vector3, toward: THREE.Vector3, to: THREE.Vector3) => {
    // Crimped ferrule over the hose, then the swivel nut, then a short stem into the port.
    const dir = toward.clone().sub(at).normalize();
    const ferruleEnd = at.clone().addScaledVector(dir, -0.09);
    const ferrule = between(0.04, at, ferruleEnd, zinc, 20);
    for (let k = 1; k <= 3; k++) {
      const ring = add(new THREE.Mesh(new THREE.TorusGeometry(0.04, 0.004, 6, 24), slot));
      ring.position.copy(at).addScaledVector(dir, -0.022 * k);
      ring.quaternion.setFromUnitVectors(v(0, 0, 1), dir);
    }
    void ferrule;
    const nutAt = ferruleEnd.clone();
    const nut = hex(0.046, 0.035, 0, 0, 0, dir.clone().negate(), zinc);
    nut.position.copy(nutAt);
    between(0.026, nutAt, to, zinc, 16);
  };
  fitting(hoseCurve.getPoint(0), hoseCurve.getPoint(0.02), elbowEnd);
  fitting(hoseCurve.getPoint(1), hoseCurve.getPoint(0.98), pumpInlet);

  // ----- Ram: painted beam on a machined platen, hazard stripe, bronze-lined guide bushings, rod coupling -----
  const ram = new THREE.Group();
  group.add(ram);
  const platenH = 0.07;
  box(1.86, platenH, plateD, steel, 0, platenH / 2, 0, 0.01, ram);
  const beamD = plateD * 0.84;
  const beamH = plateH - platenH;
  box(1.8, beamH, beamD, paint, 0, platenH + beamH / 2, 0, 0.018, ram);
  for (const zSide of [1, -1]) weld(v(-0.88, platenH + 0.004, (zSide * beamD) / 2), v(0.88, platenH + 0.004, (zSide * beamD) / 2), 0.008);
  // The stage adds the ram group to the scene; move the welds made on `group` into it.
  for (const o of group.children.slice(-2)) ram.attach(o);
  const hz = texture(drawHazard());
  hz.wrapS = THREE.RepeatWrapping;
  hz.repeat.x = 3;
  textures.push(hz);
  const stripeMat = new THREE.MeshPhysicalMaterial({ map: hz, roughness: 0.55, clearcoat: 0.3, normalMap: paintMaps.normalMap });
  mats.push(stripeMat);
  const stripe = add(new THREE.Mesh(new THREE.PlaneGeometry(1.7, 0.075), stripeMat), ram);
  stripe.position.set(0, platenH + beamH / 2, beamD / 2 + 0.001);
  // Cap screws along the platen's front and back lips.
  for (const zSide of [1, -1]) for (let x = -0.8; x <= 0.81; x += 0.2) hex(0.02, 0.014, x, platenH, zSide * (plateD / 2 - 0.045), UP, oxide, ram);
  for (const x of [-1, 1]) {
    cyl(0.15, 0.15, plateH + 0.04, paint, x, plateH / 2, 0, 48, ram);
    for (const y of [-0.02, plateH + 0.02]) cyl(0.155, 0.155, 0.018, brass, x, y, 0, 48, ram);
    // Grease nipple on each bushing.
    const nipple = between(0.008, v(x, plateH * 0.6, 0.15), v(x, plateH * 0.6, 0.175), zinc, 10, ram);
    void nipple;
    const ball = add(new THREE.Mesh(new THREE.SphereGeometry(0.011, 12, 8), zinc), ram);
    ball.position.set(x, plateH * 0.6, 0.18);
  }
  cyl(0.24, 0.26, 0.05, steel, 0, plateH + 0.025, 0, 48, ram);
  for (let k = 0; k < 6; k++) {
    const a = (k / 6) * Math.PI * 2;
    hex(0.02, 0.016, Math.cos(a) * 0.215, plateH + 0.05, Math.sin(a) * 0.215, UP, oxide, ram);
  }
  for (const x of [-0.6, -0.3, 0.3, 0.6]) for (const z of [-0.36, 0.36]) hex(0.026, 0.016, x, plateH, z, UP, oxide, ram);

  const rod = add(new THREE.Mesh(new THREE.CylinderGeometry(0.17, 0.17, 1, 64), chrome));
  const a0 = (135 * Math.PI) / 180;
  let shown = 0;
  return {
    group,
    ram,
    rod,
    setGauge(kg) {
      // A real needle lags and settles a little.
      shown += (Math.min(1.02, gaugeFrac(kg)) - shown) * 0.25;
      needle.rotation.z = -(a0 + ((270 * Math.PI) / 180) * shown);
    },
    dispose() {
      for (const m of maps) m.dispose();
      for (const t of textures) t.dispose();
      group.traverse((o) => {
        if (o instanceof THREE.Mesh) o.geometry.dispose();
      });
      for (const m of mats) m.dispose();
      (decal.material as THREE.Material).dispose();
    },
  };
}
