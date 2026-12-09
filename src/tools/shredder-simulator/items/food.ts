// Fruit: a watermelon and a coconut. Both have a rind round different insides, so each is two shells: torn open, the
// rind shows as a ring round the flesh.
import * as THREE from 'three';
import { canvasTexture, noise3 } from '../kit';
import { mat, mesh, type Make } from './look';

/** Dark wavy stripes from end to end on light green. */
function melonSkin(rand: () => number): THREE.CanvasTexture {
  return canvasTexture(1024, 512, (g, w, h) => {
    g.fillStyle = '#7fae55';
    g.fillRect(0, 0, w, h);
    // Fine mottling.
    for (let i = 0; i < 2600; i++) {
      g.fillStyle = `rgba(${rand() < 0.5 ? '200,225,150' : '60,110,40'},${0.06 + rand() * 0.1})`;
      g.beginPath();
      g.ellipse(rand() * w, rand() * h, 2 + rand() * 7, 1 + rand() * 4, rand() * 3, 0, Math.PI * 2);
      g.fill();
    }
    const n = 16;
    for (let s = 0; s < n; s++) {
      const x0 = (s / n) * w;
      g.fillStyle = '#1f4a1c';
      g.beginPath();
      for (let y = 0; y <= h; y += 8) {
        const k = y / h;
        const width = 16 + 20 * Math.sin(k * Math.PI) + 7 * Math.sin(y * 0.11 + s * 1.3);
        const x = x0 + Math.sin(y * 0.045 + s) * 9;
        if (y === 0) g.moveTo(x - width / 2, y);
        else g.lineTo(x - width / 2, y);
      }
      for (let y = h; y >= 0; y -= 8) {
        const k = y / h;
        const width = 16 + 20 * Math.sin(k * Math.PI) + 7 * Math.sin(y * 0.13 + s * 2.1);
        const x = x0 + Math.sin(y * 0.045 + s) * 9;
        g.lineTo(x + width / 2, y);
      }
      g.closePath();
      g.fill();
    }
  });
}

/** Brown fibres running from end to end, a little hairy. */
function coconutHusk(rand: () => number): THREE.CanvasTexture {
  return canvasTexture(512, 512, (g, w, h) => {
    g.fillStyle = '#5a3a22';
    g.fillRect(0, 0, w, h);
    for (let i = 0; i < 1400; i++) {
      const x = rand() * w;
      const y = rand() * h;
      const l = 20 + rand() * 60;
      g.strokeStyle = rand() < 0.5 ? `rgba(140,98,60,${0.3 + rand() * 0.4})` : `rgba(40,24,12,${0.3 + rand() * 0.4})`;
      g.lineWidth = 1 + rand() * 2;
      g.beginPath();
      g.moveTo(x, y);
      g.quadraticCurveTo(x + (rand() - 0.5) * 8, y + l / 2, x + (rand() - 0.5) * 6, y + l);
      g.stroke();
    }
  });
}

/** A sphere with its poles on the x axis, so its texture runs from end to end along x. */
function sideways(r: number, seg = 64): THREE.SphereGeometry {
  const g = new THREE.SphereGeometry(r, seg, Math.round(seg * 0.7));
  g.rotateZ(Math.PI / 2);
  return g;
}

export const watermelon: Make = ({ rand }) => {
  const root = new THREE.Group();
  const geo = sideways(1, 72);
  // Slightly lumpy, and a little flatter where it lay in the field.
  const pos = geo.attributes.position as THREE.BufferAttribute;
  for (let i = 0; i < pos.count; i++) {
    const [x, y, z] = [pos.getX(i), pos.getY(i), pos.getZ(i)];
    const k = 1 + 0.025 * noise3(x * 2, y * 2, z * 2) - (y < -0.6 ? (y + 0.6) * -0.12 : 0);
    pos.setXYZ(i, x * 0.4 * k, y * 0.3 * k, z * 0.3 * k);
  }
  geo.computeVertexNormals();
  const skin = mat(new THREE.MeshPhysicalMaterial({ map: melonSkin(rand), roughness: 0.42, clearcoat: 0.55, clearcoatRoughness: 0.35 }), 0xeef3d0);
  const rind = mesh(geo, skin, root);
  rind.position.y = 0.3;
  // The red flesh inside the rind.
  const flesh = mesh(geo.clone().scale(0.9, 0.88, 0.88), mat(new THREE.MeshStandardMaterial({ color: 0xe03142, roughness: 0.55 }), 0xe8323f), root);
  flesh.position.y = 0.3;
  return {
    root,
    bits: [
      { shape: 'chunk', size: 0.15, colors: [0xe03142, 0xea4a55, 0xc9202f], rough: 0.45, share: 0.62 },
      { shape: 'strip', size: 0.17, colors: [0x2f6b2a, 0x5b9a45, 0x1f4a1c], rough: 0.5, share: 0.3 },
      { shape: 'flake', size: 0.06, colors: [0xf0f4d8], rough: 0.6, share: 0.08 },
    ],
    volume: 0.15,
    spray: { kind: 'juice', rate: 260 },
    fly: { kind: { shape: 'chunk', size: 0.1, colors: [0xe03142, 0xd42a3a, 0x3f7f33], rough: 0.45, share: 1 }, count: 22 },
    voice: 'fruit',
  };
};

export const coconut: Make = ({ rand }) => {
  const root = new THREE.Group();
  const geo = sideways(1, 56);
  const pos = geo.attributes.position as THREE.BufferAttribute;
  for (let i = 0; i < pos.count; i++) {
    const [x, y, z] = [pos.getX(i), pos.getY(i), pos.getZ(i)];
    // A little pointed at one end, and three faint ridges.
    const ridge = 0.03 * Math.cos(Math.atan2(z, y) * 3);
    const k = 1 + ridge + 0.04 * noise3(x * 3, y * 3, z * 3) - (x > 0.4 ? (x - 0.4) * 0.1 : 0);
    pos.setXYZ(i, x * 0.19 * k, y * 0.165 * k, z * 0.165 * k);
  }
  geo.computeVertexNormals();
  const skin = mat(new THREE.MeshPhysicalMaterial({ map: coconutHusk(rand), roughness: 0.9, sheen: 0.6, sheenColor: new THREE.Color(0x9a6a40), sheenRoughness: 0.8 }), 0x3b2614);
  const shell = mesh(geo, skin, root);
  shell.position.y = 0.165;
  const meat = mesh(geo.clone().scale(0.86, 0.84, 0.84), mat(new THREE.MeshStandardMaterial({ color: 0xf6f2e8, roughness: 0.5 }), 0xf3efe4), root);
  meat.position.y = 0.165;
  // The three eyes at the round end.
  const eye = new THREE.MeshStandardMaterial({ color: 0x24160b, roughness: 0.8 });
  mat(eye, 0x24160b);
  for (let i = 0; i < 3; i++) {
    const a = (i / 3) * Math.PI * 2 + 0.4;
    const e = mesh(new THREE.SphereGeometry(0.018, 12, 8), eye, root);
    e.position.set(-0.183, 0.165 + Math.cos(a) * 0.04, Math.sin(a) * 0.04);
    e.scale.set(0.45, 1, 1);
  }
  return {
    root,
    bits: [
      { shape: 'chunk', size: 0.09, colors: [0x5a3a22, 0x6b4a2b, 0x3b2614], rough: 0.9, share: 0.5 },
      { shape: 'chunk', size: 0.08, colors: [0xf6f2e8, 0xece4d2], rough: 0.5, share: 0.35 },
      { shape: 'stick', size: 0.09, colors: [0x8c623c, 0x6b4a2b], rough: 0.9, share: 0.15 },
    ],
    volume: 0.022,
    spray: { kind: 'water', rate: 70 },
    fly: { kind: { shape: 'chunk', size: 0.06, colors: [0x5a3a22, 0xf6f2e8], rough: 0.8, share: 1 }, count: 10 },
    voice: 'shell',
  };
};
