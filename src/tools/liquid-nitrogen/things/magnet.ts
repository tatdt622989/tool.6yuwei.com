import * as THREE from 'three';
import { chill, coldLook, disposeTree, lathe } from '../parts';
import type { Make } from './thing';

const PUCK = { r: 0.02, h: 0.008 };
const MAGNET = { r: 0.026, h: 0.012 };

/**
 * A black disc of superconducting ceramic (like YBCO) and the magnet it is set down on. Below −181 °C it pins the
 * magnet's field and floats over it; warmer, it sits on it.
 */
export const make: Make = (ctx) => {
  const root = new THREE.Group();
  const look = coldLook(0x2a2a2e, 160);
  const ceramic = chill(new THREE.MeshPhysicalMaterial({ color: 0x1c1c20, roughness: 0.72, metalness: 0.1 }), look);
  const b = 0.0012;
  const puck = new THREE.Mesh(
    lathe([[0, 0], [PUCK.r - b, 0], [PUCK.r, b], [PUCK.r, PUCK.h - b], [PUCK.r - b, PUCK.h], [0, PUCK.h]], ctx.high ? 64 : 44),
    ceramic,
  );
  puck.castShadow = puck.receiveShadow = true;
  root.add(puck);
  // The magnet stays on the block: nickel plated, with its poles marked by a thin groove.
  const stay = new THREE.Group();
  const plated = new THREE.MeshStandardMaterial({ color: 0xc9cdd2, metalness: 1, roughness: 0.22 });
  const mag = new THREE.Mesh(lathe([[0, 0], [MAGNET.r - 0.001, 0], [MAGNET.r, 0.001], [MAGNET.r, MAGNET.h - 0.001], [MAGNET.r - 0.001, MAGNET.h], [0, MAGNET.h]], 64), plated);
  mag.castShadow = mag.receiveShadow = true;
  stay.add(mag);
  const groove = new THREE.Mesh(new THREE.TorusGeometry(MAGNET.r * 1.001, 0.0004, 6, 64), new THREE.MeshStandardMaterial({ color: 0x55585e, metalness: 1, roughness: 0.4 }));
  groove.rotation.x = Math.PI / 2;
  groove.position.y = MAGNET.h / 2;
  stay.add(groove);
  let lift = 0;
  return {
    id: 'magnet',
    root,
    // As wide as the magnet, so both fit on the spot.
    size: { r: MAGNET.r * 1.2, h: PUCK.h },
    look,
    solid: true,
    chip: { flake: false, rough: 0.7 },
    stay,
    base: MAGNET.h,
    float: () => lift,
    update(dt, s) {
      // Rises into its float when cold enough, and settles as the pinning lets go.
      const want = s.sc ? 0.011 : 0;
      lift += (want - lift) * (1 - Math.exp(-dt * 6));
    },
    dispose: () => {
      disposeTree(root);
      disposeTree(stay);
    },
  };
};
