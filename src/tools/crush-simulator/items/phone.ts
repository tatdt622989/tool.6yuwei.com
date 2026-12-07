import * as THREE from 'three';
import { ConvexGeometry } from 'three/addons/geometries/ConvexGeometry.js';
import { voronoiFracture } from '../fracture';
import { ITEMS, smoothstep } from '../logic';
import * as sfx from '../sfx';
import { makeBrittle, type BrittleLook, type LookArgs } from './brittle';
import { Flash, Smoke, Sparks } from './effects';
import { texture, type Make, type Place } from './parts';

const W = 0.37;
const D = 0.042;

/** Body colours: graphite, blue, pink, silver. */
const BODIES = [0x2b2d31, 0x37526e, 0xd9a3ad, 0xc9ccd1];

/** The front: a lit home screen with a clock, app icons and a black border. */
function drawScreen(k: number): HTMLCanvasElement {
  const c = Object.assign(document.createElement('canvas'), { width: 512, height: 1080 });
  const g = c.getContext('2d')!;
  g.fillStyle = '#050506';
  g.fillRect(0, 0, 512, 1080);
  g.beginPath();
  g.roundRect(14, 14, 484, 1052, 58);
  g.clip();
  const sky = g.createLinearGradient(0, 0, 420, 1080);
  const [a, b, d] = [
    ['#1b2f8f', '#b5379b', '#ff9a56'],
    ['#063b52', '#0f9e98', '#c8f3b0'],
    ['#5a1245', '#e0527c', '#ffd3a3'],
    ['#101a33', '#375fa8', '#a9d4ff'],
  ][k % 4];
  sky.addColorStop(0, a);
  sky.addColorStop(0.55, b);
  sky.addColorStop(1, d);
  g.fillStyle = sky;
  g.fillRect(0, 0, 512, 1080);
  g.fillStyle = 'rgba(255,255,255,0.13)';
  for (const [x, y, r] of [
    [430, 250, 190],
    [60, 720, 240],
    [400, 960, 150],
  ]) {
    g.beginPath();
    g.arc(x, y, r, 0, Math.PI * 2);
    g.fill();
  }
  g.fillStyle = '#fff';
  g.textAlign = 'center';
  g.font = '600 30px system-ui, sans-serif';
  g.fillText('9:41', 84, 64);
  g.fillRect(404, 44, 42, 20);
  g.font = '300 148px system-ui, sans-serif';
  g.fillText('9:41', 256, 268);
  const icons = ['#34c759', '#ff9f0a', '#0a84ff', '#ff453a', '#bf5af2', '#ffd60a', '#64d2ff', '#ff6482', '#ffffff', '#30d158', '#5e5ce6', '#8e8e93'];
  icons.forEach((color, i) => {
    const x = 50 + (i % 4) * 110;
    const y = 520 + Math.floor(i / 4) * 130;
    g.fillStyle = color;
    g.beginPath();
    g.roundRect(x, y, 82, 82, 20);
    g.fill();
    g.fillStyle = color === '#ffffff' ? '#ff453a' : 'rgba(255,255,255,0.9)';
    g.beginPath();
    if (i % 3 === 0) g.arc(x + 41, y + 41, 20, 0, Math.PI * 2);
    else if (i % 3 === 1) g.roundRect(x + 22, y + 24, 38, 34, 8);
    else {
      g.moveTo(x + 30, y + 22);
      g.lineTo(x + 60, y + 41);
      g.lineTo(x + 30, y + 60);
    }
    g.fill();
  });
  g.fillStyle = '#050506';
  g.beginPath();
  g.roundRect(196, 34, 120, 34, 17);
  g.fill();
  return c;
}

/** What the screen turns into just before it goes: dead bands, wrong colours and a web of cracks. */
function drawBroken(screen: HTMLCanvasElement, rand: () => number): HTMLCanvasElement {
  const c = Object.assign(document.createElement('canvas'), { width: 512, height: 1080 });
  const g = c.getContext('2d')!;
  g.drawImage(screen, 0, 0);
  for (let i = 0; i < 9; i++) {
    const y = rand() * 1000;
    const h = 8 + rand() * 60;
    g.drawImage(screen, 0, y, 512, h, (rand() - 0.5) * 120, y, 512, h);
  }
  g.globalCompositeOperation = 'lighter';
  for (let i = 0; i < 10; i++) {
    g.fillStyle = ['rgba(0,255,120,0.75)', 'rgba(255,0,180,0.7)', 'rgba(90,160,255,0.7)'][i % 3];
    g.fillRect(40 + rand() * 430, 0, 1 + rand() * 4, 1080);
  }
  g.globalCompositeOperation = 'source-over';
  g.fillStyle = 'rgba(0,0,0,0.88)';
  g.beginPath();
  g.ellipse(330, 480, 150, 90, 0.5, 0, Math.PI * 2);
  g.fill();
  const crack = (x: number, y: number, a: number, len: number, w: number) => {
    g.beginPath();
    g.moveTo(x, y);
    for (let d = 0; d < len; d += 26) {
      a += (rand() - 0.5) * 0.6;
      x += Math.cos(a) * 26;
      y += Math.sin(a) * 26;
      g.lineTo(x, y);
      if (w > 1 && rand() < 0.2) {
        g.lineWidth = w;
        g.stroke();
        crack(x, y, a + (rand() < 0.5 ? 0.8 : -0.8), len * 0.4, w * 0.6);
        g.beginPath();
        g.moveTo(x, y);
      }
    }
    g.lineWidth = w;
    g.stroke();
  };
  g.strokeStyle = 'rgba(235,245,255,0.85)';
  for (let i = 0; i < 13; i++) crack(330, 480, (i / 13) * Math.PI * 2 + rand() * 0.3, 260 + rand() * 480, 2.2);
  return c;
}

/** The glass back with its camera bump, and the circuit board you see where it has snapped. */
function drawBack(color: number): HTMLCanvasElement {
  const c = Object.assign(document.createElement('canvas'), { width: 256, height: 540 });
  const g = c.getContext('2d')!;
  g.fillStyle = `#${color.toString(16).padStart(6, '0')}`;
  g.fillRect(0, 0, 256, 540);
  return c;
}
function drawBoard(rand: () => number): HTMLCanvasElement {
  const c = Object.assign(document.createElement('canvas'), { width: 256, height: 540 });
  const g = c.getContext('2d')!;
  g.fillStyle = '#12472f';
  g.fillRect(0, 0, 256, 540);
  g.strokeStyle = '#3f9c68';
  for (let i = 0; i < 90; i++) {
    let x = rand() * 256;
    let y = rand() * 540;
    g.beginPath();
    g.moveTo(x, y);
    for (let j = 0; j < 4; j++) {
      if (j % 2) x += (rand() - 0.5) * 80;
      else y += (rand() - 0.5) * 80;
      g.lineTo(x, y);
    }
    g.stroke();
  }
  for (let i = 0; i < 46; i++) {
    g.fillStyle = ['#15171a', '#c9ccd1', '#d9a441', '#2a2d31'][i % 4];
    g.fillRect(rand() * 240, rand() * 520, 6 + rand() * 34, 6 + rand() * 26);
  }
  return c;
}

/** A phone outline with round corners, standing on y = 0. */
function outline(): THREE.Shape {
  const s = new THREE.Shape();
  const [w, r] = [W / 2, 0.05];
  const H = ITEMS.phone.height;
  s.moveTo(-w + r, 0);
  s.lineTo(w - r, 0);
  s.absarc(w - r, r, r, -Math.PI / 2, 0, false);
  s.lineTo(w, H - r);
  s.absarc(w - r, H - r, r, 0, Math.PI / 2, false);
  s.lineTo(-w + r, H);
  s.absarc(-w + r, H - r, r, Math.PI / 2, Math.PI, false);
  s.lineTo(-w, r);
  s.absarc(-w + r, r, r, Math.PI, Math.PI * 1.5, false);
  return s;
}

/**
 * Sorts a closed piece's triangles into screen, back, frame and broken faces, and gives them flat picture coordinates.
 * `at`: where the piece's origin sat in the whole phone.
 */
function dress(geo: THREE.BufferGeometry, at: THREE.Vector3, H: number): THREE.BufferGeometry {
  const g = geo.index ? geo.toNonIndexed() : geo;
  const pos = g.attributes.position as THREE.BufferAttribute;
  const uv = new Float32Array(pos.count * 2);
  const groups: number[] = [];
  const t = new THREE.Triangle();
  const n = new THREE.Vector3();
  for (let i = 0; i < pos.count; i += 3) {
    t.setFromAttributeAndIndices(pos, i, i + 1, i + 2);
    t.getNormal(n);
    const z = (t.a.z + t.b.z + t.c.z) / 3 + at.z;
    const x = (t.a.x + t.b.x + t.c.x) / 3 + at.x;
    const y = (t.a.y + t.b.y + t.c.y) / 3 + at.y;
    const rim = Math.abs(x) > W / 2 - 0.006 || y < 0.006 || y > H - 0.006;
    groups.push(n.z > 0.9 && z > D / 2 - 0.003 ? 0 : n.z < -0.9 && z < -D / 2 + 0.003 ? 1 : rim || (Math.abs(n.z) < 0.2 && Math.abs(x) > W / 2 - 0.03 && (y < 0.05 || y > H - 0.05)) ? 2 : 3);
    for (let k = 0; k < 3; k++) {
      uv[(i + k) * 2] = (pos.getX(i + k) + at.x) / W + 0.5;
      uv[(i + k) * 2 + 1] = (pos.getY(i + k) + at.y) / H;
    }
  }
  g.setAttribute('uv', new THREE.BufferAttribute(uv, 2));
  g.clearGroups();
  groups.forEach((m, i) => g.addGroup(i * 3, 3, m));
  return g;
}

function phoneLook({ ctx, H, rand, v }: LookArgs, at: Place): BrittleLook {
  const body = BODIES[v.k % BODIES.length];
  const screen = drawScreen(v.k);
  const lit = texture(screen);
  const dead = texture(drawBroken(screen, rand));
  const back = texture(drawBack(body));
  const board = texture(drawBoard(rand));
  const front = new THREE.MeshPhysicalMaterial({ color: 0x050506, emissive: 0xffffff, emissiveMap: lit, emissiveIntensity: 0.95, roughness: 0.08, clearcoat: 1, clearcoatRoughness: 0.02 });
  const rear = new THREE.MeshPhysicalMaterial({ map: back, roughness: 0.3, clearcoat: 0.6 });
  const frame = new THREE.MeshStandardMaterial({ color: new THREE.Color(body).lerp(new THREE.Color(0xffffff), 0.35), metalness: 1, roughness: 0.28 });
  const inner = new THREE.MeshStandardMaterial({ map: board, roughness: 0.6, metalness: 0.2 });
  const mats = [front, rear, frame, inner];
  const shape = outline();
  const geo = dress(new THREE.ExtrudeGeometry(shape, { depth: D, bevelEnabled: false, curveSegments: 8 }).translate(0, 0, -D / 2), new THREE.Vector3(), H);
  geo.computeVertexNormals();
  const intact = new THREE.Group();
  intact.add(new THREE.Mesh(geo, mats));
  const camGeo = new THREE.BoxGeometry(0.13, 0.13, 0.014).translate(W / 2 - 0.095, H - 0.1, -D / 2 - 0.006);
  const btnGeo = new THREE.BoxGeometry(0.008, 0.09, 0.014).translate(W / 2 + 0.002, H * 0.66, 0);
  intact.add(new THREE.Mesh(camGeo, frame), new THREE.Mesh(btnGeo, frame));

  const pts = shape.getPoints(6).flatMap((p) => [new THREE.Vector3(p.x, p.y, D / 2), new THREE.Vector3(p.x, p.y, -D / 2)]);
  const frags = voronoiFracture(pts, 42, rand, { at: new THREE.Vector3(0.05, H * 0.55, 0), radius: 0.17, share: 0.5 });
  const geos = new Map(frags.map((f) => [f, dress(new ConvexGeometry(f.points), f.center, H)]));
  const mid = new THREE.Vector3(at.x, H * 0.5, at.z);
  let glitch = 0;
  return {
    intact,
    frags,
    piece: (f) => new THREE.Mesh(geos.get(f)!, mats as unknown as THREE.Material),
    mat: front,
    textures: [lit, dead, back, board],
    geos: [geo, camGeo, btnGeo],
    extra: [rear, frame, inner],
    clip: 'phone',
    density: 2.2,
    clear: false,
    pulp: true,
    dust: { count: 220, colors: [0xdfe9f2, 0xffffff, 0x9fb4c8], glitter: true },
    effects: [
      new Flash(ctx.free, mid, new THREE.Color(0x9fc8ff).multiplyScalar(2), 1.9, 0.18),
      new Sparks(ctx.free, mid, 190, new THREE.Color(0xffc46b), 1.05),
      new Smoke(ctx.free, new THREE.Vector3(at.x, 0.06, at.z), 16, 0xc9cdd3, 0.34),
    ],
    tick(dt, { load, broken }) {
      if (broken) {
        // The bits of screen die out.
        front.emissiveIntensity = Math.max(0.04, front.emissiveIntensity - dt * 0.9);
        return;
      }
      // The glass goes first: cracks and dead lines while the body still holds, flickering more and more.
      if (load > 0.5) {
        if (front.emissiveMap !== dead) {
          front.emissiveMap = dead;
          sfx.shatter(0.2, 'phone');
        }
        glitch += dt;
        front.emissiveIntensity = Math.sin(glitch * 39) * Math.sin(glitch * 23) > 0.75 - smoothstep(0.5, 1, load) * 0.7 ? 0.2 : 1.05;
        if (Math.random() < dt * 7 * load) sfx.zap(0.3);
      }
    },
  };
}

export const make: Make = (ctx, v, at) => makeBrittle(ctx, ITEMS.phone, v, at, 53, (a) => phoneLook(a, at));
