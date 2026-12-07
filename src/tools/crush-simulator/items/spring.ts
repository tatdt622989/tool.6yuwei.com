import * as THREE from 'three';
import type { RigidBody } from '@dimforge/rapier3d-compat';
import { ITEMS, clamp, smoothstep } from '../logic';
import * as sfx from '../sfx';
import { NOT_PLATE } from './groups';
import { PLATE_D, PLATE_MIN, placeRoot, type Make } from './parts';

/** Radius of the coil and of the wire. */
const R = 0.17;
const W = 0.027;
const TURNS = 6;
const ALONG = 300;
const ROUND = 12;

/** Powder coat: red, yellow, blue, bare steel. */
const COATS = [0xd3121d, 0xf2a900, 0x1553c4, 0xb9c0c9];

/** A heavy coil spring. It takes the load coil by coil until it is solid, strains there, then shoots out of the press. */
export const make: Make = (ctx, v, at) => {
  const item = ITEMS.spring;
  const H = item.height;
  /** Height with every coil touching the next. */
  const SOLID = TURNS * W * 2.02 + W * 2;
  const steel = v.k % COATS.length === 3;
  const mat = new THREE.MeshPhysicalMaterial({ color: COATS[v.k % COATS.length], roughness: steel ? 0.28 : 0.3, metalness: steel ? 1 : 0, clearcoat: steel ? 0 : 1, clearcoatRoughness: 0.08 });
  const geo = new THREE.BufferGeometry();
  const count = (ALONG + 1) * ROUND + 2;
  const pos = new THREE.BufferAttribute(new Float32Array(count * 3), 3);
  const nrm = new THREE.BufferAttribute(new Float32Array(count * 3), 3);
  geo.setAttribute('position', pos).setAttribute('normal', nrm);
  const index: number[] = [];
  for (let i = 0; i < ALONG; i++) {
    for (let j = 0; j < ROUND; j++) {
      const a = i * ROUND + j;
      const b = i * ROUND + ((j + 1) % ROUND);
      index.push(a, b, a + ROUND, b, b + ROUND, a + ROUND);
    }
  }
  for (const [end, ring] of [
    [count - 2, 0],
    [count - 1, ALONG * ROUND],
  ])
    for (let j = 0; j < ROUND; j++) index.push(end, ring + (end === count - 2 ? (j + 1) % ROUND : j), ring + (end === count - 2 ? j : (j + 1) % ROUND));
  geo.setIndex(index);

  /** Bends the wire to a coil `len` high, its bottom at y = 0. The end turns lie flat, like a ground spring's. */
  const shape = (len: number, lean = 0) => {
    const path = len - W * 2;
    for (let i = 0; i <= ALONG; i++) {
      const t = i / ALONG;
      const a = t * TURNS * Math.PI * 2;
      // The first and last turns are wound closed.
      const closed = 0.13;
      const shut = (TURNS * closed * 2 * W * 2.02) / path;
      const u = t < closed ? (t / closed) * (shut / 2) : t > 1 - closed ? 1 - ((1 - t) / closed) * (shut / 2) : shut / 2 + ((t - closed) / (1 - 2 * closed)) * (1 - shut);
      const y = W + u * path;
      const bow = Math.sin(Math.PI * u) * lean;
      const cx = Math.cos(a);
      const cz = Math.sin(a);
      for (let j = 0; j < ROUND; j++) {
        const b = (j / ROUND) * Math.PI * 2;
        const out = Math.cos(b);
        const up = Math.sin(b);
        const k = i * ROUND + j;
        pos.setXYZ(k, cx * (R + out * W) + bow, y + up * W, cz * (R + out * W));
        nrm.setXYZ(k, cx * out, up, cz * out);
      }
      if (i === 0 || i === ALONG) {
        const k = count - (i ? 1 : 2);
        pos.setXYZ(k, cx * R + bow, y, cz * R);
        nrm.setXYZ(k, i ? -cz : cz, 0, i ? cx : -cx);
      }
    }
    pos.needsUpdate = nrm.needsUpdate = true;
    geo.computeBoundingSphere();
  };
  shape(H);
  const mesh = new THREE.Mesh(geo, mat);
  mesh.castShadow = mesh.receiveShadow = true;
  mesh.frustumCulled = false;
  const root = new THREE.Group();
  root.add(mesh);
  placeRoot(root, at);

  let len = H;
  let drawn = H;
  let strain = 0;
  let creakIn = 0;
  let body: RigidBody | null = null;
  /** Seconds since it came clear of the plate; below 0 while it is still squirting out, squeezed flat. */
  let t = -1;
  let side = -1;
  /** Ringing after the plate lets it go early. */
  let ring = 0;
  let ringT = 9;

  const shoot = () => {
    const { R: rapier, world } = ctx.physics!;
    // Out past the front corner, to land on the floor beside the press (the pump is in the way on the right).
    side = at.x > 0.3 ? 1 : -1;
    body = world.createRigidBody(
      rapier.RigidBodyDesc.dynamic()
        .setTranslation(at.x, len / 2, at.z)
        .setLinvel(side * 1.6, 0, 5)
        .setGravityScale(0)
        .setCcdEnabled(true)
        .setAngularDamping(0.4),
    );
    ctx.free.attach(root);
    sfx.shatter(1, 'spring');
    ctx.shake(0.035);
  };

  return {
    root,
    press(want, dt, pushing) {
      if (body) return { floor: PLATE_MIN, kg: 0 };
      if (want >= H) return { floor: -Infinity, kg: 0 };
      const squash = clamp((H - Math.max(want, SOLID)) / (H - SOLID));
      let kg = item.failKg * 0.5 * squash;
      if (want <= SOLID) {
        if (pushing) {
          strain += (dt * ctx.speed) / 1.5;
          if (!ctx.physics) strain = Math.min(strain, 0.99);
        }
        kg = item.failKg * (0.5 + 0.5 * Math.min(1, strain));
        if (strain >= 1) {
          len = SOLID;
          shoot();
          return { floor: PLATE_MIN, kg };
        }
      }
      if (pushing) {
        creakIn -= dt;
        if (creakIn <= 0 && squash > 0.25) {
          creakIn = 0.12 + Math.random() * 0.3 * (1.2 - Math.min(1, strain));
          sfx.tick();
        }
      }
      return { floor: SOLID, kg };
    },
    update(dt, plateY) {
      if (body) {
        const p = body.translation();
        const q = body.rotation();
        if (t < 0 && p.z > PLATE_D / 2 + R && ctx.physics) {
          // Clear of the plate: now it springs open and leaps.
          t = 0;
          const { R: rapier, world } = ctx.physics;
          world.createCollider(rapier.ColliderDesc.cylinder(H * 0.42, R + W).setDensity(2.5).setFriction(0.5).setRestitution(0.55).setCollisionGroups(NOT_PLATE), body);
          body.setGravityScale(1, true);
          body.setLinvel({ x: side * 1.5, y: 4.6, z: 0.5 }, true);
          body.setAngvel({ x: 3, y: 1, z: -side * 7 }, true);
        }
        if (t >= 0) t += dt;
        root.position.set(p.x, p.y, p.z);
        root.quaternion.set(q.x, q.y, q.z, q.w);
        // It snaps back to its full length in the air and rings.
        const l = t < 0 ? SOLID : H + (SOLID - H) * Math.exp(-t * 4.5) * Math.cos(t * 46);
        shape(l);
        mesh.position.y = -l / 2;
        return;
      }
      const now = clamp(plateY, SOLID, H);
      if (now > len + 0.004 && len < H) {
        // Follows the plate up, and keeps ringing once it is free.
        ring = Math.min(0.06, (H - len) * 0.5);
        ringT = 0;
      }
      len = now;
      ringT += dt;
      const free = plateY > H ? ring * Math.exp(-ringT * 4) * Math.sin(ringT * 40) : 0;
      const shake = smoothstep(0.2, 1, strain) * 0.004;
      const next = len + free;
      if (Math.abs(next - drawn) > 1e-5 || shake) shape(next, (H - len) * 0.06 * (0.4 + strain) + (Math.random() - 0.5) * shake);
      drawn = next;
      mesh.position.x = (Math.random() - 0.5) * shake;
    },
    bounds: () => (body ? null : { r: R + W, h: len }),
    dispose() {
      root.removeFromParent();
      geo.dispose();
      mat.dispose();
    },
  };
};
