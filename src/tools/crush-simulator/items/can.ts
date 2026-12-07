import * as THREE from 'three';
import { CAN_PALETTES, drawCanLabel, drawCanLid, drawCanSurface } from '../art';
import { ITEMS, smoothstep } from '../logic';
import { normalFromHeight } from '../pbr';
import { makeFolding, type FoldLook } from './folding';
import { texture, type Make } from './parts';

/** A can end's centre panel (score line, beads, rivet boss as a normal map) and the stay-on ring pull riveted to
 * it, as one group whose origin is the top of the rim. */
function canLid(H: number) {
  const group = new THREE.Group();
  const panelY = 0.6076 - H;
  const relief = normalFromHeight(drawCanLid(), 3);
  const alu = new THREE.MeshStandardMaterial({ color: 0xd9dde2, metalness: 1, roughness: 0.24, normalMap: relief, normalScale: new THREE.Vector2(0.7, 0.7) });
  const panel = new THREE.Mesh(new THREE.CircleGeometry(0.113, 64), alu);
  panel.geometry.rotateX(-Math.PI / 2);
  panel.position.y = panelY;
  panel.receiveShadow = true;
  // Ring pull: nose over the opening at the front, finger ring towards the back.
  const outline = new THREE.Shape();
  const w = 0.034;
  outline.moveTo(-w * 0.75, -0.028);
  outline.quadraticCurveTo(0, -0.036, w * 0.75, -0.028);
  outline.quadraticCurveTo(w, -0.02, w, 0.006);
  outline.lineTo(w, 0.06);
  outline.quadraticCurveTo(w, 0.094, 0, 0.094);
  outline.quadraticCurveTo(-w, 0.094, -w, 0.06);
  outline.lineTo(-w, 0.006);
  outline.quadraticCurveTo(-w, -0.02, -w * 0.75, -0.028);
  const finger = new THREE.Path();
  finger.absellipse(0, 0.06, 0.021, 0.02, 0, Math.PI * 2, false, 0);
  outline.holes.push(finger);
  // The U-shaped cut round the rivet that lets the tab lever up.
  const tongue = new THREE.Path();
  tongue.moveTo(-0.014, 0.022);
  tongue.lineTo(-0.014, -0.006);
  tongue.quadraticCurveTo(0, -0.02, 0.014, -0.006);
  tongue.lineTo(0.014, 0.022);
  tongue.lineTo(0.011, 0.022);
  tongue.lineTo(0.011, -0.004);
  tongue.quadraticCurveTo(0, -0.015, -0.011, -0.004);
  tongue.lineTo(-0.011, 0.022);
  tongue.closePath();
  outline.holes.push(tongue);
  const tabGeo = new THREE.ExtrudeGeometry(outline, { depth: 0.0022, bevelEnabled: true, bevelThickness: 0.0009, bevelSize: 0.0009, bevelSegments: 2, curveSegments: 20 });
  tabGeo.rotateX(Math.PI / 2);
  const tabMat = new THREE.MeshStandardMaterial({ color: 0xcfd4da, metalness: 1, roughness: 0.2 });
  const tab = new THREE.Mesh(tabGeo, tabMat);
  tab.position.y = panelY + 0.0042;
  // Nose at the front (+z), ring towards the back; a slight upward set at the ring like a real tab.
  tab.rotation.y = Math.PI;
  tab.rotation.x = -0.03;
  tab.castShadow = true;
  const rivet = new THREE.Mesh(new THREE.SphereGeometry(0.0085, 16, 8, 0, Math.PI * 2, 0, Math.PI / 2), tabMat);
  rivet.scale.y = 0.5;
  rivet.position.y = panelY + 0.0043;
  group.add(panel, tab, rivet);
  return { group, textures: [relief] };
}

/** A drinks can in the given label colours. */
export function canLook(H: number, palette: (typeof CAN_PALETTES)[number]): FoldLook {
  const R = 0.17;
  const profile: THREE.Vector2[] = [];
  // Bottom dome and foot ring.
  profile.push(new THREE.Vector2(0, 0.045), new THREE.Vector2(0.06, 0.04), new THREE.Vector2(0.11, 0.022), new THREE.Vector2(0.13, 0.002));
  profile.push(new THREE.Vector2(0.142, 0), new THREE.Vector2(0.158, 0.006), new THREE.Vector2(0.168, 0.022), new THREE.Vector2(R, 0.04));
  // Straight wall, sampled densely so the pleats have vertices to fold.
  const wallTop = 0.54;
  for (let i = 1; i <= 110; i++) profile.push(new THREE.Vector2(R, 0.04 + ((wallTop - 0.04) * i) / 110));
  // Necked-in shoulder with the small steps the necking dies leave.
  for (let i = 1; i <= 28; i++) {
    const t = i / 28;
    const step = 0.0014 * Math.max(0, Math.sin(t * Math.PI * 6)) ** 4;
    profile.push(new THREE.Vector2(R - (R - 0.1395) * smoothstep(0, 1, t) - step, wallTop + (0.6 - wallTop) * t));
  }
  // Double seam (the rolled rim), the chuck wall down into the countersink groove, and the centre panel, which is
  // drawn separately (with its score line and rivet) and rides on top with the tab.
  for (const [r, y] of [
    [0.1408, 0.606],
    [0.1405, 0.6135],
    [0.139, 0.6182],
    [0.136, H],
    [0.1332, 0.6185],
    [0.1318, 0.614],
    [0.128, 0.6052],
    [0.1235, 0.6017],
    [0.119, 0.6032],
    [0.1165, 0.6062],
    [0.11, 0.6074],
    [0, 0.6074],
  ])
    profile.push(new THREE.Vector2(r, y));
  const label = drawCanLabel(palette);
  const surface = texture(drawCanSurface(label), false);
  const labelTex = texture(label);
  // The Lathe seam (u = 0) faces the camera; turn the wrap a quarter so the brand name is in front.
  for (const t of [labelTex, surface]) {
    t.wrapS = THREE.RepeatWrapping;
    t.offset.x = 0.25;
  }
  const mat = new THREE.MeshPhysicalMaterial({
    map: labelTex,
    roughnessMap: surface,
    metalnessMap: surface,
    metalness: 1,
    roughness: 1,
    clearcoat: 0.6,
    clearcoatRoughness: 0.18,
  });
  const lid = canLid(H);
  return { profile, wallR: R, mat, textures: [labelTex, surface, ...lid.textures], topper: lid.group, topperDrop: 0, dent: 0.006, clip: 'crush' };
}


export const make: Make = (ctx, v, at) => makeFolding(ctx, ITEMS.can, at, canLook(ITEMS.can.height, CAN_PALETTES[v.k % CAN_PALETTES.length]));
