// The 3D stage: the machine, the nitrogen and what goes in it. Loaded on demand with three.js, so none of it is downloaded
// until the page has settled. The page owns the buttons; this module runs the machine and reports through the hooks.
import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { mulberry32 } from '../../lib/studio3d/shapes';
import { Post, STUDIO, cyclorama, isHighEnd, studioEnvironment, studioLights } from '../../lib/studio3d/studio';
import { Bubbles, Drops, Fog, inDewar } from './cold';
import {
  FREEZE_SCREEN,
  LN2_C,
  THINGS,
  WARM_SCREEN,
  balloonSize,
  boilLevel,
  clamp,
  coreC,
  endOf,
  frozenShare,
  settledCold,
  settledWarm,
  smoothstep,
  speedFor,
  superconducting,
  timeTo,
  type Body,
  type End,
  type Test,
  type ThingId,
} from './logic';
import { BASKET, BASKET2, DEWAR, HAMMER, HAMMER_UP, HANG, PAIR_X, PLATE, POST, SPOT_Z, TURN, buildRig, type Rig } from './rig';
import { Specimen } from './specimen';
import { MAKERS } from './things';
import * as sfx from './sfx';

export type View = 'front' | 'side' | 'top';
const VIEWS: Record<View, [number, number]> = { front: [0.12, 1.34], side: [0.78, 1.28], top: [0.3, 0.78] };

/**
 * ready: in the basket over the dewar. lowering / soaking: going into and sitting in the nitrogen. lifting: out and over
 * to the plate. out: waiting for what to do to it. testing: the hammer, the drop or warming up. done: over.
 */
export type Status = 'ready' | 'lowering' | 'soaking' | 'lifting' | 'out' | 'testing' | 'done';

/** What the page shows for each thing. */
export interface Reading {
  core: number;
  frozen: number;
  size: number;
  sc: boolean;
  end: End | null;
  /** Done in the nitrogen (stopped boiling), or done warming. */
  settled: boolean;
}

export interface StageHooks {
  status(s: Status): void;
  /** After every step: real seconds of this stretch, how much faster than real time it runs, and each thing. */
  readings(clock: number, speed: number, things: Reading[]): void;
  frame?(): void;
  lost(): void;
}

/** Arm heights: in the nitrogen, carrying over the rim, holding over the plate, setting down, and for a drop. */
const Y_IN = DEWAR.floor + 0.03 + BASKET.h + HANG;
const Y_TRAVEL = DEWAR.top + 0.1 + BASKET.h + HANG;
const Y_SHOW = PLATE.top + 0.3 + BASKET.h + HANG;
const Y_PLACE = PLATE.top + 0.012 + BASKET.h + HANG;
/** The basket's floor this high over the block for a drop. */
const Y_DROP = PLATE.top + 1.0 + BASKET.h + HANG;
/** Pairs hang shorter baskets: the arm goes a little lower to set them down. */
const DY2 = BASKET.h - BASKET2.h;

interface Act {
  dur: number;
  t: number;
  start?: () => void;
  run?: (k: number) => void;
  done?: () => void;
}

const ease = (k: number) => k * k * (3 - 2 * k);

export class Stage {
  private renderer: THREE.WebGLRenderer;
  private scene = new THREE.Scene();
  private camera = new THREE.PerspectiveCamera(30, 1, 0.05, 60);
  private controls: OrbitControls;
  private rig: Rig;
  private post: Post;
  private cyc: ReturnType<typeof cyclorama>;
  private envTex: THREE.Texture;
  private high = isHighEnd();
  private fog: Fog;
  private bubbles: Bubbles;
  private ln2: Drops;
  private things: Specimen[] = [];
  private lineup: ThingId[] = [];
  private round = 0;
  private statusNow: Status = 'ready';
  private queue: Act[] = [];
  private arm = { turn: TURN.dewar, y: Y_TRAVEL };
  private flaps = 0;
  private hammers = [HAMMER_UP, HAMMER_UP];
  private freezeSpeed = 1;
  private warmSpeed = 1;
  /** Which things were superconducting when warming started. */
  private floated: boolean[] = [];
  private clock = 0;
  private test: Test | null = null;
  private boil = 0;
  private entry = 0;
  private level = DEWAR.level;
  private t = 0;
  private slow = false;
  private shakeAmp = 0;
  private visible = true;
  private raf = 0;
  private last = 0;
  private slowFrames = 0;
  private ratio = Math.min(window.devicePixelRatio || 1, this.high ? 2 : 1.5);
  private observers: (ResizeObserver | IntersectionObserver)[];
  private view: View = 'front';
  private shot = { target: new THREE.Vector3(), w: 0, h: 0 };
  private aim = { target: new THREE.Vector3(0, 0.75, 0), dist: 7 };
  private userMoved = false;
  private disposed = false;
  private rand = mulberry32(7);

  constructor(
    private host: HTMLElement,
    private canvas: HTMLCanvasElement,
    private hooks: StageHooks,
    ids: ThingId[],
  ) {
    this.renderer = new THREE.WebGLRenderer({ canvas, antialias: false, powerPreference: 'high-performance' });
    this.renderer.toneMapping = THREE.AgXToneMapping;
    this.renderer.toneMappingExposure = 1.2;
    this.renderer.shadowMap.enabled = true;
    this.renderer.shadowMap.type = THREE.PCFShadowMap;
    this.renderer.localClippingEnabled = true;
    this.envTex = studioEnvironment(this.renderer);
    this.scene.environment = this.envTex;
    this.scene.environmentIntensity = 0.9;
    this.scene.background = new THREE.Color(0x0c0d0f);
    studioLights(this.scene, this.high);
    this.cyc = cyclorama(0);
    this.rig = buildRig();
    this.fog = new Fog(this.rand, this.high ? 420 : 260);
    this.bubbles = new Bubbles(this.rand, this.high ? 220 : 150);
    this.ln2 = new Drops(70, new THREE.MeshPhysicalMaterial({ color: 0xdfeefa, roughness: 0.05, metalness: 0.1, transparent: true, opacity: 0.7, clearcoat: 1 }), (p) => inDewar(p.x, p.y, p.z) && p.y < this.level);
    this.scene.add(this.cyc.mesh, this.rig.group, this.fog.mesh, this.bubbles.mesh, this.ln2.mesh);
    this.post = new Post(this.renderer, this.scene, this.camera, this.high);

    this.controls = new OrbitControls(this.camera, canvas);
    Object.assign(this.controls, { enablePan: false, enableDamping: true, minDistance: 2.2, minPolarAngle: 0.35, maxPolarAngle: 1.55, minAzimuthAngle: -1.25, maxAzimuthAngle: 1.25 });
    this.controls.addEventListener('start', () => (this.userMoved = true));

    canvas.addEventListener('pointerdown', sfx.unlock);
    canvas.addEventListener('webglcontextlost', this.onLost);
    document.addEventListener('visibilitychange', this.onHide);
    this.observers = [
      new ResizeObserver(() => this.resize()),
      new IntersectionObserver(([e]) => {
        this.visible = e.isIntersecting;
        this.onHide();
        if (this.visible) this.loop();
      }),
    ];
    for (const o of this.observers) o.observe(host);
    this.setLineup(ids);
    this.resize();
    this.last = performance.now();
    this.loop();
  }

  get status(): Status {
    return this.statusNow;
  }

  // ---------- What is in the basket ----------

  /** Fresh things in the basket over the dewar. `round` counts restarts, so each copy breaks a little differently. */
  setLineup(ids: ThingId[], round = 0) {
    for (const s of this.things) s.dispose();
    sfx.quiet();
    this.queue = [];
    this.lineup = ids;
    this.round = round;
    const pair = ids.length > 1;
    this.rig.setBaskets(pair ? 2 : 1);
    this.arm = { turn: TURN.dewar, y: Y_TRAVEL };
    this.flaps = 0;
    this.hammers = [HAMMER_UP, HAMMER_UP];
    this.level = DEWAR.level;
    this.boil = 0;
    this.entry = 0;
    this.test = null;
    this.clock = 0;
    this.fog.clear();
    this.bubbles.clear();
    this.ln2.clear();
    const room = pair ? BASKET2 : BASKET;
    this.things = ids.map((id, i) => {
      const rand = mulberry32(9001 + round * 7919 + THINGS.indexOf(id) * 131 + i * 17);
      const thing = MAKERS[id]({ high: this.high, rand });
      // Fits the basket: as wide and as tall as it allows.
      const scale = Math.min((room.r * 0.86) / thing.size.r, (room.h * 0.92) / thing.size.h);
      const s = new Specimen(thing, scale, this.scene, this.fog, rand);
      if (thing.stay) {
        thing.stay.scale.setScalar(scale);
        thing.stay.position.set(PLATE.x + (pair ? (i ? PAIR_X : -PAIR_X) : 0), PLATE.top, SPOT_Z);
      }
      return s;
    });
    this.freezeSpeed = Math.max(...ids.map((id) => speedFor(timeTo(id, 'ln2', settledCold), FREEZE_SCREEN)));
    this.place();
    this.post.warm(this.scene, this.camera);
    this.setStatus('ready');
    this.frameFor('ready');
    this.report();
  }

  reset() {
    this.setLineup(this.lineup, this.round + 1);
  }

  /** The main button: in, out. */
  toggle() {
    sfx.unlock();
    if (this.statusNow === 'ready') this.lower();
    else if (this.statusNow === 'soaking') this.lift();
    else if (this.statusNow === 'done') this.reset();
  }

  setSlowMotion(on: boolean) {
    this.slow = on;
  }

  setView(view: View) {
    this.view = view;
    this.userMoved = false;
    this.applyView(true);
  }

  private setStatus(s: Status) {
    if (s === this.statusNow && s !== 'ready') return;
    this.statusNow = s;
    this.frameFor(s);
    // While it soaks, nothing much is happening: a good time to build what breaking it will need.
    if (s === 'soaking') for (const t of this.things) t.warmUp(this.renderer, this.camera);
    this.hooks.status(s);
  }

  private then(a: Partial<Act> & { dur: number }) {
    this.queue.push({ t: 0, ...a });
  }

  /** Moves the arm to a turn and height over `dur` seconds. */
  private moveArm(turn: number, y: number, dur: number) {
    let from = { ...this.arm };
    this.then({
      dur,
      start: () => {
        from = { ...this.arm };
        sfx.motor(true);
      },
      run: (k) => {
        const e = ease(k);
        this.arm = { turn: from.turn + (turn - from.turn) * e, y: from.y + (y - from.y) * e };
      },
      done: () => sfx.motor(false),
    });
  }

  private wait(dur: number, done?: () => void) {
    this.then({ dur, done });
  }

  private lower() {
    this.setStatus('lowering');
    this.moveArm(TURN.dewar, Y_IN - (this.things.length > 1 ? DY2 : 0), 1.3);
    this.then({ dur: 0, done: () => this.setStatus('soaking') });
  }

  private lift() {
    this.setStatus('lifting');
    this.moveArm(TURN.dewar, Y_TRAVEL, 0.95);
    this.wait(0.3);
    this.moveArm(TURN.plate, Y_TRAVEL, 1.25);
    this.moveArm(TURN.plate, Y_SHOW - (this.things.length > 1 ? DY2 : 0), 0.6);
    this.then({ dur: 0, done: () => this.setStatus('out') });
  }

  /** Hammer, drop or warm: what happens to it out of the nitrogen. */
  run(test: Test) {
    if (this.statusNow !== 'out') return;
    sfx.unlock();
    this.test = test;
    this.setStatus('testing');
    const dy = this.things.length > 1 ? DY2 : 0;
    if (test === 'drop') {
      this.moveArm(TURN.plate, Y_DROP, 0.95);
      this.wait(0.25);
      this.then({ dur: 0.12, run: (k) => (this.flaps = k), start: () => this.letGo('drop') });
      this.waitSettled(1.4, () => this.finish());
      return;
    }
    this.moveArm(TURN.plate, Y_PLACE - dy, 0.5);
    this.then({ dur: 0.22, run: (k) => (this.flaps = k), start: () => this.letGo('place') });
    this.wait(0.3);
    this.moveArm(TURN.plate, Y_TRAVEL + 0.25, 0.6);
    this.then({ dur: 0.2, run: (k) => (this.flaps = 1 - k) });
    if (test === 'hit') this.swing();
    else {
      this.clock = 0;
      this.floated = this.things.map((s) => superconducting(s.body));
      const done = (i: number) => (b: Body) => settledWarm(b, this.floated[i]);
      this.warmSpeed = Math.max(
        ...this.things.map((s, i) => {
          const copy = { ...s.body, h: s.body.h.slice() };
          return speedFor(timeTo(s.id, 'air', done(i), copy), WARM_SCREEN);
        }),
      );
      this.then({
        dur: WARM_SCREEN * 1.6,
        start: () => {
          this.clock = 0;
          for (const s of this.things) s.thaw = 0.0001;
        },
        run: () => {
          if (this.things.every((s, i) => settledWarm(s.body, this.floated[i]))) this.queue[0].t = this.queue[0].dur;
        },
        done: () => this.finish(),
      });
    }
  }

  /** Opens the basket: each thing falls onto the plate. */
  private letGo(how: 'drop' | 'place') {
    sfx.clack();
    this.things.forEach((s) => {
      s.drop((speed) => {
        if (how === 'place') return sfx.land(s.id, 0.2);
        const end = endOf(s.id, 'drop', frozenShare(s.body));
        this.blow(s, end, s.holder.position.clone().add(new THREE.Vector3(0, 0.02, 0)), speed * 0.55, 'drop');
      }, how === 'drop' ? 2.5 : 0);
    });
  }

  private blow(s: Specimen, end: End, at: THREE.Vector3, push: number, from: 'hit' | 'drop') {
    s.strike(end, at, push, from);
    sfx.impact(s.id, end, from, superconducting(s.body));
    if (end === 'shatter') this.shakeAmp = Math.max(this.shakeAmp, from === 'hit' ? 0.03 : 0.018);
    else this.shakeAmp = Math.max(this.shakeAmp, 0.01);
  }

  /** The hammer comes down on each thing. */
  private swing() {
    const n = this.things.length;
    const len = n > 1 ? HAMMER.len2 : HAMMER.len;
    const contact = this.things.map((s) => contactAngle(s.top(), len));
    const floor = contactAngle(PLATE.top, len);
    const hitAt: number[] = [];
    let struck = false;
    this.then({
      dur: 0.3,
      start: () => sfx.whoosh(),
      run: (k) => {
        for (let i = 0; i < n; i++) this.hammers[i] = HAMMER_UP - (HAMMER_UP - contact[i]) * k * k;
        if (k >= 1 && !struck) {
          struck = true;
          this.things.forEach((s, i) => {
            const end = endOf(s.id, 'hit', frozenShare(s.body));
            hitAt[i] = end === 'shatter' || end === 'crack' || end === 'squash' || end === 'burst' ? floor + (end === 'squash' ? 0.06 : 0) : contact[i] + (end === 'bounce' ? 0.45 : 0.18);
            const p = s.holder.position.clone();
            p.y = s.top();
            this.blow(s, end, p, 3.2, 'hit');
          });
        }
      },
    });
    this.then({
      dur: 0.32,
      run: (k) => {
        for (let i = 0; i < n; i++) {
          const to = hitAt[i];
          const from = contact[i];
          // Through, or thrown back up and settling onto what it hit.
          this.hammers[i] = to < from ? from + (to - from) * Math.min(1, k * 4) : from + (to - from) * Math.sin(Math.PI * Math.min(1, k * 1.3)) * (1 - k * 0.3);
        }
        if (k > 0.2 && k < 0.3) for (let i = 0; i < n; i++) if (hitAt[i] <= floor + 0.001) sfx.anvil(0.5);
      },
    });
    this.wait(1.5);
    let from: number[] = [];
    this.then({
      dur: 0.9,
      start: () => (from = [...this.hammers]),
      run: (k) => {
        for (let i = 0; i < n; i++) this.hammers[i] = from[i] + (HAMMER_UP - from[i]) * ease(k);
      },
    });
    this.waitSettled(0.2, () => this.finish());
  }

  private waitSettled(least: number, done: () => void) {
    this.then({
      dur: 6,
      run: () => {
        const a = this.queue[0];
        if (a.t > least && !this.things.some((s) => s.settling)) a.t = a.dur;
      },
      done,
    });
  }

  private finish() {
    this.setStatus('done');
  }

  /** How each blow ended, in lineup order. */
  ends(): (End | null)[] {
    return this.things.map((s) => s.end);
  }

  // ---------- The frame ----------

  private onHide = () => sfx.sleep(document.hidden || !this.visible);

  private onLost = (e: Event) => {
    e.preventDefault();
    this.dispose();
    this.hooks.lost();
  };

  private loop = () => {
    if (this.disposed || !this.visible || this.raf) return;
    this.raf = requestAnimationFrame((now) => {
      this.raf = 0;
      const dt = Math.min(0.05, Math.max(0, (now - this.last) / 1000));
      this.last = now;
      this.step(dt);
      this.draw(dt);
      this.loop();
    });
  };

  /** Moves everything on by `dt` seconds. */
  step(dt: number) {
    const sim = dt * (this.slow ? 0.25 : 1);
    this.t += sim;
    for (let left = sim; left > 1e-6; left -= 1 / 60) this.tick(Math.min(left, 1 / 60));
    this.report();
  }

  private tick(dt: number) {
    // The queue of moves.
    while (this.queue.length) {
      const a = this.queue[0];
      if (a.t === 0) a.start?.();
      a.t += dt;
      const k = a.dur > 0 ? Math.min(1, a.t / a.dur) : 1;
      a.run?.(k);
      if (k < 1) break;
      this.queue.shift();
      a.done?.();
      dt = 0;
    }
    this.rig.setArm(this.arm.turn, this.arm.y, this.t);
    this.rig.setFlaps(this.flaps);
    this.rig.setHammers(this.things.length > 1 ? 2 : 1, this.hammers);
    this.place();

    // Heat: fast while soaking and warming up, real time otherwise.
    const st = this.statusNow;
    const speed = st === 'soaking' ? this.freezeSpeed : st === 'testing' && this.test === 'warm' && this.things[0]?.thaw > 0 ? this.warmSpeed : 1;
    const real = dt * speed;
    if (st === 'soaking' || (st === 'testing' && this.test === 'warm' && this.things[0]?.thaw > 0)) this.clock += real;
    let boil = 0;
    const holes: THREE.Vector3[] = [];
    const v = new THREE.Vector3();
    this.things.forEach((s) => {
      const mid = s.middle(v);
      const wasIn = s.where === 'ln2';
      s.where = inDewar(mid.x, mid.y, mid.z) && mid.y < this.level ? 'ln2' : 'air';
      if (s.where === 'ln2' && !wasIn) this.splash(mid, s.scale);
      if (s.where === 'air' && wasIn) this.drip(s);
      s.heat(real);
      if (s.where === 'ln2') {
        const b = boilLevel(s.body.q);
        boil = Math.max(boil, b);
        holes.push(mid.clone());
        // Bubbles off its surface: more the harder it boils.
        this.bubbles.emit(dt, 40 + 320 * b * (0.6 + 0.4 * this.entry), s.surface, 0.008 + 0.01 * b, this.level);
      }
      if (s.thaw > 0) s.thaw = clamp(this.clock / Math.max(1, this.warmSpeed * WARM_SCREEN));
      s.update(dt, real);
    });
    // The nitrogen boiled away (about 200 J a gram) lowers the level a little; it is topped up for each new round.
    const grams = this.things.reduce((a, s) => a + s.body.lost / 199, 0);
    this.level = DEWAR.level - 0.08 * Math.min(1, grams / 450);
    this.entry = Math.max(0, this.entry - dt * 0.6);
    this.boil += (Math.max(boil, this.entry) - this.boil) * (1 - Math.exp(-dt * 6));
    this.bubbles.update(dt, this.level);
    // Over the surface: fog always (it boils off by itself a little), thick while something boils in it.
    const mouth = v.set(DEWAR.x, this.level + 0.03, 0);
    const heavy = this.boil;
    this.fog.lift = heavy;
    this.fog.level = this.level;
    this.fog.emit(dt, 4 + 46 * heavy, mouth, DEWAR.r * 0.75, new THREE.Vector3(0, 0.1 + 0.6 * heavy, 0), 0.2 + 0.12 * heavy, 0.22 + 0.26 * heavy, 3 + 1.4 * heavy, 1);
    // Spatter off a hard boil.
    if (heavy > 0.45 && this.rand() < dt * 40 * heavy) {
      const a = this.rand() * Math.PI * 2;
      const r = Math.sqrt(this.rand()) * DEWAR.r * 0.7;
      this.ln2.throw(new THREE.Vector3(DEWAR.x + Math.cos(a) * r, this.level + 0.01, Math.sin(a) * r), new THREE.Vector3((this.rand() - 0.5) * 0.5, 1 + this.rand() * 1.6 * heavy, (this.rand() - 0.5) * 0.5), 0.005 + this.rand() * 0.006, 2);
    }
    this.fog.update(dt);
    this.ln2.update(dt);
    this.rig.setLiquid(this.t, this.boil, this.level, holes);
    this.rig.setRime(0.55 + 0.35 * smoothstep(0, 1, this.boil));
    sfx.boil(this.boil, this.things.some((s) => s.where === 'ln2'));
  }

  /** Puts each thing where it is carried. */
  private place() {
    const v = new THREE.Vector3();
    this.things.forEach((s, i) => {
      if (s.motion !== 'carried') return;
      s.carry(this.rig.basketFloor(i, v));
    });
  }

  private splash(at: THREE.Vector3, scale: number) {
    this.entry = 1;
    sfx.splash();
    for (let i = 0; i < 22; i++) {
      const a = this.rand() * Math.PI * 2;
      const s = 0.4 + this.rand() * 1.1;
      this.ln2.throw(new THREE.Vector3(at.x + Math.cos(a) * 0.12, this.level + 0.01, at.z + Math.sin(a) * 0.12), new THREE.Vector3(Math.cos(a) * s * 0.4, 1.2 + this.rand() * 1.8, Math.sin(a) * s * 0.4), 0.006 + this.rand() * 0.008 * scale, 2);
    }
  }

  /** Nitrogen running off a thing just lifted out. */
  private drip(s: Specimen) {
    for (let i = 0; i < 26; i++) {
      const at = s.surface[Math.floor(this.rand() * s.surface.length)];
      this.ln2.throw(at.clone(), new THREE.Vector3(0, -0.2 - this.rand() * 0.8, 0), 0.006 + this.rand() * 0.006, 1.5 + this.rand());
    }
  }

  private report() {
    const st = this.statusNow;
    const warming = st === 'testing' && this.test === 'warm';
    this.hooks.readings(
      this.clock,
      st === 'soaking' || st === 'lowering' ? this.freezeSpeed : warming ? this.warmSpeed : 1,
      this.things.map((s, i) => ({
        core: coreC(s.body),
        frozen: frozenShare(s.body),
        size: s.id === 'balloon' ? balloonSize(s.body.gas) : 1,
        sc: superconducting(s.body),
        end: s.end,
        settled: warming ? settledWarm(s.body, this.floated[i]) : settledCold(s.body),
      })),
    );
  }

  // ---------- Camera ----------

  /** What the camera frames in each part of a run. */
  private frameFor(s: Status) {
    const box = (x: number, y: number, w: number, h: number) => ({ target: new THREE.Vector3(x, y, 0.02), w, h });
    const wide = box((DEWAR.x + PLATE.x) / 2, 0.9, 2.75, 2.2);
    this.shot =
      s === 'ready'
        ? box(DEWAR.x + 0.25, 0.95, 1.75, 2.05)
        : s === 'lowering' || s === 'soaking'
          ? box(DEWAR.x + 0.06, 0.72, 1.35, 1.38)
          : s === 'lifting'
            ? wide
            : s === 'testing' && this.test === 'drop'
              ? box(PLATE.x - 0.04, 1.12, 1.4, 2.35)
              : box(PLATE.x - 0.02, 0.5, 1.45, 1.2);
    this.userMoved = false;
  }

  /** Far enough back to fit the shot at this screen shape. */
  private fitDistance(): number {
    const half = THREE.MathUtils.degToRad(this.camera.fov / 2);
    const t = Math.tan(half);
    return Math.max(this.shot.h / 2 / t, this.shot.w / 2 / (t * this.camera.aspect)) + 0.4;
  }

  private applyView(snap: boolean) {
    const [theta, phi] = VIEWS[this.view];
    const dist = this.fitDistance();
    if (snap) {
      this.controls.target.copy(this.shot.target);
      this.camera.position.setFromSpherical(new THREE.Spherical(dist, phi, theta)).add(this.shot.target);
    }
    this.aim.target.copy(this.shot.target);
    this.aim.dist = dist;
  }

  private resize(keep = false) {
    const w = this.host.clientWidth;
    const h = this.host.clientHeight;
    if (!w || !h) return;
    this.renderer.setPixelRatio(this.ratio);
    this.renderer.setSize(w, h, false);
    this.post.setSize(w, h, this.ratio);
    this.camera.aspect = w / h;
    this.camera.updateProjectionMatrix();
    this.controls.maxDistance = Math.min(STUDIO.side - STUDIO.cove - 0.6, 12);
    if (!keep) this.applyView(true);
  }

  private draw(dt: number) {
    this.slowFrames = dt > 0.034 ? this.slowFrames + 1 : 0;
    if (this.slowFrames === 20) this.post.lighten();
    if (this.slowFrames === 60 && this.ratio > 1) {
      this.ratio = 1;
      this.resize(true);
    }
    // Glide to the shot, unless the player is looking round by hand.
    if (!this.userMoved) {
      const [theta, phi] = VIEWS[this.view];
      const dist = this.fitDistance();
      const k = 1 - Math.exp(-dt * 2.6);
      this.controls.target.lerp(this.shot.target, k);
      const sph = new THREE.Spherical().setFromVector3(this.camera.position.clone().sub(this.controls.target));
      sph.radius += (dist - sph.radius) * k;
      sph.theta += (theta - sph.theta) * k;
      sph.phi += (phi - sph.phi) * k;
      this.camera.position.setFromSpherical(sph).add(this.controls.target);
    }
    this.controls.update();
    const dx = (Math.random() - 0.5) * this.shakeAmp;
    const dy = (Math.random() - 0.5) * this.shakeAmp;
    this.camera.position.x += dx;
    this.camera.position.y += dy;
    this.post.render();
    this.hooks.frame?.();
    this.camera.position.x -= dx;
    this.camera.position.y -= dy;
    this.shakeAmp *= Math.exp(-dt * 9);
  }

  /** Draws a frame and copies it. */
  frame(): HTMLCanvasElement {
    this.post.render();
    const out = Object.assign(document.createElement('canvas'), { width: this.canvas.width, height: this.canvas.height });
    out.getContext('2d')!.drawImage(this.canvas, 0, 0);
    return out;
  }

  /** A picture of the things in the basket over the dewar, from the front. Draws one extra frame. */
  snap(): HTMLCanvasElement {
    const pos = this.camera.position.clone();
    const quat = this.camera.quaternion.clone();
    const target = new THREE.Vector3(DEWAR.x + 0.1, 1.05, 0);
    const dist = 4.4 / Math.min(1, this.camera.aspect);
    this.camera.position.setFromSpherical(new THREE.Spherical(dist, 1.32, 0.18)).add(target);
    this.camera.lookAt(target);
    const out = this.frame();
    this.camera.position.copy(pos);
    this.camera.quaternion.copy(quat);
    this.post.render();
    return out;
  }

  /** Where the top of each thing is on the canvas, in CSS pixels (for the duel's letters). */
  itemTops(): { x: number; y: number }[] {
    const v = new THREE.Vector3();
    return this.things.map((s) => {
      v.copy(s.holder.position).setY(Math.max(s.top(), s.holder.position.y + 0.05)).project(this.camera);
      return { x: ((v.x + 1) / 2) * this.canvas.clientWidth, y: ((1 - v.y) / 2) * this.canvas.clientHeight };
    });
  }

  dispose() {
    if (this.disposed) return;
    this.disposed = true;
    cancelAnimationFrame(this.raf);
    sfx.quiet();
    for (const o of this.observers) o.disconnect();
    document.removeEventListener('visibilitychange', this.onHide);
    this.canvas.removeEventListener('pointerdown', sfx.unlock);
    for (const s of this.things) s.dispose();
    this.controls.dispose();
    this.rig.dispose();
    this.fog.dispose();
    this.envTex.dispose();
    this.post.dispose();
    this.cyc.pbr.dispose();
    this.renderer.dispose();
  }
}

/** The hammer's angle when its face meets something whose top is at `y`, for an arm this long (see HAMMER). */
export function contactAngle(y: number, len: number): number {
  const R = Math.hypot(len, HAMMER.half);
  const phi = Math.atan2(HAMMER.half, len);
  return Math.asin(clamp((y - HAMMER.y) / R, -1, 1)) + phi;
}

export { LN2_C, POST };
