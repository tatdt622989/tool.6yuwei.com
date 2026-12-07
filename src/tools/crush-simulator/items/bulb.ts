import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { ITEMS, clamp, smoothstep } from '../logic';
import * as sfx from '../sfx';
import { makeBrittle, type BrittleLook, type LookArgs } from './brittle';
import { Flash, Smoke, Sparks, glow } from './effects';
import type { Make, Place } from './parts';
import { patchShell } from './shell';

/** Where the glass meets the cap, the middle of the round part, and its radius. */
const NECK = 0.2;
const R = 0.172;

/** A switched-on filament bulb standing in its holder. */
function bulbLook({ ctx, H, rand, v }: LookArgs, at: Place): BrittleLook {
  const mid = H - R;
  // Warm white first, then coloured party bulbs.
  const tint = [0xffb45c, 0xff6a4d, 0x6fb8ff, 0x8dff9a][v.k % 4];
  const hot = new THREE.Color(tint);
  const surface = (d: THREE.Vector3) => {
    // A ball on top, drawn in smoothly to the neck below.
    if (d.y > -0.25) return d.multiplyScalar(R).add(new THREE.Vector3(0, mid, 0));
    const u = clamp((-0.25 - d.y) / 0.75);
    const flat = Math.hypot(d.x, d.z) || 1;
    const start = R * Math.sqrt(1 - 0.0625);
    const y = mid - 0.25 * R - u * (mid - 0.25 * R - NECK);
    const r = THREE.MathUtils.lerp(start, 0.075, smoothstep(-0.12, 0.92, u));
    return new THREE.Vector3((d.x / flat) * r, y, (d.z / flat) * r);
  };
  const shell = patchShell({ surface, patches: 46, detail: 20, wall: 0.004, rand, impact: new THREE.Vector3(0, 1, 0), open: (d) => d.y < -0.955 });
  const glass = new THREE.MeshPhysicalMaterial({
    color: v.k % 4 ? tint : 0xffffff,
    transparent: true,
    opacity: v.k % 4 ? 0.4 : 0.2,
    roughness: 0.03,
    metalness: 0,
    ior: 1.5,
    specularIntensity: 1,
    envMapIntensity: 1.8,
    depthWrite: false,
    side: THREE.DoubleSide,
    forceSinglePass: true,
  });

  // The filament: long loops strung between two rings of wire, bright enough to bloom.
  const loops: THREE.Vector3[] = [];
  const n = 5;
  for (let i = 0; i <= n * 2; i++) {
    const a = (i / (n * 2)) * Math.PI * 1.75 - Math.PI * 0.875 + Math.PI / 2;
    loops.push(new THREE.Vector3(Math.cos(a) * 0.052, i % 2 ? 0.07 : -0.085, Math.sin(a) * 0.052));
  }
  const wire = new THREE.TubeGeometry(new THREE.CatmullRomCurve3(loops, false, 'catmullrom', 0.25), 220, 0.0032, 6);
  const wireMat = new THREE.MeshBasicMaterial({ color: 0xffffff });
  const filament = new THREE.Mesh(wire, wireMat);
  filament.position.y = mid - 0.005;
  const halo = glow(hot, 1.25, 0.5);
  halo.position.y = mid - 0.01;
  const core = glow(hot.clone().lerp(new THREE.Color(0xffffff), 0.35), 0.5, 0.75);
  core.position.copy(halo.position);
  // Its light on the bed, drawn rather than lit: adding and removing a real lamp would recompile every shader.
  const pool = new THREE.Mesh(
    new THREE.PlaneGeometry(1.5, 1.15),
    new THREE.MeshBasicMaterial({ map: halo.material.map, color: hot, transparent: true, opacity: 0.3, depthWrite: false, blending: THREE.AdditiveBlending }),
  );
  pool.rotation.x = -Math.PI / 2;
  pool.position.y = 0.003;
  const stemGeo = mergeGeometries([
    new THREE.CylinderGeometry(0.012, 0.024, 0.12, 20).translate(0, NECK + 0.06, 0),
    new THREE.CylinderGeometry(0.0028, 0.0028, 0.16, 8).rotateZ(0.16).translate(-0.02, NECK + 0.15, 0),
    new THREE.CylinderGeometry(0.0028, 0.0028, 0.16, 8).rotateZ(-0.16).translate(0.02, NECK + 0.15, 0),
  ]);
  const stemMat = new THREE.MeshPhysicalMaterial({ color: 0xdfe6ea, roughness: 0.15, transparent: true, opacity: 0.55 });

  const intact = new THREE.Group();
  const bulb = new THREE.Mesh(shell.whole, glass);
  bulb.renderOrder = 2;
  intact.add(bulb, filament, halo, core, pool, new THREE.Mesh(stemGeo, stemMat));
  for (const o of [bulb, halo, core, pool]) o.userData.noAO = true;
  // Light, not part of its size.
  for (const o of [halo, core, pool]) o.userData.glow = true;

  // Brass screw cap in a black holder: this part stays and gets pressed flat.
  const thread: THREE.Vector2[] = [];
  for (let i = 0; i <= 40; i++) thread.push(new THREE.Vector2(0.079 + 0.006 * Math.sin((i / 40) * Math.PI * 2 * 4), 0.1 + (i / 40) * 0.095));
  thread.push(new THREE.Vector2(0.074, 0.203), new THREE.Vector2(0.05, 0.206));
  const capGeo = new THREE.LatheGeometry(thread, 56);
  const brass = new THREE.MeshStandardMaterial({ color: 0xd9b062, metalness: 1, roughness: 0.26 });
  const holderGeo = new THREE.LatheGeometry(
    [
      [0, 0],
      [0.135, 0],
      [0.142, 0.006],
      [0.142, 0.026],
      [0.134, 0.034],
      [0.104, 0.04],
      [0.1, 0.048],
      [0.1, 0.112],
      [0.095, 0.12],
      [0.082, 0.12],
      [0.082, 0.1],
    ].map(([x, y]) => new THREE.Vector2(x, y)),
    64,
  );
  const black = new THREE.MeshPhysicalMaterial({ color: 0x1a1b1e, roughness: 0.34, clearcoat: 0.5, clearcoatRoughness: 0.2 });
  const stays = new THREE.Group();
  for (const m of [new THREE.Mesh(capGeo, brass), new THREE.Mesh(holderGeo, black)]) {
    m.castShadow = m.receiveShadow = true;
    stays.add(m);
  }
  const top = new THREE.Vector3(at.x, mid, at.z);
  let t = 0;
  return {
    intact,
    frags: shell.frags,
    piece: (f) => new THREE.Mesh(shell.geo.get(f)!, [glass, glass] as unknown as THREE.Material),
    mat: glass,
    textures: [],
    geos: [shell.whole, wire, stemGeo, capGeo, holderGeo, pool.geometry],
    extra: [wireMat, stemMat, brass, black, halo.material, core.material, pool.material],
    clip: 'bulb',
    density: 2.4,
    clear: true,
    pulp: true,
    stays: { obj: stays, h: 0.206, r: 0.14 },
    effects: [
      new Flash(ctx.free, top, hot.clone().lerp(new THREE.Color(0xffffff), 0.6).multiplyScalar(2.4), 2.6),
      new Sparks(ctx.free, top, 150, new THREE.Color(0xffb04a)),
      new Smoke(ctx.free, new THREE.Vector3(at.x, 0.24, at.z), 7, 0xb9bec6, 0.16),
    ],
    tick(dt, { load, broken }) {
      if (broken) return;
      t += dt;
      // Steady at first; the closer to breaking, the more it flickers and flares.
      const bad = smoothstep(0.35, 1, load);
      const cut = bad > 0 && Math.sin(t * 47) * Math.sin(t * 31 + 1) > 1 - bad * 1.1 ? 0.25 : 1;
      const k = (1 + 0.03 * Math.sin(t * 90) + bad * 0.6) * cut;
      if (cut < 1 && Math.random() < dt * 14) sfx.zap(0.35);
      wireMat.color.copy(hot).multiplyScalar(7 * k).addScalar(1.6 * k);
      halo.material.opacity = 0.5 * k;
      core.material.opacity = 0.75 * k;
      pool.material.opacity = 0.3 * k;
    },
  };
}

export const make: Make = (ctx, v, at) => makeBrittle(ctx, ITEMS.bulb, v, at, 47, (a) => bulbLook(a, at));
