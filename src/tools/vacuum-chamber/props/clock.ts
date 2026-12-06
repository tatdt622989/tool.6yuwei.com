import * as THREE from 'three';
import { loudness } from '../logic';
import { canvas, clearMaterial, disposeTree, glassy, texture, type Make } from './parts';

const R = 0.2;
const CY = 0.27;

function face(): THREE.CanvasTexture {
  const [c, g] = canvas(512, 512);
  g.fillStyle = '#dcd7ca';
  g.fillRect(0, 0, 512, 512);
  g.translate(256, 256);
  g.fillStyle = g.strokeStyle = '#17181b';
  g.textAlign = 'center';
  g.textBaseline = 'middle';
  for (let i = 0; i < 60; i++) {
    g.save();
    g.rotate((i / 60) * Math.PI * 2);
    g.fillRect(i % 5 ? -2 : -4, -238, i % 5 ? 4 : 8, i % 5 ? 12 : 24);
    g.restore();
  }
  g.font = '800 58px system-ui, sans-serif';
  for (let h = 1; h <= 12; h++) g.fillText(String(h), Math.sin((h / 6) * Math.PI) * 176, -Math.cos((h / 6) * Math.PI) * 176 + 3);
  return texture(c);
}

/** A wind-up alarm clock that rings all through a run; only the air decides whether you hear it. */
export const make: Make = () => {
  const root = new THREE.Group();
  const clock = new THREE.Group();
  root.add(clock);
  const paint = new THREE.MeshPhysicalMaterial({ color: 0x9c0d10, roughness: 0.3, clearcoat: 1, clearcoatRoughness: 0.06 });
  const chrome = new THREE.MeshStandardMaterial({ color: 0xd3d8dd, metalness: 1, roughness: 0.22 });
  const black = new THREE.MeshStandardMaterial({ color: 0x141518, roughness: 0.4, metalness: 0.3 });
  const add = (geo: THREE.BufferGeometry, mat: THREE.Material, x = 0, y = 0, z = 0, parent: THREE.Object3D = clock) => {
    const m = new THREE.Mesh(geo, mat);
    m.position.set(x, y, z);
    m.castShadow = m.receiveShadow = true;
    parent.add(m);
    return m;
  };
  const front = (g: THREE.BufferGeometry) => g.rotateX(Math.PI / 2);
  add(front(new THREE.CylinderGeometry(R, R, 0.15, 72)), paint, 0, CY);
  add(new THREE.TorusGeometry(R - 0.004, 0.025, 20, 72), paint, 0, CY, 0.07);
  add(new THREE.CircleGeometry(R - 0.016, 64), new THREE.MeshStandardMaterial({ map: face(), roughness: 0.7 }), 0, CY, 0.0765);
  const pane = glassy(new THREE.Mesh(new THREE.SphereGeometry(0.62, 48, 12, 0, Math.PI * 2, 0, 0.3), clearMaterial({ face: 0, edge: 0.25 })), 3);
  pane.rotation.x = Math.PI / 2;
  pane.position.set(0, CY, 0.09 - 0.62 + 0.026);
  clock.add(pane);

  // The hands show the visitor's own time.
  const now = new Date();
  const hand = (len: number, w: number, turn: number, z: number) => {
    const g = new THREE.BoxGeometry(w, len, 0.004);
    g.translate(0, len / 2 - 0.015, 0);
    const m = add(g, black, 0, CY, z);
    m.rotation.z = -turn * Math.PI * 2;
    return m;
  };
  hand(0.1, 0.014, ((now.getHours() % 12) + now.getMinutes() / 60) / 12, 0.081);
  hand(0.15, 0.009, now.getMinutes() / 60, 0.085);
  add(front(new THREE.CylinderGeometry(0.011, 0.011, 0.02, 24)), chrome, 0, CY, 0.085);

  for (const x of [-1, 1]) {
    const foot = add(new THREE.CylinderGeometry(0.012, 0.018, 0.12, 20), chrome, x * 0.12, 0.055, 0);
    foot.rotation.z = x * 0.42;
    // Bells, tilted outwards on short posts.
    const bell = new THREE.Group();
    bell.position.set(x * 0.115, CY + R * 0.86, 0);
    bell.rotation.z = -x * 0.5;
    clock.add(bell);
    add(new THREE.CylinderGeometry(0.007, 0.007, 0.07, 12), chrome, 0, 0.02, 0, bell);
    add(new THREE.SphereGeometry(0.085, 40, 16, 0, Math.PI * 2, 0, Math.PI * 0.46), Object.assign(chrome.clone(), { side: THREE.DoubleSide }), 0, -0.022, 0, bell);
    add(new THREE.SphereGeometry(0.013, 20, 12), chrome, 0, 0.066, 0, bell);
  }
  const handle = add(new THREE.TorusGeometry(0.1, 0.009, 12, 40, Math.PI), chrome, 0, CY + R + 0.07, 0);
  handle.scale.y = 0.75;
  const hammer = new THREE.Group();
  hammer.position.set(0, CY + R - 0.01, 0);
  clock.add(hammer);
  add(new THREE.CylinderGeometry(0.005, 0.005, 0.085, 10), black, 0, 0.042, 0, hammer);
  add(new THREE.CylinderGeometry(0.017, 0.017, 0.034, 20).rotateZ(Math.PI / 2), black, 0, 0.088, 0, hammer);

  // Rings of sound: as strong as the air that carries them.
  const waves = Array.from({ length: 4 }, (_, i) => {
    const mat = new THREE.MeshBasicMaterial({ color: 0xffd34d, transparent: true, opacity: 0, depthWrite: false });
    const m = glassy(new THREE.Mesh(new THREE.TorusGeometry(1, 0.012, 8, 96), mat), 4);
    m.position.set(0, CY + 0.12, -0.02);
    root.add(m);
    return { m, mat, t: i / 4 };
  });
  const bell = { on: false };
  let t = 0;
  let loud = 1;
  let quiet = false;

  return {
    root,
    bell,
    update(dt, kPa) {
      t += dt;
      loud = loudness(kPa);
      if (loud < 0.02) quiet = true;
      // The works keep going whatever the air does.
      if (!bell.on) {
        hammer.rotation.z = clock.rotation.z = clock.position.x = 0;
        for (const w of waves) w.m.visible = false;
        return;
      }
      hammer.rotation.z = Math.sin(t * 88) * 0.34;
      clock.position.x = Math.sin(t * 131) * 0.0016;
      clock.rotation.z = Math.sin(t * 97) * 0.005;
      for (const w of waves) {
        w.t = (w.t + dt * 0.9) % 1;
        w.m.scale.setScalar(0.24 + w.t * 0.3);
        w.mat.opacity = 0.75 * loud ** 0.6 * Math.sin(Math.PI * w.t) * (loud > 0.01 ? 1 : 0);
        w.m.visible = w.mat.opacity > 0.01;
      }
    },
    size: () => 1,
    reading: () => ({ kind: 'sound', value: loud }),
    top: () => CY + R + 0.15,
    happened: () => quiet,
    dispose: () => disposeTree(root),
  };
};
