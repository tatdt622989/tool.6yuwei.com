import * as THREE from 'three';
import { FILLING, FILLING_SHARE, clamp, lerp, smoothstep, stepSponge } from '../logic';
import * as sfx from '../sfx';
import { Pieces, Rings, disposeTree, grain, noise3, type Make } from './parts';

const R = 0.3;
/** Closed height, and the height of each biscuit's inner face above and below the filling. */
const H = 0.22;
const GAP = 0.05;
const LOW = (H - GAP) / 2;

/** Where the chocolate cracks, round the side. */
const crack = (cx: number, cz: number) => H / 2 + 0.016 * noise3(cx * 2.4 + 5, 2, cz * 2.4) + 0.013 * noise3(cx * 8, 6, cz * 8) + 0.006 * noise3(cx * 22, 1, cz * 22);

/** A choco pie: marshmallow between two biscuits under chocolate, which cracks all round as the marshmallow swells. */
export const make: Make = (ctx) => {
  const root = new THREE.Group();
  const choc = new THREE.MeshPhysicalMaterial({ color: 0x512208, roughness: 0.36, clearcoat: 0.55, clearcoatRoughness: 0.3, side: THREE.DoubleSide });
  const biscuit = new THREE.MeshStandardMaterial({ color: 0xb9854a, roughness: 0.95 });
  const ripple = (x: number, z: number) => 0.005 * noise3(x * 9 + 2, 4, z * 9) + 0.0025 * noise3(x * 24, 1, z * 24);

  /** Top or bottom half: its chocolate from the middle over the shoulder to the crack, and the biscuit inside it. */
  const half = (up: boolean) => {
    const g = new THREE.Group();
    const shell = new Rings(120, 30, choc);
    shell.shape((k, cx, cz, out) => {
      const y0 = crack(cx, cz);
      const r = up ? R : R + 0.004;
      if (k < 0.55) {
        const d = (k / 0.55) * (r - 0.05);
        out.set(cx * d, (up ? H - 0.014 * (d / r) ** 2 : 0.002) + (up ? ripple(cx * d, cz * d) : 0), cz * d);
      } else if (k < 0.8) {
        const a = ((k - 0.55) / 0.25) * (Math.PI / 2);
        const d = r - 0.05 + 0.05 * Math.sin(a);
        const edge = 0.05 * (1 - Math.cos(a));
        out.set(cx * d, up ? H - 0.01 - edge : 0.002 + edge * 0.6, cz * d);
      } else {
        const from = up ? H - 0.06 : 0.032;
        const d = r + 0.003 * noise3(cx * 5, k * 4, cz * 5);
        out.set(cx * d, lerp(from, y0, (k - 0.8) / 0.2), cz * d);
      }
    });
    if (!up) shell.mesh.geometry.setIndex([...shell.mesh.geometry.index!.array].reverse());
    shell.mesh.geometry.computeVertexNormals();
    const inside = new THREE.Mesh(new THREE.CylinderGeometry(R - 0.02, R - 0.04, LOW - 0.035, 72), biscuit);
    if (up) inside.rotation.x = Math.PI;
    inside.position.y = up ? H - LOW / 2 - 0.0175 : LOW / 2 + 0.0175;
    inside.castShadow = inside.receiveShadow = true;
    g.add(shell.mesh, inside);
    root.add(g);
    return g;
  };
  const foot = half(false);
  const lid = half(true);
  // Until it cracks it is one closed shell, with no line where the halves will part.
  const whole = new Rings(120, 48, choc);
  whole.shape((k, cx, cz, out) => {
    if (k < 0.35) {
      const d = (k / 0.35) * (R - 0.05);
      out.set(cx * d, H - 0.014 * (d / R) ** 2 + ripple(cx * d, cz * d), cz * d);
    } else if (k < 0.5) {
      const a = ((k - 0.35) / 0.15) * (Math.PI / 2);
      const d = R - 0.05 + 0.05 * Math.sin(a);
      out.set(cx * d, H - 0.01 - 0.05 * (1 - Math.cos(a)), cz * d);
    } else if (k < 0.85) {
      const s = (k - 0.5) / 0.35;
      const d = R + 0.004 * s + 0.003 * noise3(cx * 5, 3.2 + s, cz * 5) * Math.sin(Math.PI * s);
      out.set(cx * d, lerp(H - 0.06, 0.032, s), cz * d);
    } else {
      const a = ((1 - k) / 0.15) * (Math.PI / 2);
      const d = R - 0.046 + 0.05 * Math.sin(a);
      out.set(cx * d, 0.002 + 0.03 * (1 - Math.cos(a)), cz * d);
    }
  });
  root.add(whole.mesh);

  const white = new THREE.MeshPhysicalMaterial({ color: 0xd9d5cc, roughness: 0.75, sheen: 0.6, sheenRoughness: 0.5, sheenColor: new THREE.Color(0xffffff) });
  const grains = { value: 60 };
  grain(white, grains, 0.035);
  const fill = new Rings(96, 24, white);
  root.add(fill.mesh);
  const crumbs = new Pieces(ctx, new THREE.DodecahedronGeometry(0.011).scale(1.25, 0.6, 0.9), new THREE.MeshStandardMaterial({ color: 0x3a1a0c, roughness: 0.5, flatShading: true }), 26, 0.005);
  root.add(crumbs.mesh);
  const lean = ctx.rand() * 6.283;

  let s = { size: 1, gas: 1 };
  let peak = 1;
  let cracked = false;
  let drawn = 0;
  let gap = GAP;

  const draw = () => {
    if (Math.abs(s.size - drawn) < 0.001) return;
    drawn = s.size;
    const puffed = smoothstep(1, 3, s.size);
    const shrunk = smoothstep(1.3, 0.6, s.size) * clamp((1 - s.gas) * 1.5);
    gap = Math.max(0.036, GAP * (s.size > 1 ? s.size ** 1.22 : s.size));
    const tilt = 0.1 * puffed + 0.05 * shrunk;
    whole.mesh.scale.y = 1 + (gap - GAP) / H;
    // With the filling gone flat, the lid sinks over the lower half.
    lid.position.y = gap - GAP - 0.034 * shrunk;
    lid.scale.set(1 + 0.045 * shrunk, 1, 1 + 0.045 * shrunk);
    lid.rotation.set(Math.sin(lean) * tilt, 0, Math.cos(lean) * tilt);
    // Squeezed out past the biscuits at its fullest; drawn back between them once it has lost its gas.
    const w = lerp(R - 0.02, R - 0.09, shrunk);
    const out0 = 0.085 * puffed;
    fill.shape((k, cx, cz, out) => {
      const a = k * Math.PI;
      const lumps = noise3(cx * 2.6 + 1, Math.cos(a) * 1.4, cz * 2.6 + 3) * (0.02 * puffed + 0.06 * shrunk) + noise3(cx * 7, Math.cos(a) * 3, cz * 7) * (0.006 * puffed + 0.022 * shrunk);
      const r = k < 0.2 ? (k / 0.2) * (w - 0.02) : k > 0.8 ? ((1 - k) / 0.2) * (w - 0.02) : w - 0.02 + (0.02 + out0 + lumps) * Math.sin(((k - 0.2) / 0.6) * Math.PI) ** 0.7;
      const y = k < 0.2 ? 1 : k > 0.8 ? 0 : 0.5 + 0.5 * Math.cos(((k - 0.2) / 0.6) * Math.PI);
      // Its top leans with the lid.
      const leanY = (cx * r * Math.sin(lid.rotation.z) - cz * r * Math.sin(lid.rotation.x)) * y;
      out.set(cx * r, LOW - 0.006 + (gap + 0.012 - 0.03 * shrunk) * y + leanY, cz * r);
    });
    grains.value = 60 / Math.cbrt(s.size);
  };
  const show = () => {
    whole.mesh.visible = !cracked;
    foot.visible = lid.visible = fill.mesh.visible = cracked;
  };
  draw();
  show();

  return {
    root,
    update(dt, kPa) {
      s = stepSponge(s, kPa, dt, FILLING);
      peak = Math.max(peak, s.size);
      if (!cracked && s.size > 1.2) {
        cracked = true;
        show();
        sfx.crackle(14, 0.7, 2600, 0.4);
        crumbs.launch(new THREE.Vector3(0, H / 2, 0), R * 1.02, 0.7, 0.9);
      }
      crumbs.update(dt);
    },
    draw,
    size: () => 1 + FILLING_SHARE * (s.size - 1),
    reading: () => ({ kind: 'size', value: 1 + FILLING_SHARE * (s.size - 1) }),
    top: () => H + gap - GAP,
    happened: () => peak > 1.5,
    dispose: () => disposeTree(root),
  };
};
