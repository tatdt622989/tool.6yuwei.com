import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { DRONE_MIN, clamp, dronePower } from '../logic';
import * as sfx from '../sfx';
import { GRAVITY, disposeTree, glassy, type Make } from './parts';

const HOVER = 0.5;
/** Middle of the body when it stands on its feet. */
const STAND = 0.07;

/** A small drone hovering in the jar. Its motors spin faster as the air thins, until flat out is not enough. */
export const make: Make = (ctx) => {
  const root = new THREE.Group();
  const craft = new THREE.Group();
  root.add(craft);
  const white = new THREE.MeshPhysicalMaterial({ color: 0xdfe3e6, roughness: 0.32, clearcoat: 0.8, clearcoatRoughness: 0.1 });
  const black = new THREE.MeshPhysicalMaterial({ color: 0x17191c, roughness: 0.4, clearcoat: 0.4 });
  const orange = new THREE.MeshPhysicalMaterial({ color: 0xe8480c, roughness: 0.35, clearcoat: 0.7, side: THREE.DoubleSide });
  const add = (geo: THREE.BufferGeometry, mat: THREE.Material, x = 0, y = 0, z = 0, parent: THREE.Object3D = craft) => {
    const m = new THREE.Mesh(geo, mat);
    m.position.set(x, y, z);
    m.castShadow = m.receiveShadow = true;
    parent.add(m);
    return m;
  };
  add(new RoundedBoxGeometry(0.15, 0.062, 0.24, 5, 0.026), white, 0, 0.004, 0);
  add(new RoundedBoxGeometry(0.1, 0.02, 0.17, 4, 0.009), black, 0, 0.034, -0.012);
  // Camera in front, with a light on each side.
  add(new RoundedBoxGeometry(0.066, 0.05, 0.04, 4, 0.014), black, 0, -0.004, 0.118);
  add(new THREE.CylinderGeometry(0.018, 0.02, 0.018, 32).rotateX(Math.PI / 2), black, 0, -0.004, 0.142);
  add(new THREE.SphereGeometry(0.0135, 24, 12), new THREE.MeshPhysicalMaterial({ color: 0x0a1c38, roughness: 0.04, clearcoat: 1, envMapIntensity: 2 }), 0, -0.004, 0.146);
  const lamp = new THREE.MeshStandardMaterial({ color: 0x0c2a16, emissive: 0x2cff7a, emissiveIntensity: 2.2 });
  for (const x of [-0.053, 0.053]) add(new THREE.SphereGeometry(0.008, 16, 10), lamp, x, 0.002, 0.117);

  const props = [-1, 1].flatMap((sx) =>
    [-1, 1].map((sz) => {
      const [x, z] = [sx * 0.2, sz * 0.165];
      const arm = add(new THREE.CylinderGeometry(0.011, 0.015, 0.2, 16).rotateZ(Math.PI / 2), white, sx * 0.115, 0.004, sz * 0.105);
      arm.rotation.y = -Math.atan2(sz * 0.12, sx * 0.17);
      add(new THREE.CylinderGeometry(0.019, 0.021, 0.05, 28), black, x, 0.014, z);
      // Guard round the propeller, held by two spokes.
      add(new THREE.TorusGeometry(0.108, 0.0055, 10, 56).rotateX(Math.PI / 2), sz > 0 ? orange : black, x, 0.034, z);
      const foot = add(new THREE.CylinderGeometry(0.006, 0.009, 0.066, 12), black, x * 0.92, -0.034, z * 0.92);
      foot.rotation.z = sx * 0.12;
      const spin = new THREE.Group();
      spin.position.set(x, 0.047, z);
      craft.add(spin);
      for (const s of [1, -1]) {
        const blade = new THREE.PlaneGeometry(0.094, 0.022, 8, 2);
        blade.rotateX(-Math.PI / 2 + 0.3 * s);
        blade.translate(s * 0.05, 0, 0);
        add(blade, sz > 0 ? orange : Object.assign(black, { side: THREE.DoubleSide }), 0, 0, 0, spin);
      }
      add(new THREE.SphereGeometry(0.01, 16, 10), black, 0, 0.002, 0, spin);
      // What a fast propeller looks like: a faint disc.
      const blur = glassy(new THREE.Mesh(new THREE.CircleGeometry(0.1, 48).rotateX(-Math.PI / 2), new THREE.MeshStandardMaterial({ color: sz > 0 ? 0xff9a66 : 0x8a9098, transparent: true, opacity: 0.2, depthWrite: false, side: THREE.DoubleSide, roughness: 0.4 })), 4);
      blur.position.copy(spin.position);
      craft.add(blur);
      return { spin, way: sx * sz };
    }),
  );
  craft.rotation.y = 0.5;

  let y = HOVER;
  let v = 0;
  let power = dronePower(101);
  let fell = false;
  let tilt = 0;
  let t = 0;
  return {
    root,
    update(dt, kPa) {
      t += dt;
      power = dronePower(kPa);
      const lift = kPa / DRONE_MIN;
      const ground = y <= STAND + 1e-4;
      if (lift > 1.02 || !ground) {
        // Holds its height if it can; below that, all the lift there is.
        const want = (HOVER - y) * 9 - v * 5;
        const most = -GRAVITY * (lift - 1);
        v += Math.max(Math.min(want, most), GRAVITY) * dt;
        y += v * dt;
      }
      if (y < STAND) {
        y = STAND;
        if (v < -0.6) {
          sfx.thud(0.28);
          ctx.shake(0.012);
          fell = true;
          tilt = 0;
        }
        v = v < -0.6 ? -v * 0.25 : 0;
      }
      if (lift < 1) fell ||= y < HOVER * 0.6;
      const air = y - STAND;
      // Losing its grip on the air, it rocks more and more.
      const loose = clamp(1.6 - lift) * clamp(air * 6);
      tilt += (loose - tilt) * (1 - Math.exp(-dt * 6));
      const calm = clamp(air * 8);
      craft.position.set(Math.sin(t * 1.1) * 0.012 * calm, y + Math.sin(t * 2.3) * 0.008 * calm, Math.sin(t * 0.83 + 1) * 0.01 * calm);
      craft.rotation.x = (Math.sin(t * 1.7) * 0.018 + Math.sin(t * 11) * 0.11 * tilt) * calm;
      craft.rotation.z = (Math.sin(t * 1.3 + 2) * 0.022 + Math.sin(t * 13.7) * 0.13 * tilt) * calm;
      // On the plate at full throttle it only trembles.
      if (calm < 0.01) craft.position.x += Math.sin(t * 130) * 0.0012;
      for (const { spin, way } of props) spin.rotation.y += way * dt * (34 + 26 * power);
      lamp.emissive.set(lift < 1 && Math.sin(t * 18) > 0 ? 0xff2a12 : lift < 1 ? 0x3a0600 : 0x2cff7a);
    },
    size: () => 1,
    reading: () => ({ kind: 'motor', value: power }),
    top: () => y + 0.08,
    happened: () => fell,
    get motor() {
      return power;
    },
    dispose: () => disposeTree(root),
  };
};
