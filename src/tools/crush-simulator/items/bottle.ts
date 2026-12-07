import * as THREE from 'three';
import { BOTTLE_PALETTES, drawBottleLabel } from '../art';
import { ITEMS, smoothstep } from '../logic';
import { makeFolding, type FoldLook } from './folding';
import { texture, type Make, type Variant } from './parts';

function bottleLook(H: number, v: Variant): FoldLook {
  const palette = BOTTLE_PALETTES[v.k % BOTTLE_PALETTES.length];
  const R = 0.16;
  const neckR = 0.058;
  // Domed base, then the wall with a few moulded grip ribs, the shoulder and the neck.
  const profile: THREE.Vector2[] = [new THREE.Vector2(0, 0.025), new THREE.Vector2(0.09, 0.018)];
  for (let i = 0; i <= 6; i++) {
    const a = (i / 6) * (Math.PI / 2);
    profile.push(new THREE.Vector2(R - 0.03 + Math.sin(a) * 0.03, 0.03 - Math.cos(a) * 0.03));
  }
  const wallTop = 0.5;
  for (let i = 1; i <= 120; i++) {
    const y = 0.03 + ((wallTop - 0.03) * i) / 120;
    const rib = Math.max(0, Math.cos(((y - 0.1) / 0.075) * Math.PI * 2)) ** 6 * 0.008;
    profile.push(new THREE.Vector2(R - rib, y));
  }
  for (let i = 1; i <= 16; i++) {
    const t = i / 16;
    profile.push(new THREE.Vector2(R - (R - neckR) * smoothstep(0, 1, t), wallTop + (H - 0.06 - wallTop) * t));
  }
  profile.push(new THREE.Vector2(neckR, H - 0.04), new THREE.Vector2(neckR + 0.012, H - 0.036), new THREE.Vector2(neckR, H - 0.03), new THREE.Vector2(neckR - 0.004, H - 0.03));
  const labelFrom = 0.2;
  const labelTo = 0.4;
  const art = drawBottleLabel(H, labelFrom, labelTo, palette);
  const map = texture(art.map);
  const clear = texture(art.clear, false);
  for (const t of [map, clear]) {
    t.wrapS = THREE.RepeatWrapping;
    t.offset.x = 0.25;
  }
  // Thin PET: clear and glossy, with a cool tint, except under the opaque paper label.
  const mat = new THREE.MeshPhysicalMaterial({
    color: 0xffffff,
    map,
    transmission: 1,
    transmissionMap: clear,
    roughness: 0.05,
    thickness: 0.02,
    ior: 1.57,
    attenuationColor: new THREE.Color(0xd7ecff),
    attenuationDistance: 0.6,
    specularIntensity: 1,
    side: THREE.DoubleSide,
  });
  const cap = new THREE.Mesh(
    new THREE.CylinderGeometry(0.066, 0.066, 0.05, 48, 1),
    new THREE.MeshPhysicalMaterial({ color: palette.cap, roughness: 0.35, clearcoat: 0.4 }),
  );
  return { profile, wallR: R, mat, textures: [map, clear], topper: cap, topperDrop: 0.025, dent: 0.014, clip: 'bottle', transparent: true };
}

export const make: Make = (ctx, v, at) => makeFolding(ctx, ITEMS.bottle, at, bottleLook(ITEMS.bottle.height, v));
