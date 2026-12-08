import * as THREE from 'three';
import { PILLOW_FULL, lerp, pillowSize, smoothstep } from '../logic';
import * as sfx from '../sfx';
import { canvas, disposeTree, noise3, texture, type Make } from './parts';

/** Half its length and depth. */
const A = 0.44;
const B = 0.31;
const NU = 76;
const NV = 56;

/** The pillow's cover, seen through the bag. */
function cover(): THREE.CanvasTexture {
  const [c, g] = canvas(1024, 768);
  g.fillStyle = '#cdd2d9';
  g.fillRect(0, 0, 1024, 768);
  for (let i = 0; i < 16; i++) {
    g.fillStyle = i % 2 ? '#356fb0' : '#86aed6';
    g.fillRect(90 + i * 54, 0, i % 2 ? 19 : 9, 768);
  }
  return texture(c);
}

/**
 * A pillow in a vacuum storage bag: pumped flat, so only the air outside keeps it that way. The bag is one skin, top and
 * bottom, that the stuffing pushes out as far as that air lets it.
 */
export const make: Make = () => {
  const root = new THREE.Group();
  const body = new THREE.Group();
  root.add(body);
  body.rotation.y = -0.32;
  const mat = new THREE.MeshPhysicalMaterial({ map: cover(), roughness: 0.5, clearcoat: 1, clearcoatRoughness: 0.07, envMapIntensity: 1.2, side: THREE.DoubleSide });
  const sheets = [1, -1].map((sign) => {
    const geo = new THREE.PlaneGeometry(1, 1, NU, NV);
    if (sign < 0) geo.setIndex([...geo.index!.array].reverse());
    const m = new THREE.Mesh(geo, mat);
    m.castShadow = m.receiveShadow = true;
    m.frustumCulled = false;
    body.add(m);
    return { geo, pos: geo.attributes.position as THREE.BufferAttribute, sign };
  });
  // Folds pulled tight in every direction: sharp ridges with smooth plastic between them.
  const ridge = (v: number) => (1 - Math.min(1, Math.abs(v) * 1.9)) ** 2;
  const folds = sheets.map(({ pos, sign }) =>
    Float32Array.from({ length: pos.count }, (_, i) => {
      const x = (pos.getX(i) * 2 * A) / B;
      const z = pos.getY(i) * 2;
      const bend = noise3(x * 1.6, z * 1.6, 4 * sign);
      return ridge(noise3(x * 2.1 + bend, z * 2.1, 2 + sign)) + 0.5 * ridge(noise3(x * 3.8, z * 3.2 + bend, 7 + sign));
    }),
  );
  const soft = Float32Array.from({ length: sheets[0].pos.count }, (_, i) => noise3(sheets[0].pos.getX(i) * 5, sheets[0].pos.getY(i) * 4, 3));

  // The zip along the front edge, and the valve the air was sucked out through.
  const blue = new THREE.MeshPhysicalMaterial({ color: 0x1659b8, roughness: 0.3, clearcoat: 0.8 });
  const zip = new THREE.Mesh(new THREE.BoxGeometry(2 * A + 0.02, 0.014, 0.018), blue);
  zip.position.set(0, 0.014, B + 0.028);
  const valve = new THREE.Group();
  const cap = new THREE.Mesh(new THREE.CylinderGeometry(0.042, 0.048, 0.022, 40), blue);
  const grip = new THREE.Mesh(new THREE.BoxGeometry(0.056, 0.014, 0.012), blue);
  grip.position.y = 0.017;
  valve.add(cap, grip);
  for (const m of [zip, cap, grip]) m.castShadow = m.receiveShadow = true;
  body.add(zip, valve);

  const UP = new THREE.Vector3(0, 1, 0);
  const normal = new THREE.Vector3();
  /** The point of the top sheet the valve is welded to. */
  const VALVE = Math.round(0.47 * NV) * (NU + 1) + Math.round(0.75 * NU);
  let size = 1;
  let peak = 1;
  let last = 1;
  let drawn = 0;
  let high = 0.1;

  const draw = () => {
    if (Math.abs(size - drawn) < 0.002) return;
    drawn = size;
    const full = smoothstep(1, PILLOW_FULL * 0.9, size);
    const tight = 1 - smoothstep(1, 2.6, size);
    const thick = 0.085 * size;
    high = thick;
    // The weld round the edge sits higher as the pillow fills out underneath.
    const under = thick * lerp(0.16, 0.32, full);
    const shrink = 1 - 0.07 * full;
    const at = (x: number, z: number) => {
      // Fullness from the edge in: a flat slab at first, a plump cushion later.
      const e = Math.max(0, 1 - Math.abs(x) ** lerp(9, 2.6, full)) * Math.max(0, 1 - Math.abs(z) ** lerp(9, 2.6, full));
      return e ** lerp(0.35, 0.5, full);
    };
    sheets.forEach(({ geo, pos, sign }, s) => {
      for (let i = 0; i < pos.count; i++) {
        const x = ((i % (NU + 1)) / NU - 0.5) * 2;
        const z = (Math.floor(i / (NU + 1)) / NV - 0.5) * 2;
        // The outermost strip is empty bag, welded flat.
        const ix = Math.min(1, Math.abs(x) / 0.94) * Math.sign(x);
        const iz = Math.min(1, Math.abs(z) / 0.92) * Math.sign(z);
        const e = at(ix, iz);
        const crease = folds[s][i] * (0.019 * tight + 0.004) * Math.min(1, e * 1.4 + 0.02);
        const half = sign > 0 ? (thick - under) * e : -under * e;
        const y = 0.014 + under + half + (sign > 0 ? 0.0015 + crease + soft[i] * 0.02 * full * e : 0);
        // Corners draw in as the middle fills.
        const pull = 1 - 0.05 * full * (x * x * z * z);
        pos.setXYZ(i, x * (A + 0.03) * shrink * pull, Math.max(0.002, y), z * (B + 0.03) * shrink * pull);
      }
      pos.needsUpdate = true;
      geo.computeVertexNormals();
    });
    zip.scale.x = shrink;
    zip.position.set(0, 0.014 + under, (B + 0.028) * shrink);
    // The valve sits on the bag, wherever that is now.
    const { pos, geo } = sheets[0];
    valve.position.fromBufferAttribute(pos, VALVE);
    valve.quaternion.setFromUnitVectors(UP, normal.fromBufferAttribute(geo.attributes.normal as THREE.BufferAttribute, VALVE));
    valve.translateY(0.004);
  };
  draw();

  return {
    root,
    update(_dt, kPa) {
      size = pillowSize(kPa);
      peak = Math.max(peak, size);
      // The plastic crackles as it moves.
      if (Math.abs(size - last) > 0.35) {
        last = size;
        sfx.crackle(5, 0.2, 3800, 0.22);
      }
    },
    draw,
    size: () => size,
    reading: () => ({ kind: 'size', value: size }),
    top: () => high + 0.03,
    happened: () => peak > 1.5,
    dispose: () => disposeTree(root),
  };
};
