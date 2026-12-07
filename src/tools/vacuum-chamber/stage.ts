// The 3D stage: the vacuum chamber and what is in it. Loaded on demand with three.js, so none of it is downloaded until
// the page has settled. The page owns the buttons; this module runs the air and reports through the hooks.
import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { mulberry32 } from '../../lib/studio3d/shapes';
import { Post, STUDIO, cyclorama, isHighEnd, studioEnvironment, studioLights } from '../../lib/studio3d/studio';
import { FLOOR_Y, JAR, buildChamber, type Rig } from './chamber';
import { CHAMBER_ITEMS, P0, P_DONE, clamp, loudness, pressureAt, pump, smoothstep, vent, type ItemId } from './logic';
import { MAKERS } from './props';
import type { Prop, Reading } from './props/parts';
import * as sfx from './sfx';

export type View = 'front' | 'side' | 'top';
/** Camera angles for the view buttons: [around from the front, down from straight above], in radians. */
const VIEWS: Record<View, [number, number]> = { front: [0, 1.47], side: [0.85, 1.36], top: [0.25, 0.72] };

/** ready: full of air. pumping / paused: on the way down. vacuum: as far as it goes. venting: air coming back. */
export type Status = 'ready' | 'pumping' | 'paused' | 'vacuum' | 'venting' | 'done';

export interface StageHooks {
  status(s: Status): void;
  /** After every step: the pressure, each thing's reading, and the biggest each has been. */
  air(kPa: number, readings: Reading[], peaks: number[]): void;
  /** Right after each frame is drawn, while the canvas still holds it. */
  frame?(): void;
  lost(): void;
}

/** How big things are drawn: one alone in the jar, or two side by side. */
const SOLO = 1.28;
const PAIR = { scale: 0.96, x: 0.475 };
/** Small things are drawn a bit larger, so each fills the jar about as well. */
const SIZE: Partial<Record<ItemId, number>> = {
  water: 1.35,
  balloon: 1.25,
  egg: 1.2,
  coffee: 1.35,
  chips: 1.2,
  slime: 1.2,
  juice: 1.2,
  drone: 1.45,
  foam: 1.2,
  pie: 1.2,
  cola: 1.25,
  candle: 1.15,
  wrap: 1.1,
  sucker: 1.05,
  clock: 1.3,
  diamond: 1.1,
};

export class Stage {
  private renderer: THREE.WebGLRenderer;
  private scene = new THREE.Scene();
  // A longer lens (narrower field of view) flattens perspective like a product photo.
  private camera = new THREE.PerspectiveCamera(26, 1, 0.05, 60);
  private controls: OrbitControls;
  private rig: Rig;
  private post: Post;
  private cyc: ReturnType<typeof cyclorama>;
  private envTex: THREE.Texture;
  private high = isHighEnd();
  private props: Prop[] = [];
  private lineup: ItemId[] = [];
  private round = 0;
  private peaks: number[] = [];
  private kPa = P0;
  private stopAt = 0;
  private statusNow: Status = 'ready';
  private settle = 0;
  private valve = 0;
  private t = 0;
  private speed = 1;
  private slow = false;
  private shakeAmp = 0;
  private visible = true;
  private raf = 0;
  private last = 0;
  private slowFrames = 0;
  private ratio = Math.min(window.devicePixelRatio || 1, this.high ? 2 : 1.5);
  private observers: (ResizeObserver | IntersectionObserver)[];
  private view: View = 'front';
  private swing: { from: THREE.Spherical; to: THREE.Spherical; t: number } | null = null;
  private target = new THREE.Vector3(0, 0.6, 0);
  private disposed = false;

  constructor(
    private host: HTMLElement,
    private canvas: HTMLCanvasElement,
    private hooks: StageHooks,
    ids: ItemId[],
  ) {
    // Antialiasing comes from the multisampled render target in the post chain, not the canvas.
    this.renderer = new THREE.WebGLRenderer({ canvas, antialias: false, powerPreference: 'high-performance' });
    this.renderer.toneMapping = THREE.AgXToneMapping;
    this.renderer.toneMappingExposure = 1.2;
    this.renderer.shadowMap.enabled = true;
    this.renderer.shadowMap.type = THREE.PCFShadowMap;
    this.envTex = studioEnvironment(this.renderer);
    this.scene.environment = this.envTex;
    this.scene.environmentIntensity = 0.9;
    this.scene.background = new THREE.Color(0x0c0d0f);
    studioLights(this.scene, this.high);
    this.cyc = cyclorama(FLOOR_Y);
    this.rig = buildChamber();
    this.scene.add(this.cyc.mesh, this.rig.group);
    this.post = new Post(this.renderer, this.scene, this.camera, this.high);

    this.controls = new OrbitControls(this.camera, canvas);
    Object.assign(this.controls, { enablePan: false, enableDamping: true, minDistance: 3, minPolarAngle: 0.35, maxPolarAngle: 1.6, minAzimuthAngle: -1.2, maxAzimuthAngle: 1.2 });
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

  /** Puts fresh copies in the jar, full of air. `round` counts restarts, so each set behaves a little differently. */
  setLineup(ids: ItemId[], round = 0) {
    for (const p of this.props) {
      p.root.removeFromParent();
      p.dispose();
    }
    sfx.quiet();
    this.lineup = ids;
    this.round = round;
    this.kPa = P0;
    this.valve = 0;
    this.peaks = ids.map(() => 1);
    const pair = ids.length > 1;
    this.props = ids.map((id, i) => {
      const scale = (pair ? PAIR.scale : SOLO) * (SIZE[id] ?? 1);
      const x = pair ? (i ? PAIR.x : -PAIR.x) : 0;
      const prop = MAKERS[id]({
        high: this.high,
        rand: mulberry32(4001 + round * 7919 + CHAMBER_ITEMS.indexOf(id) * 131 + i * 17),
        shake: (a) => (this.shakeAmp = Math.max(this.shakeAmp, a)),
        jar: { x: -x / scale, r: JAR.r / scale, h: JAR.h / scale },
      });
      prop.root.scale.setScalar(scale);
      prop.root.position.x = x;
      this.scene.add(prop.root);
      prop.update(0, P0);
      prop.draw?.();
      return prop;
    });
    this.post.warm(this.scene, this.camera);
    this.report();
    this.setStatus('ready');
  }

  reset() {
    this.setLineup(this.lineup, this.round + 1);
  }

  /** The main button: pump, pause, let the air back in, start over. */
  toggle() {
    sfx.unlock();
    const s = this.statusNow;
    if (s === 'ready' || s === 'paused') this.setStatus('pumping');
    else if (s === 'pumping') this.setStatus('paused');
    else if (s === 'vacuum') this.setStatus('venting');
    else if (s === 'done') this.reset();
  }

  setSpeed(x: number) {
    this.speed = x;
  }

  setSlowMotion(on: boolean) {
    this.slow = on;
  }

  /** Height (m) whose air pressure the pump stops at; 0 for as far as it goes. */
  setStop(m: number) {
    this.stopAt = m;
  }

  setView(view: View) {
    this.view = view;
    const [theta, phi] = VIEWS[view];
    const from = new THREE.Spherical().setFromVector3(this.camera.position.clone().sub(this.target));
    this.swing = { from, to: new THREE.Spherical(this.distance(), phi, theta), t: 0 };
  }

  private setStatus(s: Status) {
    if (s === this.statusNow) return;
    this.statusNow = s;
    if (s !== 'pumping') sfx.pump(false);
    if (s === 'vacuum') for (const p of this.props) p.finish?.();
    for (const p of this.props) if (p.bell) p.bell.on = s !== 'ready' && s !== 'done';
    this.hooks.status(s);
  }

  /** Far enough back to fit the jar, its base and the knob: further on a narrow screen. */
  private distance() {
    return Math.min(8, 6.25 / Math.min(1, (this.camera.aspect || 1) * 1.02));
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
    const [theta, phi] = VIEWS[this.view];
    const dist = this.distance();
    this.controls.target.copy(this.target);
    // Never back out past the studio walls.
    this.controls.maxDistance = Math.min(STUDIO.side - STUDIO.cove - 0.6, Math.max(6.5, dist * 1.2));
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

  /** Moves the air and everything in it on by `dt` seconds. */
  step(dt: number) {
    const s = this.statusNow;
    const sim = dt * (this.slow ? 0.25 : 1) * (s === 'pumping' ? this.speed : 1);
    this.t += dt;
    // Small steps, so a slow frame cannot skip a burst or throw pieces through the glass.
    for (let left = sim; left > 1e-6; left -= 1 / 60) this.tick(Math.min(left, 1 / 60));
    for (const p of this.props) p.draw?.();
    this.valve += ((this.statusNow === 'venting' ? 1 : 0) - this.valve) * (1 - Math.exp(-dt * 9));
    this.rig.set(this.kPa, this.valve, this.statusNow === 'pumping', this.t);
    // Sound follows the air.
    if (this.statusNow === 'pumping') sfx.pump(true, this.kPa / P0, this.props.some((p) => p.bell));
    sfx.hiss(this.statusNow === 'venting' ? clamp(1 - this.kPa / P0) : 0);
    sfx.bubbles(Math.max(0, ...this.props.map((p) => p.boiling ?? 0)));
    if (this.props.some((p) => p.bell?.on)) sfx.ring(loudness(this.kPa));
    const running = this.statusNow !== 'ready' && this.statusNow !== 'done';
    sfx.buzz(running ? Math.max(0, ...this.props.map((p) => p.motor ?? 0)) : 0, loudness(this.kPa));
    this.report();
  }

  private tick(dt: number) {
    if (this.statusNow === 'pumping') {
      const stop = this.stopAt ? pressureAt(this.stopAt) : P_DONE;
      this.kPa = pump(this.kPa, dt, Math.max(0, ...this.props.map((p) => p.vapour?.() ?? 0)));
      if (this.kPa <= stop) {
        if (this.stopAt) this.kPa = stop;
        this.setStatus('vacuum');
      }
    } else if (this.statusNow === 'venting') {
      const full = this.kPa >= P0;
      this.kPa = vent(this.kPa, dt);
      // A moment to see what is left before saying it is over.
      this.settle = full ? this.settle + dt : 0;
      if (this.settle > 0.7) this.setStatus('done');
    }
    this.props.forEach((p, i) => {
      p.update(dt, this.kPa);
      this.peaks[i] = Math.max(this.peaks[i], p.size());
    });
  }

  private report() {
    this.hooks.air(this.kPa, this.props.map((p) => p.reading()), this.peaks);
  }

  /** Whether each thing did what it is known for, in lineup order. */
  happened(): boolean[] {
    return this.props.map((p) => p.happened());
  }

  private draw(dt: number) {
    // Twenty slow frames in a row (under ~30 fps): switch off ambient occlusion; forty more: draw fewer pixels.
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
      this.camera.position.setFromSpherical(new THREE.Spherical(at(w.from.radius, w.to.radius), at(w.from.phi, w.to.phi), at(w.from.theta, w.to.theta))).add(this.target);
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

  /** A picture of the jar as it is now, from the front and close up. Draws one extra frame. */
  snap(): HTMLCanvasElement {
    const pos = this.camera.position.clone();
    const quat = this.camera.quaternion.clone();
    const dist = 5 / Math.min(1, this.camera.aspect);
    const target = new THREE.Vector3(0, 0.52, 0);
    this.camera.position.setFromSpherical(new THREE.Spherical(dist, 1.46, 0.1)).add(target);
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
    return this.props.map((p) => {
      v.set(p.root.position.x, p.top() * p.root.scale.y, 0).project(this.camera);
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
    for (const p of this.props) p.dispose();
    this.controls.dispose();
    this.rig.dispose();
    this.envTex.dispose();
    this.post.dispose();
    this.cyc.pbr.dispose();
    this.renderer.dispose();
  }
}
