// Things that break: they hold while the load climbs, crack, then burst into pieces the physics engine takes over.
import * as THREE from 'three';
import type { ColliderDesc, RigidBody } from '@dimforge/rapier3d-compat';
import { ConvexGeometry } from 'three/addons/geometries/ConvexGeometry.js';
import { mulberry32, type Fragment, type Rand } from '../fracture';
import { BRITTLE_CRACK_AT, BRITTLE_LOAD_TIME, clamp, smoothstep, type Item } from '../logic';
import * as sfx from '../sfx';
import type { ShatterClip } from '../sfx';
import { NOT_PLATE } from './groups';
import { Dust, GRAVITY, Granules, PLATE_D, PLATE_MIN, placeRoot, type Ctx, type Effect, type Place, type Prop, type Variant } from './parts';

export interface LookArgs {
  ctx: Ctx;
  H: number;
  rand: Rand;
  v: Variant;
}

/** Whole things packed inside that come out when it breaks (coins, sweets). Instances stand in the object's own space. */
export interface Loose {
  mesh: THREE.InstancedMesh;
  /** Collision shape: a ball's radius, or a flat disc's half thickness and radius. */
  shape: { ball: number } | { disc: [number, number] };
  density: number;
  /** Only shown once it breaks (inside something you cannot see into). */
  hidden?: boolean;
  /** How hard they are thrown out (default 1). */
  speed?: number;
  /** Under the plate they break into crumbs, this many each; otherwise they are pressed flat. */
  crumbs?: number;
  /** The piece each instance is a bit of (its place in `frags`): it comes out when that piece breaks up. */
  of?: number[];
}

/** What a breaking object looks like and how its pieces behave. */
export interface BrittleLook {
  intact: THREE.Object3D;
  frags: Fragment[];
  mat: THREE.Material;
  textures: THREE.Texture[];
  geos: THREE.BufferGeometry[];
  /** Fragment density for the physics (water = 1). */
  density: number;
  /** What breaking sounds like (default: breaking glass). */
  clip?: ShatterClip;
  dust?: { count: number; colors: number[]; glitter: boolean };
  /** See-through: kept out of the ambient-occlusion pass so it does not darken what is behind it. */
  clear: boolean;
  /** Spherical texture coordinates for the pieces (the ball's swirl), around this centre. */
  sphereUV?: THREE.Vector3;
  /** Cylindrical texture coordinates for the pieces (a mug's pattern): see cylinderUV. */
  cylUV?: CylUV;
  /** Its own height when the shape varies between copies (default: the item's). */
  height?: number;
  /** Other materials to free with it. */
  extra?: THREE.Material[];
  /** Makes the mesh of a piece, for things whose pieces need more than the shared material. */
  piece?: (f: Fragment) => THREE.Mesh | undefined;
  /** Material for a piece once it has broken off, when the broken faces look different (crushed ice turns white). */
  broken?: (f: Fragment) => THREE.Material;
  /** Small bits that spill out and stay (crushed ice): how many, their material and typical size. */
  granules?: { count: number; mat: THREE.Material; size: number };
  loose?: Loose[];
  /** For hard pieces made of smaller bits (`Loose.of`): whether this one breaks up at once. The others fly off whole, and
   * break up when the plate leaves them no room. */
  breaksAtOnce?: (i: number) => boolean;
  /** The pieces squash flat under the plate (fruit, plastic) instead of being forced out from under it. */
  pulp?: boolean;
  /** Throws the pieces this much harder than its violence alone (default 1). */
  fling?: number;
  /** How far it gives before it breaks, as a share of its height: it squats and bulges a little. */
  give?: number;
  /** Holds this many times longer than usual before it breaks (default 1). */
  holds?: number;
  /** Whatever else happens when it breaks (juice, sparks, a flash). */
  effects?: Effect[];
  /** Stays on the press when the rest bursts, and is pressed flat (a bulb's socket): its height and radius. */
  stays?: { obj: THREE.Object3D; h: number; r: number };
  /** Called every frame, for things that move on their own (a glowing filament, a yolk). `load` climbs to 1. */
  tick?(dt: number, state: { load: number; broken: boolean; plateY: number }): void;
}

/** One piece or loose thing in flight, and how flat the plate has pressed it (1 = not at all). */
interface Flying {
  body: RigidBody;
  flat: number;
  /** How far it reaches above its middle the way it is turned now. */
  reach(r: THREE.Matrix4): number;
  place(m: THREE.Matrix4): void;
  /** Breaks into crumbs under the plate instead of flattening. */
  crumble?(): void;
  /** Breaks up into its own bits once there is no room for it under the plate. */
  split?(at: THREE.Matrix4): void;
  /** A flat round thing (half its thickness, its radius): the plate tips it over until it lies flat. */
  disc?: [number, number];
  gone?: boolean;
}

/** Crumbs left where a sweet is crushed: each source has its own share of one instanced mesh. */
class Crumbs {
  private mesh: THREE.InstancedMesh;
  private p: Float32Array;
  private v: Float32Array;
  private size: Float32Array;
  private live: Uint8Array;
  private m = new THREE.Matrix4();
  constructor(
    parent: THREE.Object3D,
    from: THREE.InstancedMesh,
    private each: number,
    private r: number,
  ) {
    const n = from.count * each;
    this.mesh = new THREE.InstancedMesh(new THREE.TetrahedronGeometry(1, 0), new THREE.MeshStandardMaterial({ roughness: 0.55 }), n);
    this.mesh.frustumCulled = false;
    this.mesh.receiveShadow = true;
    const none = new THREE.Matrix4().makeScale(0, 0, 0);
    const c = new THREE.Color();
    for (let i = 0; i < n; i++) {
      this.mesh.setMatrixAt(i, none);
      from.getColorAt(Math.floor(i / each), c);
      // Broken sugar is paler than the polished outside.
      this.mesh.setColorAt(i, c.lerp(new THREE.Color(0xffffff), 0.15 + Math.random() * 0.35));
    }
    this.p = new Float32Array(n * 3);
    this.v = new Float32Array(n * 3);
    this.size = new Float32Array(n);
    this.live = new Uint8Array(n);
    parent.add(this.mesh);
  }
  burst(i: number, at: { x: number; y: number; z: number }) {
    for (let j = i * this.each; j < (i + 1) * this.each; j++) {
      const a = Math.random() * Math.PI * 2;
      const d = Math.random() * this.r;
      this.p.set([at.x + Math.cos(a) * d, at.y * (0.4 + Math.random() * 0.6), at.z + Math.sin(a) * d], j * 3);
      const s = 0.3 + Math.random() * 1.7;
      this.v.set([Math.cos(a) * s, Math.random() * 0.6, Math.sin(a) * s], j * 3);
      this.size[j] = this.r * (0.12 + Math.random() ** 2 * 0.42);
      this.live[j] = 1;
    }
  }
  update(dt: number, plateY: number) {
    let moved = false;
    const q = new THREE.Quaternion();
    const e = new THREE.Euler();
    const pos = new THREE.Vector3();
    const scl = new THREE.Vector3();
    for (let j = 0; j < this.size.length; j++) {
      if (!this.live[j]) continue;
      moved = true;
      const k = j * 3;
      this.v[k + 1] += GRAVITY * dt;
      for (let i = 0; i < 3; i++) this.p[k + i] += this.v[k + i] * dt;
      const on = Math.abs(this.p[k]) < 1.1 && Math.abs(this.p[k + 2]) < 0.7;
      const ground = (on ? 0 : -0.55) + this.size[j] * 0.4;
      if (this.p[k + 1] <= ground) {
        this.p[k + 1] = ground;
        this.live[j] = 0;
      } else if (on) this.p[k + 1] = Math.min(this.p[k + 1], Math.max(ground, plateY - 0.005));
      q.setFromEuler(e.set(j * 1.7, j * 2.3, j));
      this.mesh.setMatrixAt(j, this.m.compose(pos.fromArray(this.p, k), q, scl.setScalar(this.size[j])));
    }
    if (moved) this.mesh.instanceMatrix.needsUpdate = true;
  }
  dispose() {
    this.mesh.removeFromParent();
    this.mesh.geometry.dispose();
    (this.mesh.material as THREE.Material).dispose();
    this.mesh.dispose();
  }
}

/** A fragment from absolute hull points. */
export function fragmentOf(points: THREE.Vector3[]): Fragment {
  const center = points.reduce((a, p) => a.add(p), new THREE.Vector3()).multiplyScalar(1 / points.length);
  return { points: points.map((p) => p.clone().sub(center)), center, volume: 1 };
}

/** Texture coordinates from the direction to `center`, matching a SphereGeometry's UVs. */
export function sphericalUV(geo: THREE.BufferGeometry, offset: THREE.Vector3) {
  const pos = geo.attributes.position as THREE.BufferAttribute;
  const uv = new Float32Array(pos.count * 2);
  const v = new THREE.Vector3();
  for (let i = 0; i < pos.count; i++) {
    v.fromBufferAttribute(pos, i).add(offset).normalize();
    // SphereGeometry: x = -cos(phi)·sin(theta), z = sin(phi)·sin(theta), u = phi / 2π, v = 1 - theta / π.
    const u = Math.atan2(v.z, -v.x) / (Math.PI * 2);
    uv[i * 2] = u < 0 ? u + 1 : u;
    uv[i * 2 + 1] = 1 - Math.acos(clamp(v.y, -1, 1)) / Math.PI;
  }
  geo.setAttribute('uv', new THREE.BufferAttribute(uv, 2));
}

/** How a cup's pattern wraps: outside surface from the foot (v 0) to the rim (v 0.9); inside and handle at v 0.95. */
export interface CylUV {
  height: number;
  /** Outer radius at a height. */
  radius: (y: number) => number;
  wall: number;
}

/** Cylindrical UVs for a fragment of a lathed cup, matching the lathe's own (u = angle round from +z towards +x). */
export function cylinderUV(geo: THREE.BufferGeometry, offset: THREE.Vector3, cu: CylUV) {
  const pos = geo.attributes.position as THREE.BufferAttribute;
  const uv = new Float32Array(pos.count * 2);
  const v = new THREE.Vector3();
  // Unwrap round the piece's own angle so a piece across the seam gets no smeared triangles (the map repeats in u).
  const mid = Math.atan2(offset.x, offset.z);
  for (let i = 0; i < pos.count; i++) {
    v.fromBufferAttribute(pos, i).add(offset);
    let a = Math.atan2(v.x, v.z) - mid;
    a -= Math.round(a / (Math.PI * 2)) * Math.PI * 2;
    uv[i * 2] = (mid + a) / (Math.PI * 2);
    const r = Math.hypot(v.x, v.z);
    const out = cu.radius(v.y);
    const outside = r > out - cu.wall * 0.5 && r < out + 0.012 && v.y < cu.height - 0.002;
    uv[i * 2 + 1] = outside ? (clamp(v.y / cu.height) * 0.9) : 0.95;
  }
  geo.setAttribute('uv', new THREE.BufferAttribute(uv, 2));
}

/** Glass, ceramic, ice, gem or resin: holds while the load climbs, cracks, then shatters into physics pieces. */
export function makeBrittle(ctx: Ctx, item: Item, v: Variant, at: Place, seed: number, makeLook: (a: LookArgs) => BrittleLook): Prop {
  const rand = mulberry32(seed + v.k * 1013);
  const look = makeLook({ ctx, H: item.height, rand, v });
  const height = look.height ?? item.height;
  // Copies are not all equally strong, so several of the same thing do not all burst on the same frame.
  const strength = v.k === 0 ? 1 : 0.85 + v.rand() * 0.3;
  const { intact, frags, mat } = look;
  const root = new THREE.Group();
  intact.traverse((o) => {
    if (o instanceof THREE.Mesh) {
      o.castShadow = !look.clear;
      o.receiveShadow = true;
      if (look.clear) o.userData.noAO = true;
    }
  });
  root.add(intact);
  placeRoot(root, at);
  const pieces = frags.map((f) => {
    const m = look.piece?.(f) ?? new THREE.Mesh(new ConvexGeometry(f.points), mat);
    if (look.sphereUV) sphericalUV(m.geometry, f.center.clone().sub(look.sphereUV));
    if (look.cylUV) cylinderUV(m.geometry, f.center, look.cylUV);
    m.position.copy(f.center);
    m.visible = false;
    m.castShadow = !look.clear;
    m.receiveShadow = true;
    if (look.clear) m.userData.noAO = true;
    root.add(m);
    return m;
  });

  const effects: Effect[] = [...(look.effects ?? [])];
  if (look.dust) {
    const colors = look.dust.colors.map((c) => new THREE.Color(c));
    effects.push(new Dust(ctx.free, look.dust.count, new THREE.Vector3(at.x, height * 0.7, at.z), height * 0.6, colors, look.dust.glitter));
  }
  if (look.granules) {
    const g = look.granules;
    effects.push(new Granules(ctx.free, g.mat, g.count, new THREE.Vector3(at.x, height * 0.6, at.z), item.width * 0.35, g.size));
  }
  const loose = look.loose ?? [];
  const crumbs = loose.map((l) => (l.crumbs && 'ball' in l.shape ? new Crumbs(ctx.free, l.mesh, l.crumbs, l.shape.ball) : null));
  /** The bits each hard piece is made of, and where they sit in it. */
  const bits = new Map<number, { l: number; i: number; at: THREE.Matrix4 }[]>();
  const none = new THREE.Matrix4().makeScale(0, 0, 0);
  loose.forEach((l, li) =>
    l.of?.forEach((k, i) => {
      const at = new THREE.Matrix4();
      l.mesh.getMatrixAt(i, at);
      l.mesh.setMatrixAt(i, none);
      at.premultiply(new THREE.Matrix4().makeTranslation(frags[k].center.clone().negate()));
      if (!bits.has(k)) bits.set(k, []);
      bits.get(k)!.push({ l: li, i, at });
    }),
  );
  for (const l of loose) {
    l.mesh.visible = !l.hidden;
    l.mesh.castShadow = l.mesh.receiveShadow = true;
    l.mesh.frustumCulled = false;
    root.add(l.mesh);
  }
  if (look.stays) root.add(look.stays.obj);

  let load = 0;
  let cracked = false;
  let broken = false;
  let tickIn = 0;
  let popIn = 0;
  let staysFlat = 1;
  const flying: Flying[] = [];

  // Cracking is heard and felt (ticks, a tremble) but the object keeps its look: the pieces only take its place at
  // the moment it bursts, hidden by the motion, so it never turns into a different-looking shape first.
  const crack = () => {
    cracked = true;
    sfx.tick();
  };

  /** Hands something over to the physics, thrown outwards from where it stands. */
  const launch = (p: THREE.Vector3, q: THREE.Quaternion, shape: ColliderDesc, o: { speed: number; density: number; bounce: number; free: boolean }) => {
    const { R, world } = ctx.physics!;
    const out = new THREE.Vector3(p.x - at.x, 0, p.z - at.z);
    if (out.lengthSq() < 1e-6) out.set(rand() - 0.5, 0, rand() - 0.5);
    out.normalize();
    const speed = o.speed * (1.2 + rand() * 2.6) * (0.5 + p.y / height);
    const body = world.createRigidBody(
      R.RigidBodyDesc.dynamic()
        .setTranslation(p.x, p.y, p.z)
        .setRotation({ x: q.x, y: q.y, z: q.z, w: q.w })
        .setLinvel(out.x * speed, (rand() * 0.8 + 0.2) * speed * 0.5, out.z * speed)
        .setAngvel({ x: (rand() - 0.5) * 18 * o.speed, y: (rand() - 0.5) * 18 * o.speed, z: (rand() - 0.5) * 18 * o.speed })
        .setCcdEnabled(true)
        .setLinearDamping(0.05)
        .setAngularDamping(0.2),
    );
    shape.setDensity(o.density).setFriction(0.55).setRestitution(o.bounce);
    if (o.free) shape.setCollisionGroups(NOT_PLATE);
    world.createCollider(shape, body);
    return body;
  };

  const violence = item.violence ?? 0.5;
  /** Lets one loose thing go from where it is now. */
  const release = (li: number, i: number, from: THREE.Matrix4, speed: number) => {
    const { R } = ctx.physics!;
    const l = loose[li];
    const { shape } = l;
    const wp = new THREE.Vector3();
    const wq = new THREE.Quaternion();
    const ws = new THREE.Vector3();
    from.decompose(wp, wq, ws);
    const own = new THREE.Matrix4().makeScale(ws.x, ws.y, ws.z);
    const drawn = new THREE.Matrix4();
    // A cylinder's axis is y, as is a disc's.
    const col = 'ball' in shape ? R.ColliderDesc.ball(shape.ball) : R.ColliderDesc.cylinder(...shape.disc);
    const body = launch(wp, wq, col, { speed, density: l.density, bounce: 0.35, free: true });
    const f: Flying = {
      body,
      flat: 1,
      disc: 'disc' in shape ? shape.disc : undefined,
      reach: (r) => ('ball' in shape ? shape.ball : Math.abs(r.elements[5]) * shape.disc[0] + Math.sqrt(Math.max(0, 1 - r.elements[5] ** 2)) * shape.disc[1]),
      place: (w) => l.mesh.setMatrixAt(i, drawn.multiplyMatrices(w, own)),
    };
    const dust = crumbs[li];
    if (dust) {
      f.crumble = () => {
        dust.burst(i, body.translation());
        l.mesh.setMatrixAt(i, none);
      };
    }
    flying.push(f);
  };

  const shatter = () => {
    const { R } = ctx.physics!;
    broken = true;
    intact.visible = false;
    const wp = new THREE.Vector3();
    const wq = new THREE.Quaternion();
    const m = new THREE.Matrix4();
    // The pieces leave the object: move them into world space, where the physics drives them.
    frags.forEach((f, i) => {
      const piece = pieces[i];
      const made = bits.get(i);
      const split = (at: THREE.Matrix4, speed: number) => {
        piece.visible = false;
        for (const b of made!) release(b.l, b.i, m.multiplyMatrices(at, b.at), speed * (loose[b.l].speed ?? 1));
      };
      piece.updateWorldMatrix(true, false);
      if (made && look.breaksAtOnce?.(i)) {
        split(piece.matrixWorld, violence);
        return;
      }
      piece.visible = true;
      piece.getWorldPosition(wp);
      piece.getWorldQuaternion(wq);
      ctx.free.attach(piece);
      if (look.broken) piece.material = look.broken(f);
      piece.matrixAutoUpdate = false;
      const hull = new Float32Array(f.points.flatMap((p) => [p.x * 0.96, p.y * 0.96, p.z * 0.96]));
      const shape = R.ColliderDesc.convexHull(hull) ?? R.ColliderDesc.ball(0.01);
      flying.push({
        body: launch(wp, wq, shape, { speed: violence * (look.fling ?? 1), density: look.density, bounce: made ? 0.3 : look.pulp ? 0.05 : 0.25, free: !!look.pulp }),
        flat: look.pulp ? 1 : NaN,
        split: made && ((at) => split(at, violence * 0.45)),
        reach: (r) => Math.max(...f.points.map((p) => r.elements[1] * p.x + r.elements[5] * p.y + r.elements[9] * p.z)),
        place: (w) => {
          piece.matrix.copy(w);
          piece.matrixWorldNeedsUpdate = true;
        },
      });
    });
    loose.forEach((l, li) => {
      l.mesh.visible = true;
      if (!l.of) {
        for (let i = 0; i < l.mesh.count; i++) {
          l.mesh.getMatrixAt(i, m);
          release(li, i, m.premultiply(root.matrixWorld), violence * (l.speed ?? 1));
        }
      }
      ctx.free.add(l.mesh);
    });
    for (const e of effects) e.start();
    sfx.shatter(violence, look.clip);
    ctx.shake(0.02 * (0.5 + violence));
  };

  const world = new THREE.Matrix4();
  const squash = new THREE.Matrix4();
  const one = new THREE.Vector3(1, 1, 1);
  const tp = new THREE.Vector3();
  const tq = new THREE.Quaternion();
  const axis = new THREE.Vector3();
  const lean = new THREE.Vector3();
  const tip = new THREE.Quaternion();
  /** Moves every piece to where the physics has it, pressed flat if the plate is on it. */
  const follow = (dt: number, plateY: number) => {
    popIn -= dt;
    for (const f of flying) {
      if (f.gone) continue;
      const t = f.body.translation();
      const r = f.body.rotation();
      world.compose(tp.set(t.x, t.y, t.z), tq.set(r.x, r.y, r.z, r.w), one);
      if (!Number.isNaN(f.flat)) {
        const under = Math.abs(t.x) < 0.93 && Math.abs(t.z) < PLATE_D / 2 && t.y > -0.02;
        let top = t.y + f.reach(world);
        if (f.split && under && top > plateY) {
          const reach = f.reach(world);
          if (reach * 2 > plateY) {
            f.split(world);
            f.gone = true;
            ctx.physics?.world.removeRigidBody(f.body);
            if (popIn <= 0) {
              popIn = 0.09;
              sfx.snap(look.clip);
            }
            continue;
          }
          // Still room: the plate only pushes it down.
          const v = f.body.linvel();
          f.body.setTranslation({ x: t.x, y: plateY - reach, z: t.z }, true);
          f.body.setLinvel({ x: v.x, y: Math.min(v.y, 0), z: v.z }, true);
          world.elements[13] = plateY - reach;
          top = plateY;
        }
        if (f.disc && under && top > plateY) {
          const [h, r] = f.disc;
          axis.setFromMatrixColumn(world, 1);
          const most = clamp((plateY / 2 - h) / r);
          lean.set(axis.x, 0, axis.z);
          if (lean.length() > most) {
            lean.setLength(most).setY(Math.sign(axis.y || 1) * Math.sqrt(1 - most * most));
            tq.premultiply(tip.setFromUnitVectors(axis, lean));
            f.body.setRotation(tq, true);
          }
          tp.y = Math.max(Math.min(h, plateY / 2), Math.min(tp.y, plateY - Math.min(plateY / 2, h + most * r)));
          f.body.setTranslation(tp, true);
          f.body.setLinearDamping(6);
          f.body.setAngularDamping(30);
          world.compose(tp, tq, one);
          top = tp.y + f.reach(world);
        }
        if (under && top * f.flat > plateY + 1e-6) {
          if (f.crumble) {
            f.crumble();
            f.gone = true;
            ctx.physics?.world.removeRigidBody(f.body);
            if (popIn <= 0) {
              popIn = 0.04;
              sfx.tick();
            }
            continue;
          }
          f.flat = Math.max(0.03, plateY / top);
          // Held by the plate: no more tumbling.
          f.body.setLinearDamping(12);
          f.body.setAngularDamping(30);
        }
        if (f.flat < 1) {
          const wide = Math.min(1.45, 1 / Math.sqrt(f.flat));
          squash.makeScale(wide, f.flat, wide).setPosition(t.x * (1 - wide), 0, t.z * (1 - wide));
          world.premultiply(squash);
        }
      }
      f.place(world);
    }
    for (const l of loose) l.mesh.instanceMatrix.needsUpdate = true;
    for (const c of crumbs) c?.update(dt, plateY);
  };

  return {
    root,
    press(want, dt, pushing) {
      if (broken) {
        // Pressing what stayed behind (a socket) takes some force too.
        const { stays } = look;
        return { floor: PLATE_MIN, kg: pushing && stays && want < stays.h * staysFlat ? item.failKg * 0.4 * (1 - want / stays.h) : 0 };
      }
      const low = () => height * (1 - (look.give ?? 0) * load);
      if (want >= low()) return { floor: -Infinity, kg: 0 };
      if (pushing) {
        load += (dt * ctx.speed) / (BRITTLE_LOAD_TIME * strength * (look.holds ?? 1));
        // The physics engine is still on its way: hold just short of breaking until the pieces can fly.
        if (!ctx.physics) load = Math.min(load, 0.995);
        if (!cracked && load >= BRITTLE_CRACK_AT) crack();
        if (cracked) {
          tickIn -= dt;
          if (tickIn <= 0) {
            tickIn = 0.05 + Math.random() * 0.18 * (1 - load);
            sfx.tick();
          }
          // Trembles more as the load climbs towards breaking.
          const shake = 0.0025 * smoothstep(BRITTLE_CRACK_AT, 1, load);
          intact.position.set((Math.random() - 0.5) * shake, 0, (Math.random() - 0.5) * shake);
        }
        if (look.give) {
          const g = look.give * Math.min(1, load);
          intact.scale.set(1 + g * 0.5, 1 - g, 1 + g * 0.5);
        }
        if (load >= 1) {
          const kg = item.failKg * strength;
          shatter();
          return { floor: PLATE_MIN, kg };
        }
      }
      return { floor: low(), kg: load * item.failKg * strength };
    },
    update(dt, plateY) {
      if (broken) {
        follow(dt, plateY);
        const { stays } = look;
        if (stays && plateY < stays.h * staysFlat) {
          staysFlat = Math.max(0.08, plateY / stays.h);
          const wide = 1 + (1 - staysFlat) * 0.4;
          stays.obj.scale.set(wide, staysFlat, wide);
        }
      }
      look.tick?.(dt, { load, broken, plateY });
      for (const e of effects) e.update(dt, plateY);
    },
    bounds() {
      if (!broken) return { r: item.width / 2, h: height };
      return look.stays ? { r: look.stays.r, h: look.stays.h * staysFlat } : null;
    },
    dispose() {
      for (const e of effects) e.dispose();
      for (const c of crumbs) c?.dispose();
      for (const l of loose) {
        l.mesh.removeFromParent();
        l.mesh.geometry.dispose();
        (l.mesh.material as THREE.Material).dispose();
        l.mesh.dispose();
      }
      for (const g of look.geos) g.dispose();
      for (const p of pieces) {
        p.removeFromParent();
        p.geometry.dispose();
      }
      for (const t of look.textures) t.dispose();
      for (const m of look.extra ?? []) m.dispose();
      mat.dispose();
    },
  };
}
