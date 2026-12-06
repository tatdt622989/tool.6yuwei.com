// The vacuum chamber: a glass bell jar on a steel plate, a round base with a pressure gauge, an air valve and a lamp,
// and the vacuum pump standing behind it on a ribbed hose. Only the look lives here.
import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { brushedSteel, paintedMetal } from '../../lib/studio3d/pbr';
import { P0 } from './logic';
import { canvas, clearMaterial, disposeTree, glassy, texture } from './props/parts';

/** Inside of the jar: radius, and height in the middle. The plate's top is y = 0. */
export const JAR = { r: 0.98, h: 1.74 };
export const FLOOR_Y = -0.55;

export interface Rig {
  group: THREE.Group;
  /** Needle and lamp to this pressure; `open` turns the air valve (0–1); `run` shakes the pump. */
  set(kPa: number, open: number, run: boolean, t: number): void;
  dispose(): void;
}

/** Where the needle points: all the way round at full pressure, back to the stop in a vacuum. */
const dial = (kPa: number) => ((135 + 270 * (kPa / 100)) * Math.PI) / 180;

function gaugeFace(): THREE.CanvasTexture {
  const [c, g] = canvas(512, 512);
  g.fillStyle = '#f4f2ec';
  g.fillRect(0, 0, 512, 512);
  g.translate(256, 256);
  g.lineWidth = 20;
  g.strokeStyle = '#2b86d9';
  g.beginPath();
  g.arc(0, 0, 200, dial(0), dial(10));
  g.stroke();
  g.strokeStyle = g.fillStyle = '#1b1c1f';
  g.textAlign = 'center';
  g.textBaseline = 'middle';
  g.font = '700 46px system-ui, sans-serif';
  for (let v = 0; v <= 100; v += 5) {
    const a = dial(v);
    const major = v % 20 === 0;
    g.lineWidth = major ? 8 : 4;
    g.beginPath();
    g.moveTo(Math.cos(a) * (major ? 176 : 190), Math.sin(a) * (major ? 176 : 190));
    g.lineTo(Math.cos(a) * 220, Math.sin(a) * 220);
    g.stroke();
    if (major) g.fillText(String(v), Math.cos(a) * 132, Math.sin(a) * 132);
  }
  g.font = '800 40px system-ui, sans-serif';
  g.fillText('kPa', 0, 108);
  return texture(c);
}

export function buildChamber(): Rig {
  const group = new THREE.Group();
  const paintMaps = paintedMetal(11, new THREE.Color(0x2c68a0), [5, 2]);
  const paint = new THREE.MeshPhysicalMaterial({ ...paintMapsOf(paintMaps), normalScale: new THREE.Vector2(0.35, 0.35), roughness: 1, metalness: 1, clearcoat: 0.35, clearcoatRoughness: 0.4 });
  const steelMaps = brushedSteel(23, [2, 2]);
  const steel = new THREE.MeshStandardMaterial({ color: 0xaab1b9, ...paintMapsOf(steelMaps), normalScale: new THREE.Vector2(0.25, 0.25), roughness: 1.15, metalness: 1 });
  // Not all metal: bare steel shows no shadows, and things would seem to float on it.
  const plate = steel.clone();
  Object.assign(plate, { metalness: 0.68, color: new THREE.Color(0x98a0a9) });
  const chrome = new THREE.MeshStandardMaterial({ color: 0xe6eaee, metalness: 1, roughness: 0.14 });
  const rubber = new THREE.MeshPhysicalMaterial({ color: 0x0d0e10, roughness: 0.55, clearcoat: 0.3, clearcoatRoughness: 0.5 });
  const red = new THREE.MeshPhysicalMaterial({ color: 0xa81710, roughness: 0.35, clearcoat: 0.7 });
  const add = (geo: THREE.BufferGeometry, mat: THREE.Material, x = 0, y = 0, z = 0, parent: THREE.Object3D = group) => {
    const m = new THREE.Mesh(geo, mat);
    m.position.set(x, y, z);
    m.castShadow = m.receiveShadow = true;
    parent.add(m);
    return m;
  };
  const lathe = (pts: [number, number][], seg = 128) => new THREE.LatheGeometry(pts.map(([x, y]) => new THREE.Vector2(x, y)), seg);

  // ----- Base and plate -----
  add(lathe([[0, -0.52], [1.1, -0.52], [1.14, -0.5], [1.2, -0.12], [1.18, -0.085], [1.1, -0.075]]), paint);
  for (let i = 0; i < 4; i++) add(new THREE.CylinderGeometry(0.08, 0.09, 0.035, 32), rubber, Math.cos(i * 1.571 + 0.785) * 0.95, FLOOR_Y + 0.017, Math.sin(i * 1.571 + 0.785) * 0.95);
  add(lathe([[1.05, -0.078], [1.145, -0.078], [1.16, -0.066], [1.16, -0.012], [1.145, 0], [0, 0]]), plate);
  // Where the air goes out: a small grille at the back of the plate.
  const grille = add(new THREE.CylinderGeometry(0.075, 0.075, 0.006, 40), rubber, 0, 0.002, -0.74);
  for (let i = 0; i < 7; i++) add(new THREE.BoxGeometry(0.13, 0.004, 0.006), chrome, 0, 0.004, (i - 3) * 0.018, grille);
  // The seal the jar stands on.
  const seal = add(new THREE.TorusGeometry(1.012, 0.026, 16, 160), rubber, 0, 0.012);
  seal.rotation.x = Math.PI / 2;

  // ----- Bell jar: far side first, near side last, so what is inside sits between them -----
  const glass: [number, number][] = [[1.04, 0.02], [1.045, 0.05], [1.012, 0.075]];
  const shoulder = 1.06;
  for (let i = 0; i <= 10; i++) glass.push([1.01, 0.09 + ((shoulder - 0.09) * i) / 10]);
  for (let i = 1; i <= 34; i++) {
    const a = (i / 34) * (Math.PI / 2);
    glass.push([1.01 * Math.cos(a) ** 0.9, shoulder + (JAR.h + 0.03 - shoulder) * Math.sin(a) ** 0.96]);
  }
  glass[glass.length - 1][0] = 0;
  const jar = lathe(glass, 144);
  const back = glassy(new THREE.Mesh(jar, clearMaterial({ face: 0.015, edge: 0.26, env: 0.55, side: THREE.BackSide })), 1);
  const front = glassy(new THREE.Mesh(jar, clearMaterial({ face: 0, edge: 0.42, env: 0.85 })), 9);
  const top = JAR.h + 0.03;
  const knob = glassy(new THREE.Mesh(lathe([[0.05, -0.004], [0.036, 0.02], [0.036, 0.034], [0.066, 0.06], [0.08, 0.095], [0.066, 0.13], [0.03, 0.148], [0, 0.152]], 64), clearMaterial({ face: 0.08, edge: 0.7, env: 1.2 })), 10);
  knob.position.y = top;
  group.add(back, front, knob);

  // ----- Front of the base: gauge in the middle, air valve left, lamp right -----
  const panel = (angle: number) => {
    const g = new THREE.Group();
    g.position.set(Math.sin(angle) * 1.165, -0.285, Math.cos(angle) * 1.165);
    g.rotation.set(0, angle, 0);
    group.add(g);
    return g;
  };
  const gauge = panel(0);
  add(new THREE.CylinderGeometry(0.17, 0.175, 0.09, 64).rotateX(Math.PI / 2), chrome, 0, 0, 0.02, gauge);
  add(new THREE.TorusGeometry(0.163, 0.013, 16, 64), chrome, 0, 0, 0.066, gauge);
  add(new THREE.CircleGeometry(0.155, 64), new THREE.MeshBasicMaterial({ map: gaugeFace(), color: 0xb9b9b9 }), 0, 0, 0.0665, gauge);
  const needleGeo = new THREE.BoxGeometry(0.135, 0.009, 0.004);
  needleGeo.translate(0.045, 0, 0);
  const needle = add(needleGeo, new THREE.MeshStandardMaterial({ color: 0xc01a12, roughness: 0.5 }), 0, 0, 0.073, gauge);
  add(new THREE.CylinderGeometry(0.014, 0.014, 0.012, 24).rotateX(Math.PI / 2), rubber, 0, 0, 0.076, gauge);

  const valve = panel(-0.42);
  add(new THREE.CylinderGeometry(0.03, 0.036, 0.1, 32).rotateX(Math.PI / 2), chrome, 0, 0, 0.04, valve);
  const lever = new THREE.Group();
  lever.position.z = 0.095;
  valve.add(lever);
  add(new RoundedBoxGeometry(0.2, 0.042, 0.022, 3, 0.01), red, 0.06, 0, 0, lever);
  add(new THREE.CylinderGeometry(0.03, 0.03, 0.028, 32).rotateX(Math.PI / 2), chrome, 0, 0, 0, lever);

  const lamp = panel(0.42);
  add(new THREE.CylinderGeometry(0.05, 0.054, 0.05, 40).rotateX(Math.PI / 2), chrome, 0, 0, 0.03, lamp);
  const bulbMat = new THREE.MeshPhysicalMaterial({ color: 0x0a2a18, emissive: 0x18d868, emissiveIntensity: 1, roughness: 0.2, clearcoat: 1 });
  add(new THREE.SphereGeometry(0.038, 32, 16), bulbMat, 0, 0, 0.056, lamp);

  // ----- Pump behind on the right, with its hose -----
  const pump = new THREE.Group();
  pump.position.set(1.75, FLOOR_Y, -1.15);
  pump.rotation.y = -0.45;
  group.add(pump);
  add(new RoundedBoxGeometry(1.15, 0.06, 0.5, 3, 0.02), rubber, 0, 0.05, 0, pump);
  const motor = new THREE.CylinderGeometry(0.21, 0.21, 0.55, 64).rotateZ(Math.PI / 2);
  add(motor, paint, 0.22, 0.31, 0, pump);
  for (let i = 0; i < 18; i++) {
    const a = (i / 18) * Math.PI * 2;
    const fin = add(new THREE.BoxGeometry(0.46, 0.03, 0.012), paint, 0.22, 0.31 + Math.sin(a) * 0.218, Math.cos(a) * 0.218, pump);
    fin.rotation.x = -a;
  }
  add(new THREE.CylinderGeometry(0.2, 0.22, 0.08, 64).rotateZ(Math.PI / 2), rubber, 0.53, 0.31, 0, pump);
  add(new RoundedBoxGeometry(0.4, 0.46, 0.4, 4, 0.04), steel, -0.27, 0.31, 0, pump);
  add(new THREE.CylinderGeometry(0.05, 0.05, 0.14, 32), chrome, -0.27, 0.6, 0, pump);
  // Oil window.
  add(new THREE.CylinderGeometry(0.055, 0.055, 0.02, 32).rotateX(Math.PI / 2), chrome, -0.27, 0.26, 0.2, pump);
  add(new THREE.CircleGeometry(0.042, 32), new THREE.MeshPhysicalMaterial({ color: 0xb87612, roughness: 0.1, clearcoat: 1 }), -0.27, 0.26, 0.2115, pump);
  group.updateMatrixWorld(true);
  const end = pump.localToWorld(new THREE.Vector3(-0.27, 0.66, 0));
  const path = new THREE.CatmullRomCurve3([end, end.clone().add(new THREE.Vector3(-0.04, 0.22, 0)), end.clone().add(new THREE.Vector3(-0.3, 0.2, 0)), new THREE.Vector3(1.02, -0.18, -0.95), new THREE.Vector3(0.7, -0.3, -0.85)]);
  const hose = new THREE.TubeGeometry(path, 260, 0.05, 20);
  const hp = hose.attributes.position as THREE.BufferAttribute;
  const hn = hose.attributes.normal as THREE.BufferAttribute;
  for (let i = 0; i < hp.count; i++) {
    const rib = 0.007 * Math.sin(Math.floor(i / 21) * 1.25);
    hp.setXYZ(i, hp.getX(i) + hn.getX(i) * rib, hp.getY(i) + hn.getY(i) * rib, hp.getZ(i) + hn.getZ(i) * rib);
  }
  hose.computeVertexNormals();
  add(hose, rubber);

  return {
    group,
    set(kPa, open, run, t) {
      // Canvas angles run clockwise, the scene's anticlockwise.
      needle.rotation.z = -dial(Math.min(100, (kPa / P0) * 100)) + (run ? Math.sin(t * 60) * 0.006 : 0);
      lever.rotation.z = open * (Math.PI / 2);
      const air = kPa > P0 * 0.97;
      bulbMat.emissive.set(air ? 0x18d868 : 0xff3a1c);
      bulbMat.color.set(air ? 0x0a2a18 : 0x2e0a06);
      pump.position.y = FLOOR_Y + (run ? Math.sin(t * 190) * 0.0018 : 0);
    },
    dispose() {
      disposeTree(group);
      paintMaps.dispose();
      steelMaps.dispose();
    },
  };
}

/** The maps of a PBR set, without its dispose(). */
function paintMapsOf({ dispose: _, map, ...maps }: ReturnType<typeof paintedMetal>) {
  return map ? { map, ...maps } : maps;
}
