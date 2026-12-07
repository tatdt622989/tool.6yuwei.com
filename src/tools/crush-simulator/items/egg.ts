import * as THREE from 'three';
import { ITEMS, clamp, smoothstep } from '../logic';
import { makeBrittle, type BrittleLook, type LookArgs } from './brittle';
import { Puddle } from './effects';
import { Drops, GRAVITY, type Make, type Place } from './parts';
import { patchShell } from './shell';
import { setRest, solidMaterial } from './solid';

/** Half the egg's length. It lies on its side, blunt end to the left. */
const L = 0.26;

/** Brown, white, speckled, pale blue. */
const SHELLS: [base: number, speck: number, specks: number][] = [
  [0xc98a5e, 0x9a5c38, 0.25],
  [0xfffaf2, 0xeee4d6, 0.1],
  [0xd9b78e, 0x5f3a22, 0.9],
  [0xa9cfca, 0x86b0ab, 0.2],
];

function eggLook({ ctx, H, rand, v }: LookArgs, at: Place): BrittleLook {
  const R = H / 2;
  const [base, speck, specks] = SHELLS[v.k % SHELLS.length];
  const mat = solidMaterial(
    { roughness: 0.5 },
    /* glsl */ `
    float n = sFbm(p * 14.0);
    color = mix(uBase, uSpeck, 0.28 * n + uSpecks * smoothstep(0.69, 0.74, sNoise(p * 70.0)) * step(0.45, sNoise(p * 9.0)));
    rough = 0.46 + 0.12 * n;
    /* Pores. */
    h = -0.0009 * smoothstep(0.6, 0.9, sNoise(p * 190.0));
  `,
    { uBase: new THREE.Color(base), uSpeck: new THREE.Color(speck), uSpecks: specks },
  );
  const inside = new THREE.MeshStandardMaterial({ color: 0xf6f1e6, roughness: 0.6 });
  const shell = patchShell({
    // An egg is a ball stretched along x and pinched towards one end.
    surface: (d) => {
      const u = d.x;
      const r = (R * Math.sqrt(Math.max(0, 1 - u * u)) * (1 - 0.17 * u)) / 1.0135;
      const l = Math.hypot(d.y, d.z) || 1;
      return new THREE.Vector3(u * L, R + (d.y / l) * r, (d.z / l) * r);
    },
    patches: 34,
    detail: 22,
    wall: 0.006,
    rand,
    impact: new THREE.Vector3(0, 1, 0),
  });
  setRest(shell.whole);
  for (const [f, g] of shell.geo) setRest(g, f.center);

  // The yolk drops out when the shell gives, sits up like a fresh one, then bursts under the plate.
  const YOLK = 0.118;
  const yolkGeo = new THREE.SphereGeometry(1, 48, 32);
  const yolkMat = new THREE.MeshPhysicalMaterial({ color: 0xf59a0c, roughness: 0.16, clearcoat: 1, clearcoatRoughness: 0.03, emissive: 0x9c3c00, emissiveIntensity: 0.18 });
  const yolk = new THREE.Mesh(yolkGeo, yolkMat);
  yolk.castShadow = true;
  yolk.visible = false;
  ctx.free.add(yolk);
  const white = new Puddle(ctx.free, at, { color: 0xf7f3d8, r: 0.46, opacity: 0.42, seconds: 0.9, lift: 0.022 });
  const spill = new Puddle(ctx.free, at, { color: 0xf5a012, r: 0.4, opacity: 0.94, seconds: 0.7, lift: 0.012 });
  const yolkDrops = new Drops(ctx.free, at, { colors: [new THREE.Color(0xf59a0c), new THREE.Color(0xffb62e)], count: 26, r: 0.1, y: 0.05, speed: 0.75, up: 0.6, size: 0.6 });
  let y = R;
  /** It slides out towards the camera, clear of the shell. */
  let z = 0;
  let vy = 0;
  let settle = 0;
  let burst = false;
  const tick: BrittleLook['tick'] = (dt, { broken, plateY }) => {
    if (!broken) return;
    if (!burst) {
      yolk.visible = true;
      vy += GRAVITY * dt;
      y = Math.max(0.012, y + vy * dt);
      z += (0.2 - z) * Math.min(1, dt * 9);
      if (y <= 0.012) settle += dt;
      // Wobbles as it lands.
      const wob = 1 + 0.16 * Math.exp(-settle * 5) * Math.cos(settle * 26) * smoothstep(0, 0.02, settle);
      const stand = settle > 0 ? 0.62 * wob : 1;
      const tall = YOLK * 1.4 * stand;
      const press = clamp((plateY - 0.012) / tall, 0.1, 1);
      const wide = YOLK * (settle > 0 ? 1.12 / Math.sqrt(wob) : 1) * Math.min(1.5, 1 / Math.sqrt(press));
      yolk.scale.set(wide, (tall / 2) * press, wide);
      yolk.position.set(at.x, y + (tall / 2) * press, at.z + z);
      white.mesh.position.z = spill.mesh.position.z = at.z + z * 0.7;
      if (press < 0.55) {
        burst = true;
        yolk.visible = false;
        spill.start();
        yolkDrops.start();
      }
    }
    spill.update(dt);
    yolkDrops.update(dt);
  };
  return {
    intact: new THREE.Mesh(shell.whole, mat),
    frags: shell.frags,
    piece: (f) => new THREE.Mesh(shell.geo.get(f)!, [mat, inside] as unknown as THREE.Material),
    mat,
    textures: [],
    geos: [shell.whole, yolkGeo],
    extra: [inside, yolkMat, { dispose: () => [spill, yolkDrops].forEach((e) => e.dispose()) } as THREE.Material],
    clip: 'egg',
    density: 1.2,
    clear: false,
    pulp: true,
    effects: [white, new Drops(ctx.free, at, { colors: [new THREE.Color(0xf3ecd0)], count: 22, r: 0.12, y: 0.14, speed: 0.6, up: 0.6, size: 0.6 })],
    tick,
  };
}

export const make: Make = (ctx, v, at) => makeBrittle(ctx, ITEMS.egg, v, at, 43, (a) => eggLook(a, at));
