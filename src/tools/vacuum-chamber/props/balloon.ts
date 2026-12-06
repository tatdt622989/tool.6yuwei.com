import * as THREE from 'three';
import { BALLOON_BURST, balloonSize, smoothstep } from '../logic';
import * as sfx from '../sfx';
import { Pieces, Skin, disposeTree, type Make } from './parts';

const R = 0.155;

/** A torn strip of rubber, curled at the edges. */
function scrap(): THREE.BufferGeometry {
  const g = new THREE.PlaneGeometry(0.2, 0.11, 12, 6);
  g.rotateX(-Math.PI / 2);
  const p = g.attributes.position as THREE.BufferAttribute;
  for (let i = 0; i < p.count; i++) {
    const x = p.getX(i);
    const z = p.getZ(i);
    const ragged = 1 + 0.35 * Math.sin(x * 46 + 1) + 0.2 * Math.sin(x * 105);
    p.setXYZ(i, x + 0.012 * Math.sin(z * 90), 2.6 * x * x + 3.4 * z * z + 0.006 * Math.sin(x * 40), z * ragged);
  }
  g.computeVertexNormals();
  return g;
}

export const make: Make = (ctx) => {
  const root = new THREE.Group();
  const small = new THREE.Color(0x8e0410);
  const big = new THREE.Color(0xe0101c);
  const mat = new THREE.MeshPhysicalMaterial({ color: small, roughness: 0.3, clearcoat: 0.9, clearcoatRoughness: 0.12, transparent: true, side: THREE.FrontSide });
  const skin = new Skin(ctx.high ? 32 : 22, mat);
  // Round, drawn out towards the knot at -y.
  skin.shape((x, y, z, out) => {
    const k = R * (1 + 0.26 * Math.max(0, -y) ** 7);
    out.set(x * k, y * k, z * k);
  });
  skin.mesh.renderOrder = 2;
  const knot = new THREE.Group();
  const knotMat = new THREE.MeshPhysicalMaterial({ color: 0x7c030d, roughness: 0.45, clearcoat: 0.4, side: THREE.DoubleSide });
  const ring = new THREE.Mesh(new THREE.TorusGeometry(0.011, 0.008, 12, 24), knotMat);
  ring.rotation.x = Math.PI / 2;
  const tail = new THREE.Mesh(new THREE.CylinderGeometry(0.008, 0.024, 0.03, 20, 1, true), knotMat);
  tail.position.y = -0.02;
  knot.add(ring, tail);
  for (const o of [ring, tail]) o.castShadow = true;
  const body = new THREE.Group();
  body.add(skin.mesh, knot);
  body.rotation.set(0.5, 0, 2.2);
  const bits = new Pieces(ctx, scrap(), new THREE.MeshPhysicalMaterial({ color: 0xa8101a, roughness: 0.4, clearcoat: 0.5, side: THREE.DoubleSide }), 11, 0.006);
  root.add(body, bits.mesh);
  let size = 1;
  let burst = false;
  let t = 0;

  const draw = () => {
    const f = Math.cbrt(size);
    // Near the end the skin is stretched thin and shivers.
    const shiver = smoothstep(9, BALLOON_BURST, size) * 0.006;
    skin.mesh.scale.set(f * (1 + shiver * Math.sin(t * 71)), f * (1 + shiver * Math.sin(t * 83 + 1)), f);
    knot.position.y = -R * 1.27 * f;
    body.position.y = R * f;
    const thin = smoothstep(1, BALLOON_BURST * 0.8, size);
    mat.color.lerpColors(small, big, thin);
    mat.opacity = 1 - 0.2 * thin;
  };
  draw();

  return {
    root,
    update(dt, kPa) {
      t += dt;
      if (!burst) {
        size = balloonSize(kPa);
        if (size >= BALLOON_BURST) {
          burst = true;
          body.visible = false;
          bits.launch(new THREE.Vector3(0, R * Math.cbrt(size), 0), 0.22, 2.4, 2.2);
          sfx.pop('balloon', kPa);
          ctx.shake(0.02);
        } else draw();
      }
      bits.update(dt);
    },
    size: () => (burst ? 0 : size),
    reading: () => ({ kind: 'size', value: burst ? 0 : size }),
    top: () => (burst ? 0.1 : 2 * R * Math.cbrt(size)),
    happened: () => burst,
    dispose: () => disposeTree(root),
  };
};
