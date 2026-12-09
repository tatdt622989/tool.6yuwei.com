// One thing in the scene, and everything that happens to it as a whole: carried in the basket, the heat flowing out of
// it, frost and the silvery vapour film, dropped, squashed, bounced or broken into pieces. Big pieces are copies of the
// whole thing clipped to cells around a few seed points, so they fit together exactly and show the insides where they
// were cut; small chips fly with them.
import * as THREE from 'three';
import { Chips, Drops, Fog, groundAt } from './cold';
import {
  LEIDENFROST_K,
  LN2_C,
  SPECS,
  balloonSize,
  clamp,
  coreC,
  frozenShare,
  iceShare,
  makeBody,
  smoothstep,
  stepBody,
  superconducting,
  surfaceC,
  type Body,
  type End,
  type Where,
} from './logic';
import { GRAVITY, chill, sampleSurface, type Rand, type SurfacePoint } from './parts';
import type { Thing, ThingState } from './things/thing';

/** Every piece of a shatter or crack is cut by this many planes (a shatter has at most 7 cells). */
const CUT_PLANES = 6;
/** A plane that keeps everything, to make up the count. */
const KEEP_ALL = new THREE.Plane(new THREE.Vector3(0, 1, 0), 1e4);

interface Piece {
  outer: THREE.Group;
  planes: THREE.Plane[];
  world: THREE.Plane[];
  pts: THREE.Vector3[];
  v: THREE.Vector3;
  w: THREE.Vector3;
  rest: boolean;
  bounce: number;
}

export type Motion = 'carried' | 'falling' | 'resting';

export class Specimen {
  /** Where it is: its bottom middle. */
  readonly holder = new THREE.Group();
  /** Tumbles and squashes. */
  private tilt = new THREE.Group();
  readonly body: Body;
  motion: Motion = 'carried';
  /** How a blow ended, once one has. */
  end: End | null = null;
  where: Where = 'air';
  /** Seconds of real time spent in the nitrogen, then warming. */
  clock = 0;
  thaw = 0;
  private v = new THREE.Vector3();
  private spin = new THREE.Vector3();
  private pieces: Piece[] = [];
  private chips: Chips;
  private juice: Drops | null = null;
  private local: SurfacePoint[];
  private squashK = 0;
  private squashTo = 0;
  private jiggle = 0;
  private wet = 0;
  private frost = 0;
  private landed: ((speed: number) => void) | null = null;
  private tmp = new THREE.Vector3();
  private warmed = false;
  private standIns: THREE.Material[] = [];
  private standInGroup: THREE.Group | null = null;
  private standInFrames = 0;
  /** Points on its surface in the scene, refreshed each frame for bubbles and fog. */
  readonly surface: THREE.Vector3[] = [];

  constructor(
    readonly thing: Thing,
    readonly scale: number,
    private scene: THREE.Scene,
    private fog: Fog,
    private rand: Rand,
  ) {
    this.body = makeBody(thing.id);
    thing.root.scale.setScalar(scale);
    this.tilt.add(thing.root);
    this.holder.add(this.tilt);
    scene.add(this.holder);
    if (thing.stay) scene.add(thing.stay);
    this.local = sampleSurface(thing.root, 48, rand);
    for (let i = 0; i < this.local.length; i++) this.surface.push(new THREE.Vector3());
    this.chips = new Chips(rand, thing.chip.flake ? 140 : 110, { ...thing.chip, inside: thing.look.inside.value });
    scene.add(this.chips.group);
    if (thing.juice !== undefined) {
      this.juice = new Drops(60, new THREE.MeshPhysicalMaterial({ color: thing.juice, roughness: 0.15, clearcoat: 1 }));
      scene.add(this.juice.mesh);
    }
    this.update(0, 0);
  }

  get id() {
    return this.thing.id;
  }

  /** Height of its top in the scene. */
  top(): number {
    if (this.pieces.length) return this.holder.position.y + 0.02;
    return this.holder.position.y + (this.thing.height?.() ?? this.thing.size.h) * this.scale * this.tilt.scale.y;
  }

  /** Its middle in the scene. */
  middle(out = new THREE.Vector3()): THREE.Vector3 {
    return out.copy(this.holder.position).add(this.tmp.set(0, ((this.thing.height?.() ?? this.thing.size.h) * this.scale) / 2, 0));
  }

  /** How high over the ground it rests: on its stand once set down, and floating over it when it can. */
  private standY(): number {
    if (!this.thing.stay || this.motion === 'carried') return 0;
    return ((this.thing.base ?? 0) + (this.thing.float?.() ?? 0)) * this.scale;
  }

  /** What a falling piece lands on here: the stand's top over the stand, otherwise the block, base or floor. */
  private groundHere(x: number, z: number): number {
    const g = groundAt(x, z);
    const st = this.thing.stay;
    if (!st || Math.hypot(x - st.position.x, z - st.position.z) > this.thing.size.r * this.scale) return g;
    return g + (this.thing.base ?? 0) * this.scale;
  }

  /** Sits in the basket at this floor. */
  carry(at: THREE.Vector3) {
    this.motion = 'carried';
    this.holder.position.copy(at);
    this.v.set(0, 0, 0);
  }

  /** Lets go: it falls, and `landed` hears how fast it hit. */
  drop(landed: (speed: number) => void, tumble = 0) {
    this.motion = 'falling';
    this.landed = landed;
    this.spin.set((this.rand() - 0.5) * tumble, (this.rand() - 0.5) * tumble * 0.5, (this.rand() - 0.5) * tumble);
  }

  /** The state of its heat, for its own changes. */
  state(dt: number): ThingState {
    const b = this.body;
    return {
      where: this.where,
      core: coreC(b),
      surface: surfaceC(b),
      frozen: frozenShare(b),
      ice: iceShare(b),
      size: this.id === 'balloon' ? balloonSize(b.gas) : 1,
      sc: superconducting(b),
      thaw: this.thaw,
      dt,
    };
  }

  /** Moves its heat on by `real` seconds, where it is now. */
  heat(real: number) {
    if (real <= 0) return;
    stepBody(this.body, this.where, real);
    this.clock += real;
    // Frost grows in a few seconds on anything below freezing in room air, and melts into a wet sheen once it warms.
    const surf = surfaceC(this.body);
    if (this.where === 'ln2') {
      this.frost = Math.max(0, this.frost - real * 3);
      this.wet = 0;
    } else {
      // Frost never hides it completely: a thin white bloom, thicker the colder it is.
      const want = 0.62 * smoothstep(-2, -90, surf);
      if (want > this.frost) this.frost += (want - this.frost) * (1 - Math.exp(-real / 5));
      else if (surf > -1) {
        const melt = Math.min(this.frost, real * 0.02 * Math.max(0.2, surf + 1));
        this.frost -= melt;
        this.wet = Math.min(1, this.wet + melt * 1.5);
      }
      if (this.frost < 0.05 && surf > 3) this.wet = Math.max(0, this.wet - real * 0.002);
    }
  }

  /** The cold look, every frame. */
  private look() {
    const l = this.thing.look;
    const gap = surfaceC(this.body) - LN2_C;
    l.film.value = this.where === 'ln2' && !this.end ? 0.55 * smoothstep(LEIDENFROST_K - 4, LEIDENFROST_K + 30, gap) : 0;
    l.frost.value = this.frost;
    l.wet.value = this.wet;
  }

  update(dt: number, real: number) {
    if (this.standInGroup && --this.standInFrames < 0) {
      this.standInGroup.removeFromParent();
      this.standInGroup = null;
    }
    const st = this.state(real);
    if (!this.pieces.length && !this.end?.startsWith('b') && this.thing.root.visible) this.thing.update?.(dt, st);
    this.look();
    // Squashing.
    if (this.squashK !== this.squashTo) this.squashK = Math.min(this.squashTo, this.squashK + dt * 9);
    if (this.thing.squash) this.thing.squash(this.squashK);
    else this.tilt.scale.set(1 + 0.4 * this.squashK, 1 - 0.55 * this.squashK, 1 + 0.4 * this.squashK);
    if (this.jiggle > 0) {
      this.jiggle = Math.max(0, this.jiggle - dt * 2.4);
      const j = Math.sin(this.jiggle * 40) * this.jiggle * 0.28;
      this.tilt.scale.set(1 + j * 0.6, 1 - j, 1 + j * 0.6);
    }
    // Falling and bouncing as one piece.
    if (this.motion === 'falling') {
      this.v.y += GRAVITY * dt;
      this.holder.position.addScaledVector(this.v, dt);
      this.tilt.rotation.x += this.spin.x * dt;
      this.tilt.rotation.y += this.spin.y * dt;
      this.tilt.rotation.z += this.spin.z * dt;
      const g = groundAt(this.holder.position.x, this.holder.position.z) + this.standY();
      // A superconductor falling onto its magnet is braked by the field before it gets there.
      if (this.thing.float && this.state(0).sc && this.holder.position.y < g + 0.25 && this.v.y < 0) this.v.y *= Math.exp(-dt * 14);
      if (this.holder.position.y <= g || (this.thing.float && this.state(0).sc && this.holder.position.y < g + 0.004 && this.v.y > -0.05)) {
        this.holder.position.y = g;
        const speed = -this.v.y;
        this.v.set(this.v.x * 0.6, 0, this.v.z * 0.6);
        const cb = this.landed;
        this.landed = null;
        this.motion = 'resting';
        cb?.(speed);
      }
    } else if (this.motion === 'resting') {
      // On a stand: it sinks onto it once it stops floating.
      if (this.thing.stay) {
        const want = groundAt(this.holder.position.x, this.holder.position.z) + this.standY();
        const y = this.holder.position.y;
        if (y > want + 1e-4) {
          this.v.y += GRAVITY * dt;
          this.holder.position.y = Math.max(want, y + this.v.y * dt);
          if (this.holder.position.y === want) this.v.y = 0;
        } else this.holder.position.y += (want - y) * (1 - Math.exp(-dt * 5));
      }
      // Rights itself after a tumble, and slides to a stop.
      this.tilt.rotation.x *= Math.exp(-dt * 8);
      this.tilt.rotation.z *= Math.exp(-dt * 8);
      this.holder.position.x += this.v.x * dt;
      this.holder.position.z += this.v.z * dt;
      this.v.x *= Math.exp(-dt * 5);
      this.v.z *= Math.exp(-dt * 5);
    }
    this.chips.update(dt);
    this.juice?.update(dt);
    this.updatePieces(dt);
    // Surface points for bubbles and fog.
    this.thing.root.updateWorldMatrix(true, false);
    for (let i = 0; i < this.local.length; i++) this.surface[i].copy(this.local[i].p).applyMatrix4(this.thing.root.matrixWorld);
    // Cold things shed fog that falls off them.
    const surf = surfaceC(this.body);
    if (this.where === 'air' && surf < -20) {
      const cold = smoothstep(-20, -170, surf);
      const at = this.surface[Math.floor(this.rand() * this.surface.length)];
      if (at) this.fog.emit(dt, cold * 18 * (this.pieces.length ? 1.6 : 1), at, 0.06, this.tmp.set(0, -0.06, 0), 0.13, 0.06 * cold, 2.6, 1);
    }
  }

  /** A bounce, squash or break, at `at` in the scene, with this much push (scene units a second). */
  strike(end: End, at: THREE.Vector3, push: number, from: 'hit' | 'drop') {
    this.end = end;
    const id = this.id;
    if (end === 'squash') {
      this.squashTo = from === 'drop' ? 0.45 : 0.9;
      this.splash(at, push);
      return;
    }
    if (end === 'bounce') {
      this.jiggle = 1;
      if (from === 'drop') {
        this.motion = 'falling';
        this.v.set((this.rand() - 0.5) * 0.4, push * 0.72, (this.rand() - 0.5) * 0.3);
        this.landed = (s) => (s > 0.6 ? this.strike('bounce', at, s, 'drop') : undefined);
      }
      return;
    }
    if (end === 'hold') {
      if (this.thing.joints && from === 'drop') return this.breakApart(this.thing.joints(), at, push * 0.5, false);
      // Floating on its magnet: it only wobbles.
      if ((this.thing.float?.() ?? 0) > 0) {
        this.jiggle = 0.6;
        return;
      }
      // Bounces a little off the steel: hard things barely give.
      this.motion = 'falling';
      this.v.set((this.rand() - 0.5) * 0.5, from === 'drop' ? push * 0.25 : 0.9, (this.rand() - 0.5) * 0.4);
      this.spin.set((this.rand() - 0.5) * 3, 0, (this.rand() - 0.5) * 3);
      this.landed = (s) => (s > 0.8 && from === 'drop' ? this.strike('hold', at, s, 'drop') : undefined);
      return;
    }
    if (this.thing.breaks?.(end)) {
      this.puff(at, end === 'burst' ? 0 : 1);
      return;
    }
    // Shatter or crack: seeds for the big pieces, many near the blow when it shatters.
    const box = new THREE.Box3().setFromObject(this.thing.root, true);
    const inv = this.thing.root.matrixWorld.clone().invert();
    const lo = box.min.clone().applyMatrix4(inv);
    const hi = box.max.clone().applyMatrix4(inv);
    const lmin = lo.clone().min(hi);
    const lmax = lo.clone().max(hi);
    const atLocal = at.clone().applyMatrix4(inv);
    const n = end === 'shatter' ? 6 + Math.floor(this.rand() * 2) : 2 + Math.floor(this.rand() * 2);
    const seeds: THREE.Vector3[] = [];
    const ext = lmax.clone().sub(lmin);
    const long = ext.x >= ext.z ? 'x' : 'z';
    for (let i = 0; i < n; i++) {
      const p = new THREE.Vector3(lmin.x + this.rand() * ext.x, lmin.y + this.rand() * ext.y, lmin.z + this.rand() * ext.z);
      // A crack splits it along its length.
      if (end === 'crack') p[long] = lmin[long] + ((i + 0.5 + (this.rand() - 0.5) * 0.4) / n) * ext[long];
      else if (i < 3) p.lerp(atLocal, 0.5);
      seeds.push(p);
    }
    this.breakApart(seeds, at, push, true);
    if (SPECS[id].brittle < 999 || end === 'shatter') {
      // A thing that has shrunk (the balloon) makes fewer, smaller bits.
      const now = Math.min(1, (this.thing.height?.() ?? this.thing.size.h) / this.thing.size.h);
      const count = Math.round((end === 'shatter' ? (this.thing.chip.flake ? 130 : 100) : 14) * (0.3 + 0.7 * now));
      const pts = sampleSurface(this.thing.root, count, this.rand).map((s) => ({ ...s, p: s.p.clone().applyMatrix4(this.thing.root.matrixWorld), n: s.n.clone().transformDirection(this.thing.root.matrixWorld) }));
      const size = Math.max(this.thing.size.h, this.thing.size.r * 2) * this.scale * (this.thing.chip.flake ? 0.11 : 0.075) * (0.45 + 0.55 * now);
      this.chips.burst(pts, at, push * (end === 'shatter' ? 0.9 : 0.5), size, end === 'shatter' ? 0.7 : 0.4);
    }
    this.puff(at, end === 'shatter' ? 1 : 0.5);
  }

  /** A white burst of frost dust where it broke. */
  private puff(at: THREE.Vector3, amount: number) {
    const cold = smoothstep(0, -120, surfaceC(this.body));
    if (!amount || cold <= 0) return;
    for (let i = 0; i < 14 * amount; i++) {
      const a = this.rand() * Math.PI * 2;
      const s = 0.2 + this.rand() * 0.4;
      this.fog.puff(at.clone().add(this.tmp.set((this.rand() - 0.5) * 0.1, this.rand() * 0.06, (this.rand() - 0.5) * 0.1)), new THREE.Vector3(Math.cos(a) * s, 0.1 + this.rand() * 0.35, Math.sin(a) * s * 0.6), 0.06 + this.rand() * 0.06, 0.3 * cold, 1.4 + this.rand(), 0.8);
    }
  }

  private splash(at: THREE.Vector3, push: number) {
    if (!this.juice) return;
    const r = this.thing.size.r * this.scale;
    for (let i = 0; i < 26; i++) {
      const a = this.rand() * Math.PI * 2;
      const s = (0.4 + this.rand() * 1.2) * Math.min(1.5, push / 3);
      this.juice.throw(at.clone().add(this.tmp.set(Math.cos(a) * r * 0.6, 0.01, Math.sin(a) * r * 0.6)), new THREE.Vector3(Math.cos(a) * s, 0.4 + this.rand() * 1.4, Math.sin(a) * s), 0.006 + this.rand() * 0.01, 6);
    }
  }

  /** Splits it into cells round the seeds (in its own space), each flying from `at`. */
  private breakApart(seeds: THREE.Vector3[], at: THREE.Vector3, push: number, cut: boolean) {
    const root = this.thing.root;
    root.updateWorldMatrix(true, true);
    // Its corner points, for where each piece rests.
    const all: THREE.Vector3[] = [];
    const inv = root.matrixWorld.clone().invert();
    root.traverse((o) => {
      if (!(o instanceof THREE.Mesh) || !o.visible) return;
      const m = new THREE.Matrix4().multiplyMatrices(inv, o.matrixWorld);
      const pos = o.geometry.attributes.position as THREE.BufferAttribute;
      const step = Math.max(1, Math.floor(pos.count / 300));
      for (let i = 0; i < pos.count; i += step) all.push(new THREE.Vector3().fromBufferAttribute(pos, i).applyMatrix4(m));
    });
    const pos = new THREE.Vector3();
    const quat = new THREE.Quaternion();
    const scl = new THREE.Vector3();
    root.matrixWorld.decompose(pos, quat, scl);
    seeds.forEach((s, i) => {
      const planes = seeds.filter((_, j) => j !== i).map((o) => {
        const n = s.clone().sub(o).normalize();
        return new THREE.Plane(n, -n.dot(s.clone().add(o).multiplyScalar(0.5)));
      });
      const pts = all.filter((p) => planes.every((pl) => pl.distanceToPoint(p) >= 0));
      if (pts.length < 3) return;
      const c = pts.reduce((a, p) => a.add(p), new THREE.Vector3()).divideScalar(pts.length);
      const copy = root.clone(true);
      copy.position.set(0, 0, 0);
      copy.quaternion.identity();
      copy.scale.setScalar(1);
      // Always as many planes for one kind of break, so every piece shares the shaders warmUp() built.
      const world = planes.map((p) => p.clone());
      while (cut && world.length < CUT_PLANES) world.push(KEEP_ALL.clone());
      copy.traverse((o) => {
        if (!(o instanceof THREE.Mesh)) return;
        o.material = this.pieceMaterial(o.material, cut, world);
      });
      const inner = new THREE.Group();
      inner.add(copy);
      inner.position.copy(c).negate();
      const outer = new THREE.Group();
      outer.add(inner);
      outer.position.copy(c).multiply(scl).applyQuaternion(quat).add(pos);
      outer.quaternion.copy(quat);
      outer.scale.copy(scl);
      this.scene.add(outer);
      const wc = outer.position;
      const away = wc.clone().sub(at);
      away.y = 0;
      if (away.lengthSq() < 1e-6) away.set(this.rand() - 0.5, 0, this.rand() - 0.5);
      away.normalize().multiplyScalar(push * (0.25 + this.rand() * 0.35));
      away.y = push * (0.15 + this.rand() * 0.25);
      const sub = pts.length > 40 ? pts.filter((_, k) => k % Math.ceil(pts.length / 40) === 0) : pts;
      this.pieces.push({
        outer,
        planes,
        world,
        pts: sub.map((p) => p.clone().sub(c)),
        v: away,
        w: new THREE.Vector3((this.rand() - 0.5) * push * 3, (this.rand() - 0.5) * push * 2, (this.rand() - 0.5) * push * 3),
        rest: false,
        bounce: cut ? 0.25 : 0.45,
      });
    });
    root.visible = false;
    this.updatePieces(0);
  }

  /** A piece's copy of one of its materials, cut off by `planes`. */
  private pieceMaterial(m: THREE.Material | THREE.Material[], cut: boolean, planes: THREE.Plane[]) {
    const first = (Array.isArray(m) ? m[0] : m) as THREE.MeshStandardMaterial;
    const mat = chill(first.clone(), this.thing.look, cut && this.thing.solid);
    if (cut && this.thing.solid) mat.side = THREE.DoubleSide;
    mat.clippingPlanes = planes;
    mat.clipShadows = true;
    return mat;
  }

  /**
   * Builds the shaders its broken pieces will use, while nothing is happening yet, so the moment it breaks does not
   * stall (on a slow phone, building them then took over half a second).
   */
  warmUp(renderer: THREE.WebGLRenderer, camera: THREE.Camera) {
    if (this.warmed || !renderer.compileAsync) return;
    this.warmed = true;
    const kinds: [boolean, number][] = [[true, CUT_PLANES]];
    if (this.thing.joints) kinds.push([false, this.thing.joints().length - 1]);
    const tmp = new THREE.Scene();
    // One stand-in for each material is enough: the shaders are shared.
    const seen = new Set<string>();
    this.thing.root.traverse((o) => {
      if (!(o instanceof THREE.Mesh) || !o.visible) return;
      const m0 = Array.isArray(o.material) ? o.material[0] : o.material;
      const key = `${m0.uuid}${o instanceof THREE.InstancedMesh}${o.geometry.hasAttribute('color')}${o.geometry.hasAttribute('uv')}`;
      if (seen.has(key)) return;
      seen.add(key);
      for (const [cut, n] of kinds) {
        const mat = this.pieceMaterial(o.material, cut, Array.from({ length: n }, () => KEEP_ALL.clone()));
        const m = o instanceof THREE.InstancedMesh ? new THREE.InstancedMesh(o.geometry, mat, 1) : new THREE.Mesh(o.geometry, mat);
        m.castShadow = o.castShadow;
        m.receiveShadow = o.receiveShadow;
        tmp.add(m);
      }
    });
    // Kept until it is gone: a shader nothing uses any more is thrown away.
    this.standIns = tmp.children.map((o) => (o as THREE.Mesh).material as THREE.Material);
    // The chips and drops are hidden until the blow, so the renderer has not built theirs either.
    for (const o of [...this.chips.group.children, ...(this.juice ? [this.juice.mesh] : [])])
      if (o instanceof THREE.InstancedMesh) tmp.add(new THREE.InstancedMesh(o.geometry, o.material, 1));
    // Then drawn once, too small to see, for the shadow shaders, which only a real frame builds.
    const show = () => {
      const tiny = new THREE.Group();
      tiny.scale.setScalar(1e-4);
      this.middle(tiny.position);
      tiny.add(...tmp.children);
      tiny.traverse((o) => (o.frustumCulled = false));
      this.scene.add(tiny);
      this.standInFrames = 2;
      this.standInGroup = tiny;
    };
    renderer.compileAsync(tmp, camera, this.scene).then(show, show);
  }

  private updatePieces(dt: number) {
    const q = new THREE.Quaternion();
    const p = new THREE.Vector3();
    for (const pc of this.pieces) {
      const o = pc.outer;
      if (!pc.rest) {
        pc.v.y += GRAVITY * dt;
        o.position.addScaledVector(pc.v, dt);
        const wl = pc.w.length();
        if (wl > 1e-5) o.quaternion.premultiply(q.setFromAxisAngle(p.copy(pc.w).divideScalar(wl), wl * dt));
        o.updateMatrixWorld(true);
        let low = Infinity;
        for (const pt of pc.pts) {
          p.copy(pt).applyMatrix4(o.matrixWorld);
          low = Math.min(low, p.y - this.groundHere(p.x, p.z));
        }
        if (low < 0) {
          o.position.y -= low;
          if (pc.v.y < 0) pc.v.y = -pc.v.y * pc.bounce;
          pc.v.x *= 0.6;
          pc.v.z *= 0.6;
          pc.w.multiplyScalar(0.55);
          if (Math.abs(pc.v.y) < 0.25 && pc.w.length() < 1.2) pc.rest = true;
        }
      } else {
        o.position.x += pc.v.x * dt;
        o.position.z += pc.v.z * dt;
        pc.v.multiplyScalar(Math.exp(-dt * 6));
      }
      o.updateMatrixWorld(true);
      pc.planes.forEach((pl, i) => pc.world[i].copy(pl).applyMatrix4(o.children[0].children[0].matrixWorld));
    }
  }

  /** Still moving after a blow. */
  get settling(): boolean {
    return this.motion === 'falling' || this.chips.moving || this.pieces.some((p) => !p.rest);
  }

  /** How many pieces it is in now. */
  get pieceCount(): number {
    return this.pieces.length;
  }

  dispose() {
    this.standInGroup?.removeFromParent();
    for (const m of this.standIns) m.dispose();
    this.holder.removeFromParent();
    this.thing.stay?.removeFromParent();
    this.thing.dispose();
    this.chips.group.removeFromParent();
    this.chips.dispose();
    if (this.juice) {
      this.juice.mesh.removeFromParent();
      this.juice.mesh.geometry.dispose();
      (this.juice.mesh.material as THREE.Material).dispose();
      this.juice.mesh.dispose();
    }
    for (const pc of this.pieces) {
      pc.outer.removeFromParent();
      pc.outer.traverse((o) => {
        if (o instanceof THREE.Mesh) (o.material as THREE.Material).dispose();
      });
    }
  }
}

export { clamp };
