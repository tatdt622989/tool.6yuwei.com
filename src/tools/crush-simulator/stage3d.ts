// The 3D stage: a hydraulic press and what is on it. Loaded on demand with three.js, so none of it is downloaded until
// the page has settled. The models (items/) and the physics engine are separate downloads again: a model when it is
// picked, the engine when someone first touches the press. The page owns the buttons; this module animates, simulates
// and reports what is happening through the hooks.
import * as THREE from 'three';
import type RAPIER from '@dimforge/rapier3d-compat';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { mulberry32 } from './fracture';
import { PLATE_GROUP } from './items/groups';
import { LOADERS, SOUNDS } from './items';
import { FLOOR_Y, GRAVITY, PLATE_D, PLATE_H, PLATE_MIN, PLATE_TOP, PRESS_SPEED, RAISE_SPEED, STEP, type Ctx, type Make, type Physics, type Place, type Prop, type Variant } from './items/parts';
import { GAUGE_MAX_KG, ITEMS, MAX_ITEMS, PRESS_ITEMS, arrange, clamp, smoothstep, type ItemId } from './logic';
import { buildPress, type PressRig } from './press';
import * as sfx from './sfx';
import { Post, STUDIO, cyclorama, isHighEnd, studioEnvironment, studioLights } from './studio';

export type View = 'front' | 'side' | 'top';
/** Camera angles for the view buttons: [around from the front, down from straight above], in radians. */
const VIEWS: Record<View, [number, number]> = { front: [0, 1.59], side: [0.95, 1.42], top: [0.3, 0.42] };

/** ready: plate up. pressing / paused: on the way down. raising: going back up. done: finished, plate up. */
export type Status = 'ready' | 'pressing' | 'paused' | 'raising' | 'done';

export interface StageHooks {
  status(s: Status): void;
  /** Force on the press now, and the most it reached on this object, in kgf. */
  force(now: number, peak: number): void;
  /** Force on each thing now and the most each has taken, in lineup order (for a duel). */
  parts?(now: number[], peak: number[]): void;
  /** Called right after each frame is drawn, while the canvas still holds it (to copy it into a recording). */
  frame?(): void;
  lost(): void;
}

// ---------- Stage ----------

export class Stage {
  private renderer: THREE.WebGLRenderer;
  private scene = new THREE.Scene();
  // A longer lens (narrower field of view) flattens perspective like a product photo.
  private camera = new THREE.PerspectiveCamera(26, 1, 0.05, 60);
  private controls: OrbitControls;
  private press: PressRig;
  /** The physics engine once it has loaded, and the plate's body in its world. */
  private engine: typeof RAPIER | null = null;
  private loadingEngine: Promise<void> | null = null;
  private physics: Physics | null = null;
  private plateBody: RAPIER.RigidBody | null = null;
  /** Models that have been downloaded. */
  private makers: Partial<Record<ItemId, Make>> = {};
  /** Counts lineups asked for, so one that loads late does not replace a newer one. */
  private asked = 0;
  private loadingLineup = false;
  /** Pressed while a model was still loading: starts as soon as it is there. */
  private goWhenLoaded = false;
  private ctx!: Ctx;
  /** What is on the press, each with its place and the collider that stands in for it in the physics. */
  private props: { prop: Prop; id: ItemId; at: Place; col: RAPIER.Collider | null }[] = [];
  private lineup: ItemId[] = ['can'];
  private round = 0;
  /** Most force each thing has taken, in lineup order. */
  private partPeak: number[] = [];
  private free = new THREE.Group();
  private plateY = PLATE_TOP;
  private mode: 'stop' | 'down' | 'up' = 'stop';
  private statusNow: Status = 'ready';
  private finished = false;
  private holdTimer = 0;
  private peak = 0;
  private acc = 0;
  private speed = 1;
  private slow = false;
  private shakeAmp = 0;
  private visible = true;
  private raf = 0;
  private last = 0;
  private observers: (ResizeObserver | IntersectionObserver)[] = [];
  private envTex: THREE.Texture;
  private high: boolean;
  private post: Post;
  private cyc: ReturnType<typeof cyclorama>;
  /** Recent frame times, to drop expensive effects on a device that cannot keep up. */
  private slowFrames = 0;
  private kgNow = 0;
  private limitKg = Infinity;
  private view: View = 'front';
  private viewFrom: THREE.Spherical | null = null;
  private viewTo: THREE.Spherical | null = null;
  private viewT = 0;
  private disposed = false;
  private camTarget = new THREE.Vector3(0, 0.5, 0);

  /** Builds the stage with these things on it. */
  static async create(host: HTMLElement, canvas: HTMLCanvasElement, hooks: StageHooks, ids: ItemId[]): Promise<Stage> {
    const stage = new Stage(host, canvas, hooks);
    await stage.setLineup(ids);
    return stage;
  }

  private constructor(
    private host: HTMLElement,
    private canvas: HTMLCanvasElement,
    private hooks: StageHooks,
  ) {
    this.high = isHighEnd();
    // Antialiasing comes from the multisampled render target in the post chain, not the canvas.
    this.renderer = new THREE.WebGLRenderer({ canvas, antialias: false, powerPreference: 'high-performance' });
    this.renderer.outputColorSpace = THREE.SRGBColorSpace;
    // AgX keeps bright highlights from clipping to flat white, the way film and camera sensors roll off.
    this.renderer.toneMapping = THREE.AgXToneMapping;
    this.renderer.toneMappingExposure = 1.15;
    this.renderer.shadowMap.enabled = true;
    this.renderer.shadowMap.type = THREE.PCFShadowMap;
    this.envTex = studioEnvironment(this.renderer);
    this.scene.environment = this.envTex;
    this.scene.environmentIntensity = 0.9;
    this.scene.background = new THREE.Color(0x0c0d0f);
    studioLights(this.scene, this.high);
    const cyc = cyclorama(FLOOR_Y);
    this.cyc = cyc;
    this.scene.add(cyc.mesh);
    this.post = new Post(this.renderer, this.scene, this.camera, this.high);

    this.press = buildPress(PLATE_H, PLATE_D);
    this.scene.add(this.press.group);
    this.scene.add(this.free);

    this.controls = new OrbitControls(this.camera, canvas);
    this.controls.enablePan = false;
    this.controls.enableDamping = true;
    this.controls.minDistance = 2.8;
    this.controls.maxDistance = 6.5;
    this.controls.minPolarAngle = 0.35;
    this.controls.maxPolarAngle = 1.66;
    this.controls.minAzimuthAngle = -1.1;
    this.controls.maxAzimuthAngle = 1.1;
    // Dragging takes over from a view button's swing.
    this.controls.addEventListener('start', () => (this.viewFrom = this.viewTo = null));

    this.newWorld();

    canvas.addEventListener('pointerdown', this.onDown);
    canvas.addEventListener('webglcontextlost', this.onLost);
    this.observers = [
      new ResizeObserver(() => this.resize()),
      new IntersectionObserver(([e]) => {
        this.visible = e.isIntersecting;
        if (this.visible) this.loop();
      }),
    ];
    this.observers[0].observe(host);
    this.observers[1].observe(host);
    this.resize();
    this.last = performance.now();
    this.loop();
  }

  /** Downloads and starts the physics engine (the biggest part of the tool). Safe to call again. */
  loadPhysics(): Promise<void> {
    this.loadingEngine ??= import('@dimforge/rapier3d-compat')
      .then(async (m) => {
        const R = m.default;
        await R.init();
        if (this.disposed) return;
        this.engine = R;
        this.newWorld();
        for (const p of this.props) p.col = this.standIn(p.prop, p.at);
      })
      .catch(() => {
        // Offline for a moment: the next press tries again.
        this.loadingEngine = null;
      });
    return this.loadingEngine;
  }

  /** An empty world with the press in it. The things already on the press keep their `ctx`, so it is updated in place. */
  private newWorld() {
    this.physics?.world.free();
    this.physics = null;
    this.plateBody = null;
    const R = this.engine;
    if (R) {
      const world = new R.World({ x: 0, y: GRAVITY, z: 0 });
      world.timestep = STEP;
      const fixed = (desc: RAPIER.ColliderDesc) => world.createCollider(desc.setFriction(0.7).setRestitution(0.2));
      fixed(R.ColliderDesc.cuboid(1.1, 0.04, 0.7).setTranslation(0, -0.04, 0));
      fixed(R.ColliderDesc.cuboid(1.2, 0.235, 0.8).setTranslation(0, -0.315, 0));
      fixed(R.ColliderDesc.cuboid(20, 0.5, 20).setTranslation(0, FLOOR_Y - 0.5, 0));
      for (const x of [-1, 1]) fixed(R.ColliderDesc.cylinder(1.2, 0.09).setTranslation(x, 1.12, 0));
      this.plateBody = world.createRigidBody(R.RigidBodyDesc.kinematicPositionBased().setTranslation(0, this.plateY + PLATE_H / 2, 0));
      world.createCollider(R.ColliderDesc.cuboid(0.93, PLATE_H / 2, PLATE_D / 2).setFriction(0.8).setCollisionGroups(PLATE_GROUP), this.plateBody);
      this.physics = { R, world };
    }
    this.ctx ??= {
      scene: this.scene,
      physics: null,
      env: this.envTex,
      high: this.high,
      shake: (a) => (this.shakeAmp = Math.max(this.shakeAmp, a)),
      speed: this.speed,
      free: this.free,
    };
    this.ctx.physics = this.physics;
  }

  /** The collider that stands in for something still whole, so flying pieces bounce off it. */
  private standIn(prop: Prop, at: Place): RAPIER.Collider | null {
    const b = prop.bounds();
    if (!b || !this.physics) return null;
    const { R, world } = this.physics;
    return world.createCollider(R.ColliderDesc.cylinder(b.h / 2, b.r).setTranslation(at.x, b.h / 2, at.z).setFriction(0.7).setRestitution(0.2));
  }

  /**
   * Puts fresh copies of these things on the press, side by side (as many as fit, in this order). `round` counts the
   * restarts with the same lineup, so each fresh set looks different from the last. A model that has not been
   * downloaded yet is fetched first; what is on the press stays until then. Rejects if it cannot be fetched.
   */
  async setLineup(ids: ItemId[], round = 0): Promise<void> {
    const turn = ++this.asked;
    this.goWhenLoaded = false;
    const missing = [...new Set(ids)].filter((id) => !this.makers[id]);
    if (missing.length) {
      this.loadingLineup = true;
      try {
        await Promise.all(missing.map(async (id) => (this.makers[id] = (await LOADERS[id]()).make)));
      } catch (e) {
        if (turn === this.asked) this.loadingLineup = false;
        throw e;
      }
      if (turn !== this.asked || this.disposed) return;
    }
    this.loadingLineup = false;
    this.build(ids, round);
    if (this.goWhenLoaded) this.toggle();
  }

  private build(ids: ItemId[], round: number) {
    this.round = round;
    let list = ids.slice(0, MAX_ITEMS);
    let spots = arrange(list);
    while (!spots && list.length > 1) {
      list = list.slice(0, -1);
      spots = arrange(list);
    }
    if (!spots || !list.length) return;
    this.lineup = list;
    sfx.want(list.flatMap((id) => SOUNDS[id]));
    for (const p of this.props) {
      p.prop.root.removeFromParent();
      p.prop.dispose();
    }
    this.props = [];
    this.free.clear();
    sfx.hum(false);
    this.plateY = PLATE_TOP;
    this.mode = 'stop';
    this.finished = false;
    this.peak = 0;
    this.kgNow = 0;
    this.partPeak = list.map(() => 0);
    this.newWorld();
    const copies: Partial<Record<ItemId, number>> = {};
    list.forEach((id, i) => {
      const copy = copies[id] ?? 0;
      copies[id] = copy + 1;
      const k = copy + round;
      const v: Variant = { k, rand: mulberry32(9001 + k * 7919 + PRESS_ITEMS.indexOf(id) * 131) };
      // The first copy faces the camera; the others are turned any which way.
      const at: Place = { x: spots[i].x, z: spots[i].z, turn: copy === 0 ? 0 : (v.rand() - 0.5) * 2.8 };
      const prop = this.makers[id]!(this.ctx, v, at);
      this.scene.add(prop.root);
      this.props.push({ prop, id, at, col: this.standIn(prop, at) });
    });
    // Prepares the shaders of everything, the hidden pieces included, so breaking does not stutter.
    this.post.warm(this.scene, this.camera);
    this.hooks.force(0, 0);
    this.hooks.parts?.(this.partPeak.slice(), this.partPeak.slice());
    this.frame();
    this.setStatus('ready');
  }

  reset() {
    void this.setLineup(this.lineup, this.round + 1);
  }

  /** Start or stop the press. After it has finished, starts over with a fresh object. */
  toggle() {
    sfx.unlock();
    void this.loadPhysics();
    if (this.loadingLineup) {
      this.goWhenLoaded = !this.goWhenLoaded;
      return;
    }
    if (this.finished) {
      this.reset();
      return;
    }
    if (this.mode === 'down') {
      this.mode = 'stop';
      sfx.hum(false);
      this.setStatus('paused');
    } else if (this.mode === 'stop') {
      this.mode = 'down';
      sfx.hum(true);
      this.setStatus('pressing');
    }
  }

  setSpeed(x: number) {
    this.speed = x;
    this.ctx.speed = x;
  }

  setSlowMotion(on: boolean) {
    this.slow = on;
  }

  /** Most force the press may use, in kgf (Infinity for no limit). */
  setLimit(kg: number) {
    this.limitKg = kg > 0 ? kg : Infinity;
  }

  /** Swing the camera to a preset angle. */
  setView(view: View) {
    this.view = view;
    const [theta, phi] = VIEWS[view];
    const from = new THREE.Spherical().setFromVector3(this.camera.position.clone().sub(this.controls.target));
    this.viewFrom = from;
    this.viewTo = new THREE.Spherical(this.defaultDist(), phi, theta);
    this.viewT = 0;
  }

  private setStatus(s: Status) {
    if (s === this.statusNow) return;
    this.statusNow = s;
    this.hooks.status(s);
  }

  private frame() {
    this.camTarget.set(0, 0.42, 0);
    this.controls.target.copy(this.camTarget);
    this.placeCamera();
  }

  /** Camera distance that fits the press: portrait screens need it further back to fit the width. */
  private defaultDist() {
    const aspect = this.camera.aspect || 1;
    return Math.min(7, 4.6 / Math.min(1, aspect * 1.15));
  }

  private placeCamera() {
    this.viewFrom = this.viewTo = null;
    const dist = this.defaultDist();
    // The chosen view button's angle, so a fresh object keeps the angle you picked.
    const [theta, phi] = VIEWS[this.view];
    this.camera.position.setFromSpherical(new THREE.Spherical(dist, phi, theta)).add(this.camTarget);
    // Never back out past the studio walls (the side walls stand STUDIO.side from the press).
    this.controls.maxDistance = Math.min(STUDIO.side - STUDIO.cove - 0.6, Math.max(6.5, dist * 1.3));
    this.controls.update();
  }

  private resize() {
    const w = this.host.clientWidth;
    const h = this.host.clientHeight;
    if (!w || !h) return;
    const ratio = Math.min(window.devicePixelRatio || 1, this.high ? 2 : 1.5);
    this.renderer.setPixelRatio(ratio);
    this.renderer.setSize(w, h, false);
    this.post.setSize(w, h, ratio);
    this.camera.aspect = w / h;
    this.camera.updateProjectionMatrix();
    this.placeCamera();
  }

  /** Any tap on the stage counts as a gesture, so sound can start before the first press. */
  private onDown = () => {
    sfx.unlock();
    void this.loadPhysics();
  };

  private onLost = (e: Event) => {
    e.preventDefault();
    this.dispose();
    this.hooks.lost();
  };

  // ----- Loop -----

  private loop = () => {
    if (this.disposed || !this.visible || this.raf) return;
    this.raf = requestAnimationFrame((t) => {
      this.raf = 0;
      const dt = Math.min(0.05, (t - this.last) / 1000);
      this.last = t;
      this.tick(dt);
      this.loop();
    });
  };

  private tick(dt: number) {
    // Twenty slow frames in a row (under ~30 fps): switch off ambient occlusion.
    this.slowFrames = dt > 0.034 ? this.slowFrames + 1 : 0;
    if (this.slowFrames === 20) this.post.lighten();
    const sim = dt * (this.slow ? 0.25 : 1);
    if (this.props.length) {
      this.movePlate(sim);
      this.syncColliders();
      this.acc += sim;
      let n = 0;
      while (this.acc >= STEP && n++ < 8) {
        this.plateBody?.setNextKinematicTranslation({ x: 0, y: this.plateY + PLATE_H / 2, z: 0 });
        this.physics?.world.step();
        this.acc -= STEP;
      }
      for (const p of this.props) p.prop.update(sim, this.plateY);
    }
    // Ram and rod follow the plate.
    const shakeX = (Math.random() - 0.5) * this.shakeAmp;
    const shakeY = (Math.random() - 0.5) * this.shakeAmp;
    this.press.ram.position.y = this.plateY;
    this.press.setGauge(this.kgNow);
    const rodBottom = this.plateY + PLATE_H;
    const rodTop = 1.9;
    this.press.rod.scale.y = Math.max(0.01, rodTop - rodBottom);
    this.press.rod.position.y = (rodTop + rodBottom) / 2;
    if (this.viewFrom && this.viewTo) {
      this.viewT = Math.min(1, this.viewT + dt / 0.7);
      const k = smoothstep(0, 1, this.viewT);
      const sp = new THREE.Spherical(
        THREE.MathUtils.lerp(this.viewFrom.radius, this.viewTo.radius, k),
        THREE.MathUtils.lerp(this.viewFrom.phi, this.viewTo.phi, k),
        THREE.MathUtils.lerp(this.viewFrom.theta, this.viewTo.theta, k),
      );
      this.camera.position.setFromSpherical(sp).add(this.controls.target);
      if (this.viewT >= 1) this.viewFrom = this.viewTo = null;
    }
    this.controls.update();
    this.camera.position.x += shakeX;
    this.camera.position.y += shakeY;
    this.post.render();
    this.hooks.frame?.();
    this.camera.position.x -= shakeX;
    this.camera.position.y -= shakeY;
    this.shakeAmp *= Math.exp(-dt * 9);
  }

  /** Asks everything on the press how far the plate may go: the tallest thing in the way stops it, and the forces add up. */
  private pressAll(want: number, dt: number, pushing: boolean) {
    let floor = -Infinity;
    let kg = 0;
    let load = 0;
    let done = false;
    let solid = false;
    const parts: number[] = [];
    for (const { prop, id } of this.props) {
      const r = prop.press(want, dt, pushing);
      kg += r.kg;
      solid ||= !!r.solid;
      parts.push(r.kg);
      load = Math.max(load, r.kg / (ITEMS[id].failKg || 1));
      if (r.floor > floor + 1e-6) {
        floor = r.floor;
        done = !!r.done;
      } else if (Math.abs(r.floor - floor) <= 1e-6 && r.done) done = true;
    }
    // Nothing gets past a thing that never gives way once the press pushes with all it has.
    if (solid && kg >= GAUGE_MAX_KG) done = true;
    return { floor, kg, load, done, parts };
  }

  /** Reports each thing's force, keeping each one's most. */
  private reportParts(now: number[]) {
    now.forEach((kg, i) => (this.partPeak[i] = Math.max(this.partPeak[i] ?? 0, kg)));
    this.hooks.parts?.(now, this.partPeak.slice());
  }

  /**
   * A picture of what is on the press with the plate just touching it, from low and close. For use before pressing:
   * it draws one extra frame and puts everything back.
   */
  snap(): HTMLCanvasElement {
    const tops = this.props.map(({ prop, id }) => prop.bounds()?.h ?? ITEMS[id].height);
    const tallest = Math.max(0.3, ...tops);
    const left = Math.min(...this.props.map(({ at, id }) => at.x - ITEMS[id].width / 2));
    const right = Math.max(...this.props.map(({ at, id }) => at.x + ITEMS[id].width / 2));
    const was = { pos: this.camera.position.clone(), quat: this.camera.quaternion.clone(), ram: this.press.ram.position.y };
    const rod = { y: this.press.rod.position.y, scale: this.press.rod.scale.y };
    const rodBottom = tallest + PLATE_H;
    this.press.ram.position.y = tallest;
    this.press.rod.scale.y = Math.max(0.01, 1.9 - rodBottom);
    this.press.rod.position.y = (1.9 + rodBottom) / 2;
    // The picture gets cropped about square, so the row has to fit in the height (or the width, on a narrow stage).
    const see = Math.max(tallest + 0.75, right - left + 0.4) / Math.min(1, this.camera.aspect);
    const dist = see / (2 * Math.tan(THREE.MathUtils.degToRad(this.camera.fov / 2)));
    const target = new THREE.Vector3((left + right) / 2, tallest * 0.5, 0);
    this.camera.position.setFromSpherical(new THREE.Spherical(dist, 1.45, 0.12)).add(target);
    this.camera.lookAt(target);
    this.post.render();
    const out = document.createElement('canvas');
    out.width = this.canvas.width;
    out.height = this.canvas.height;
    out.getContext('2d')!.drawImage(this.canvas, 0, 0);
    this.camera.position.copy(was.pos);
    this.camera.quaternion.copy(was.quat);
    this.press.ram.position.y = was.ram;
    this.press.rod.position.y = rod.y;
    this.press.rod.scale.y = rod.scale;
    this.post.render();
    return out;
  }

  /** Where the top of each thing is on the canvas, in CSS pixels from its top left (for labels over them). */
  itemTops(): { x: number; y: number }[] {
    const w = this.canvas.clientWidth;
    const h = this.canvas.clientHeight;
    const v = new THREE.Vector3();
    return this.props.map(({ prop, at, id }) => {
      const b = prop.bounds();
      v.set(at.x, b ? b.h : 0.08, at.z);
      if (!b) v.y = Math.min(ITEMS[id].height, 0.12);
      v.project(this.camera);
      return { x: ((v.x + 1) / 2) * w, y: ((1 - v.y) / 2) * h };
    });
  }

  /** Keeps each thing's stand-in collider the size it is now, and drops it once the thing has broken apart. */
  private syncColliders() {
    for (const p of this.props) {
      if (!p.col) continue;
      const b = p.prop.bounds();
      if (!b) {
        this.physics?.world.removeCollider(p.col, false);
        p.col = null;
        continue;
      }
      const h = Math.max(0.01, b.h);
      p.col.setHalfHeight(h / 2);
      p.col.setRadius(b.r);
      p.col.setTranslation({ x: p.at.x, y: h / 2, z: p.at.z });
    }
  }

  private movePlate(dt: number) {
    if (this.mode === 'down') {
      const want = this.plateY - PRESS_SPEED * this.speed * dt;
      const r = this.pressAll(want, dt, true);
      this.plateY = Math.max(want, r.floor, PLATE_MIN);
      this.peak = Math.max(this.peak, r.kg);
      this.hooks.force(r.kg, this.peak);
      this.reportParts(r.parts);
      this.kgNow = r.kg;
      sfx.strain(clamp(r.load));
      // A pressure limit stops the press there, like a relief valve; hold a moment so you can see whether it survived.
      const capped = r.kg >= this.limitKg;
      if (r.done || capped || this.plateY <= PLATE_MIN + 1e-5) {
        this.mode = 'stop';
        this.finished = true;
        this.holdTimer = capped && !r.done ? 1.6 : 0.8;
        sfx.hum(false);
      }
    } else if (this.mode === 'stop') {
      const r = this.pressAll(this.plateY, dt, false);
      if (!this.finished) {
        this.hooks.force(r.kg, this.peak);
        this.reportParts(r.parts);
      }
      this.kgNow = this.finished ? 0 : r.kg;
      if (this.finished) {
        this.holdTimer -= dt;
        if (this.holdTimer <= 0) {
          this.mode = 'up';
          sfx.hum(true);
          this.setStatus('raising');
        }
      }
    } else if (this.mode === 'up') {
      this.plateY = Math.min(PLATE_TOP, this.plateY + RAISE_SPEED * dt);
      this.hooks.force(0, this.peak);
      this.reportParts(this.partPeak.map(() => 0));
      if (this.plateY >= PLATE_TOP) {
        this.mode = 'stop';
        this.holdTimer = Infinity;
        sfx.hum(false);
        this.setStatus('done');
      }
    }
  }

  dispose() {
    if (this.disposed) return;
    this.disposed = true;
    cancelAnimationFrame(this.raf);
    sfx.hum(false);
    for (const o of this.observers) o.disconnect();
    this.canvas.removeEventListener('pointerdown', this.onDown);
    for (const p of this.props) p.prop.dispose();
    this.controls.dispose();
    this.physics?.world.free();
    this.physics = null;
    this.envTex.dispose();
    this.post.dispose();
    this.press.dispose();
    this.cyc.pbr.dispose();
    this.cyc.mesh.traverse((o) => {
      if (o instanceof THREE.Mesh) {
        o.geometry.dispose();
        (o.material as THREE.Material).dispose();
      }
    });
    this.renderer.dispose();
  }
}
