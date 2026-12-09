// Soft and light things: a basketball, a teddy bear, a block of foam, a cardboard box and a ream of paper. The hooks
// tear them without the motor noticing much; what is fun is what flies (stuffing, foam beads, confetti).
import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { bumpTexture, canvasTexture, noise3 } from '../kit';
import { mat, mesh, type Make } from './look';

/** Orange pebbled rubber with the black seams of an eight-panel ball (no maker's marks). */
function ballSkin(): THREE.CanvasTexture {
  return canvasTexture(1024, 512, (g, w, h) => {
    g.fillStyle = '#d4621f';
    g.fillRect(0, 0, w, h);
    for (let i = 0; i < 1800; i++) {
      g.fillStyle = `rgba(${Math.random() < 0.5 ? '120,40,10' : '240,140,70'},0.08)`;
      g.fillRect(Math.random() * w, Math.random() * h, 3, 3);
    }
    g.strokeStyle = '#141210';
    g.lineWidth = 7;
    g.lineCap = 'round';
    // The equator and one great circle through the poles.
    g.beginPath();
    g.moveTo(0, h / 2);
    g.lineTo(w, h / 2);
    for (const x of [w * 0.25, w * 0.75]) {
      g.moveTo(x, 0);
      g.lineTo(x, h);
    }
    g.stroke();
    // The two curved seams, one in each half.
    for (const s of [-1, 1]) {
      g.beginPath();
      for (let x = 0; x <= w; x += 4) {
        const y = h / 2 + s * h * (0.36 - 0.18 * Math.cos(((x - w * 0.25) / w) * Math.PI * 2)) * (s > 0 ? 1 : 1);
        if (x === 0) g.moveTo(x, y);
        else g.lineTo(x, y);
      }
      g.stroke();
    }
  });
}

export const basketball: Make = () => {
  const root = new THREE.Group();
  const R = 0.3;
  const pebbles = bumpTexture(512, 2.2, (g, s) => {
    for (let i = 0; i < 5200; i++) {
      const x = Math.random() * s;
      const y = Math.random() * s;
      const grad = g.createRadialGradient(x, y, 0, x, y, 3.2);
      grad.addColorStop(0, 'rgba(255,255,255,0.7)');
      grad.addColorStop(1, 'rgba(128,128,128,0)');
      g.fillStyle = grad;
      g.fillRect(x - 4, y - 4, 8, 8);
    }
  }, [6, 3]);
  const skin = mat(new THREE.MeshPhysicalMaterial({ map: ballSkin(), normalMap: pebbles, normalScale: new THREE.Vector2(0.6, 0.6), roughness: 0.72, sheen: 0.3, sheenColor: new THREE.Color(0xffb27a) }), 0x23201e);
  const ball = mesh(new THREE.SphereGeometry(R, 72, 48), skin, root);
  ball.position.y = R;
  let flat = 0;
  return {
    root,
    bits: [
      { shape: 'strip', size: 0.16, colors: [0xd4621f, 0xc85a1a, 0xdc6c28], rough: 0.7, share: 0.7 },
      { shape: 'flake', size: 0.08, colors: [0x23201e, 0xd4621f], rough: 0.7, share: 0.3 },
    ],
    volume: 0.05,
    fly: { kind: { shape: 'strip', size: 0.12, colors: [0xd4621f, 0xc85a1a], rough: 0.7, share: 1, bounce: 0.5 }, count: 8 },
    voice: 'rubber',
    update(dt, s) {
      // Burst: it goes flat in a moment, then the hooks have only a rubber skin to tear.
      if (!s.burst || flat >= 1) return;
      flat = Math.min(1, flat + dt / 0.22);
      const k = 1 - (1 - flat) * (1 - flat);
      root.scale.set(1 + 0.05 * k, 1 - 0.3 * k, 1 + 0.08 * k);
    },
  };
};

/** Short, slightly uneven plush. */
const plush = () =>
  bumpTexture(512, 3, (g, s) => {
    for (let i = 0; i < 9000; i++) {
      const x = Math.random() * s;
      const y = Math.random() * s;
      const a = Math.random() * Math.PI * 2;
      const l = 3 + Math.random() * 5;
      g.strokeStyle = `rgba(${Math.random() < 0.5 ? '255,255,255' : '0,0,0'},0.25)`;
      g.lineWidth = 1.4;
      g.beginPath();
      g.moveTo(x, y);
      g.lineTo(x + Math.cos(a) * l, y + Math.sin(a) * l);
      g.stroke();
    }
  }, [3, 3]);

export const teddy: Make = () => {
  const root = new THREE.Group();
  const nm = plush();
  const fur = mat(new THREE.MeshPhysicalMaterial({ color: 0xb0743e, normalMap: nm, normalScale: new THREE.Vector2(0.9, 0.9), roughness: 0.95, sheen: 1, sheenColor: new THREE.Color(0xf2c48a), sheenRoughness: 0.55 }), 0xf4f1ea);
  const light = mat(new THREE.MeshPhysicalMaterial({ color: 0xe6c79c, normalMap: nm, normalScale: new THREE.Vector2(0.7, 0.7), roughness: 0.95, sheen: 1, sheenColor: new THREE.Color(0xfff0d8), sheenRoughness: 0.5 }), 0xf4f1ea);
  const black = mat(new THREE.MeshPhysicalMaterial({ color: 0x0c0a09, roughness: 0.12, clearcoat: 1 }), 0x0c0a09);
  const nose = mat(new THREE.MeshStandardMaterial({ color: 0x2a1a12, roughness: 0.6 }), 0x2a1a12);
  const blob = (r: [number, number, number], at: [number, number, number], m: THREE.Material, rot: [number, number, number] = [0, 0, 0]) => {
    const geo = new THREE.SphereGeometry(1, 48, 32);
    // A little lumpy, like stuffed cloth.
    const p = geo.attributes.position as THREE.BufferAttribute;
    for (let i = 0; i < p.count; i++) {
      const k = 1 + 0.04 * noise3(p.getX(i) * 2.2 + at[0] * 9, p.getY(i) * 2.2 + at[1] * 9, p.getZ(i) * 2.2);
      p.setXYZ(i, p.getX(i) * k, p.getY(i) * k, p.getZ(i) * k);
    }
    geo.computeVertexNormals();
    const m2 = mesh(geo, m, root);
    m2.scale.set(...r);
    m2.position.set(...at);
    m2.rotation.set(...rot);
    return m2;
  };
  blob([0.2, 0.25, 0.17], [0, 0.27, 0], fur);
  blob([0.12, 0.13, 0.07], [0, 0.28, 0.11], light);
  blob([0.165, 0.15, 0.15], [0, 0.6, 0.01], fur);
  for (const s of [-1, 1]) {
    blob([0.065, 0.065, 0.035], [s * 0.12, 0.74, -0.01], fur);
    blob([0.035, 0.035, 0.02], [s * 0.12, 0.74, 0.012], light);
    blob([0.065, 0.14, 0.065], [s * 0.2, 0.33, 0.05], fur, [0.4, 0, s * 0.55]);
    blob([0.08, 0.075, 0.13], [s * 0.12, 0.075, 0.12], fur);
    blob([0.06, 0.06, 0.012], [s * 0.12, 0.075, 0.248], light);
    blob([0.019, 0.019, 0.012], [s * 0.058, 0.65, 0.14], black);
  }
  blob([0.075, 0.055, 0.055], [0, 0.56, 0.13], light);
  blob([0.024, 0.016, 0.014], [0, 0.585, 0.18], nose);
  return {
    root,
    bits: [
      { shape: 'flake', size: 0.09, colors: [0xb0743e, 0xa0683a, 0xe6c79c], rough: 0.95, share: 0.55, flutter: true },
      { shape: 'chunk', size: 0.07, colors: [0xd9d5cc, 0xcdc8be], rough: 1, share: 0.45 },
    ],
    volume: 0.06,
    spray: { kind: 'fluff', rate: 70 },
    fly: { kind: { shape: 'chunk', size: 0.06, colors: [0xd9d5cc, 0xd2cec6], rough: 1, share: 1, flutter: true }, count: 16 },
    voice: 'fabric',
  };
};

export const foam: Make = () => {
  const root = new THREE.Group();
  // Expanded polystyrene: fused round beads.
  const beads = bumpTexture(512, 2.4, (g, s) => {
    for (let i = 0; i < 2400; i++) {
      const x = Math.random() * s;
      const y = Math.random() * s;
      const r = 4 + Math.random() * 4;
      const grad = g.createRadialGradient(x - r * 0.2, y - r * 0.2, 0, x, y, r);
      grad.addColorStop(0, 'rgba(255,255,255,0.8)');
      grad.addColorStop(0.8, 'rgba(160,160,160,0.4)');
      grad.addColorStop(1, 'rgba(80,80,80,0.5)');
      g.fillStyle = grad;
      g.beginPath();
      g.arc(x, y, r, 0, Math.PI * 2);
      g.fill();
    }
  }, [3, 3]);
  const m = mat(new THREE.MeshStandardMaterial({ color: 0xd6d5cf, normalMap: beads, normalScale: new THREE.Vector2(0.6, 0.6), roughness: 0.9 }), 0xd0cfc8);
  const block = mesh(new RoundedBoxGeometry(0.9, 0.5, 0.75, 3, 0.02), m, root);
  block.position.y = 0.25;
  return {
    root,
    bits: [
      { shape: 'cube', size: 0.08, colors: [0xd6d5cf, 0xdedcd6, 0xcfcec8], rough: 0.85, share: 0.8, bounce: 0.55 },
      { shape: 'chunk', size: 0.05, colors: [0xd6d5cf], rough: 0.85, share: 0.2, bounce: 0.55 },
    ],
    volume: 0.16,
    spray: { kind: 'beads', rate: 260 },
    fly: { kind: { shape: 'cube', size: 0.07, colors: [0xd6d5cf, 0xdedcd6], rough: 0.85, share: 1, bounce: 0.6 }, count: 18 },
    voice: 'foam',
  };
};

/** Brown board with fibres, a little darker at the folds. */
function cardboard(): THREE.CanvasTexture {
  const t = canvasTexture(512, 512, (g, w, h) => {
    g.fillStyle = '#b8874f';
    g.fillRect(0, 0, w, h);
    for (let i = 0; i < 3000; i++) {
      g.fillStyle = `rgba(${Math.random() < 0.5 ? '90,60,30' : '220,180,130'},0.06)`;
      g.fillRect(Math.random() * w, Math.random() * h, 1 + Math.random() * 10, 1);
    }
    // The flutes inside show faintly as stripes.
    for (let x = 0; x < w; x += 9) {
      g.fillStyle = 'rgba(80,50,20,0.035)';
      g.fillRect(x, 0, 4, h);
    }
  });
  t.wrapS = t.wrapT = THREE.RepeatWrapping;
  return t;
}

export const box: Make = () => {
  const root = new THREE.Group();
  const S = 0.85;
  const T = 0.014;
  const map = cardboard();
  const board = mat(new THREE.MeshStandardMaterial({ map, roughness: 0.92 }), 0xc89b64);
  const tape = mat(new THREE.MeshPhysicalMaterial({ color: 0xd9c39a, roughness: 0.35, clearcoat: 0.6, transparent: true, opacity: 0.85 }), 0xc89b64);
  const panel = (w: number, h: number, d: number, x: number, y: number, z: number) => {
    const p = mesh(new THREE.BoxGeometry(w, h, d), board, root);
    p.position.set(x, y, z);
    return p;
  };
  // Hollow: four sides, a bottom, and the two top flaps meeting in the middle under a strip of tape.
  panel(S, S, T, 0, S / 2, S / 2 - T / 2);
  panel(S, S, T, 0, S / 2, -S / 2 + T / 2);
  panel(T, S, S - 2 * T, S / 2 - T / 2, S / 2, 0);
  panel(T, S, S - 2 * T, -S / 2 + T / 2, S / 2, 0);
  panel(S - 2 * T, T, S - 2 * T, 0, T / 2, 0);
  for (const s of [-1, 1]) panel(S, T, S / 2 - 0.002, 0, S - T / 2, s * (S / 4));
  const strip = mesh(new THREE.BoxGeometry(0.15, 0.003, S + 0.002), tape, root);
  strip.position.set(0, S + 0.0015, 0);
  for (const s of [-1, 1]) {
    const down = mesh(new THREE.BoxGeometry(0.15, 0.18, 0.003), tape, root);
    down.position.set(0, S - 0.09, s * (S / 2 + 0.0015));
  }
  return {
    root,
    bits: [
      { shape: 'strip', size: 0.2, colors: [0xb8874f, 0xa97a45, 0xc49460], rough: 0.92, share: 0.6 },
      { shape: 'flake', size: 0.12, colors: [0xb8874f, 0xc49460], rough: 0.92, share: 0.4, flutter: true },
    ],
    volume: 0.06,
    fly: { kind: { shape: 'flake', size: 0.1, colors: [0xb8874f, 0xc49460], rough: 0.92, share: 1, flutter: true }, count: 12 },
    voice: 'paper',
  };
};

export const paper: Make = () => {
  const root = new THREE.Group();
  const W = 0.75;
  const H = 0.53;
  const D = 0.125;
  // Edges of 500 sheets: fine lines, a little uneven.
  const edges = canvasTexture(256, 512, (g, w, h) => {
    g.fillStyle = '#dcdad4';
    g.fillRect(0, 0, w, h);
    for (let x = 0; x < w; x += 2) {
      g.fillStyle = `rgba(130,128,120,${0.12 + Math.random() * 0.2})`;
      g.fillRect(x, 0, 1, h);
    }
  });
  const face = mat(new THREE.MeshStandardMaterial({ color: 0xdcdad4, roughness: 0.9 }), 0xd8d6d0);
  const side = mat(new THREE.MeshStandardMaterial({ map: edges, roughness: 0.95 }), 0xd8d6d0);
  // BoxGeometry faces: +x, -x, +y, -y, +z, -z. The sheets lie in x–y, so the edges show on the four narrow sides.
  const stack = mesh(new THREE.BoxGeometry(W, H, D), [side, side, side, side, face, face], root);
  stack.position.y = H / 2;
  // A plain wrapper round the lower part, with a blue band; the sheets show above it.
  const wrapTex = canvasTexture(256, 128, (g, w, h) => {
    g.fillStyle = '#e2ddd2';
    g.fillRect(0, 0, w, h);
    g.fillStyle = '#2e6db4';
    g.fillRect(0, h * 0.55, w, h * 0.16);
    for (let i = 0; i < 300; i++) {
      g.fillStyle = 'rgba(120,110,90,0.06)';
      g.fillRect(Math.random() * w, Math.random() * h, 1 + Math.random() * 6, 1);
    }
  });
  const wrapper = mat(new THREE.MeshStandardMaterial({ map: wrapTex, roughness: 0.85 }), 0xd8d6d0);
  const wrapH = H * 0.66;
  const wrap = mesh(new THREE.BoxGeometry(W + 0.008, wrapH, D + 0.008), [wrapper, wrapper, wrapper, wrapper, wrapper, wrapper], root);
  wrap.position.y = wrapH / 2 - 0.002;
  // The few sheets on the outside are slightly out of line.
  for (const s of [-1, 1]) {
    const sheet = mesh(new THREE.BoxGeometry(W - 0.004, H - 0.006, 0.0025), face, root);
    sheet.position.set(0.004 * s, H / 2 + 0.003, s * (D / 2 + 0.0013));
    sheet.rotation.z = 0.006 * s;
  }
  return {
    root,
    bits: [
      { shape: 'flake', size: 0.07, colors: [0xdcdad4, 0xe2e0da, 0xd4d2cc], rough: 0.9, share: 0.7, flutter: true },
      { shape: 'strip', size: 0.14, colors: [0xdcdad4, 0xe2e0da], rough: 0.9, share: 0.3, flutter: true },
    ],
    volume: 0.05,
    fly: { kind: { shape: 'flake', size: 0.06, colors: [0xe2e0da, 0xdcdad4], rough: 0.9, share: 1, flutter: true }, count: 40 },
    voice: 'paper',
  };
};
