// The 3D stage: the shredder and what is in its hopper. Loaded on demand with three.js, so none of it is downloaded until
// the page has settled. The page owns the buttons; this module runs the machine (logic.ts, in fixed steps) and reports
// through the hooks.
import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { mulberry32 } from '../../lib/studio3d/shapes';
import { Post, STUDIO, cyclorama, isHighEnd, studioEnvironment, studioLights } from '../../lib/studio3d/studio';
import { cutUniforms, makeCuttable, type CutUniforms } from './cut';
import { Debris } from './debris';
import { MAKERS } from './items';
import type { Look } from './items/look';
import { DT, HOOKS, ITEMS, NIP_Y, SHRED_ITEMS, clamp, newRun, restGap, section, smoothstep, startRun, stepRun, throughAt, type ItemId, type Phase, type Run } from './logic';
import { FLOOR_Y, buildMachine, type Machine } from './machine';
import * as sfx from './sfx';

export type View = 'front' | 'side' | 'top';
/**
 * Camera angles for the view button (around from the front and down from straight above, in radians), what it looks at
 * and how much has to fit round that (half height, half width). The first looks down into the hopper; the second shows
 * the whole machine; the third looks straight down on the cutters.
 */
interface ViewDef {
  theta: number;
  phi: number;
  at: [number, number, number];
  half: [number, number];
}
const VIEWS: Record<View, ViewDef> = {
  front: { theta: 0.16, phi: 0.78, at: [0.1, 1.6, 0.05], half: [1.42, 1.85] },
  side: { theta: 0.9, phi: 1.06, at: [0.18, 1.42, 0], half: [1.72, 1.95] },
  top: { theta: 0.03, phi: 0.28, at: [0, 1.6, 0], half: [1.0, 1.5] },
};

/** ready: loaded, motor off. running / paused. done: it is all through, or the machine gave up. */
export type Status = 'ready' | 'running' | 'paused' | 'done';

export interface Reading {
  phase: Phase;
  /** Load on the motor now and the most it has been, as a share of its limit. */
  load: number;
  peak: number;
  /** Each side's own most. */
  peaks: number[];
  tries: number;
  /** Seconds since the motor started. */
  t: number;
  run: Run;
}

export interface StageHooks {
  status(s: Status): void;
  reading(r: Reading): void;
  /** Right after each frame is drawn, while the canvas still holds it. */
  frame?(): void;
  lost(): void;
}

interface Side {
  id: ItemId;
  look: Look;
  u: CutUniforms;
  depth: THREE.Material;
  base: THREE.Vector3;
  /** Down the way it is fed. */
  dir: THREE.Vector3;
  /** Its bits in the debris: under the shafts, thrown up, and the pieces it breaks into. */
  bits: number;
  fly: number;
  shards: number;
  count: number;
  dropped: number;
  flown: number;
  /** Something too hard to grab wanders and spins a little as it is knocked about. */
  wander: THREE.Vector3;
  wanderV: THREE.Vector3;
  spin: THREE.Vector3;
  /** How hard it is being rocked by the hooks, eased. */
  rock: number;
}

export class Stage {
  private renderer: THREE.WebGLRenderer;
  private scene = new THREE.Scene();
  private camera = new THREE.PerspectiveCamera(26, 1, 0.05, 80);
  private controls: OrbitControls;
  private machine: Machine;
  private post: Post;
  private cyc: ReturnType<typeof cyclorama>;
  private envTex: THREE.Texture;
  private high = isHighEnd();
  private sides: Side[] = [];
  private debris: Debris;
  private run: Run;
  private lineup: ItemId[] = [];
  private round = 0;
  private statusNow: Status = 'ready';
  private acc = 0;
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
  private swing: { from: THREE.Spherical; to: THREE.Spherical; fromAt: THREE.Vector3; t: number } | null = null;
  private target = new THREE.Vector3(...VIEWS.front.at);
  private disposed = false;
  private fx = mulberry32(7);
  private endAt = 0;

  constructor(
    private host: HTMLElement,
    private canvas: HTMLCanvasElement,
    private hooks: StageHooks,
    ids: ItemId[],
  ) {
    this.renderer = new THREE.WebGLRenderer({ canvas, antialias: false, powerPreference: 'high-performance', preserveDrawingBuffer: false });
    this.renderer.toneMapping = THREE.AgXToneMapping;
    this.renderer.toneMappingExposure = 1.25;
    this.renderer.shadowMap.enabled = true;
    this.renderer.shadowMap.type = THREE.PCFShadowMap;
    this.envTex = studioEnvironment(this.renderer);
    this.scene.environment = this.envTex;
    this.scene.environmentIntensity = 0.95;
    this.scene.background = new THREE.Color(0x0c0d0f);
    studioLights(this.scene, this.high);
    this.cyc = cyclorama(FLOOR_Y);
    this.machine = buildMachine(this.high);
    this.scene.add(this.cyc.mesh, this.machine.group);
    this.debris = new Debris(this.fx, this.envTex);
    this.scene.add(this.debris.group);
    this.run = newRun(ids);
    this.post = new Post(this.renderer, this.scene, this.camera, this.high);

    this.controls = new OrbitControls(this.camera, canvas);
    Object.assign(this.controls, { enablePan: false, enableDamping: true, minDistance: 3.2, minPolarAngle: 0.3, maxPolarAngle: 1.52, minAzimuthAngle: -1.3, maxAzimuthAngle: 1.3 });
    this.controls.addEventListener('start', () => (this.swing = null));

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
    this.resize();
    this.setLineup(ids);
    this.last = performance.now();
    this.loop();
  }

  get status(): Status {
    return this.statusNow;
  }

  /** Puts fresh copies in the hopper, motor off. `round` counts restarts, so the bits fall a little differently. */
  setLineup(ids: ItemId[], round = 0) {
    for (const s of this.sides) {
      s.look.root.removeFromParent();
      s.depth.dispose();
    }
    this.disposeLooks();
    this.debris.dispose();
    sfx.quiet();
    this.lineup = ids;
    this.round = round;
    this.fx = mulberry32(911 + round * 7919 + ids.reduce((a, id) => a * 31 + SHRED_ITEMS.indexOf(id), 7));
    this.debris = new Debris(this.fx, this.envTex);
    this.scene.add(this.debris.group);
    this.run = newRun(ids);
    this.acc = 0;
    this.endAt = 0;
    this.sides = ids.map((id, i) => {
      const spec = ITEMS[id];
      const look = MAKERS[id]({ rand: mulberry32(4001 + SHRED_ITEMS.indexOf(id) * 131 + i * 17), high: this.high });
      const u = cutUniforms();
      const depth = makeCuttable(look.root, u, (m) => (m.userData.inside as THREE.ColorRepresentation) ?? 0x888888);
      const tilt = spec.tilt;
      look.root.rotation.x = -tilt;
      const gap = restGap(spec);
      // Long things lean back; their axis crosses the gap between the shafts right in the middle.
      const base = new THREE.Vector3(this.run.sides[i].x, NIP_Y + gap, -gap * Math.tan(tilt));
      look.root.position.copy(base);
      this.scene.add(look.root);
      const count = Math.round(clamp(look.volume / 0.0016, 36, 190));
      return {
        id,
        look,
        u,
        depth,
        base,
        dir: new THREE.Vector3(0, -Math.cos(tilt), Math.sin(tilt)),
        bits: this.debris.addThing(look.bits, count),
        fly: look.fly ? this.debris.addLoose(look.fly.kind, look.fly.count) : -1,
        shards: look.shards ? this.debris.addLoose(look.shards.kind, look.shards.points.length) : -1,
        count,
        dropped: 0,
        flown: 0,
        wander: new THREE.Vector3(),
        wanderV: new THREE.Vector3(),
        spin: new THREE.Vector3(),
        rock: 0,
      };
    });
    // Sprays are made now, not at their first drop, so their shaders are ready before the motor starts.
    for (const side of this.sides) {
      if (side.look.spray) this.debris.spray(side.look.spray.kind);
      if (side.id === 'steel' || side.id === 'toycar' || side.id === 'drive') this.debris.spray('sparks');
    }
    this.place();
    this.machine.set(0, 0, 'off', this.t);
    this.post.warm(this.scene, this.camera);
    this.report();
    this.setStatus('ready');
  }

  reset() {
    this.setLineup(this.lineup, this.round + 1);
  }

  /** The main button: start the motor, pause, go on, load again. */
  toggle() {
    sfx.unlock();
    const s = this.statusNow;
    if (s === 'ready') {
      startRun(this.run);
      this.setStatus('running');
    } else if (s === 'running') this.setStatus('paused');
    else if (s === 'paused') this.setStatus('running');
    else this.reset();
  }

  setSlowMotion(on: boolean) {
    this.slow = on;
  }

  setView(view: View) {
    this.view = view;
    const { theta, phi, at } = VIEWS[view];
    const fromAt = this.controls.target.clone();
    const from = new THREE.Spherical().setFromVector3(this.camera.position.clone().sub(fromAt));
    this.target.set(...at);
    this.controls.maxDistance = Math.min(STUDIO.side - STUDIO.cove - 0.6, Math.max(this.distance('side'), this.distance(view)) * 1.25);
    this.swing = { from, to: new THREE.Spherical(this.distance(view), phi, theta), fromAt, t: 0 };
  }

  private setStatus(s: Status) {
    if (s === this.statusNow) return;
    this.statusNow = s;
    if (s !== 'running') sfx.motor(0, 0);
    this.hooks.status(s);
  }

  /** Far enough back to fit what the view shows: further on a narrow screen. */
  private distance(view = this.view) {
    const tan = Math.tan(THREE.MathUtils.degToRad(this.camera.fov / 2));
    const [h, w] = VIEWS[view].half;
    return Math.max(h / tan, w / (tan * (this.camera.aspect || 1)));
  }

  private resize(keepView = false) {
    const w = this.host.clientWidth;
    const h = this.host.clientHeight;
    if (!w || !h) return;
    this.renderer.setPixelRatio(this.ratio);
    this.renderer.setSize(w, h, false);
    this.post.setSize(w, h, this.ratio);
    this.camera.aspect = w / h;
    this.camera.updateProjectionMatrix();
    if (keepView) return;
    this.swing = null;
    const { theta, phi, at } = VIEWS[this.view];
    this.target.set(...at);
    const dist = this.distance();
    this.controls.target.copy(this.target);
    this.controls.maxDistance = Math.min(STUDIO.side - STUDIO.cove - 0.6, Math.max(this.distance('side'), dist) * 1.25);
    this.camera.position.setFromSpherical(new THREE.Spherical(dist, phi, theta)).add(this.target);
    this.controls.update();
  }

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

  /** Moves the machine and everything in it on by `dt` seconds of the screen's time. */
  step(dt: number) {
    this.t += dt;
    const running = this.statusNow === 'running';
    if (running) {
      this.acc += dt * (this.slow ? 0.25 : 1);
      // Never more than a quarter second of catching up after a stall.
      this.acc = Math.min(this.acc, 0.25);
      while (this.acc >= DT) {
        this.acc -= DT;
        this.tick();
      }
    }
    this.place();
    const r = this.run;
    const lamp = r.phase === 'ready' || r.phase === 'done' ? (r.outcome === 'jammed' ? 'fault' : 'off') : r.phase === 'trip' || r.phase === 'reverse' || r.phase === 'pause' ? 'warn' : r.phase === 'giveup' || r.phase === 'halt' ? (r.outcome === 'jammed' || r.phase === 'giveup' ? 'fault' : 'run') : 'run';
    this.machine.set(r.angle, running ? Math.abs(r.speed) * (0.4 + Math.min(1.5, r.load)) : 0, lamp, this.t);
    this.debris.draw(running ? dt * (this.slow ? 0.25 : 1) : 0, this.pointScale());
    if (running) sfx.motor(r.speed, r.load);
    this.report();
  }

  /** One fixed step of the run, the bits and the sprays. */
  private tick() {
    const r = this.run;
    const before = r.sides.map((s) => s.p);
    stepRun(r);
    for (const e of r.events) this.onEvent(e);
    const speed = r.speed;
    r.sides.forEach((s, i) => {
      const side = this.sides[i];
      const { spec } = s;
      const look = side.look;
      const gap = restGap(spec);
      const end = throughAt(spec);
      // Bits come out under the shafts as it goes through, in step with how far it is.
      const want = Math.round(side.count * clamp((s.p - gap) / (end - gap)));
      const x0 = s.x - spec.width * 0.42;
      const x1 = s.x + spec.width * 0.42;
      if (want > side.dropped && spec.kind === 'feed') {
        this.debris.drop(side.bits, want - side.dropped, x0, x1);
        side.dropped = want;
      }
      if (spec.kind === 'shatter' && s.broken && side.dropped < side.count) {
        // A broken bottle: what comes out is the crushed glass of its pieces.
        const k = Math.round(side.count * clamp(s.p / spec.length));
        if (k > side.dropped) {
          this.debris.drop(side.bits, k - side.dropped, x0, x1);
          side.dropped = k;
        }
      }
      // Things thrown up out of the gap while the hooks work.
      if (look.fly && side.fly >= 0 && s.p > 0 && !s.done) {
        const k = Math.round(look.fly.count * (0.3 + 0.7 * clamp(s.p / spec.length)));
        if (k > side.flown) {
          this.debris.throwUp(side.fly, k - side.flown, x0, x1);
          side.flown = k;
        }
      }
      // Sprays while it is cut.
      const moved = Math.max(0, s.p - before[i]);
      if (look.spray && moved > 0 && s.p < spec.length + gap * 0.5) {
        const k = s.p / spec.length;
        const a = section(spec, k);
        const kind = look.spray.kind;
        const at = new THREE.Vector3(s.x, NIP_Y + (kind === 'fluff' || kind === 'beads' ? 0.3 : 0.24), 0);
        const spread = new THREE.Vector3(spec.width * 0.8, 0.1, 0.25);
        const fx = this.fx;
        this.debris.spray(kind).emit(DT, look.spray.rate * (0.3 + a) * Math.min(1, speed + 0.2), at, spread, (v) => {
          if (kind === 'juice' || kind === 'water') v.set((fx() - 0.5) * 2.2, 1 + fx() * 3.2, (fx() - 0.2) * 2.6);
          else if (kind === 'fluff') v.set((fx() - 0.5) * 2.4, 1.2 + fx() * 2.6, (fx() - 0.5) * 2.2);
          else if (kind === 'beads') v.set((fx() - 0.5) * 3, 1.5 + fx() * 3.5, (fx() - 0.5) * 2.6);
          else if (kind === 'sparks') v.set((fx() - 0.5) * 5, fx() * 4, (fx() - 0.3) * 5);
          else v.set((fx() - 0.5) * 1.6, 0.5 + fx() * 1.6, (fx() - 0.5) * 1.4);
        });
        // Juice also drips out underneath.
        if (kind === 'juice' || kind === 'water')
          this.debris.spray(kind).emit(DT, look.spray.rate * 0.4 * a, new THREE.Vector3(s.x, NIP_Y - 0.36, 0), spread, (v) => v.set((fx() - 0.5) * 0.6, -1 - fx() * 1.5, (fx() - 0.5) * 0.8));
      }
      // Steel on steel: sparks while the hooks bite on metal.
      if ((s.id === 'steel' || s.id === 'toycar' || s.id === 'drive') && s.load > 0.25 && !s.done && s.p > 0) {
        const fx = this.fx;
        const rate = (s.id === 'steel' ? 260 : 60) * Math.min(1.5, s.load);
        for (const z of s.id === 'steel' ? [-0.31, 0.31] : [0]) {
          const at = new THREE.Vector3(s.x, NIP_Y + (s.id === 'steel' ? 0.43 : 0.3), z);
          this.debris.spray('sparks').emit(DT, rate, at, new THREE.Vector3(spec.width * 0.6, 0.02, 0.06), (v) => v.set((fx() - 0.5) * 6, 0.5 + fx() * 3.5, (fx() - 0.5) * 6));
        }
      }
      look.update?.(DT, { p: s.p, burst: s.burst, load: s.load });
      // Knocked about: it wanders off the middle a little and rolls back into the valley between the shafts.
      if (spec.kind === 'bounce' || s.hop > 0 || side.wander.lengthSq() > 1e-6) {
        side.wander.addScaledVector(side.wanderV, DT);
        if (s.hop === 0) side.wanderV.multiplyScalar(1 - DT * 6).addScaledVector(side.wander, -DT * 40);
        side.wander.z = clamp(side.wander.z, -0.12, 0.12);
        side.wander.x = clamp(side.wander.x, -0.15, 0.15);
        const { rotation } = look.root;
        if (spec.kind === 'bounce') {
          rotation.x += side.spin.x * DT;
          rotation.z += side.spin.z * DT;
        }
        rotation.y += side.spin.y * DT * (spec.kind === 'bounce' ? 1 : 0.15);
        side.spin.multiplyScalar(s.hop > 0 ? 1 - DT * 0.3 : 1 - DT * 4);
      }
    });
    const landed = this.debris.update(DT, speed);
    if (landed) sfx.patter(landed, this.sides[0]?.look.voice ?? 'plastic');
    // Cutting sound, by what is between the teeth.
    this.sides.forEach((side, i) => {
      const s = r.sides[i];
      const working = s.load > 0.02 && Math.abs(speed) > 0.1 && !s.done;
      sfx.grind(i, working ? side.look.voice : null, Math.min(1.5, s.load / Math.max(0.05, s.spec.peak)), speed);
    });
    // Once the run is over, anything still loose on the cutters goes through.
    if (r.phase === 'clear' || r.phase === 'halt') this.debris.flush();
    if (r.phase === 'done' && this.statusNow === 'running') {
      this.endAt += DT;
      if (this.endAt > 0.2) this.setStatus('done');
    }
  }

  private onEvent(e: Run['events'][number]) {
    const fx = this.fx;
    if (e.type === 'start') sfx.contactor(1);
    else if (e.type === 'overload') {
      sfx.overload();
      this.shakeAmp = Math.max(this.shakeAmp, 0.03);
    } else if (e.type === 'reverse' || e.type === 'retry') sfx.contactor(0.7);
    else if (e.type === 'giveup') {
      sfx.contactor(0.7);
      sfx.fault();
    } else if (e.type === 'done') sfx.contactor(0.5);
    else if (e.type === 'kick') {
      const side = this.sides[e.side];
      if (!side) return;
      side.spin.set((fx() - 0.5) * 14, (fx() - 0.5) * 10, (fx() - 0.5) * 8).multiplyScalar(e.strength);
      side.wanderV.set((fx() - 0.5) * 0.6 * e.strength, 0, (fx() - 0.5) * 1.2 * e.strength);
      sfx.knock(side.look.voice, e.strength);
      this.shakeAmp = Math.max(this.shakeAmp, 0.012 * e.strength);
    } else if (e.type === 'land') {
      const side = this.sides[e.side];
      if (side) sfx.knock(side.look.voice, 0.45);
    } else if (e.type === 'pop') {
      sfx.bang();
      this.shakeAmp = Math.max(this.shakeAmp, 0.02);
    } else if (e.type === 'shatter') {
      const side = this.sides[e.side];
      if (!side?.look.shards) return;
      sfx.shatter();
      side.look.root.updateMatrixWorld(true);
      const pts = side.look.shards.points.map((p) => side.look.root.localToWorld(p.clone()));
      const centre = side.look.root.localToWorld(new THREE.Vector3(0, 0.1, 0));
      side.look.root.visible = false;
      this.debris.scatter(side.shards, pts, centre);
    } else if (e.type === 'bite') {
      const side = this.sides[e.side];
      if (!side) return;
      sfx.bite(side.look.voice);
      // The first bite throws a handful up at once, and juicy things squirt.
      const { look } = side;
      const s = this.run.sides[e.side];
      const x0 = s.x - s.spec.width * 0.4;
      const x1 = s.x + s.spec.width * 0.4;
      if (look.fly && side.fly >= 0) {
        const n = Math.round(look.fly.count * 0.3);
        this.debris.throwUp(side.fly, n, x0, x1, 1.25);
        side.flown += n;
      }
      if (look.spray?.kind === 'juice' || look.spray?.kind === 'water')
        this.debris.spray(look.spray.kind).emit(1, 60, new THREE.Vector3(s.x, NIP_Y + 0.3, 0), new THREE.Vector3(s.spec.width * 0.7, 0.1, 0.3), (v) => v.set((fx() - 0.5) * 3, 2 + fx() * 3.5, (fx() - 0.3) * 3));
    }
  }

  /** Puts each thing where the run has got it to. */
  private place() {
    const r = this.run;
    this.sides.forEach((side, i) => {
      const s = r.sides[i];
      const { root } = side.look;
      if (!root.visible && !s.broken) root.visible = true;
      if (s.done || s.broken) {
        root.visible = false;
        return;
      }
      root.position.copy(side.base).addScaledVector(side.dir, s.p).add(side.wander);
      root.position.y += s.hop;
      // Fought over by the hooks: it rocks a little in time with them while they work on it.
      if (s.spec.kind !== 'bounce') {
        const work = s.bitten && !s.done ? Math.min(1, s.load / Math.max(0.05, s.spec.peak)) : 0;
        const a = r.angle * HOOKS;
        side.rock += (work - side.rock) * 0.2;
        root.rotation.z = side.rock * 0.035 * Math.sin(a + i);
        root.rotation.x = -s.spec.tilt + side.rock * 0.025 * Math.sin(a * 0.5 + 1.3 + i);
      }
      // The hooks shake it while they work on it.
      const work = this.statusNow === 'running' && s.load > 0.03 && Math.abs(r.speed) > 0.05 ? 0.003 + 0.01 * Math.min(1.5, s.load) : 0;
      side.u.uShake.value.set((Math.random() - 0.5) * work, (Math.random() - 0.5) * work, (Math.random() - 0.5) * work);
      side.u.uSqueeze.value = ITEMS[side.id].soft && s.bitten ? smoothstep(0, 0.18, s.p) : 0;
      side.u.uTear.value = s.bitten && s.spec.kind === 'feed' ? (side.look.tear ?? 1) * smoothstep(0, 0.25, s.p) : 0;
    });
  }

  private report() {
    const r = this.run;
    this.hooks.reading({ phase: r.phase, load: r.load, peak: r.peak, peaks: r.sides.map((s) => s.peak), tries: r.tries, t: r.phase === 'done' || r.phase === 'halt' || r.phase === 'clear' ? r.took || r.t : r.t, run: r });
  }

  /** Pixels a spray drop of size 1 is at distance 1: follows the canvas height. */
  private pointScale() {
    const h = this.renderer.getDrawingBufferSize(new THREE.Vector2()).y;
    return h / (2 * Math.tan(THREE.MathUtils.degToRad(this.camera.fov / 2)));
  }

  private draw(dt: number) {
    this.slowFrames = dt > 0.034 ? this.slowFrames + 1 : 0;
    if (this.slowFrames === 20) this.post.lighten();
    if (this.slowFrames === 60 && this.ratio > 1) {
      this.ratio = 1;
      this.resize(true);
    }
    if (this.swing) {
      const w = this.swing;
      w.t = Math.min(1, w.t + dt / 0.7);
      const k = smoothstep(0, 1, w.t);
      const at = (a: number, b: number) => a + (b - a) * k;
      this.controls.target.lerpVectors(w.fromAt, this.target, k);
      this.camera.position.setFromSpherical(new THREE.Spherical(at(w.from.radius, w.to.radius), at(w.from.phi, w.to.phi), at(w.from.theta, w.to.theta))).add(this.controls.target);
      if (w.t >= 1) this.swing = null;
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

  /** A picture of the hopper as it is now, from the front and a little above. Draws one extra frame. */
  snap(): HTMLCanvasElement {
    const pos = this.camera.position.clone();
    const quat = this.camera.quaternion.clone();
    const target = new THREE.Vector3(0.1, 1.75, 0);
    const dist = 6.4 / Math.min(1, this.camera.aspect);
    this.camera.position.setFromSpherical(new THREE.Spherical(dist, 1.08, 0.14)).add(target);
    this.camera.lookAt(target);
    const out = this.frame();
    this.camera.position.copy(pos);
    this.camera.quaternion.copy(quat);
    this.post.render();
    return out;
  }

  /** Where the top of each thing is on the canvas, in CSS pixels from its top left (for the duel's letters). */
  itemTops(): { x: number; y: number }[] {
    const v = new THREE.Vector3();
    const box = new THREE.Box3();
    return this.sides.map((side) => {
      box.setFromObject(side.look.root);
      v.set(side.look.root.position.x, Math.max(box.max.y, NIP_Y + 0.5), 0).project(this.camera);
      return { x: ((v.x + 1) / 2) * this.canvas.clientWidth, y: ((1 - v.y) / 2) * this.canvas.clientHeight };
    });
  }

  private disposeLooks() {
    for (const s of this.sides) {
      s.look.root.traverse((o) => {
        if (!(o instanceof THREE.Mesh)) return;
        o.geometry.dispose();
        for (const m of Array.isArray(o.material) ? o.material : [o.material]) {
          for (const v of Object.values(m)) if (v instanceof THREE.Texture) v.dispose();
          m.dispose();
        }
      });
    }
    this.sides = [];
  }

  dispose() {
    if (this.disposed) return;
    this.disposed = true;
    cancelAnimationFrame(this.raf);
    sfx.quiet();
    for (const o of this.observers) o.disconnect();
    document.removeEventListener('visibilitychange', this.onHide);
    this.canvas.removeEventListener('pointerdown', sfx.unlock);
    this.disposeLooks();
    this.debris.dispose();
    this.controls.dispose();
    this.machine.dispose();
    this.envTex.dispose();
    this.post.dispose();
    this.cyc.pbr.dispose();
    this.renderer.dispose();
  }
}
