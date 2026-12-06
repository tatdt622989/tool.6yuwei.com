import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { clamp, smoothstep, suckerGrip } from '../logic';
import * as sfx from '../sfx';
import { GRAVITY, canvas, clearMaterial, disposeTree, glassy, texture, type Make } from './parts';

const PLATE = 0.8;

/** The cup's outline: pressed flat against the plate (`open` 0) or sprung back into a bell (1). Its rim is at y = 0. */
function cupProfile(open: number): THREE.Vector2[] {
  const h = 0.038 + 0.05 * open;
  const r = 0.125 - 0.014 * open;
  const out: THREE.Vector2[] = [];
  for (let i = 0; i <= 18; i++) {
    const a = i / 18;
    out.push(new THREE.Vector2(r * (1 - a) + 0.022 * a, -h * Math.sin(a * (Math.PI / 2)) ** (1.5 - 0.7 * open)));
  }
  for (const [x, y] of [[0.026, 0.008], [0.03, 0.016], [0.026, 0.03], [0.014, 0.036], [0, 0.036]]) out.push(new THREE.Vector2(x, -h - y));
  return out;
}

export const make: Make = (ctx) => {
  const root = new THREE.Group();
  const steel = new THREE.MeshStandardMaterial({ color: 0xc3c9d0, metalness: 1, roughness: 0.28 });
  const add = (m: THREE.Mesh, parent: THREE.Object3D = root) => {
    m.castShadow = m.receiveShadow = true;
    parent.add(m);
    return m;
  };
  add(new THREE.Mesh(new RoundedBoxGeometry(0.62, 0.03, 0.34, 3, 0.01), steel)).position.y = 0.015;
  for (const x of [-0.27, 0.27]) {
    add(new THREE.Mesh(new THREE.CylinderGeometry(0.016, 0.016, PLATE + 0.03, 24), steel)).position.set(x, (PLATE + 0.03) / 2, 0);
    add(new THREE.Mesh(new THREE.SphereGeometry(0.026, 24, 16), steel)).position.set(x, PLATE + 0.055, 0);
  }
  const plate = glassy(new THREE.Mesh(new RoundedBoxGeometry(0.64, 0.028, 0.32, 3, 0.008), clearMaterial({ tint: 0xa9e0d8, face: 0.14, edge: 0.75 })), 3);
  plate.position.y = PLATE + 0.014;
  root.add(plate);

  // Cup, hook and weight hang together; their origin is the cup's rim on the plate.
  const load = new THREE.Group();
  const rubber = new THREE.MeshPhysicalMaterial({ color: 0xa8180c, roughness: 0.28, clearcoat: 0.6, clearcoatRoughness: 0.2, side: THREE.DoubleSide });
  const cup = add(new THREE.Mesh(new THREE.LatheGeometry(cupProfile(0), 64), rubber), load);
  const rod = add(new THREE.Mesh(new THREE.CylinderGeometry(0.006, 0.006, 0.07, 12), steel), load);
  const loop = add(new THREE.Mesh(new THREE.TorusGeometry(0.022, 0.006, 12, 32), steel), load);
  const brass = new THREE.MeshStandardMaterial({ color: 0xe3b660, metalness: 1, roughness: 0.32 });
  const [c, g] = canvas(1024, 256);
  g.fillStyle = '#e3b660';
  g.fillRect(0, 0, 1024, 256);
  g.fillStyle = '#3d2a0c';
  g.font = '800 150px system-ui, sans-serif';
  g.textAlign = 'center';
  g.textBaseline = 'middle';
  for (const x of [0, 512, 1024]) g.fillText('1 kg', x, 134);
  const engraved = texture(c);
  engraved.wrapS = THREE.RepeatWrapping;
  const weight = new THREE.Group();
  const WH = 0.2;
  add(new THREE.Mesh(new THREE.CylinderGeometry(0.1, 0.1, WH, 64, 1, true), new THREE.MeshStandardMaterial({ map: engraved, metalness: 1, roughness: 0.34 })), weight).position.y = WH / 2;
  add(new THREE.Mesh(
    new THREE.LatheGeometry([[0, 0.085], [0.016, 0.083], [0.026, 0.07], [0.026, 0.056], [0.014, 0.044], [0.014, 0.022], [0.03, 0.012], [0.09, 0.008], [0.1, 0]].map(([x, y]) => new THREE.Vector2(x, y)), 64),
    Object.assign(brass, { side: THREE.DoubleSide }),
  ), weight).position.y = WH;
  load.add(weight);
  const hang = () => {
    rod.position.y = -0.1;
    loop.position.y = -0.155;
    weight.position.y = -0.155 - 0.105 - WH;
  };
  hang();
  root.add(load);
  load.position.y = PLATE;
  /** How far the weight has to fall. */
  const DROP = PLATE - (0.155 + 0.105 + WH) - 0.03;

  let grip = 1;
  let off = false;
  let fall = 0;
  let v = 0;
  let open = 0;
  let t = 0;
  return {
    root,
    update(dt, kPa) {
      t += dt;
      if (!off) {
        grip = suckerGrip(kPa);
        // The last of the grip: it starts to creep.
        const slip = smoothstep(0.09, 0, grip);
        load.position.set(Math.sin(t * 47) * 0.0025 * slip, PLATE, 0);
        if (grip <= 0) {
          off = true;
          sfx.pop('cup', kPa);
        }
        return;
      }
      if (open < 1) {
        open = clamp(open + dt * 7);
        cup.geometry.dispose();
        cup.geometry = new THREE.LatheGeometry(cupProfile(open), 64);
      }
      if (fall < DROP || v !== 0) {
        v += -GRAVITY * dt;
        fall += v * dt;
        if (fall >= DROP) {
          fall = DROP;
          if (v > 0.9) {
            sfx.thud(v / 4);
            ctx.shake(0.03);
          }
          v = v > 0.5 ? -v * 0.22 : 0;
        }
      }
      load.position.set(0, PLATE - fall, 0);
      // With nothing holding it up, the cup tips over on the weight.
      const tip = smoothstep(DROP * 0.9, DROP, fall) * 1.4;
      const k = 1 - Math.exp(-dt * 7);
      for (const o of [cup, rod, loop]) o.rotation.z += (tip - o.rotation.z) * k;
      const a = cup.rotation.z;
      cup.position.set(-Math.sin(a) * 0.17, (Math.cos(a) - 1) * 0.17 - 0.02 * a, 0);
      rod.position.x = -Math.sin(a) * 0.06;
      rod.position.y = -0.1 + (Math.cos(a) - 1) * 0.06 - 0.02 * a;
    },
    size: () => 1,
    reading: () => ({ kind: 'grip', value: off ? 0 : grip }),
    top: () => PLATE + 0.09,
    happened: () => off,
    dispose: () => disposeTree(root),
  };
};
