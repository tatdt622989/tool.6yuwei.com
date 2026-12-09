// Hard things: a block of ice, a wooden plank fed end first, a hard drive, a die-cast toy car, a small rubber tyre, a
// bowling ball and a solid steel bar. The last three are where the machine has to work hard, or gives up.
import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { bumpTexture, canvasTexture, noise3 } from '../kit';
import { mat, mesh, type Make } from './look';

export const ice: Make = () => {
  const root = new THREE.Group();
  const [W, H, D] = [0.75, 0.5, 0.5];
  // Melting a little: soft edges, and a cloudy white core where the air was trapped as it froze.
  const frost = bumpTexture(256, 1.2, (g, s) => {
    for (let i = 0; i < 260; i++) {
      g.strokeStyle = `rgba(255,255,255,${0.2 + Math.random() * 0.3})`;
      g.lineWidth = 1 + Math.random() * 2;
      g.beginPath();
      const x = Math.random() * s;
      const y = Math.random() * s;
      g.moveTo(x, y);
      g.lineTo(x + (Math.random() - 0.5) * 40, y + (Math.random() - 0.5) * 40);
      g.stroke();
    }
  });
  const clear = mat(new THREE.MeshPhysicalMaterial({ color: 0xc8e4f2, roughness: 0.16, normalMap: frost, normalScale: new THREE.Vector2(0.35, 0.35), transparent: true, opacity: 0.68, clearcoat: 1, envMapIntensity: 1.6, depthWrite: false }), 0xe4f4fb);
  const block = mesh(new RoundedBoxGeometry(W, H, D, 4, 0.04), clear, root);
  block.position.y = H / 2;
  block.renderOrder = 3;
  block.castShadow = false;
  const cloudy = canvasTexture(256, 256, (g, w, h) => {
    g.fillStyle = '#ffffff';
    g.fillRect(0, 0, w, h);
    for (let i = 0; i < 140; i++) {
      g.strokeStyle = `rgba(180,210,230,${0.2 + Math.random() * 0.3})`;
      g.lineWidth = 1;
      const x = Math.random() * w;
      g.beginPath();
      g.moveTo(x, h * 0.2);
      g.lineTo(x + (Math.random() - 0.5) * 8, h * 0.8);
      g.stroke();
    }
  });
  const core = mesh(new RoundedBoxGeometry(W * 0.74, H * 0.76, D * 0.7, 4, 0.12), mat(new THREE.MeshStandardMaterial({ map: cloudy, color: 0xe8f4fb, roughness: 0.9, transparent: true, opacity: 0.32, depthWrite: false }), 0xf4faff), root);
  core.position.y = H / 2;
  core.renderOrder = 2;
  return {
    root,
    bits: [
      { shape: 'cube', size: 0.08, colors: [0xdff2fb, 0xeaf6fc, 0xffffff], rough: 0.1, clear: true, share: 0.7, bounce: 0.4 },
      { shape: 'chunk', size: 0.06, colors: [0xf4faff, 0xffffff], rough: 0.4, share: 0.3, bounce: 0.4 },
    ],
    volume: 0.19,
    spray: { kind: 'mist', rate: 110 },
    fly: { kind: { shape: 'cube', size: 0.06, colors: [0xdff2fb, 0xffffff], rough: 0.1, clear: true, share: 1, bounce: 0.5 }, count: 26 },
    voice: 'ice',
    tear: 0.6,
  };
};

/** Pine: pale wood with darker grain running along it and one knot. */
function pineSide(rand: () => number): THREE.CanvasTexture {
  return canvasTexture(128, 1024, (g, w, h) => {
    g.fillStyle = '#ddb57e';
    g.fillRect(0, 0, w, h);
    for (let i = 0; i < 14; i++) {
      const x0 = rand() * w;
      g.strokeStyle = `rgba(${150 + rand() * 30},${95 + rand() * 20},${45 + rand() * 15},${0.35 + rand() * 0.35})`;
      g.lineWidth = 1 + rand() * 3;
      g.beginPath();
      for (let y = 0; y <= h; y += 16) {
        const near = Math.exp(-(((y - h * 0.62) / 70) ** 2));
        g.lineTo(x0 + Math.sin(y * 0.01 + i) * 6 + near * (x0 - w * 0.55) * 0.5, y);
      }
      g.stroke();
    }
    // The knot.
    const grad = g.createRadialGradient(w * 0.55, h * 0.62, 2, w * 0.55, h * 0.62, 18);
    grad.addColorStop(0, '#5a3418');
    grad.addColorStop(0.6, '#8a5428');
    grad.addColorStop(1, 'rgba(160,110,60,0)');
    g.fillStyle = grad;
    g.beginPath();
    g.ellipse(w * 0.55, h * 0.62, 16, 26, 0, 0, Math.PI * 2);
    g.fill();
  });
}

export const plank: Make = ({ rand }) => {
  const root = new THREE.Group();
  const [W, H, D] = [0.23, 1.13, 0.1];
  const side = mat(new THREE.MeshStandardMaterial({ map: pineSide(rand), roughness: 0.75 }), 0xe8c48e);
  const rings = canvasTexture(256, 128, (g, w, h) => {
    g.fillStyle = '#d6ac72';
    g.fillRect(0, 0, w, h);
    for (let r = 8; r < 320; r += 10 + rand() * 6) {
      g.strokeStyle = `rgba(140,90,40,${0.35 + rand() * 0.25})`;
      g.lineWidth = 2;
      g.beginPath();
      g.arc(w * 0.3, h * 1.6, r, 0, Math.PI * 2);
      g.stroke();
    }
  });
  const end = mat(new THREE.MeshStandardMaterial({ map: rings, roughness: 0.85 }), 0xe8c48e);
  const board = mesh(new THREE.BoxGeometry(W, H, D, 1, 8, 1), [side, side, end, end, side, side], root);
  board.position.y = H / 2;
  return {
    root,
    bits: [
      { shape: 'stick', size: 0.12, colors: [0xddb57e, 0xe8c48e, 0xc99d64], rough: 0.8, share: 0.55 },
      { shape: 'chunk', size: 0.06, colors: [0xddb57e, 0xe8c48e], rough: 0.8, share: 0.3 },
      { shape: 'flake', size: 0.05, colors: [0xe8c48e, 0xf0d4a4], rough: 0.85, share: 0.15, flutter: true },
    ],
    volume: 0.026,
    spray: { kind: 'dust', rate: 150 },
    fly: { kind: { shape: 'stick', size: 0.11, colors: [0xddb57e, 0xe8c48e], rough: 0.8, share: 1, bounce: 0.4 }, count: 24 },
    voice: 'wood',
  };
};

export const drive: Make = () => {
  const root = new THREE.Group();
  const [L, W, T] = [0.37, 0.26, 0.065];
  const body = new THREE.Group();
  // The cast aluminium cover: plain, with a raised ring over the spindle motor and screws round the edge.
  const cover = canvasTexture(512, 360, (g, w, h) => {
    g.fillStyle = '#c4c8cc';
    g.fillRect(0, 0, w, h);
    for (let i = 0; i < 1500; i++) {
      g.fillStyle = `rgba(${Math.random() < 0.5 ? '255,255,255' : '90,95,100'},0.05)`;
      g.fillRect(Math.random() * w, Math.random() * h, 1, 1);
    }
    // A blank white sticker.
    g.fillStyle = '#eef0f1';
    g.fillRect(w * 0.08, h * 0.12, w * 0.5, h * 0.76);
    g.fillStyle = '#d4d8dc';
    for (let y = 0; y < 6; y++) g.fillRect(w * 0.12, h * (0.2 + y * 0.1), w * (0.25 + (y % 3) * 0.08), 6);
    g.strokeStyle = '#9aa0a6';
    g.lineWidth = 6;
    g.beginPath();
    g.arc(w * 0.78, h * 0.5, h * 0.15, 0, Math.PI * 2);
    g.stroke();
    g.fillStyle = '#5a6066';
    for (const [x, y] of [[0.03, 0.06], [0.97, 0.06], [0.03, 0.94], [0.97, 0.94], [0.5, 0.06], [0.5, 0.94]]) {
      g.beginPath();
      g.arc(w * x, h * y, 7, 0, Math.PI * 2);
      g.fill();
    }
  });
  const alu = mat(new THREE.MeshStandardMaterial({ map: cover, metalness: 0.85, roughness: 0.38 }), 0xc8ccd0);
  const side = mat(new THREE.MeshStandardMaterial({ color: 0xb4b9be, metalness: 0.9, roughness: 0.45 }), 0xc8ccd0);
  const pcbTex = canvasTexture(512, 360, (g, w, h) => {
    g.fillStyle = '#1f5a34';
    g.fillRect(0, 0, w, h);
    g.strokeStyle = 'rgba(160,200,140,0.35)';
    g.lineWidth = 2;
    for (let i = 0; i < 70; i++) {
      g.beginPath();
      let x = Math.random() * w;
      let y = Math.random() * h;
      g.moveTo(x, y);
      for (let k = 0; k < 3; k++) {
        if (k % 2) x += (Math.random() - 0.5) * 120;
        else y += (Math.random() - 0.5) * 120;
        g.lineTo(x, y);
      }
      g.stroke();
    }
    g.fillStyle = '#16181a';
    for (const [x, y, a, b] of [[0.3, 0.4, 70, 70], [0.6, 0.55, 50, 40], [0.45, 0.2, 40, 26]]) g.fillRect(w * x, h * y, a, b);
  });
  const pcb = mat(new THREE.MeshStandardMaterial({ map: pcbTex, roughness: 0.55 }), 0x1f5a34);
  const shell = mesh(new RoundedBoxGeometry(L, T, W, 2, 0.006), [side, side, alu, pcb, side, side], body);
  shell.position.y = T / 2;
  const port = mesh(new THREE.BoxGeometry(0.012, 0.03, 0.15), mat(new THREE.MeshStandardMaterial({ color: 0x16181a, roughness: 0.6 }), 0x16181a), body);
  port.position.set(L / 2 + 0.004, 0.02, -0.03);
  // On its edge, cover towards the front.
  body.rotation.x = Math.PI / 2;
  body.position.set(0, W / 2, -T / 2);
  root.add(body);
  return {
    root,
    bits: [
      { shape: 'chunk', size: 0.05, colors: [0xc4c8cc, 0xb4b9be], rough: 0.4, metal: 0.9, share: 0.5 },
      { shape: 'shard', size: 0.05, colors: [0xe8ecef], rough: 0.08, metal: 1, share: 0.25 },
      { shape: 'flake', size: 0.045, colors: [0x1f5a34, 0x2a6a40], rough: 0.5, share: 0.25 },
    ],
    volume: 0.006,
    fly: { kind: { shape: 'shard', size: 0.05, colors: [0xe8ecef], rough: 0.08, metal: 1, share: 1, bounce: 0.4 }, count: 10 },
    voice: 'metal',
    tear: 0.5,
  };
};

export const toycar: Make = () => {
  const root = new THREE.Group();
  const paint = mat(new THREE.MeshPhysicalMaterial({ color: 0xc41a1a, metalness: 0.45, roughness: 0.3, clearcoat: 1, clearcoatRoughness: 0.06 }), 0x9a9ea3);
  const glassM = mat(new THREE.MeshPhysicalMaterial({ color: 0x14181d, roughness: 0.05, metalness: 0.2, clearcoat: 1 }), 0x9a9ea3);
  const W = 0.21;
  // Side outline of a low coupe, with arches for the wheels.
  const s = new THREE.Shape();
  s.moveTo(-0.31, 0.05);
  s.lineTo(-0.27, 0.035);
  s.absarc(-0.2, 0.04, 0.066, Math.PI, 0, true);
  s.lineTo(0.134, 0.035);
  s.absarc(0.2, 0.04, 0.066, Math.PI, 0, true);
  s.lineTo(0.3, 0.04);
  s.quadraticCurveTo(0.318, 0.06, 0.312, 0.085);
  s.lineTo(0.27, 0.1);
  s.lineTo(0.1, 0.112);
  s.lineTo(-0.24, 0.118);
  s.lineTo(-0.3, 0.112);
  s.quadraticCurveTo(-0.318, 0.09, -0.31, 0.05);
  const bevel = { depth: W - 0.04, bevelEnabled: true, bevelThickness: 0.02, bevelSize: 0.012, bevelSegments: 4, curveSegments: 24 };
  const bodyGeo = new THREE.ExtrudeGeometry(s, bevel);
  bodyGeo.translate(0, 0, -(W - 0.04) / 2);
  mesh(bodyGeo, paint, root);
  // The cabin: glass all round under a painted roof.
  const cab = new THREE.Shape();
  cab.moveTo(0.1, 0.11);
  cab.lineTo(0.02, 0.163);
  cab.lineTo(-0.12, 0.166);
  cab.lineTo(-0.235, 0.116);
  cab.closePath();
  const cabGeo = new THREE.ExtrudeGeometry(cab, { depth: W - 0.07, bevelEnabled: true, bevelThickness: 0.012, bevelSize: 0.006, bevelSegments: 2 });
  cabGeo.translate(0, 0, -(W - 0.07) / 2);
  mesh(cabGeo, glassM, root);
  const roof = new THREE.Shape();
  roof.moveTo(0.022, 0.166);
  roof.lineTo(-0.122, 0.169);
  roof.lineTo(-0.14, 0.16);
  roof.lineTo(0.03, 0.158);
  roof.closePath();
  const roofGeo = new THREE.ExtrudeGeometry(roof, { depth: W - 0.06, bevelEnabled: true, bevelThickness: 0.012, bevelSize: 0.004, bevelSegments: 2 });
  roofGeo.translate(0, 0, -(W - 0.06) / 2);
  mesh(roofGeo, paint, root);
  // Wheels: black tyres on silver rims.
  const tyre = mat(new THREE.MeshStandardMaterial({ color: 0x141414, roughness: 0.75 }), 0x141414);
  const rim = mat(new THREE.MeshStandardMaterial({ color: 0xd8dce0, metalness: 1, roughness: 0.2 }), 0xd8dce0);
  for (const x of [-0.2, 0.2])
    for (const z of [-1, 1]) {
      const t = mesh(new THREE.CylinderGeometry(0.058, 0.058, 0.045, 40).rotateX(Math.PI / 2), tyre, root);
      t.position.set(x, 0.058, z * (W / 2 - 0.005));
      const r = mesh(new THREE.CylinderGeometry(0.036, 0.036, 0.047, 24).rotateX(Math.PI / 2), rim, root);
      r.position.copy(t.position);
    }
  // Lights.
  const head = mat(new THREE.MeshStandardMaterial({ color: 0xfff6dc, emissive: 0xfff2c8, emissiveIntensity: 0.3, roughness: 0.2 }), 0xfff6dc);
  const tail = mat(new THREE.MeshStandardMaterial({ color: 0xff3030, emissive: 0x801010, emissiveIntensity: 0.4, roughness: 0.3 }), 0xff3030);
  for (const z of [-1, 1]) {
    const h = mesh(new THREE.BoxGeometry(0.012, 0.018, 0.04), head, root);
    h.position.set(0.316, 0.078, z * 0.07);
    const t = mesh(new THREE.BoxGeometry(0.012, 0.016, 0.045), tail, root);
    t.position.set(-0.318, 0.088, z * 0.07);
  }
  return {
    root,
    bits: [
      { shape: 'chunk', size: 0.06, colors: [0xc41a1a, 0xa81616, 0x9a9ea3], rough: 0.3, metal: 0.7, share: 0.65 },
      { shape: 'shard', size: 0.045, colors: [0x14181d], rough: 0.05, share: 0.15 },
      { shape: 'cube', size: 0.05, colors: [0x141414], rough: 0.75, share: 0.2 },
    ],
    volume: 0.014,
    fly: { kind: { shape: 'cube', size: 0.05, colors: [0x141414, 0xd8dce0], rough: 0.6, share: 1, bounce: 0.5 }, count: 6 },
    voice: 'metal',
    tear: 0.4,
  };
};

export const tyre: Make = () => {
  const root = new THREE.Group();
  const Ro = 0.4375;
  const Ri = Ro * 0.55;
  const half = 0.15;
  // The cross-section, from the inner bead round the sidewall, across the tread and back.
  const pts: THREE.Vector2[] = [];
  const add = (r: number, y: number) => pts.push(new THREE.Vector2(r, y));
  add(Ri, -half * 0.62);
  for (let i = 1; i <= 10; i++) {
    const u = i / 10;
    add(Ri + (Ro - 0.04 - Ri) * u, -half * (0.62 + 0.38 * Math.sin(u * Math.PI * 0.5)) - 0.012 * Math.sin(u * Math.PI));
  }
  for (let i = 0; i <= 24; i++) {
    const v = -half + 0.02 + (i / 24) * (2 * half - 0.04);
    add(Ro - 0.02 * (Math.abs(v) / half) ** 4, v);
  }
  for (let i = 10; i >= 1; i--) {
    const u = i / 10;
    add(Ri + (Ro - 0.04 - Ri) * u, half * (0.62 + 0.38 * Math.sin(u * Math.PI * 0.5)) + 0.012 * Math.sin(u * Math.PI));
  }
  add(Ri, half * 0.62);
  add(Ri, -half * 0.62);
  const geo = new THREE.LatheGeometry(pts, 180);
  // Cut the tread: blocks in a chevron pattern pressed into the running surface.
  const p = geo.attributes.position as THREE.BufferAttribute;
  for (let i = 0; i < p.count; i++) {
    const x = p.getX(i);
    const y = p.getY(i);
    const z = p.getZ(i);
    const r = Math.hypot(x, z);
    if (r < Ro - 0.03) continue;
    const a = Math.atan2(z, x);
    const chevron = Math.sin(a * 36 + Math.abs(y) * 26);
    const groove = chevron > 0.55 || Math.abs(y) < 0.012 ? 0.022 : 0;
    const k = (r - groove) / r;
    p.setX(i, x * k);
    p.setZ(i, z * k);
  }
  geo.computeVertexNormals();
  // Turned so it stands up and rolls along z: its axle along x.
  geo.rotateZ(Math.PI / 2);
  const grain = bumpTexture(256, 1.5, (g, s) => {
    for (let i = 0; i < 4000; i++) {
      g.fillStyle = `rgba(${Math.random() < 0.5 ? '255,255,255' : '0,0,0'},0.12)`;
      g.fillRect(Math.random() * s, Math.random() * s, 2, 2);
    }
  }, [8, 2]);
  const rubber = mat(new THREE.MeshPhysicalMaterial({ color: 0x1d1e20, roughness: 0.82, normalMap: grain, normalScale: new THREE.Vector2(0.4, 0.4), sheen: 0.4, sheenColor: new THREE.Color(0x5a5e66) }), 0x2a2b2e);
  const t = mesh(geo, rubber, root);
  t.position.y = Ro;
  return {
    root,
    bits: [
      { shape: 'chunk', size: 0.08, colors: [0x1d1e20, 0x252629, 0x18191b], rough: 0.85, share: 0.5 },
      { shape: 'strip', size: 0.16, colors: [0x1d1e20, 0x252629], rough: 0.85, share: 0.5 },
    ],
    volume: 0.09,
    fly: { kind: { shape: 'chunk', size: 0.07, colors: [0x1d1e20, 0x252629], rough: 0.85, share: 1, bounce: 0.55 }, count: 12 },
    voice: 'rubber',
  };
};

export const bowling: Make = ({ rand }) => {
  const root = new THREE.Group();
  const R = 0.27;
  // Marbled resin: swirls of deep blue and violet with pale streaks, and the three finger holes.
  const off = rand() * 10;
  const map = canvasTexture(512, 256, (g, w, h) => {
    const img = g.createImageData(w, h);
    for (let j = 0; j < h; j++)
      for (let i = 0; i < w; i++) {
        const lon = (i / w) * Math.PI * 2;
        const lat = (j / h) * Math.PI;
        const x = Math.sin(lat) * Math.cos(lon) * 2.2;
        const y = Math.cos(lat) * 2.2;
        const z = Math.sin(lat) * Math.sin(lon) * 2.2;
        const n = noise3(x + off, y, z) + 0.5 * noise3(x * 2.1, y * 2.1 + off, z * 2.1);
        const v = Math.sin((x + y * 0.6) * 2.4 + n * 3.2);
        const streak = Math.max(0, v) ** 6;
        const deep = 0.5 + 0.5 * Math.sin(n * 4 + off);
        const k = (j * w + i) * 4;
        img.data[k] = 24 + 70 * deep + 150 * streak;
        img.data[k + 1] = 22 + 10 * deep + 170 * streak;
        img.data[k + 2] = 110 + 60 * deep + 80 * streak;
        img.data[k + 3] = 255;
      }
    g.putImageData(img, 0, 0);
    // The finger holes, near the equator so they are not stretched.
    for (const [u, v, r] of [[0.24, 0.42, 11], [0.3, 0.42, 11], [0.27, 0.56, 13]]) {
      const grad = g.createRadialGradient(w * u, h * v, 0, w * u, h * v, r);
      grad.addColorStop(0, '#000');
      grad.addColorStop(0.75, '#050508');
      grad.addColorStop(0.9, '#3a3c48');
      grad.addColorStop(1, 'rgba(0,0,0,0)');
      g.fillStyle = grad;
      g.beginPath();
      g.ellipse(w * u, h * v, r, r * 1.9, 0, 0, Math.PI * 2);
      g.fill();
    }
  });
  const resin = mat(new THREE.MeshPhysicalMaterial({ map, roughness: 0.18, clearcoat: 1, clearcoatRoughness: 0.03, envMapIntensity: 1.3 }), 0x2a2440);
  const ball = mesh(new THREE.SphereGeometry(R, 72, 48), resin, root);
  ball.position.y = R;
  ball.rotation.set(0.5, 0.3, 0.2);
  return {
    root,
    bits: [{ shape: 'chunk', size: 0.08, colors: [0x2a2c8a, 0x4a2a8a], rough: 0.2, share: 1 }],
    volume: 0.08,
    voice: 'ball',
    tear: 0,
  };
};

export const steel: Make = () => {
  const root = new THREE.Group();
  const R = 0.05;
  const L = 1.25;
  // Hot-rolled bar: dark blue-grey mill scale, scuffed bright in places, rust in a few spots.
  const scale = canvasTexture(1024, 128, (g, w, h) => {
    g.fillStyle = '#3d434a';
    g.fillRect(0, 0, w, h);
    for (let i = 0; i < 900; i++) {
      g.fillStyle = `rgba(${Math.random() < 0.5 ? '120,130,140' : '25,28,32'},${0.1 + Math.random() * 0.15})`;
      g.fillRect(Math.random() * w, Math.random() * h, 4 + Math.random() * 30, 1 + Math.random() * 2);
    }
    for (let i = 0; i < 18; i++) {
      const grad = g.createRadialGradient(0, 0, 0, 0, 0, 14);
      grad.addColorStop(0, 'rgba(140,70,30,0.6)');
      grad.addColorStop(1, 'rgba(140,70,30,0)');
      g.save();
      g.translate(Math.random() * w, Math.random() * h);
      g.fillStyle = grad;
      g.fillRect(-14, -14, 28, 28);
      g.restore();
    }
  });
  const bar = mat(new THREE.MeshStandardMaterial({ map: scale, metalness: 0.9, roughness: 0.48 }), 0xb8bec4);
  const cut = mat(new THREE.MeshStandardMaterial({ color: 0xc8ced4, metalness: 1, roughness: 0.25 }), 0xc8ced4);
  const g = new THREE.CylinderGeometry(R, R, L, 48, 1);
  // The scale texture along the bar.
  const uv = g.attributes.uv as THREE.BufferAttribute;
  for (let i = 0; i < uv.count; i++) uv.setXY(i, uv.getY(i), uv.getX(i));
  g.rotateX(Math.PI / 2);
  const m = mesh(g, [bar, cut, cut], root);
  m.position.y = R;
  return {
    root,
    bits: [{ shape: 'chunk', size: 0.05, colors: [0x3d434a, 0xc8ced4], rough: 0.4, metal: 0.9, share: 1 }],
    volume: 0.01,
    voice: 'steel',
    tear: 0,
  };
};
