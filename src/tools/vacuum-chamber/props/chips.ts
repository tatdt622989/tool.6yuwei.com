import * as THREE from 'three';
import { BAG_FULL, bagSize, bagStrain, clamp, lerp, smoothstep } from '../logic';
import * as sfx from '../sfx';
import { Pieces, canvas, disposeTree, noise3, texture, type Make } from './parts';

const W = 0.46;
const H = 0.62;
const CRIMP = 0.055;
const NU = 44;
const NV = 60;

/** One crisp: a thin oval bent like a saddle. */
function crisp(): THREE.BufferGeometry {
  const g = new THREE.CircleGeometry(0.055, 26);
  g.rotateX(-Math.PI / 2);
  const p = g.attributes.position as THREE.BufferAttribute;
  for (let i = 0; i < p.count; i++) {
    const x = p.getX(i) * 1.2;
    const z = p.getZ(i) * (0.9 + 0.12 * Math.sin(x * 60));
    p.setXYZ(i, x, x * x * 3.4 - z * z * 3 + 0.002 * Math.sin(x * 150) * Math.cos(z * 130), z);
  }
  g.computeVertexNormals();
  return g;
}

function art(front: boolean): THREE.CanvasTexture {
  const [c, g] = canvas(736, 992);
  const bg = g.createLinearGradient(0, 0, 0, 992);
  bg.addColorStop(0, '#c81414');
  bg.addColorStop(0.5, '#a50b10');
  bg.addColorStop(1, '#7d060c');
  g.fillStyle = bg;
  g.fillRect(0, 0, 736, 992);
  if (front) {
    g.save();
    g.translate(368, 660);
    for (let i = 0; i < 28; i++) {
      g.rotate((Math.PI * 2) / 28);
      g.fillStyle = 'rgba(255,190,60,0.13)';
      g.beginPath();
      g.moveTo(0, 0);
      g.lineTo(-34, -760);
      g.lineTo(34, -760);
      g.fill();
    }
    g.restore();
    // A pile of crisps.
    const spots: [number, number, number, number][] = [[250, 700, 118, -0.5], [480, 690, 122, 0.5], [366, 630, 124, 0.1], [300, 800, 120, 0.35], [450, 800, 118, -0.3], [372, 745, 130, -0.1]];
    for (const [x, y, r, a] of spots) {
      g.save();
      g.translate(x, y);
      g.rotate(a);
      g.shadowColor = 'rgba(40,0,0,0.5)';
      g.shadowBlur = 22;
      g.shadowOffsetY = 10;
      const f = g.createRadialGradient(-r * 0.3, -r * 0.3, 8, 0, 0, r * 1.1);
      f.addColorStop(0, '#ffe08a');
      f.addColorStop(0.75, '#f0b440');
      f.addColorStop(1, '#c97f1c');
      g.fillStyle = f;
      g.beginPath();
      g.ellipse(0, 0, r, r * 0.76, 0, 0, 6.3);
      g.fill();
      g.shadowColor = 'transparent';
      g.strokeStyle = '#a8620f';
      g.lineWidth = 5;
      g.stroke();
      g.clip();
      g.strokeStyle = 'rgba(176,104,20,0.45)';
      g.lineWidth = 7;
      for (let i = -4; i <= 4; i++) {
        g.beginPath();
        g.ellipse(i * r * 0.24 - r * 0.5, 0, r * 0.5, r * 1.1, 0, -1.2, 1.2);
        g.stroke();
      }
      g.fillStyle = 'rgba(130,64,8,0.4)';
      for (let i = 0; i < 12; i++) {
        g.beginPath();
        g.arc(Math.cos(i * 2.4) * r * 0.65 * ((i % 4) / 4 + 0.2), Math.sin(i * 2.4) * r * 0.48 * ((i % 4) / 4 + 0.2), 3 + (i % 3) * 1.5, 0, 6.3);
        g.fill();
      }
      g.restore();
    }
    g.textAlign = 'center';
    g.textBaseline = 'middle';
    g.save();
    g.translate(368, 300);
    g.rotate(-0.07);
    g.font = "italic 900 178px 'Arial Black', Impact, system-ui, sans-serif";
    g.lineJoin = 'round';
    g.lineWidth = 34;
    g.strokeStyle = '#5c0408';
    g.strokeText('CHIPS', 0, 0, 600);
    g.fillStyle = '#ffd23c';
    g.fillText('CHIPS', 0, 0, 600);
    g.font = '800 50px system-ui, sans-serif';
    g.fillStyle = '#fff';
    g.fillText('SALTED · CRUNCHY', 0, 132, 560);
    g.restore();
  } else {
    g.fillStyle = 'rgba(255,255,255,0.85)';
    g.fillRect(150, 380, 436, 300);
    g.fillStyle = '#444';
    for (let i = 0; i < 9; i++) g.fillRect(180, 410 + i * 28, 250 + ((i * 67) % 120), 9);
  }
  // Silver crimped ends.
  for (const y of [0, 992 - 58]) {
    const s = g.createLinearGradient(0, y, 0, y + 58);
    for (let i = 0; i <= 10; i++) s.addColorStop(i / 10, i % 2 ? '#f2f4f6' : '#9aa1a9');
    g.fillStyle = s;
    g.fillRect(0, y, 736, 58);
  }
  return texture(c);
}

export const make: Make = (ctx) => {
  const root = new THREE.Group();
  const bag = new THREE.Group();
  const sides = [1, -1].map((sign) => {
    const geo = new THREE.PlaneGeometry(1, 1, NU, NV);
    if (sign < 0) geo.setIndex([...geo.index!.array].reverse());
    const uv = geo.attributes.uv as THREE.BufferAttribute;
    if (sign < 0) for (let i = 0; i < uv.count; i++) uv.setX(i, 1 - uv.getX(i));
    const mat = new THREE.MeshPhysicalMaterial({ map: art(sign > 0), roughness: 0.36, metalness: 0.28, clearcoat: 0.7, clearcoatRoughness: 0.16, side: THREE.DoubleSide });
    // Silver on the inside.
    mat.onBeforeCompile = (sh) => {
      sh.fragmentShader = sh.fragmentShader.replace('#include <map_fragment>', '#include <map_fragment>\nif (!gl_FrontFacing) diffuseColor.rgb = vec3(0.62, 0.65, 0.69);');
    };
    const m = new THREE.Mesh(geo, mat);
    m.castShadow = m.receiveShadow = true;
    m.frustumCulled = false;
    bag.add(m);
    return { geo, pos: geo.attributes.position as THREE.BufferAttribute, sign };
  });
  const golds = [0xe3a02e, 0xd68f22, 0xeeb447, 0xc97f1b].map((c) => new THREE.Color(c));
  const bits = new Pieces(ctx, crisp(), new THREE.MeshPhysicalMaterial({ color: 0xffffff, roughness: 0.5, sheen: 0.4, side: THREE.DoubleSide }), 30, 0.012, golds);
  root.add(bag, bits.mesh);
  // Turned a little, so it shows how thick it gets.
  bag.rotation.set(-0.06, 0.62, 0, 'YXZ');
  bag.position.z = 0.03;

  let size = 1;
  let strain = 0;
  let burst = false;
  /** After the burst, 0–1: the mouth opens and the bag goes slack. */
  let open = 0;
  let t = 0;

  const draw = () => {
    const full = smoothstep(1, BAG_FULL, size) * (1 - open);
    const tight = clamp(strain) * (1 - open);
    const D = lerp(lerp(0.06, 0.18, full), 0.06, open) * (1 + tight * 0.05);
    const w = W * lerp(1, 0.92, full);
    const h = H * lerp(1, 0.95, full) * lerp(1, 0.93, open);
    const shiver = smoothstep(0.75, 1, tight) * 0.0022;
    for (const { geo, pos, sign } of sides) {
      for (let i = 0; i < pos.count; i++) {
        const u = (i % (NU + 1)) / NU;
        const v = 1 - Math.floor(i / (NU + 1)) / NV;
        const x = (u - 0.5) * 2;
        const e = Math.min(v, 1 - v) - CRIMP;
        const ends = e <= 0 ? 0 : 1 - Math.exp(-e / lerp(0.15, 0.085, full));
        const round = Math.sqrt(Math.max(0, 1 - x * x));
        let z = D * ends * round ** lerp(1, 0.8, full);
        // Creases fan out from the crimps; when slack there are soft dents as well.
        const crease = Math.sin(x * 19 + Math.sin(v * 9) * 0.7) * Math.exp(-Math.max(0, e) / 0.1) * (e > 0 ? 1 : 0.25);
        z += crease * lerp(0.006, 0.0095, tight) * round;
        z += noise3(x * 2.4 + sign * 5, v * 4.2, 2) * lerp(0.02, 0.002, full) * ends * round;
        if (open > 0) {
          z += noise3(x * 5 + sign * 3, v * 8, 6) * 0.022 * open * ends * round;
          // The top seam has torn: front and back gape apart.
          z += smoothstep(0.6, 1, v) * 0.07 * open * (1 - x * x) * (1 + 0.35 * noise3(x * 4, 1, sign * 2));
        }
        let y = v * h;
        // The front hangs over where it tore, showing its silver side.
        const torn = 0.76 + 0.03 * x + 0.02 * noise3(x * 3, 5, 1);
        if (open > 0 && sign > 0 && v > torn) {
          const len = (v - torn) * h;
          const curl = Math.min(1, len / 0.05);
          const a = open * (2.2 + 0.35 * noise3(x * 2.2, 8, 0)) * curl;
          y = torn * h + (len * Math.sin(a)) / Math.max(a, 1e-3) * Math.cos(a / 2) * 0.9;
          z += (len * (1 - Math.cos(a))) / Math.max(a, 1e-3) + len * 0.25 * open;
        }
        const pinch = 1 - 0.05 * full * ends;
        pos.setXYZ(i, x * (w / 2) * pinch + shiver * Math.sin(t * 90 + v * 9), y - (open > 0 && v > 0.95 ? 0.03 * open * (0.5 + 0.5 * noise3(x * 9, 3, sign)) : 0), sign * z);
      }
      pos.needsUpdate = true;
      geo.computeVertexNormals();
    }
  };
  draw();
  let drawn = 1;

  return {
    root,
    update(dt, kPa) {
      t += dt;
      if (!burst) {
        size = bagSize(kPa);
        strain = bagStrain(kPa);
        if (strain >= 1) {
          burst = true;
          bits.launch(new THREE.Vector3(0, H * 0.96, 0), 0.1, 1.15, 4.4);
          sfx.pop('bag', kPa);
          ctx.shake(0.025);
        }
      } else open = clamp(open + dt * 6);
      bits.update(dt);
    },
    draw() {
      const key = size + strain + open * 10 + (strain > 0.75 && !burst ? t : 0);
      if (key !== drawn) draw();
      drawn = key;
    },
    size: () => (burst ? lerp(size, 0.6, open) : size),
    reading: () => ({ kind: 'size', value: burst ? 0 : size }),
    top: () => H,
    happened: () => burst,
    dispose: () => disposeTree(root),
  };
};
