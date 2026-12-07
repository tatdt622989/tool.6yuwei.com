import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { ITEMS, smoothstep } from '../logic';
import * as sfx from '../sfx';
import { placeRoot, type Make } from './parts';
import { setRest, solidMaterial } from './solid';

/** Half the width and half the depth of a sheet. */
const X = 0.31;
const Z = 0.22;

/** The paper band round the middle: blue, red, green, kraft. */
const BANDS = [0x1f5fd0, 0xd0322b, 0x1f8a55, 0xb98a55];

/** The most it squashes, and how much of that stays once the plate lifts, as shares of its height. */
const SQUASH = 0.28;
const KEPT = 0.19;
/** Seconds the press takes to reach its full force on it, at speed 1. */
const LOAD_TIME = 3.2;

/** Squash at a share of the press's full force: the air between the sheets goes first, then the paper itself hardly gives. */
const squashAt = (load: number) => SQUASH * (1 - (1 - load) ** 2.6);
const loadAt = (squash: number) => 1 - (1 - squash / SQUASH) ** (1 / 2.6);

/** A thousand sheets. A 20-ton press only packs them into a hard block (the well-known video of a stack bursting used a 144-ton press). */
export const make: Make = (ctx, v, at) => {
  const item = ITEMS.paper;
  const H = item.height;
  const yaw = 0.5;
  const turn = new THREE.Matrix4().makeRotationY(yaw);
  // Hundreds of sheets: their edges are drawn by height, so every wad shows the same layers.
  const mat = solidMaterial(
    { roughness: 0.85 },
    /* glsl */ `
    vec3 q = vec3(p.x * ${Math.cos(yaw).toFixed(4)} - p.z * ${Math.sin(yaw).toFixed(4)}, p.y, p.x * ${Math.sin(yaw).toFixed(4)} + p.z * ${Math.cos(yaw).toFixed(4)});
    float edge = max(abs(q.x) / ${X.toFixed(3)}, abs(q.z) / ${Z.toFixed(3)});
    float sheet = sNoise(vec3(q.x * 3.0, q.y * 420.0, q.z * 3.0)) * 0.6 + sNoise(vec3(q.x * 2.0, q.y * 130.0, q.z * 2.0)) * 0.4;
    color = uPaper * (0.6 + 0.4 * smoothstep(0.2, 0.62, sheet));
    h = 0.0024 * sheet;
    rough = 0.88;
    if (edge > 0.985 && abs(q.x) < 0.085) {
      color = uBand * (0.92 + 0.08 * sNoise(q * 60.0));
      h = 0.0;
      rough = 0.5;
    }
  `,
    { uBand: new THREE.Color(BANDS[v.k % BANDS.length]), uPaper: new THREE.Color(1.28, 1.25, 1.18) },
  );
  const root = new THREE.Group();
  const geos: THREE.BufferGeometry[] = [];
  const add = (g: THREE.BufferGeometry, m: THREE.Material) => {
    geos.push(g);
    const mesh = new THREE.Mesh(g, m);
    mesh.castShadow = mesh.receiveShadow = true;
    root.add(mesh);
    return mesh;
  };
  // A pile squared up by hand: wads of sheets, each a hair out of line, that slip and bulge a little under load.
  const count = 15;
  const t = H / count;
  const wads = Array.from({ length: count }, (_, i) => {
    const off = i === 0 ? 0 : 0.004;
    const g = new RoundedBoxGeometry(X * 2, t * 0.995, Z * 2, 2, 0.0025).translate((v.rand() - 0.5) * off, (i + 0.5) * t, (v.rand() - 0.5) * off);
    const mesh = add(setRest(g.applyMatrix4(turn)), mat);
    return { mesh, slipX: (v.rand() - 0.5) * 0.004, slipZ: (v.rand() - 0.5) * 0.004, swell: 0.9 + v.rand() * 0.2 };
  });
  const strap = new THREE.MeshStandardMaterial({ color: BANDS[v.k % BANDS.length], roughness: 0.5 });
  const over = add(new THREE.BoxGeometry(0.17, 0.0015, Z * 2 + 0.004).translate(0, H + 0.0005, 0).applyMatrix4(turn), strap);
  placeRoot(root, at);

  /** Share of the press's full force it has been packed to, and its height there. */
  let load = 0;
  let now = H;
  let plate = Infinity;
  let creakIn = 0;
  /** Seconds since the plate lifted off, while it springs back. */
  let up = 0;
  const pack = (squash: number) => {
    now = H * (1 - squash);
    const c = squash / SQUASH;
    wads.forEach((w, i) => {
      const wide = 1 + 0.022 * c * w.swell * Math.sin((Math.PI * (i + 0.5)) / count);
      const hold = Math.sin((Math.PI * (i + 0.5)) / count);
      w.mesh.scale.set(wide, 1 - squash, wide);
      w.mesh.position.set(w.slipX * c * hold, 0, w.slipZ * c * hold);
    });
    over.position.y = now - H;
  };

  return {
    root,
    press(want, dt, pushing) {
      // Only the plate resting on it packs it: something taller next to it may still be holding the plate up.
      if (want > now + 1e-6 || plate > now + 0.004) return { floor: want < now ? now : -Infinity, kg: 0 };
      if (pushing && load < 1) {
        load = Math.min(1, load + (dt * ctx.speed) / LOAD_TIME);
        up = 0;
        pack(squashAt(load));
        creakIn -= dt * ctx.speed;
        if (creakIn <= 0) {
          creakIn = 0.1 + Math.random() * 0.35;
          sfx.creak(0.4 + 0.6 * load);
        }
      }
      return { floor: now, kg: item.failKg * load ** 2.2, done: load >= 1, solid: true };
    },
    update(dt, plateY) {
      plate = plateY;
      const squash = 1 - now / H;
      if (plateY > now + 0.004 && squash > KEPT) {
        // Springs back a little once the plate lifts, and stays a hard, thinner block.
        up += dt;
        pack(Math.max(KEPT, squash - (SQUASH - KEPT) * smoothstep(0, 0.3, up) * dt * 5));
        load = loadAt(1 - now / H);
      }
    },
    bounds: () => ({ r: item.width / 2, h: now }),
    dispose() {
      for (const g of geos) g.dispose();
      mat.dispose();
      strap.dispose();
    },
  };
};
