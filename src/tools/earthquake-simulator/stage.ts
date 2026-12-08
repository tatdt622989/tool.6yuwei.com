// The 3D stage: a building on the shaking table, placing and taking out bars, and the run. Loaded on demand with three.js
// and the physics engine. The page owns the buttons and the money; this module reports through the hooks.
import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import RAPIER from '@dimforge/rapier3d-compat';
import { softDot } from '../../lib/studio3d/pbr';
import { mulberry32 } from '../../lib/studio3d/shapes';
import { Post, STUDIO, cyclorama, isHighEnd, studioEnvironment, studioLights } from '../../lib/studio3d/studio';
import { NO_GEAR, PUSH, bar, blocked, colOf, deckAt, jointX, jointY, jointsOf, keyOf, lengthOf, levelAt, onGround, pushAt, reach, type Bar, type Gear, type Joint, type Shake } from './logic';
import { BarMesh, buildBall, buildPads, buildTable, makeThing, makeTop, slabKit, type PadRig, type TableRig } from './models';
import { BAR_W, FRAME_Z, GROUND, House, PADS, SLAB, deckW, deckX, piecesOf, type Vec, type Verdict } from './physics';
import type { Site } from './sites';
import * as sfx from './sfx';

export type Status = 'build' | 'shaking' | 'done';

export interface StageHooks {
  status(s: Status, v: Verdict | null): void;
  /** While shaking: which level is on (-1 before the first). */
  level(i: number): void;
  /** The player joined two joints, or tapped a bar. */
  place(m: Bar): void;
  remove(m: Bar): void;
  /** A joint was picked (or let go of). */
  pick(j: Joint | null): void;
  lost(): void;
}

/** How a building fits the studio: one storey in studio units, the height to look at, and half of what must be in view. */
interface Fit {
  S: number;
  look: THREE.Vector3;
  down: number;
  wide: number;
  tall: number;
}
function fitOf(site: Site): Fit {
  const crown = Math.max(0.1, ...site.tops.map((t) => site.decks[t.deck].floor + t.h - site.floors), ...site.things.map((t) => t.floor + t.size[1] - site.floors));
  const [top, bottom] = [site.floors + crown + 0.22, -0.96];
  const tall = (top - bottom) / 2;
  const wide = (site.lines - 1) / 2 + 0.24;
  // Everything is about the size of the first house, so the lamps and the walls suit it.
  const S = 0.46 * Math.min(1, 2.32 / tall, 2.74 / wide);
  return { S, look: new THREE.Vector3(0, ((top + bottom) / 2) * S, 0), down: ((top + bottom) / 2) * 0.55 * S, wide, tall };
}
/** Camera angles: [around from the front, down from straight above]. */
const VIEW = { build: [0, 1.5], run: [0.5, 1.37] } as const;

const STEEL = new THREE.Color(0xcfd6de);
const EASY = new THREE.Color(0x2fbf6a);
const HARD = new THREE.Color(0xffc21f);
const GONE = new THREE.Color(0xff3626);
const tmp = new THREE.Color();
/** Green while it is easy, yellow when it gets hard, red when it is about to go. */
function heat(load: number): THREE.Color {
  if (load < 0.6) return tmp.copy(EASY).lerp(HARD, Math.max(0, (load - 0.25) / 0.35));
  return tmp.copy(HARD).lerp(GONE, Math.min(1, (load - 0.6) / 0.35));
}

interface Puff {
  s: THREE.Sprite;
  v: THREE.Vector3;
  age: number;
  life: number;
  size: number;
}

export class Stage {
  private renderer: THREE.WebGLRenderer;
  private scene = new THREE.Scene();
  private camera = new THREE.PerspectiveCamera(26, 1, 0.05, 60);
  private controls: OrbitControls;
  private post: Post;
  private high = isHighEnd();
  private cyc: ReturnType<typeof cyclorama>;
  private envTex: THREE.Texture;
  private root = new THREE.Group();
  /** Drawn over the finished picture, so its colours stay exactly as given. */
  private overlay = new THREE.Scene();
  private marks = new THREE.Group();
  private site!: Site;
  private fit!: Fit;
  private joints: Joint[] = [];
  /** Everything that belongs to this building only. */
  private set = new THREE.Group();
  private kit = slabKit();
  private table!: TableRig;
  private pads!: PadRig;
  private ball = buildBall();
  private gear: Gear = NO_GEAR;
  /** How far the table has sunk to make room for the pads. */
  private sunk = 0;
  private barMesh = new BarMesh(140);
  private slabs: THREE.Group[][] = [];
  private things: THREE.Group[] = [];
  private tops: THREE.Group[] = [];
  private sticks: THREE.Mesh[] = [];
  private stickGeo = new THREE.BoxGeometry(1, 1, 1);
  private stickMat = new THREE.MeshStandardMaterial({ color: 0xc8452f, metalness: 0.35, roughness: 0.45 });
  private plates: THREE.InstancedMesh;
  private dots = new Map<Joint, THREE.Mesh<THREE.BufferGeometry, THREE.MeshBasicMaterial>>();
  private ring = ringTexture();
  private square = new THREE.PlaneGeometry(0.36, 0.36);
  private ghost: THREE.Mesh<THREE.BufferGeometry, THREE.MeshBasicMaterial>;
  private puffs: Puff[] = [];
  private dustTex = softDot();

  private bars: Bar[] = [];
  private shake: Shake = 'slow';
  /** How hard each bar worked in the last run, by key. */
  private worst = new Map<string, number>();
  private firstKey: string | null = null;
  private house!: House;
  private statusNow: Status = 'build';
  private picked: Joint | null = null;
  private hover: Joint | null = null;
  private drag = false;
  private downAt: { x: number; y: number; joint: Joint | null } | null = null;
  private level = -1;
  private t = 0;
  private pace = 1;
  private shakeAmp = 0;
  private creaks = new Map<number, number>();
  private visible = true;
  private raf = 0;
  private last = performance.now();
  private slowFrames = 0;
  private ratio = Math.min(window.devicePixelRatio || 1, this.high ? 2 : 1.5);
  private observers: (ResizeObserver | IntersectionObserver)[];
  private swing: { from: THREE.Spherical; to: THREE.Spherical; t: number } | null = null;
  private disposed = false;

  static async create(host: HTMLElement, canvas: HTMLCanvasElement, hooks: StageHooks, site: Site, bars: Bar[]) {
    await RAPIER.init();
    return new Stage(host, canvas, hooks, site, bars);
  }

  private constructor(
    private host: HTMLElement,
    private canvas: HTMLCanvasElement,
    private hooks: StageHooks,
    site: Site,
    bars: Bar[],
  ) {
    this.renderer = new THREE.WebGLRenderer({ canvas, antialias: false, powerPreference: 'high-performance' });
    this.renderer.toneMapping = THREE.AgXToneMapping;
    this.renderer.toneMappingExposure = 1.35;
    this.renderer.shadowMap.enabled = true;
    this.renderer.shadowMap.type = THREE.PCFShadowMap;
    this.envTex = studioEnvironment(this.renderer);
    this.scene.environment = this.envTex;
    this.scene.environmentIntensity = 1;
    this.scene.background = new THREE.Color(0x0c0d0f);
    studioLights(this.scene, this.high);
    // A soft light from the camera's side, so the fronts of the floors are not black, and a wider lamp on the wall behind.
    const front = new THREE.DirectionalLight(0xfff2e2, 1.15);
    front.position.set(-1.5, 1.6, 6);
    this.scene.add(front);
    this.cyc = cyclorama(0);
    this.scene.add(this.cyc.mesh, this.root);

    this.root.add(this.set, this.barMesh.mesh, this.ball.ball, this.ball.ropes);
    // A steel plate where bars meet, front and back.
    this.plates = new THREE.InstancedMesh(new THREE.CylinderGeometry(0.075, 0.075, 0.03, 20).rotateX(Math.PI / 2), new THREE.MeshStandardMaterial({ color: 0x5c6773, metalness: 0.8, roughness: 0.4 }), 160);
    this.plates.frustumCulled = false;
    this.root.add(this.plates);

    this.overlay.add(this.marks);
    this.ghost = mark(new THREE.PlaneGeometry(1, BAR_W), { color: 0x45c4ff });
    this.ghost.renderOrder = 1;
    this.ghost.visible = false;
    this.marks.add(this.ghost);

    this.post = new Post(this.renderer, this.scene, this.camera, this.high);
    this.controls = new OrbitControls(this.camera, canvas);
    Object.assign(this.controls, { enablePan: false, enableZoom: false, enableDamping: true, minPolarAngle: 0.5, maxPolarAngle: 1.55, minAzimuthAngle: -1.3, maxAzimuthAngle: 1.3 });
    this.controls.addEventListener('start', () => (this.swing = null));

    canvas.addEventListener('pointerdown', this.onDown);
    canvas.addEventListener('pointermove', this.onMove);
    canvas.addEventListener('pointerup', this.onUp);
    canvas.addEventListener('pointercancel', this.onCancel);
    // A finger that starts on a joint draws a bar; anywhere else it scrolls the page.
    canvas.addEventListener('touchstart', this.onTouch, { passive: false });
    canvas.addEventListener('webglcontextlost', this.onLost);
    document.addEventListener('visibilitychange', this.onHide);
    this.observers = [
      new ResizeObserver(() => this.resize()),
      new IntersectionObserver(([e]) => {
        this.visible = e.isIntersecting;
        this.onHide();
        this.last = performance.now();
        if (this.visible) this.loop();
      }),
    ];
    for (const o of this.observers) o.observe(host);
    this.load(site, bars);
    this.post.warm(this.scene, this.camera);
    this.loop();
  }

  get status() {
    return this.statusNow;
  }

  /** Puts another building on the table. */
  load(site: Site, bars: Bar[], gear = NO_GEAR) {
    this.site = site;
    this.fit = fitOf(site);
    this.joints = jointsOf(site);
    const { S } = this.fit;
    this.root.scale.setScalar(S);
    this.marks.scale.setScalar(S);

    this.set.traverse((o) => o instanceof THREE.Mesh && o.geometry.dispose());
    this.set.clear();
    this.table = buildTable(site);
    this.pads = buildPads(site);
    this.sunk = gear.pads ? PADS.h : 0;
    this.slabs = site.decks.map((d) => this.kit.make(d));
    this.things = site.things.map(makeThing);
    this.tops = site.tops.map(makeTop);
    this.set.add(this.table.still, this.table.moving, this.pads.group, ...this.slabs.flat(), ...this.things, ...this.tops);

    for (const d of this.dots.values()) {
      d.removeFromParent();
      d.material.dispose();
    }
    this.dots.clear();
    for (const j of this.joints) {
      const dot = mark(this.square, { map: this.ring });
      dot.position.set(jointX(site, j), jointY(j), FRAME_Z + 0.08);
      dot.renderOrder = 2;
      this.dots.set(j, dot);
      this.marks.add(dot);
    }
    this.forget();
    this.choose(null);
    this.hover = null;
    for (const p of this.puffs.splice(0)) p.s.removeFromParent();
    this.setBuild(bars, gear);
    sfx.rumble(0);
    this.setStatus('build', null);
    this.resize();
  }

  /** The player's building, standing still and ready to be changed. */
  setBuild(bars: Bar[], gear: Gear) {
    this.bars = bars;
    this.gear = gear;
    this.rebuild();
  }

  private rebuild() {
    this.house?.dispose();
    const on = {
      snap: (_: unknown, at: Vec) => {
        sfx.snap();
        this.shakeAmp = Math.max(this.shakeAmp, 0.012);
        this.dust(at, 2, 0.12);
      },
      buckle: () => sfx.creak(1),
      thud: (at: Vec, hard: number, wide: number) => {
        sfx.thud(hard);
        this.shakeAmp = Math.max(this.shakeAmp, Math.min(0.05, 0.016 * hard));
        for (let i = 0; i < 7; i++) this.dust([at[0] + (i / 6 - 0.5) * wide * (i % 2 ? 1 : 0.9), at[1] - 0.03, (i % 2 ? 1 : -1) * 0.5], 1, 0.3 + 0.12 * hard);
      },
      crack: (_: unknown, at: Vec) => this.dust(at, 6, 0.35),
    };
    this.house = new House(RAPIER, this.site, this.bars, on, this.gear, this.shake);
    for (const m of this.sticks) m.visible = false;
    this.creaks.clear();
    this.pace = 1;
  }

  /** Clears what the last run left on the bars. */
  forget() {
    this.worst.clear();
    this.firstKey = null;
  }

  start(shake: Shake) {
    if (this.statusNow !== 'build') return;
    this.shake = shake;
    sfx.unlock();
    this.choose(null);
    this.rebuild();
    this.level = -1;
    this.setStatus('shaking', null);
    this.look('run');
  }

  /** Back to building, with the house as it was before the run. */
  stop() {
    if (this.statusNow === 'build') return;
    if (this.house.t > 1) this.learn();
    sfx.rumble(0);
    this.rebuild();
    this.setStatus('build', null);
    this.look('build');
  }

  private learn() {
    this.worst.clear();
    for (const e of this.house.beams) {
      const k = keyOf(this.house.bars[e.bar]);
      this.worst.set(k, Math.max(this.worst.get(k) ?? 0, e.worst));
    }
    this.firstKey = this.house.first === null ? null : keyOf(this.house.bars[this.house.first]);
  }

  private setStatus(s: Status, v: Verdict | null) {
    this.statusNow = s;
    this.controls.enabled = s !== 'build';
    this.canvas.classList.toggle('is-build', s === 'build');
    this.hooks.status(s, v);
  }

  // ----- Building -----

  /** A point on the canvas, as a place on the front of the house. */
  private at(e: { clientX: number; clientY: number }): { x: number; y: number } | null {
    const r = this.canvas.getBoundingClientRect();
    const ray = new THREE.Raycaster();
    ray.setFromCamera(new THREE.Vector2(((e.clientX - r.left) / r.width) * 2 - 1, 1 - ((e.clientY - r.top) / r.height) * 2), this.camera);
    const hit = ray.ray.intersectPlane(new THREE.Plane(new THREE.Vector3(0, 0, 1), -FRAME_Z * this.fit.S), new THREE.Vector3());
    return hit && { x: hit.x / this.fit.S, y: hit.y / this.fit.S };
  }

  private jointNear(p: { x: number; y: number }, within = this.fit.S < 0.4 ? 0.36 : 0.3): Joint | null {
    let best: Joint | null = null;
    let d = within;
    for (const j of this.joints) {
      const k = Math.hypot(p.x - jointX(this.site, j), p.y - jointY(j));
      if (k < d) [best, d] = [j, k];
    }
    return best;
  }

  private barNear(p: { x: number; y: number }): Bar | null {
    let best: Bar | null = null;
    let d = 0.17;
    for (const m of this.bars) {
      const [ax, ay, bx, by] = [jointX(this.site, m.a), jointY(m.a), jointX(this.site, m.b), jointY(m.b)];
      const L2 = lengthOf(m) ** 2;
      const t = Math.max(0, Math.min(1, ((p.x - ax) * (bx - ax) + (p.y - ay) * (by - ay)) / L2));
      const k = Math.hypot(p.x - ax - t * (bx - ax), p.y - ay - t * (by - ay));
      if (k < d) [best, d] = [m, k];
    }
    return best;
  }

  private choose(j: Joint | null) {
    this.picked = j;
    this.ghost.visible = false;
    this.hooks.pick(j);
  }

  private join(j: Joint) {
    if (this.picked === null) return;
    const m = bar(this.picked, j);
    this.choose(null);
    if (blocked(this.site, m)) {
      sfx.no();
      // Out of reach: start from the joint that was tapped instead.
      if (m.a !== m.b) this.choose(j);
      return;
    }
    if (this.bars.some((b) => keyOf(b) === keyOf(m))) this.hooks.remove(m);
    else this.hooks.place(m);
  }

  private onTouch = (e: TouchEvent) => {
    if (this.statusNow !== 'build' || e.touches.length !== 1) return;
    const p = this.at(e.touches[0]);
    if (p && this.jointNear(p) !== null) e.preventDefault();
  };

  private onDown = (e: PointerEvent) => {
    sfx.unlock();
    if (this.statusNow !== 'build' || !e.isPrimary) return;
    const p = this.at(e);
    const j = p && this.jointNear(p);
    this.downAt = { x: e.clientX, y: e.clientY, joint: j };
    this.drag = false;
    if (j !== null) this.canvas.setPointerCapture(e.pointerId);
  };

  private onMove = (e: PointerEvent) => {
    if (this.statusNow !== 'build') return;
    const p = this.at(e);
    if (!p) return;
    const down = this.downAt;
    if (down && down.joint !== null && !this.drag && Math.hypot(e.clientX - down.x, e.clientY - down.y) > 9) {
      this.drag = true;
      if (this.picked !== down.joint) this.choose(down.joint);
    }
    this.hover = this.drag ? this.jointNear(p, 0.42) : this.jointNear(p);
    const over = this.hover !== null || (!this.drag && this.barNear(p) !== null);
    this.canvas.style.cursor = over ? 'pointer' : 'default';
    if (this.picked === null || (!this.drag && e.pointerType !== 'mouse')) return;
    const ok = this.hover !== null && !blocked(this.site, bar(this.picked, this.hover));
    const [ax, ay] = [jointX(this.site, this.picked), jointY(this.picked)];
    const [bx, by] = ok ? [jointX(this.site, this.hover!), jointY(this.hover!)] : [p.x, p.y];
    this.ghost.visible = true;
    this.ghost.position.set((ax + bx) / 2, (ay + by) / 2, FRAME_Z + 0.07);
    this.ghost.rotation.z = Math.atan2(by - ay, bx - ax);
    this.ghost.scale.x = Math.hypot(bx - ax, by - ay) || 0.001;
    this.ghost.material.opacity = ok ? 0.85 : 0.3;
  };

  private onUp = (e: PointerEvent) => {
    const down = this.downAt;
    this.downAt = null;
    if (this.statusNow !== 'build' || !down) return;
    const p = this.at(e);
    if (!p) return;
    if (this.drag) {
      this.drag = false;
      const j = this.jointNear(p, 0.42);
      if (j === null || j === this.picked) return this.choose(null);
      const ok = this.picked !== null && !blocked(this.site, bar(this.picked, j));
      this.join(j);
      if (!ok) this.choose(null);
      return;
    }
    if (Math.hypot(e.clientX - down.x, e.clientY - down.y) > 9) return;
    if (down.joint !== null) {
      if (this.picked === null) {
        sfx.tick();
        this.choose(down.joint);
      } else this.join(down.joint);
      return;
    }
    const m = this.barNear(p);
    if (this.picked !== null) this.choose(null);
    else if (m) this.hooks.remove(m);
  };

  private onCancel = () => {
    this.downAt = null;
    this.drag = false;
    this.choose(null);
  };

  // ----- Camera -----

  private distance(view: keyof typeof VIEW) {
    // Wide enough for the outer joints (the table may run out of the picture), tall enough for what is on the roof.
    const half = Math.tan(((this.camera.fov / 2) * Math.PI) / 180);
    const { S, tall } = this.fit;
    const across = half * (this.camera.aspect || 1);
    const wide = (this.fit.wide - (view === 'build' ? 0 : 0.14)) * S;
    // During a run the near end of the widest plate stays in view too, also when the table swings that way.
    const reach = view === 'build' ? 0 : (Math.max(...this.site.decks.map((d) => Math.abs(deckX(this.site, d)) + deckW(d) / 2)) + 0.25) * S;
    const near = (reach * Math.cos(VIEW[view][0])) / across + reach * Math.sin(VIEW[view][0]);
    return Math.min(7.2, Math.max((tall * S) / half + FRAME_Z * S, wide / across + FRAME_Z * S, near));
  }

  private look(view: keyof typeof VIEW) {
    const [theta, phi] = VIEW[view];
    this.controls.target.copy(this.fit.look);
    const from = new THREE.Spherical().setFromVector3(this.camera.position.clone().sub(this.fit.look));
    this.swing = { from, to: new THREE.Spherical(this.distance(view), phi, theta), t: 0 };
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
    const view = this.statusNow === 'build' ? 'build' : 'run';
    const [theta, phi] = VIEW[view];
    this.controls.maxDistance = STUDIO.side - STUDIO.cove;
    this.controls.target.copy(this.fit.look);
    this.camera.position.setFromSpherical(new THREE.Spherical(this.distance(view), phi, theta)).add(this.fit.look);
    this.controls.enabled = this.statusNow !== 'build';
    this.controls.update();
  }

  private onHide = () => sfx.sleep(document.hidden || !this.visible);

  private onLost = (e: Event) => {
    e.preventDefault();
    this.dispose();
    this.hooks.lost();
  };

  // ----- Every frame -----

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

  step(dt: number) {
    this.t += dt;
    const sink = this.gear.pads ? PADS.h : 0;
    this.sunk = this.statusNow === 'build' ? this.sunk + (sink - this.sunk) * (1 - Math.exp(-dt * 12)) : sink;
    if (this.statusNow === 'build') return;
    const h = this.house;
    // The moment it starts to come down plays slowly.
    const since = h.fellAt === null ? -1 : h.t - h.fellAt;
    const want = since >= 0 && since < 0.75 ? 0.3 : 1;
    this.pace += (want - this.pace) * (1 - Math.exp(-dt * (want < 1 ? 16 : 5)));
    h.advance(dt * this.pace);
    for (const e of h.beams) {
      if (e.broken || e.load < 0.8) continue;
      if (this.t - (this.creaks.get(e.bar) ?? -9) < 0.8) continue;
      this.creaks.set(e.bar, this.t);
      sfx.creak(e.load - 0.3);
    }
    if (this.statusNow !== 'shaking') {
      sfx.rumble(0);
      return;
    }
    const push = h.fellAt === null ? pushAt(h.t) : pushAt(h.fellAt) * Math.max(0, 1 - (h.t - h.fellAt) / 1.8);
    // The slow one is heard in every swing, the fast one rattles on.
    const fast = this.shake === 'fast';
    sfx.rumble((push / PUSH['7']) * (fast ? 1 : 0.45 + 0.55 * Math.min(1, Math.abs(h.table.v[0]) / 0.7)), fast);
    if (h.fellAt === null) this.shakeAmp = Math.max(this.shakeAmp, push * (fast ? 0.006 : 0.0015));
    const level = levelAt(h.fellAt ?? h.t);
    if (level !== this.level) this.hooks.level((this.level = level));
    if (h.over) {
      const v = h.verdict;
      this.learn();
      if (!v.fell) sfx.win();
      this.setStatus('done', v);
    }
  }

  private dust(at: Vec, n: number, size: number) {
    for (let i = 0; i < n; i++) {
      const old = this.puffs.length >= 70 ? this.puffs.shift()! : null;
      const s = old?.s ?? new THREE.Sprite(new THREE.SpriteMaterial({ map: this.dustTex, color: 0xb9ae9c, transparent: true, depthWrite: false, opacity: 0 }));
      s.userData.noAO = true;
      s.position.set(at[0] + (Math.random() - 0.5) * 0.3, at[1], at[2] + (Math.random() - 0.5) * 0.2);
      const out = at[2] >= 0 ? 1 : -1;
      this.puffs.push({ s, v: new THREE.Vector3((Math.random() - 0.5) * 1.6, 0.15 + Math.random() * 0.5, out * (0.2 + Math.random() * 0.9)), age: 0, life: 1.1 + Math.random() * 1.3, size });
      this.root.add(s);
    }
  }

  private drawDust(dt: number) {
    this.puffs = this.puffs.filter((p) => {
      p.age += dt;
      const k = p.age / p.life;
      if (k >= 1) {
        p.s.removeFromParent();
        p.s.material.dispose();
        return false;
      }
      p.v.multiplyScalar(Math.exp(-dt * 2.4));
      p.s.position.addScaledVector(p.v, dt);
      p.s.scale.setScalar(p.size * (1 + k * 3.2));
      p.s.material.opacity = 0.34 * Math.min(1, k * 12) * (1 - k) ** 1.6;
      return true;
    });
  }

  private sync() {
    const h = this.house;
    const build = this.statusNow === 'build';
    this.table.set(h.table.p[0]);
    this.table.still.position.y = this.table.moving.position.y = -this.sunk;
    this.cyc.mesh.position.y = (GROUND - this.sunk) * this.fit.S;
    this.pads.group.visible = this.sunk > 0.07;
    if (this.pads.group.visible) this.pads.set(h.base?.p[0] ?? 0, h.table.p[0], this.sunk);
    this.ball.ball.visible = this.ball.ropes.visible = h.ball !== null;
    if (h.ball) {
      const at: Vec = [h.ball.x, h.ball.y, h.ball.from[2]];
      this.ball.ball.position.set(...at);
      this.ball.ball.rotation.set(0, 0, 0);
      this.ball.hang(h.ball.from, at);
    }

    const q = new THREE.Quaternion();
    const off = new THREE.Vector3();
    for (const a of h.slabs) {
      const parts = this.slabs[a.id];
      const w = deckW(this.site.decks[a.id]) / parts.length;
      q.set(...a.q);
      parts.forEach((m, b) => {
        if (a.bay >= 0 && a.bay !== b) return;
        off.set(a.bay >= 0 ? 0 : (b - (parts.length - 1) / 2) * w, 0, 0).applyQuaternion(q);
        m.position.set(a.p[0] + off.x, a.p[1] + off.y, a.p[2] + off.z);
        m.quaternion.copy(q);
      });
    }

    let stick = 0;
    for (const l of h.loose) {
      const m = l.kind === 'thing' ? this.things[l.from] : l.kind === 'top' ? this.tops[l.from] : l.kind === 'ball' ? this.ball.ball : this.stickAt(stick++);
      m.visible = !l.crushed;
      if (l.crushed) continue;
      const p = l.rb.translation();
      m.position.set(p.x, p.y, p.z);
      m.quaternion.copy(l.rb.rotation() as THREE.Quaternion);
      if (l.kind === 'stick') m.scale.set(...l.size);
    }
    for (; stick < this.sticks.length; stick++) this.sticks[stick].visible = false;

    this.barMesh.begin();
    for (const e of h.beams) {
      if (e.broken) continue;
      let c: THREE.Color;
      const key = keyOf(h.bars[e.bar]);
      const worst = this.worst.get(key);
      if (!build) c = heat(e.load);
      else if (worst === undefined) c = STEEL;
      else if (key === this.firstKey) c = tmp.copy(GONE).lerp(STEEL, 0.35 + 0.35 * Math.sin(this.t * 6));
      else c = heat(worst);
      // Pinned bars stay straight unless they buckle; columns bend with the floors they hold.
      const pinned = e.kind !== 'column';
      const L = Math.hypot(e.pb[0] - e.pa[0], e.pb[1] - e.pa[1], e.pb[2] - e.pa[2]) || 1;
      const chord: Vec = [(e.pb[0] - e.pa[0]) / L, (e.pb[1] - e.pa[1]) / L, (e.pb[2] - e.pa[2]) / L];
      // Crossing bars pass each other instead of running through one another.
      const lift = pinned ? 0.045 * e.side * (colOf(h.bars[e.bar].a) < colOf(h.bars[e.bar].b) ? 1 : 2) : 0;
      const a: Vec = [e.pa[0], e.pa[1], e.pa[2] + lift];
      const b: Vec = [e.pb[0], e.pb[1], e.pb[2] + lift];
      this.barMesh.add(a, b, pinned ? chord : e.da, pinned ? chord : e.db, e.bow * (e.bar % 2 ? 1 : -1), c, pinned ? BAR_W * 0.78 : BAR_W);
    }
    this.barMesh.end();
    this.drawPlates();
    this.drawDots();
  }

  private stickAt(i: number): THREE.Mesh {
    while (this.sticks.length <= i) {
      const m = new THREE.Mesh(this.stickGeo, this.stickMat);
      m.castShadow = m.receiveShadow = true;
      this.sticks.push(m);
      this.root.add(m);
    }
    return this.sticks[i];
  }

  private drawPlates() {
    const h = this.house;
    const m = new THREE.Matrix4();
    const q = new THREE.Quaternion();
    const one = new THREE.Vector3(1, 1, 1);
    const v = new THREE.Vector3();
    let n = 0;
    for (const j of this.joints) {
      const ground = onGround(this.site, j);
      const floor = h.base ?? h.table;
      const id = ground ? -1 : deckAt(this.site, j);
      // Where the joint sits on its plate, and on which piece once that has broken.
      let x = jointX(this.site, j);
      let a = ground ? floor : h.hubs.get(j);
      if (id >= 0) {
        const deck = this.site.decks[id];
        const count = piecesOf(deck);
        const w = deckW(deck) / count;
        x -= deckX(this.site, deck);
        const piece = Math.min(count - 1, Math.floor(x / w + count / 2));
        a = h.slabs.find((s) => s.id === id && (s.bay < 0 || s.bay === piece));
        if (a && a.bay >= 0) x -= (piece - (count - 1) / 2) * w;
      }
      if (!a) continue;
      q.set(...a.q);
      for (const side of [1, -1]) {
        if (a.kind === 'hub') v.set(0, 0, FRAME_Z * side);
        else v.set(x, ground ? jointY(j) + 0.02 : SLAB.h / 2, (FRAME_Z - 0.03) * side);
        v.applyQuaternion(q);
        m.compose(v.add(off3.set(...a.p)), q, one);
        this.plates.setMatrixAt(n++, m);
      }
    }
    this.plates.count = n;
    this.plates.instanceMatrix.needsUpdate = true;
  }

  private drawDots() {
    const build = this.statusNow === 'build';
    const targets = this.picked === null ? null : new Set(reach(this.site, this.picked));
    const under = (c: number) => this.site.decks.some((d) => c >= d.from && c <= d.to);
    this.dots.forEach((d, j) => {
      const mat = d.material;
      d.visible = build;
      if (!build) return;
      const on = j === this.picked;
      const can = targets?.has(j) ?? false;
      const outside = onGround(this.site, j) ? !under(colOf(j)) : deckAt(this.site, j) < 0;
      mat.color.set(on ? 0xffc21a : can ? 0x35bdff : 0xffffff);
      mat.opacity = on || can ? 1 : targets ? 0.12 : outside ? 0.4 : 0.8;
      const s = on ? 1.35 : can ? 1.12 + 0.1 * Math.sin(this.t * 5) : 1;
      d.scale.setScalar(j === this.hover && (can || !targets) ? s * 1.25 : s);
    });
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
      w.t = Math.min(1, w.t + dt / 0.9);
      const k = w.t * w.t * (3 - 2 * w.t);
      const at = (a: number, b: number) => a + (b - a) * k;
      this.camera.position.setFromSpherical(new THREE.Spherical(at(w.from.radius, w.to.radius), at(w.from.phi, w.to.phi), at(w.from.theta, w.to.theta))).add(this.fit.look);
      this.camera.lookAt(this.fit.look);
      if (w.t >= 1) this.swing = null;
    } else {
      // Once it is coming down, follow it: to the side it falls to, and down to what is left of it.
      const h = this.house;
      const fell = this.statusNow !== 'build' && h.fellAt !== null && h.t > h.fellAt + 0.55;
      const side = fell ? h.slabs.reduce((sum, a) => sum + a.p[0], 0) / h.slabs.length : 0;
      const k = 1 - Math.exp(-dt * 1.8);
      const to = move3.set(Math.max(-1.6, Math.min(1.6, side * 0.7)) * this.fit.S, fell ? this.fit.down : this.fit.look.y, 0);
      to.sub(this.controls.target).setZ(0).multiplyScalar(k);
      this.controls.target.add(to);
      this.camera.position.add(to);
      this.controls.update();
    }
    this.sync();
    this.drawDust(dt);
    const dx = (rand() - 0.5) * this.shakeAmp;
    const dy = (rand() - 0.5) * this.shakeAmp;
    this.camera.position.x += dx;
    this.camera.position.y += dy;
    this.post.render();
    if (this.statusNow === 'build') {
      this.renderer.autoClear = false;
      this.renderer.setRenderTarget(null);
      this.renderer.render(this.overlay, this.camera);
      this.renderer.autoClear = true;
    }
    this.camera.position.x -= dx;
    this.camera.position.y -= dy;
    this.shakeAmp *= Math.exp(-dt * 8);
  }

  dispose() {
    if (this.disposed) return;
    this.disposed = true;
    cancelAnimationFrame(this.raf);
    sfx.rumble(0);
    for (const o of this.observers) o.disconnect();
    document.removeEventListener('visibilitychange', this.onHide);
    this.controls.dispose();
    this.house.dispose();
    this.envTex.dispose();
    this.post.dispose();
    this.cyc.pbr.dispose();
    this.renderer.dispose();
  }
}

const mark = (geo: THREE.BufferGeometry, o: THREE.MeshBasicMaterialParameters) => new THREE.Mesh(geo, new THREE.MeshBasicMaterial({ transparent: true, depthTest: false, toneMapped: false, ...o }));

/** A soft-edged ring with a dark rim, so it shows on light and dark. */
function ringTexture(): THREE.CanvasTexture {
  const c = Object.assign(document.createElement('canvas'), { width: 128, height: 128 });
  const g = c.getContext('2d')!;
  for (const [width, color] of [
    [24, 'rgb(0 0 0 / 0.5)'],
    [14, '#fff'],
  ] as const) {
    g.lineWidth = width;
    g.strokeStyle = color;
    g.beginPath();
    g.arc(64, 64, 38, 0, Math.PI * 2);
    g.stroke();
  }
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = 4;
  return t;
}

const off3 = new THREE.Vector3();
const move3 = new THREE.Vector3();
const rand = mulberry32(5);
