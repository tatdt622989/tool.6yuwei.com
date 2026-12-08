import * as THREE from 'three';
import { EGG_SLIP, P0, clamp, lerp, smoothstep } from '../logic';
import * as sfx from '../sfx';
import { GRAVITY, Skin, clearMaterial, disposeTree, glassy, type Make } from './parts';

/** Half the egg's width and height. */
const A = 0.103;
const B = 0.132;
/** The bottle's lip, and where its neck opens out again. */
const LIP = 0.6;
const NECK = 0.47;
const BORE = 0.078;
const FLOOR = 0.03;
/** Middle of the egg while it sits in the mouth: as deep as its width lets it. */
const SIT = LIP + B * Math.sqrt(1 - (BORE / A) ** 2) - 0.008;

/** Inside radius of the bottle at a height. */
function bore(y: number): number {
  if (y > LIP) return BORE + (y - LIP) * 1.7;
  return lerp(BORE, 0.2, smoothstep(NECK, 0.3, y)) * smoothstep(-0.01, 0.07, y - FLOOR + 0.02);
}

/**
 * A peeled boiled egg in the mouth of a bottle. Air can get out past it but not back in, so when the air returns, it
 * pushes the egg through the neck.
 */
export const make: Make = (ctx) => {
  const root = new THREE.Group();
  const prof: THREE.Vector2[] = [new THREE.Vector2(0, 0), new THREE.Vector2(0.194, 0), new THREE.Vector2(0.201, 0.001), new THREE.Vector2(0.211, 0.007), new THREE.Vector2(0.215, 0.017)];
  for (let i = 1; i <= 40; i++) {
    const y = lerp(0.03, LIP - 0.03, i / 40);
    prof.push(new THREE.Vector2(lerp(BORE, 0.2, smoothstep(NECK, 0.3, y)) + 0.015, y));
  }
  // A rounded lip, then back down the inside.
  for (const [x, y] of [[0.022, -0.026], [0.032, -0.018], [0.034, -0.008], [0.026, 0.002], [0.012, 0.004], [0.002, -0.002], [0, -0.012]]) prof.push(new THREE.Vector2(BORE + x, LIP + y));
  for (let i = 40; i >= 0; i--) {
    const y = lerp(FLOOR + 0.012, LIP - 0.03, i / 40);
    prof.push(new THREE.Vector2(lerp(BORE, 0.2, smoothstep(NECK, 0.3, y)), y));
  }
  for (const [x, y] of [[0.197, 0.006], [0.19, 0.002], [0.183, 0], [0.176, 0], [0, 0]]) prof.push(new THREE.Vector2(x, FLOOR + y));
  const bottle = glassy(new THREE.Mesh(new THREE.LatheGeometry(prof, 80), clearMaterial({ tint: 0xa8d8d0, face: 0.03, edge: 0.6, side: THREE.DoubleSide })), 3);
  const mat = new THREE.MeshPhysicalMaterial({ color: 0xeeeade, roughness: 0.34, clearcoat: 0.6, clearcoatRoughness: 0.25, sheen: 0.4, sheenColor: new THREE.Color(0xffffff) });
  const skin = new Skin(ctx.high ? 36 : 24, mat);
  const egg = new THREE.Group();
  egg.add(skin.mesh);
  root.add(bottle, egg);

  /** Air still in the bottle (kPa). */
  let inside = P0;
  let last = P0;
  let y = SIT;
  let v = 0;
  let state: 'sits' | 'slips' | 'falls' | 'rests' = 'sits';
  let lie = 0;
  let hop = 0;
  let t = 0;
  let changed = true;

  const draw = () => {
    // Squeezed by the neck, it gets longer instead.
    const tight = state === 'slips' ? smoothstep(SIT, LIP - 0.02, y) * smoothstep(NECK - 0.16, NECK - 0.04, y) : 0;
    const long = B * (1 + 0.42 * tight);
    const wide = A * (1 - 0.1 * tight);
    skin.shape((x, dy, z, out) => {
      // Blunt end down.
      const r = wide * (1 - 0.1 * dy);
      const py = dy * long;
      let k = 1;
      if (state === 'slips' || state === 'sits') {
        const rr = Math.hypot(x, z) * r;
        const lim = bore(y + py) - 0.002;
        // Squeezed in where the neck holds it, without a hard edge.
        k = (1 + (rr / lim) ** 10) ** -0.1;
      }
      out.set(x * r * k, py, z * r * k);
    });
    egg.position.set(0, y + hop, 0);
  };
  draw();

  return {
    root,
    update(dt, kPa) {
      t += dt;
      const out = clamp((last - kPa) / Math.max(dt, 1e-4) / 30);
      last = kPa;
      if (state === 'sits') {
        // On the way down, air burps out past the egg and makes it hop.
        hop = out > 0.01 ? Math.abs(Math.sin(t * 23)) * 0.012 * Math.sqrt(out) : 0;
        egg.rotation.z = out > 0.01 ? Math.sin(t * 17) * 0.05 * Math.sqrt(out) : 0;
        inside = Math.min(inside, kPa);
        if (out > 0.01) changed = true;
        if (kPa - inside > EGG_SLIP) state = 'slips';
      }
      if (state === 'slips') {
        hop = egg.rotation.z = 0;
        // Slow to start, then all at once.
        v = 0.06 + 0.5 * smoothstep(LIP + 0.08, NECK - 0.06, y) * clamp((kPa - inside) / 60);
        y -= v * dt;
        changed = true;
        if (y < NECK - 0.14) {
          state = 'falls';
          v = -1.4;
          sfx.plop();
          ctx.shake(0.012);
        }
      } else if (state === 'falls') {
        inside += (kPa - inside) * (1 - Math.exp(-dt * 6));
        v += GRAVITY * dt;
        y += v * dt;
        lie = clamp(lie + dt * 2.6);
        const low = FLOOR + lerp(B, A * 0.97, smoothstep(0, 1, lie));
        if (y < low) {
          y = low;
          if (v < -0.7) sfx.pop('cup', kPa * 0.3);
          v = v < -0.5 ? -v * 0.3 : 0;
          if (v === 0 && lie >= 1) state = 'rests';
        }
        egg.rotation.z = smoothstep(0, 1, lie) * 1.5;
        changed = true;
      } else if (state === 'rests') inside = kPa;
    },
    draw() {
      if (changed) draw();
      changed = false;
    },
    size: () => 1,
    reading: () => ({ kind: 'bottle', value: inside / P0 }),
    top: () => Math.max(LIP, y + B),
    happened: () => state === 'falls' || state === 'rests',
    get boiling() {
      return hop > 0.001 ? 0.22 : 0;
    },
    dispose: () => disposeTree(root),
  };
};
