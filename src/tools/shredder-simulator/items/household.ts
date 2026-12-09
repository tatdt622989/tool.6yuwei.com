// Things from around the house and the office: a plastic bottle, five cans, a glass bottle, a stack of CDs, a bundle of
// pencils and a keyboard. Plain colours, no labels or makers' names.
import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { canvasTexture } from '../kit';
import { lathe, mat, mesh, type Make } from './look';

/** A lathe turned to lie along x, its base at -x. Points are [radius, distance along]. */
function lying(pts: [number, number][], seg = 64): THREE.LatheGeometry {
  const g = lathe(pts, seg);
  g.rotateZ(-Math.PI / 2);
  return g;
}

export const bottle: Make = () => {
  const root = new THREE.Group();
  const R = 0.135;
  const L = 0.82;
  const x0 = -L / 2;
  // A 1.5 litre bottle: petal foot, ribbed body, shoulder, neck and cap.
  const pts: [number, number][] = [[0, 0.012], [R * 0.55, 0], [R * 0.85, 0.01], [R, 0.05]];
  for (let i = 0; i <= 24; i++) {
    const u = 0.05 + (i / 24) * 0.4;
    pts.push([R * (1 - 0.035 * Math.max(0, Math.sin(i * 1.3) ** 8)), u]);
  }
  pts.push([R * 0.97, 0.5], [R * 0.86, 0.56], [R * 0.6, 0.62], [0.05, 0.66], [0.045, 0.68], [0.045, 0.7]);
  const clear = mat(new THREE.MeshPhysicalMaterial({ color: 0xcfe6f2, roughness: 0.06, metalness: 0, transparent: true, opacity: 0.32, clearcoat: 1, envMapIntensity: 1.6, depthWrite: false }), 0xbcd8e6);
  const body = mesh(lying(pts.map(([r, u]) => [r, u] as [number, number])), clear, root);
  body.position.set(x0, R, 0);
  body.castShadow = false;
  body.renderOrder = 3;
  // A plain label band.
  const labelTex = canvasTexture(512, 128, (g, w, h) => {
    g.fillStyle = '#1e88c8';
    g.fillRect(0, 0, w, h);
    g.strokeStyle = 'rgba(255,255,255,0.85)';
    g.lineWidth = 10;
    g.beginPath();
    for (let x = 0; x <= w; x += 8) g.lineTo(x, h / 2 + Math.sin((x / w) * Math.PI * 6) * 14);
    g.stroke();
  });
  const label = mat(new THREE.MeshStandardMaterial({ map: labelTex, roughness: 0.4 }), 0xe8eef2);
  const band = mesh(new THREE.CylinderGeometry(R * 1.004, R * 1.004, 0.2, 64, 1, true).rotateZ(Math.PI / 2), label, root);
  band.position.set(x0 + 0.27, R, 0);
  const cap = mat(new THREE.MeshPhysicalMaterial({ color: 0x1f63c6, roughness: 0.35, clearcoat: 0.6 }), 0x1f63c6);
  const c = mesh(new THREE.CylinderGeometry(0.052, 0.052, 0.06, 40).rotateZ(Math.PI / 2), cap, root);
  c.position.set(x0 + 0.725, R, 0);
  return {
    root,
    bits: [
      { shape: 'strip', size: 0.13, colors: [0xdcecf4, 0xe8f3f8], rough: 0.1, clear: true, share: 0.7 },
      { shape: 'flake', size: 0.08, colors: [0x1e88c8, 0xffffff], rough: 0.4, share: 0.25 },
      { shape: 'cube', size: 0.04, colors: [0x1f63c6], rough: 0.35, share: 0.05 },
    ],
    volume: 0.03,
    fly: { kind: { shape: 'strip', size: 0.1, colors: [0xdcecf4], rough: 0.1, clear: true, share: 1 }, count: 6 },
    voice: 'plastic',
  };
};

export const cans: Make = ({ rand }) => {
  const root = new THREE.Group();
  const R = 0.0825;
  const L = 0.3;
  // A can's outline from the base to the lid, turned to lie along z.
  const profile: [number, number][] = [[0, 0.012], [R * 0.7, 0.006], [R * 0.82, 0], [R * 0.95, 0.012], [R, 0.03], [R, L - 0.04], [R * 0.86, L - 0.008], [R * 0.84, L], [R * 0.8, L - 0.004], [0, L - 0.008]];
  const geo = lathe(profile, 56);
  geo.rotateX(Math.PI / 2);
  geo.translate(0, 0, -L / 2);
  const lidTex = canvasTexture(128, 128, (g, w, h) => {
    g.fillStyle = '#c9ced3';
    g.fillRect(0, 0, w, h);
    g.strokeStyle = '#9aa0a6';
    g.lineWidth = 5;
    g.beginPath();
    g.ellipse(w * 0.5, h * 0.36, 14, 9, 0, 0, Math.PI * 2);
    g.stroke();
  });
  const colours = [0xc4161c, 0x1c4fb8, 0x1f8a4c, 0xb9bec4, 0xe07a10];
  const n = 5;
  for (let i = 0; i < n; i++) {
    const tex = canvasTexture(256, 128, (g, w, h) => {
      g.fillStyle = `#${colours[i].toString(16).padStart(6, '0')}`;
      g.fillRect(0, 0, w, h);
      // A plain stripe round the middle.
      g.fillStyle = 'rgba(255,255,255,0.9)';
      g.fillRect(0, h * 0.46, w, h * 0.1);
      g.fillStyle = 'rgba(255,255,255,0.18)';
      g.fillRect(0, h * 0.22, w, h * 0.05);
    });
    const paint = mat(new THREE.MeshPhysicalMaterial({ map: tex, metalness: 0.4, roughness: 0.32, clearcoat: 0.7, clearcoatRoughness: 0.2 }), 0xd8dde2);
    const can = mesh(geo.clone(), paint, root);
    can.position.set((i - (n - 1) / 2) * (R * 2 + 0.002), R, (rand() - 0.5) * 0.02);
    can.rotation.z = rand() * 6.3;
    const lid = mesh(new THREE.CircleGeometry(R * 0.8, 40), mat(new THREE.MeshStandardMaterial({ map: lidTex, metalness: 0.7, roughness: 0.42 }), 0xd8dde2), root);
    lid.position.set(can.position.x, R, can.position.z + L / 2 - 0.0035);
  }
  geo.dispose();
  return {
    root,
    bits: [
      { shape: 'flake', size: 0.07, colors: colours, rough: 0.3, metal: 0.6, share: 0.6 },
      { shape: 'strip', size: 0.09, colors: [0xd0d4d8, ...colours], rough: 0.3, metal: 0.8, share: 0.4 },
    ],
    volume: 0.035,
    fly: { kind: { shape: 'flake', size: 0.05, colors: colours, rough: 0.3, metal: 0.6, share: 1 }, count: 10 },
    voice: 'can',
  };
};

export const glass: Make = ({ rand }) => {
  const root = new THREE.Group();
  const R = 0.095;
  const L = 0.75;
  const x0 = -L / 2;
  const pts: [number, number][] = [[0, 0.03], [R * 0.4, 0.035], [R * 0.75, 0.006], [R * 0.95, 0], [R, 0.02], [R, 0.45], [R * 0.92, 0.52], [R * 0.6, 0.58], [0.032, 0.63], [0.03, 0.72], [0.036, 0.725], [0.036, 0.75], [0.026, 0.75]];
  const green = mat(new THREE.MeshPhysicalMaterial({ color: 0x2f7a3e, roughness: 0.04, transparent: true, opacity: 0.62, clearcoat: 1, envMapIntensity: 2, depthWrite: false, specularIntensity: 1 }), 0x2f7a3e);
  const body = mesh(lying(pts), green, root);
  body.position.set(x0, R, 0);
  body.renderOrder = 3;
  // Points over the glass where the pieces start when it breaks.
  const points: THREE.Vector3[] = [];
  for (let i = 0; i < 34; i++) {
    const u = rand() * 0.68;
    const a = rand() * Math.PI * 2;
    const r = u < 0.45 ? R : R * (1 - ((u - 0.45) / 0.23) * 0.6);
    points.push(new THREE.Vector3(x0 + u, R + Math.cos(a) * r, Math.sin(a) * r));
  }
  return {
    root,
    bits: [{ shape: 'shard', size: 0.045, colors: [0x235e30, 0x2c6c38, 0x1d5129], rough: 0.05, clear: true, share: 1, bounce: 0.35 }],
    volume: 0.03,
    shards: { kind: { shape: 'shard', size: 0.1, colors: [0x235e30, 0x2c6c38], rough: 0.05, clear: true, share: 1, bounce: 0.35 }, points },
    voice: 'glass',
  };
};

export const cds: Make = () => {
  const root = new THREE.Group();
  const R = 0.15;
  const D = 0.1;
  // The stack's rim: thin layers of clear plastic and silver.
  const rim = canvasTexture(512, 64, (g, w, h) => {
    for (let x = 0; x < w; x += 6) {
      g.fillStyle = '#d7dce2';
      g.fillRect(x, 0, 4, h);
      g.fillStyle = '#8c949c';
      g.fillRect(x + 4, 0, 2, h);
    }
  });
  rim.wrapS = THREE.RepeatWrapping;
  const edge = mat(new THREE.MeshStandardMaterial({ map: rim, metalness: 0.6, roughness: 0.3 }), 0xd7dce2);
  // The data side: silver with rainbow bands fanning round from the middle, a mirror ring near the hole.
  const face = canvasTexture(512, 512, (g, w, h) => {
    const c = w / 2;
    g.fillStyle = '#c6ccd4';
    g.fillRect(0, 0, w, h);
    const fan = g.createConicGradient(0.6, c, c);
    const hues = ['rgba(255,80,160,0.55)', 'rgba(255,220,80,0.5)', 'rgba(80,230,160,0.5)', 'rgba(70,150,255,0.55)', 'rgba(190,90,255,0.5)'];
    for (let i = 0; i <= 10; i++) fan.addColorStop(i / 10, i % 5 === 4 ? 'rgba(220,225,232,0)' : hues[i % 5]);
    g.fillStyle = fan;
    g.beginPath();
    g.arc(c, c, c, 0, Math.PI * 2);
    g.fill();
    g.fillStyle = '#eef1f5';
    g.beginPath();
    g.arc(c, c, c * 0.3, 0, Math.PI * 2);
    g.fill();
    g.fillStyle = '#9aa2ac';
    g.beginPath();
    g.arc(c, c, c * 0.26, 0, Math.PI * 2);
    g.fill();
  });
  const disc = mat(new THREE.MeshPhysicalMaterial({ map: face, metalness: 0.6, roughness: 0.2, iridescence: 0.7, iridescenceIOR: 1.8, iridescenceThicknessMinimum: 250, iridescenceThicknessMaximum: 900, envMapIntensity: 1.6 }), 0xd7dce2);
  const hub = mat(new THREE.MeshPhysicalMaterial({ color: 0xffffff, roughness: 0.1, transparent: true, opacity: 0.4, depthWrite: false }), 0xd7dce2);
  const g = new THREE.CylinderGeometry(R, R, D, 96, 1, true);
  // Map the rim texture across the stack, not round it.
  const uv = g.attributes.uv as THREE.BufferAttribute;
  for (let i = 0; i < uv.count; i++) uv.setXY(i, uv.getY(i) * 12, uv.getX(i));
  g.rotateX(Math.PI / 2);
  const stack = mesh(g, edge, root);
  stack.position.y = R;
  for (const s of [-1, 1]) {
    const face = mesh(new THREE.RingGeometry(0.019, R, 96, 2), disc, root);
    face.position.set(0, R, (s * D) / 2);
    if (s < 0) face.rotation.y = Math.PI;
    const ring = mesh(new THREE.RingGeometry(0.0095, 0.019, 48), hub, root);
    ring.position.set(0, R, (s * D) / 2 + s * 0.0005);
    if (s < 0) ring.rotation.y = Math.PI;
  }
  const hole = mesh(new THREE.CylinderGeometry(0.0095, 0.0095, D, 24, 1, true).rotateX(Math.PI / 2), mat(new THREE.MeshStandardMaterial({ color: 0x2a2d31, side: THREE.BackSide }), 0x2a2d31), root);
  hole.position.y = R;
  return {
    root,
    bits: [
      { shape: 'shard', size: 0.06, colors: [0xe4e8ee, 0xd7dce2], rough: 0.12, irid: true, share: 0.8 },
      { shape: 'flake', size: 0.05, colors: [0xffffff, 0xd7dce2], rough: 0.3, share: 0.2 },
    ],
    volume: 0.01,
    fly: { kind: { shape: 'shard', size: 0.05, colors: [0xe4e8ee], rough: 0.12, irid: true, share: 1, bounce: 0.4 }, count: 16 },
    voice: 'glass',
  };
};

export const pencils: Make = ({ rand }) => {
  const root = new THREE.Group();
  const d = 0.021;
  // Hexagonal packing: one in the middle and rings round it, trimmed to a round bundle.
  const at: [number, number][] = [[0, 0]];
  for (let ring = 1; ring <= 5; ring++) {
    for (let side = 0; side < 6; side++) {
      for (let k = 0; k < ring; k++) {
        const a0 = (side / 6) * Math.PI * 2;
        const a1 = ((side + 1) / 6) * Math.PI * 2;
        const t = k / ring;
        const y = (Math.cos(a0) * (1 - t) + Math.cos(a1) * t) * ring * d;
        const z = (Math.sin(a0) * (1 - t) + Math.sin(a1) * t) * ring * d;
        if (Math.hypot(y, z) < 0.105) at.push([y, z]);
      }
    }
  }
  const parts: Record<'paint' | 'wood' | 'lead' | 'band' | 'rubber', THREE.BufferGeometry[]> = { paint: [], wood: [], lead: [], band: [], rubber: [] };
  const r = d / 2 / Math.cos(Math.PI / 6);
  for (const [y, z] of at) {
    const shift = (rand() - 0.5) * 0.02;
    const spin = rand();
    const put = (geo: THREE.BufferGeometry, key: keyof typeof parts, x: number) => {
      geo.rotateZ(-Math.PI / 2);
      geo.rotateX(spin);
      geo.translate(x + shift, y, z);
      parts[key].push(geo);
    };
    put(new THREE.CylinderGeometry(r, r, 0.36, 6), 'paint', -0.02);
    put(new THREE.CylinderGeometry(0.0035, r, 0.04, 6), 'wood', 0.18);
    put(new THREE.CylinderGeometry(0.0005, 0.0035, 0.012, 8), 'lead', 0.206);
    put(new THREE.CylinderGeometry(r * 0.95, r * 0.95, 0.025, 12), 'band', -0.2125);
    put(new THREE.CylinderGeometry(r * 0.9, r * 0.9, 0.018, 12), 'rubber', -0.234);
  }
  const mats = {
    paint: mat(new THREE.MeshPhysicalMaterial({ color: 0xf4b400, roughness: 0.35, clearcoat: 0.8 }), 0xe2b98a),
    wood: mat(new THREE.MeshStandardMaterial({ color: 0xe6c08e, roughness: 0.8 }), 0xe2b98a),
    lead: mat(new THREE.MeshStandardMaterial({ color: 0x2b2b2e, metalness: 0.5, roughness: 0.4 }), 0x2b2b2e),
    band: mat(new THREE.MeshStandardMaterial({ color: 0xc0c4c8, metalness: 1, roughness: 0.3 }), 0xc0c4c8),
    rubber: mat(new THREE.MeshStandardMaterial({ color: 0xf08aa0, roughness: 0.8 }), 0xf08aa0),
  };
  for (const key of Object.keys(parts) as (keyof typeof parts)[]) {
    const m = mesh(mergeGeometries(parts[key])!, mats[key], root);
    m.position.y = 0.115;
    for (const g of parts[key]) g.dispose();
  }
  // Two rubber bands hold the bundle.
  for (const x of [-0.1, 0.08]) {
    const band = mesh(new THREE.TorusGeometry(0.112, 0.004, 8, 64).rotateY(Math.PI / 2), mat(new THREE.MeshStandardMaterial({ color: 0xc8202c, roughness: 0.6 }), 0xc8202c), root);
    band.position.set(x, 0.115, 0);
  }
  return {
    root,
    bits: [
      { shape: 'stick', size: 0.07, colors: [0xf4b400, 0xe6c08e], rough: 0.4, share: 0.6 },
      { shape: 'chunk', size: 0.03, colors: [0xe6c08e, 0xf4b400], rough: 0.8, share: 0.4 },
    ],
    volume: 0.025,
    fly: { kind: { shape: 'stick', size: 0.08, colors: [0xf4b400, 0xe6c08e], rough: 0.4, share: 1, bounce: 0.4 }, count: 22 },
    spray: { kind: 'dust', rate: 70 },
    voice: 'wood',
  };
};

export const keyboard: Make = () => {
  const root = new THREE.Group();
  const W = 0.9;
  const H = 0.33;
  const T = 0.05;
  // Built lying down (keys up), then stood on its long edge with the keys facing out.
  const body = new THREE.Group();
  const caseMat = mat(new THREE.MeshPhysicalMaterial({ color: 0x2a2c30, roughness: 0.5, clearcoat: 0.2 }), 0x2f6b3a);
  const keyMat = mat(new THREE.MeshPhysicalMaterial({ color: 0xbcc0c6, roughness: 0.5, clearcoat: 0.15 }), 0xa9aeb5);
  const shell = mesh(new RoundedBoxGeometry(W, T, H, 3, 0.012), caseMat, body);
  shell.position.y = T / 2;
  // Rows of keys: number row, three letter rows with wider keys at the ends, and the bottom row with the space bar.
  const u = 0.045;
  const rows: number[][] = [
    [1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 2],
    [1.5, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1.5],
    [1.75, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 2.25],
    [2.25, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 2.75],
    [1.25, 1.25, 1.25, 6.25, 1.25, 1.25, 1.25, 1.25],
  ];
  const caps: THREE.BufferGeometry[] = [];
  const left = -W / 2 + 0.03;
  rows.forEach((row, j) => {
    let x = left;
    const z = -H / 2 + 0.055 + j * u * 1.02;
    for (const w of row) {
      const cw = w * u - 0.006;
      const cap = new RoundedBoxGeometry(cw, 0.022, u - 0.006, 2, 0.005);
      // Tops a little smaller than the base.
      const p = cap.attributes.position as THREE.BufferAttribute;
      for (let i = 0; i < p.count; i++)
        if (p.getY(i) > 0) {
          p.setX(i, p.getX(i) * (1 - 0.004 / cw));
          p.setZ(i, p.getZ(i) * 0.88);
        }
      cap.computeVertexNormals();
      cap.translate(x + (w * u) / 2, T + 0.008, z);
      caps.push(cap);
      x += w * u;
    }
  });
  // Arrow keys and a number pad on the right.
  for (let j = 0; j < 5; j++)
    for (let i = 0; i < 3; i++) {
      const cap = new RoundedBoxGeometry(u - 0.006, 0.022, u - 0.006, 2, 0.005);
      cap.translate(left + 15.4 * u + i * u, T + 0.008, -H / 2 + 0.055 + j * u * 1.02);
      caps.push(cap);
    }
  mesh(mergeGeometries(caps)!, keyMat, body);
  for (const c of caps) c.dispose();
  // On its edge: its far edge down, keys towards the front.
  body.rotation.x = Math.PI / 2;
  body.position.set(0, H / 2, -0.02);
  root.add(body);
  return {
    root,
    bits: [
      { shape: 'key', size: 0.045, colors: [0xbcc0c6, 0xb0b5bb], rough: 0.5, share: 0.35 },
      { shape: 'shard', size: 0.07, colors: [0x2a2c30, 0x34373c], rough: 0.5, share: 0.45 },
      { shape: 'flake', size: 0.06, colors: [0x2f6b3a, 0x3a7a46], rough: 0.5, share: 0.2 },
    ],
    volume: 0.03,
    fly: { kind: { shape: 'key', size: 0.045, colors: [0xbcc0c6, 0xb0b5bb], rough: 0.5, share: 1, bounce: 0.45 }, count: 40 },
    voice: 'plastic',
  };
};
