// The 3D stage: a foil booster pack you tear open by swiping across its top, cards that slide out of the opening,
// and a flip reveal with tier effects. Loaded on demand (three.js is only downloaded on this page). The page owns the
// draw, the collection and the buttons; this module only animates and reports what the player did.
import * as THREE from 'three';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import {
  CARD,
  PACK,
  drawCardBack,
  drawCardFace,
  drawHoloPattern,
  drawGlow,
  drawPackBack,
  drawPackBump,
  drawPackFront,
  drawRays,
  drawShadow,
  drawBackdrop,
  type FaceText,
  type PackTheme,
  type PackText,
} from './art';
import { gridLayout, type Tier } from './logic';
import * as sfx from './sfx';

export type Phase = 'sealed' | 'tearing' | 'opening' | 'closed' | 'shown';
/** How a pack was opened: swiped on the pack or along the tear line, or the button under the stage. */
export type OpenMethod = 'swipe' | 'button';
export type HintKind = 'tear' | 'flip' | 'flipAll' | 'zoom' | 'open';

/** A card to show: either a YouTuber face drawn here, or a ready-made face (art: picture and material map) with its size tier. */
export interface Drawn {
  id: string;
  face?: FaceText;
  tier?: Tier;
  art?: [HTMLCanvasElement, HTMLCanvasElement];
}

export interface StageHooks {
  /** Called once, when tearing starts: the cards inside this pack. If they come from a server, the torn pack waits for them;
   * when that fails the page sets a new pack. */
  draw(method: OpenMethod): Drawn[] | Promise<Drawn[]>;
  phase(p: Phase): void;
  /** A card has turned face up. */
  turned?(id: string): void;
  /** A face-up card was tapped. */
  tap(id: string): void;
  /** A 10-pull card was zoomed in. */
  zoom(id: string): void;
  /** WebGL stopped working, or the device is too slow for it; the stage has shut itself down. */
  lost(): void;
  /** Which hint to show under the stage; null hides it. */
  hint(kind: HintKind | null): void;
}

const { w: PW, h: PH, crimp: CRIMP, tear: TEAR } = PACK;
const COLS = 96;
const X0 = -PW / 2 - 0.02;
const X1 = PW / 2 + 0.02;
/** Self-light of the card back print. */
const BACK_LIGHT = 0.9;
/** How strong the holo foil is by channel size. */
const HOLO: Record<Tier, number> = { XL: 1, L: 0.75, M: 0.45, S: 0 };
const RARE_COLOR: Record<Tier, number> = {
  S: 0x9ff0c8,
  M: 0x7cc4ff,
  L: 0xb47bff,
  XL: 0xffc93c,
};
const SPARK_COLORS: Record<Tier, number[]> = {
  S: [0xffffff],
  M: [0xffffff, 0x8fd0ff],
  L: [0xffffff, 0xc89bff, 0x8e4dff],
  XL: [0xfff1a0, 0xff9fd6, 0x9fd8ff, 0xb8ffb0, 0xffd54a],
};

const clamp = (v: number, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const smooth = (t: number) => t * t * (3 - 2 * t);
const easeOut = (t: number) => 1 - (1 - t) ** 3;
const easeInOut = (t: number) => (t < 0.5 ? 4 * t * t * t : 1 - (-2 * t + 2) ** 3 / 2);
const easeBack = (t: number) => 1 + 2.4 * (t - 1) ** 3 + 1.4 * (t - 1) ** 2;
const lerp = (a: number, b: number, t: number) => a + (b - a) * t;

/** Phones with little memory or few cores get a lighter stage (no multisampling, lower resolution, fewer sparks). */
function lowEnd() {
  const n = navigator as Navigator & { deviceMemory?: number };
  return (n.deviceMemory ?? 8) <= 2 || (navigator.hardwareConcurrency || 8) <= 2;
}

/** Glows drawn before everything else and without depth: the cards and the pack always cover them cleanly. (A glow
 * sprite that shares depth with a tilted card cuts a hard diagonal edge across it.) */
function under<T extends THREE.Object3D>(o: T, m: THREE.Material): T {
  m.transparent = false;
  m.depthTest = false;
  m.depthWrite = false;
  o.renderOrder = -1;
  return o;
}

function rng(seed: number) {
  let s = seed >>> 0;
  return () => (s = (s * 1_664_525 + 1_013_904_223) >>> 0) / 2 ** 32;
}

/** Half-thickness of the pillow at (x, y): flat at the crimped seals and the side folds, puffy in the middle. */
function bulge(x: number, y: number, b: number): number {
  const u = clamp(x / PW + 0.5);
  const ex = Math.sin(Math.PI * u) ** 0.55;
  const d = Math.min(PH / 2 - CRIMP - y, y + PH / 2 - CRIMP);
  const ey = d <= 0 ? 0 : smooth(Math.min(d / 0.2, 1));
  return 0.0016 + b * ex * ey;
}

interface Piece {
  mesh: THREE.Mesh;
  geo: THREE.BufferGeometry;
  /** x, y, side for every vertex. */
  rest: Float32Array;
  /** The tear line's y under every vertex. */
  jag: Float32Array;
}

function buildPiece(kind: 'body' | 'top', jagCols: Float32Array, mats: THREE.Material[]): Piece {
  const rows = kind === 'body' ? 64 : 8;
  const n = (rows + 1) * (COLS + 1);
  const pos = new Float32Array(n * 2 * 3);
  const uv = new Float32Array(n * 2 * 2);
  const tear = new Float32Array(n * 2 * 2);
  const rest = new Float32Array(n * 2 * 3);
  const jag = new Float32Array(n * 2);
  const index: number[] = [];
  const geo = new THREE.BufferGeometry();
  let v = 0;
  for (const side of [1, -1]) {
    const base = v;
    for (let j = 0; j <= rows; j++)
      for (let i = 0; i <= COLS; i++, v++) {
        const x = -PW / 2 + (i / COLS) * PW;
        const jy = jagCols[i];
        const t = j / rows;
        // Rows bunch up toward the tear line so the curl stays smooth.
        const y = kind === 'body' ? lerp(-PH / 2, jy, 1 - (1 - t) ** 1.4) : lerp(jy, PH / 2, t);
        rest.set([x, y, side], v * 3);
        jag[v] = jy;
        uv.set([side > 0 ? x / PW + 0.5 : 0.5 - x / PW, y / PH + 0.5], v * 2);
        tear.set([x, y - jy], v * 2);
      }
    const start = index.length;
    for (let j = 0; j < rows; j++)
      for (let i = 0; i < COLS; i++) {
        const a = base + j * (COLS + 1) + i,
          b = a + 1,
          c = a + COLS + 1,
          d = c + 1;
        if (side > 0) index.push(a, b, d, a, d, c);
        else index.push(a, d, b, a, c, d);
      }
    geo.addGroup(start, index.length - start, side > 0 ? 0 : 1);
  }
  geo.setIndex(index);
  geo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
  geo.setAttribute('uv', new THREE.BufferAttribute(uv, 2));
  geo.setAttribute('aTear', new THREE.BufferAttribute(tear, 2));
  const mesh = new THREE.Mesh(geo, mats);
  mesh.frustumCulled = false;
  return { mesh, geo, rest, jag };
}

/** Foil with a white torn edge along the tear line (only where it is already torn) and a silver inside. */
function foilMaterial(
  map: THREE.Texture,
  bump: THREE.Texture,
  tearL: { value: number },
  tearR: { value: number },
) {
  const m = new THREE.MeshPhysicalMaterial({
    map,
    normalMap: bump,
    normalScale: new THREE.Vector2(0.55, 0.55),
    metalness: 0.6,
    roughness: 0.3,
    clearcoat: 1,
    clearcoatRoughness: 0.15,
    iridescence: 0.35,
    iridescenceIOR: 1.6,
    iridescenceThicknessRange: [200, 600],
    side: THREE.DoubleSide,
  });
  m.onBeforeCompile = (sh) => {
    sh.uniforms.uTearL = tearL;
    sh.uniforms.uTearR = tearR;
    sh.vertexShader = `attribute vec2 aTear;\nvarying vec2 vTear;\n${sh.vertexShader.replace('#include <uv_vertex>', '#include <uv_vertex>\nvTear = aTear;')}`;
    sh.fragmentShader = `uniform float uTearL;\nuniform float uTearR;\nvarying vec2 vTear;\n${sh.fragmentShader
      .replace(
        '#include <map_fragment>',
        `#include <map_fragment>
        float fib = fract(sin(floor(vTear.x * 700.0) * 12.9898) * 43758.5453);
        float w = 0.0018 + 0.0012 * fib;
        float edge = vTear.x < uTearL || vTear.x > uTearR ? 1.0 - smoothstep(w * 0.6, w, abs(vTear.y)) : 0.0;
        if (!gl_FrontFacing) { diffuseColor.rgb = vec3(0.5, 0.51, 0.55); }
        diffuseColor.rgb = mix(diffuseColor.rgb, vec3(0.86, 0.86, 0.88), edge * 0.85);`,
      )
      .replace('#include <metalnessmap_fragment>', '#include <metalnessmap_fragment>\nmetalnessFactor *= 1.0 - edge;')
      .replace(
        '#include <roughnessmap_fragment>',
        '#include <roughnessmap_fragment>\nroughnessFactor = mix(roughnessFactor, 0.95, edge);',
      )}`;
  };
  return m;
}

function roundRectShape(w: number, h: number, r: number) {
  const s = new THREE.Shape();
  const x = -w / 2,
    y = -h / 2;
  s.moveTo(x + r, y);
  s.lineTo(x + w - r, y);
  s.quadraticCurveTo(x + w, y, x + w, y + r);
  s.lineTo(x + w, y + h - r);
  s.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
  s.lineTo(x + r, y + h);
  s.quadraticCurveTo(x, y + h, x, y + h - r);
  s.lineTo(x, y + r);
  s.quadraticCurveTo(x, y, x + r, y);
  return s;
}

interface CardObj {
  id: string;
  tier: Tier;
  group: THREE.Group;
  backMat: THREE.MeshStandardMaterial;
  glow: THREE.Sprite;
  holo: { uTilt: { value: THREE.Vector2 }; uTime: { value: number } };
  /** Base pose that animations write; idle motion is added on top. */
  pos: THREE.Vector3;
  /** Where the card rests (its grid slot); zooming in returns here. */
  home: THREE.Vector3;
  /** Smoothed lean toward the pointer, -1..1 on each axis. */
  tilt: THREE.Vector2;
  rotY: number;
  scale: number;
  idle: number;
  flipped: boolean;
  flipping: boolean;
  seed: number;
  dispose: () => void;
}

interface Tween {
  t: number;
  dur: number;
  fn: (k: number) => void;
  done: () => void;
}

export class Stage {
  private renderer: THREE.WebGLRenderer;
  private scene = new THREE.Scene();
  private camera = new THREE.PerspectiveCamera(30, 1, 0.1, 50);
  private clock = new THREE.Clock();
  private tweens: Tween[] = [];
  private observers: (ResizeObserver | IntersectionObserver)[] = [];
  private visible = true;
  private pointer = new THREE.Vector2();
  private pointerTarget = new THREE.Vector2();
  /** Whether a pointer is over the stage (a mouse hovering, or a finger down). */
  private pointerOn = false;
  private dt = 0;
  private low = lowEnd();
  /** Frame pacing and the adaptive resolution. */
  private pace = { next: 0, last: 0, sum: 0, count: 0, warm: 0, ratio: 1, min: 1 };
  /** Device tilt from the gyroscope on phones, -1..1 per axis; null when not in use. */
  private motion: THREE.Vector2 | null = null;
  private ndc = new THREE.Vector3();
  private glowColor = new THREE.Color();
  private ndc2 = new THREE.Vector3();
  private view = { y: 0, w: 1.6, h: 2.3 };
  private viewNow = { y: 0, dist: 6 };
  private flash: HTMLDivElement;

  private packRoot = new THREE.Group();
  private topPivot = new THREE.Group();
  private body!: Piece;
  private top!: Piece;
  /** The pack tears from both ends: torn left of tearL and right of tearR; it opens when they meet. */
  private tearL = { value: X0 };
  private tearR = { value: X1 };
  /** The end the last swipe tore: 1 the left end (swiping right), -1 the right end. */
  private tearDir = 1;
  /** Where the current swipe wants that end's tear front; the frame loop moves the front there quickly, so the tear
   * catches up to the finger and then stays under it. */
  private tearGoal: { dir: number; x: number } | null = null;
  private bodyMats: THREE.MeshPhysicalMaterial[] = [];
  private topMats: THREE.MeshPhysicalMaterial[] = [];
  private bumpFront = new THREE.CanvasTexture(drawPackBump(false));
  private bumpBack = new THREE.CanvasTexture(drawPackBump(true));
  private packTex: THREE.Texture[] = [];
  private thickness = 0.07;
  private open = 0;
  private flying: { v: THREE.Vector3; w: THREE.Vector3; life: number } | null = null;
  private dropT = 1;

  private cards: CardObj[] = [];
  /** The previous pack's cards while they shrink away. */
  private leaving: CardObj[] = [];
  private cardGeo = this.makeCardGeometry();
  private edgeMats = {
    hidden: new THREE.MeshBasicMaterial({ visible: false }),
    edgeMat: new THREE.MeshStandardMaterial({
      color: 0xe9ebf0,
      roughness: 0.6,
    }),
  };
  private backTex: THREE.CanvasTexture;
  private patternTex: THREE.CanvasTexture;
  private glowTex: THREE.CanvasTexture;
  private leak: THREE.Sprite;
  private rays: THREE.Mesh<THREE.PlaneGeometry, THREE.MeshBasicMaterial>;
  private shadow: THREE.Mesh<THREE.PlaneGeometry, THREE.MeshBasicMaterial>;
  private key: THREE.PointLight;
  private sparks: {
    points: THREE.Points;
    pos: Float32Array;
    col: Float32Array;
    vel: Float32Array;
    life: Float32Array;
    base: Float32Array;
    next: number;
  };

  phase: Phase = 'sealed';
  private focused: CardObj | null = null;
  private zooming = false;
  /** Darkens the other cards while one is zoomed in. */
  private dim = new THREE.Mesh(
    new THREE.PlaneGeometry(40, 40),
    new THREE.MeshBasicMaterial({ color: 0x05040c, transparent: true, opacity: 0, depthWrite: false }),
  );
  private best: Tier = 'S';
  private drag: {
    id: number;
    x: number;
    y: number;
    lastX: number;
    lastY: number;
    moved: number;
    tearing: boolean;
    /** Which end this swipe tears (see setTear). */
    dir: number;
    /** Tearing by swiping along the line (the tear follows the finger), not upward. */
    sideways: boolean;
    /** Whether the press started on the sealed pack. */
    onPack: boolean;
    /** Whether this touch scrolls the page (decided on its first move), or null before it moves. */
    scroll: boolean | null;
  } | null = null;
  /** A short wiggle of the sealed pack after a tap, 1 down to 0. */
  private nudge = 0;
  private hintAt = '';
  private lastBuzz = 0;
  private get aniso() {
    return Math.min(this.renderer.capabilities.getMaxAnisotropy(), 4);
  }

  constructor(
    private host: HTMLElement,
    private canvas: HTMLCanvasElement,
    private hooks: StageHooks,
    /** backLabel: the series name across the card backs (CREATOR CARDS by default); back: a ready-made card back. */
    options: { backLabel?: string; back?: HTMLCanvasElement } = {},
  ) {
    this.renderer = new THREE.WebGLRenderer({
      canvas,
      antialias: !this.low,
      powerPreference: 'high-performance',
    });
    // Sharp on high-density screens, but never more than 2x; slower devices start lower and the stage steps down further
    // by itself when frames run long (see pace()).
    this.pace.ratio = Math.min(devicePixelRatio || 1, this.low ? 1.5 : 2);
    this.pace.min = Math.min(this.pace.ratio, 1);
    this.renderer.toneMapping = THREE.NeutralToneMapping;
    this.renderer.toneMappingExposure = 1;
    const pmrem = new THREE.PMREMGenerator(this.renderer);
    this.scene.environment = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
    this.scene.environmentIntensity = 0.85;
    pmrem.dispose();

    const sun = new THREE.DirectionalLight(0xffffff, 1.4);
    sun.position.set(2, 3, 4);
    this.scene.add(sun);
    this.key = new THREE.PointLight(0xffffff, 3, 8, 1.5);
    this.scene.add(this.key);

    const tex = (c: HTMLCanvasElement, srgb = true) => {
      const t = new THREE.CanvasTexture(c);
      if (srgb) t.colorSpace = THREE.SRGBColorSpace;
      t.anisotropy = this.aniso;
      return t;
    };
    this.backTex = tex(options.back ?? drawCardBack(options.backLabel));
    this.patternTex = tex(drawHoloPattern(), false);
    this.patternTex.wrapS = this.patternTex.wrapT = THREE.RepeatWrapping;
    // Opaque background drawn by WebGL: additive glows on a transparent canvas would darken the page behind it.
    this.scene.background = tex(drawBackdrop());
    this.glowTex = tex(drawGlow());

    this.shadow = new THREE.Mesh(
      new THREE.PlaneGeometry(1.7, 0.85),
      new THREE.MeshBasicMaterial({
        map: tex(drawShadow()),
        transparent: true,
        depthWrite: false,
      }),
    );
    this.shadow.rotation.x = -Math.PI / 2;
    this.shadow.position.y = -1.08;
    this.scene.add(this.shadow);

    this.leak = new THREE.Sprite(
      new THREE.SpriteMaterial({
        map: this.glowTex,
        blending: THREE.AdditiveBlending,
        transparent: true,
        depthWrite: false,
        opacity: 0,
      }),
    );
    under(this.leak, this.leak.material);
    this.leak.position.set(0, TEAR + 0.05, 0);
    this.packRoot.add(this.leak);

    this.rays = new THREE.Mesh(
      new THREE.PlaneGeometry(4.2, 4.2),
      new THREE.MeshBasicMaterial({
        map: tex(drawRays()),
        blending: THREE.AdditiveBlending,
        transparent: true,
        depthWrite: false,
        opacity: 0,
        color: RARE_COLOR.XL,
      }),
    );
    under(this.rays, this.rays.material);
    this.rays.position.z = -0.4;
    this.scene.add(this.rays);

    // Sparks.
    const N = this.low ? 180 : 360;
    const sg = new THREE.BufferGeometry();
    const sp = {
      pos: new Float32Array(N * 3),
      col: new Float32Array(N * 3),
      vel: new Float32Array(N * 3),
      life: new Float32Array(N),
      base: new Float32Array(N * 3),
      next: 0,
    };
    sg.setAttribute('position', new THREE.BufferAttribute(sp.pos, 3));
    sg.setAttribute('color', new THREE.BufferAttribute(sp.col, 3));
    const points = new THREE.Points(
      sg,
      new THREE.PointsMaterial({
        map: this.glowTex,
        size: 0.07,
        vertexColors: true,
        transparent: true,
        depthWrite: false,
        blending: THREE.AdditiveBlending,
      }),
    );
    points.frustumCulled = false;
    this.scene.add(points);
    this.sparks = { points, ...sp };

    this.scene.add(this.packRoot);
    this.dim.position.z = 0.1;
    this.scene.add(this.dim);
    this.packRoot.add(this.topPivot);

    this.flash = document.createElement('div');
    this.flash.className = 'yg-flash';
    host.append(this.flash);

    this.bindInput();
    this.observers = [new ResizeObserver(() => this.resize()), new IntersectionObserver(([e]) => (this.visible = e.isIntersecting))];
    for (const o of this.observers) o.observe(host);
    // A phone can drop the GPU context (memory pressure, app switch); the page then falls back to the flat pack.
    canvas.addEventListener('webglcontextlost', (e) => {
      e.preventDefault();
      this.destroy();
      hooks.lost();
    });
    this.resize();
    this.renderer.setAnimationLoop(() => this.frame());
  }

  /** Swaps the card back picture (cards on the stage update too). */
  setCardBack(back: HTMLCanvasElement) {
    this.backTex.image = back;
    this.backTex.needsUpdate = true;
  }

  /** Feeds the phone's tilt (-1..1 per axis), or null to stop using it. */
  setMotion(x: number | null, y = 0) {
    if (x === null) this.motion = null;
    else (this.motion ??= new THREE.Vector2()).set(clamp(x, -1, 1), clamp(y, -1, 1));
  }

  /** Stops rendering and releases the GPU; the stage cannot be used afterwards. */
  destroy() {
    this.renderer.setAnimationLoop(null);
    for (const o of this.observers) o.disconnect();
    this.tweens = [];
    this.hooks.hint(null);
    this.flash.remove();
    this.renderer.dispose();
  }

  /* ---------- Pack ---------- */

  /** Shows a new sealed pack (dropping in), clearing any cards on the stage. */
  async setPack(theme: PackTheme, text: PackText) {
    // A new pack stops whatever the old one was doing. Dropping the tweens means the old pack's opening never resumes:
    // otherwise it went on with the new pack on stage, hiding it or leaving a card behind it.
    this.tweens = [];
    this.arriving = null;
    this.zooming = false;
    for (const c of this.leaving) this.removeCard(c);
    this.leaving = [];
    // The first frames of a new pack upload textures and compile shaders; they say nothing about the device's speed.
    this.pace.warm = performance.now() + 2000;
    this.focused = null;
    this.dim.material.opacity = 0;
    if (this.cards.length) {
      const old = (this.leaving = this.cards);
      this.cards = [];
      sfx.whoosh(false);
      // If another pack is set meanwhile, this never resolves and that call removes these cards.
      await this.tween(0.35, (k) => {
        for (const c of old) {
          c.pos.y += 0.12 * k;
          c.scale = 1 - 0.6 * k;
          c.group.position.z -= 0.05;
        }
      });
      for (const c of old) this.removeCard(c);
      this.leaving = [];
    }
    this.rays.material.opacity = 0;
    for (const t of this.packTex) t.dispose();
    const front = new THREE.CanvasTexture(drawPackFront(theme, text));
    const back = new THREE.CanvasTexture(drawPackBack(theme, text));
    for (const t of [front, back]) {
      t.colorSpace = THREE.SRGBColorSpace;
      t.anisotropy = this.aniso;
    }
    this.packTex = [front, back];
    this.thickness = text.count > 1 ? 0.1 : 0.07;
    this.buildPack(front, back);
    this.phase = 'sealed';
    this.hooks.phase('sealed');
    this.view = { y: 0, w: 1.6, h: 2.35 };
    this.packRoot.visible = true;
    this.packRoot.position.set(0, 0, 0);
    this.packRoot.rotation.set(0, 0, 0);
    this.nudge = 0;
    this.shadow.material.opacity = 1;
    this.dropT = 0;
    sfx.whoosh(false);
  }

  /** Takes a card off the stage, whether it is still inside the pack or already out. */
  private removeCard(c: CardObj) {
    c.group.removeFromParent();
    c.dispose();
  }

  private buildPack(front: THREE.Texture, back: THREE.Texture) {
    for (const p of [this.body, this.top]) {
      if (!p) continue;
      p.mesh.removeFromParent();
      p.geo.dispose();
    }
    for (const m of [...this.bodyMats, ...this.topMats]) m.dispose();
    const rand = rng(Math.floor(Math.random() * 1e6));
    const jag = new Float32Array(COLS + 1);
    // A real tear wanders gently with a little roughness, not a zigzag: smooth noise plus a faint high-frequency wobble.
    const ctrl = Array.from({ length: 10 }, () => rand() - 0.5);
    const phase = rand() * 6;
    for (let i = 0; i <= COLS; i++) {
      const f = (i / COLS) * 9,
        k = Math.floor(f),
        t = smooth(f - k);
      const wander = lerp(ctrl[k], ctrl[Math.min(k + 1, 9)], t);
      jag[i] = TEAR + 0.014 * wander + 0.0025 * Math.sin((i / COLS) * 47 + phase) + (rand() - 0.5) * 0.0012;
    }
    this.tearL.value = X0;
    this.tearR.value = X1;
    this.tearDir = 1;
    this.tearGoal = null;
    const foil = (map: THREE.Texture, bump: THREE.Texture) => foilMaterial(map, bump, this.tearL, this.tearR);
    this.bodyMats = [foil(front, this.bumpFront), foil(back, this.bumpBack)];
    this.topMats = [foil(front, this.bumpFront), foil(back, this.bumpBack)];
    this.body = buildPiece('body', jag, this.bodyMats);
    this.top = buildPiece('top', jag, this.topMats);
    this.packRoot.add(this.body.mesh);
    const cy = (TEAR + PH / 2) / 2;
    this.topPivot.position.set(0, cy, 0);
    this.topPivot.rotation.set(0, 0, 0);
    this.topPivot.visible = true;
    this.top.mesh.position.set(0, -cy, 0);
    this.topPivot.add(this.top.mesh);
    this.open = 0;
    this.flying = null;
    this.leak.material.opacity = 0;
    this.updateBody();
    this.updateTop();
  }

  private updateBody() {
    const { rest, geo } = this.body;
    const pos = geo.attributes.position as THREE.BufferAttribute;
    const a = pos.array as Float32Array;
    for (let v = 0; v < rest.length / 3; v++) {
      const x = rest[v * 3],
        y = rest[v * 3 + 1],
        side = rest[v * 3 + 2];
      let z = bulge(x, y, this.thickness);
      if (this.open > 0) {
        const near = smooth(clamp(1 - (this.body.jag[v] - y) / 0.32));
        z += this.open * Math.sin(Math.PI * clamp(x / PW + 0.5)) ** 0.9 * near;
      }
      a[v * 3] = x;
      a[v * 3 + 1] = y;
      a[v * 3 + 2] = side * z;
    }
    pos.needsUpdate = true;
    geo.computeVertexNormals();
  }

  /** The torn part of the strip peels forward and curls; the rest stays sealed. */
  private updateTop() {
    const { rest, jag, geo } = this.top;
    const pos = geo.attributes.position as THREE.BufferAttribute;
    const a = pos.array as Float32Array;
    const L = this.tearL.value,
      R = this.tearR.value;
    for (let v = 0; v < rest.length / 3; v++) {
      const x = rest[v * 3],
        y = rest[v * 3 + 1],
        side = rest[v * 3 + 2];
      const z0 = side * bulge(x, y, this.thickness);
      const rel = y - jag[v];
      let ny = y,
        nz = z0;
      const d = x < L ? L - x : x > R ? x - R : 0;
      if (d > 0) {
        // The torn part is pulled up and away like fingers holding the strip: it stays flat with its print facing the
        // player, opens a gap above the pack that grows behind the tear front, and leans forward only slightly.
        const lift = smooth(Math.min(d / 0.3, 1));
        const th = 0.28 * lift;
        const gap = 0.012 * lift + d * 0.09;
        ny = jag[v] + gap + rel * Math.cos(th);
        nz = z0 + rel * Math.sin(th) + 0.015 * lift;
      }
      a[v * 3] = x;
      a[v * 3 + 1] = ny;
      a[v * 3 + 2] = nz;
    }
    pos.needsUpdate = true;
    geo.computeVertexNormals();
  }

  /** Share of the line torn so far, 0..1, from both ends. */
  private torn() {
    return (this.tearL.value - X0 + X1 - this.tearR.value) / (X1 - X0);
  }

  /** torn() once the tear has caught up with the current swipe. */
  private tornSoon() {
    const g = this.tearGoal;
    if (!g) return this.torn();
    const L = g.dir > 0 ? Math.max(this.tearL.value, g.x) : this.tearL.value,
      R = g.dir < 0 ? Math.min(this.tearR.value, g.x) : this.tearR.value;
    return Math.min(1, (L - X0 + X1 - R) / (X1 - X0));
  }

  /** Moves one end's tear front to `to` (dir 1: the left end moving right; -1: the right end moving left). */
  private setTear(dir: number, to: number, speed: number) {
    if (this.phase !== 'sealed' && this.phase !== 'tearing') return;
    // Only a swipe reaches here while sealed; the button starts the tear in autoTear().
    if (this.phase === 'sealed') this.startTear('swipe');
    const L = this.tearL,
      R = this.tearR;
    if (dir > 0) {
      const nx = Math.min(to, R.value);
      if (nx <= L.value) return;
      L.value = nx;
    } else {
      const nx = Math.max(to, L.value);
      if (nx >= R.value) return;
      R.value = nx;
    }
    this.tearDir = dir;
    this.updateTop();
    sfx.tearTick(speed);
    if (this.torn() - this.lastBuzz > 0.12 / (X1 - X0)) {
      this.lastBuzz = this.torn();
      sfx.buzz(6);
    }
    if (L.value >= R.value) void this.finishTear();
  }

  /** Cards still on their way from a server: resolves to whether they made it into this pack. */
  private arriving: Promise<boolean> | null = null;

  private startTear(method: OpenMethod) {
    this.phase = 'tearing';
    this.lastBuzz = 0;
    const drawn = this.hooks.draw(method);
    if (Array.isArray(drawn)) {
      this.arriving = null;
      this.makeCards(drawn);
    } else {
      const arriving = (this.arriving = drawn.then(
        (cards) => {
          // Another pack is on stage by now.
          if (this.arriving !== arriving) return false;
          this.makeCards(cards);
          return true;
        },
        () => false,
      ));
    }
    this.hooks.phase('tearing');
    this.hooks.hint(null);
    this.hintAt = '';
  }

  /** Tears the pack open by itself: the button under the stage, or a swipe let go past 30%. It carries on from the end the
   * last swipe tore. */
  async autoTear() {
    if (this.phase !== 'sealed' && this.phase !== 'tearing') return;
    if (this.phase === 'sealed') this.startTear('button');
    this.tearGoal = null;
    const dir = this.tearDir;
    const from = dir > 0 ? this.tearL.value : this.tearR.value,
      to = dir > 0 ? this.tearR.value : this.tearL.value;
    await this.tween(0.75 * (Math.abs(to - from) / (X1 - X0)) + 0.05, (k) =>
      this.setTear(dir, lerp(from, to + dir * 0.001, easeInOut(k)), 0.75),
    );
  }

  private async finishTear() {
    this.phase = 'opening';
    this.hooks.phase('opening');
    if (this.arriving && !(await this.arriving)) return;
    sfx.pop();
    sfx.buzz(25);
    for (const m of this.topMats) m.transparent = true;
    // The strip flies off toward the side the tear ended on.
    const dir = this.tearDir;
    this.flying = {
      v: new THREE.Vector3(0.9 * dir, 1.5, 0.7),
      w: new THREE.Vector3(0.5, -0.5 * dir, -1.8 * dir),
      life: 1,
    };
    this.best = (['XL', 'L', 'M', 'S'] as Tier[]).find((r) => this.cards.some((c) => c.tier === r))!;
    this.leak.material.color.setHex(RARE_COLOR[this.best]);

    // The opening puffs out and light spills from inside.
    const rare = this.best === 'XL' || this.best === 'L';
    await this.tween(rare ? 0.7 : 0.35, (k) => {
      this.open = 0.05 * easeOut(Math.min(k * 1.6, 1));
      this.updateBody();
      this.leak.material.opacity = (rare ? 1 : 0.6) * easeOut(k);
      this.leak.scale.setScalar((rare ? 1.6 : 0.9) * (0.4 + k));
      if (this.best === 'XL') {
        this.packRoot.position.x = Math.sin(k * 60) * 0.012 * k;
        this.rays.material.opacity = 0.5 * k;
        this.rays.position.set(0, TEAR, -0.4);
      }
    });
    this.packRoot.position.x = 0;

    // Cards slide up out of the pack, back side toward the player, until their bottom edge has fully cleared the opening.
    sfx.whoosh(true);
    const n = this.cards.length;
    const out = TEAR + CARD.h / 2 + 0.05;
    this.view = { y: 0.45, w: 1.6, h: 2.8 };
    await this.tween(0.8, (k) => {
      const e = easeInOut(k);
      this.cards.forEach((c, i) => {
        c.pos.set((i - (n - 1) / 2) * 0.004 * e, lerp(-0.12, out, e) + i * 0.002, -0.002 * i);
      });
    });
    await this.wait(0.15);

    // The empty pack drops away backwards while the cards come forward to the middle, so the two never pass through each
    // other. Cards rode inside the pack until now.
    for (const c of this.cards) {
      this.scene.attach(c.group);
      c.pos.copy(c.group.position);
    }
    sfx.whoosh(false);
    const startY = this.cards.map((c) => c.pos.y);
    void this.tween(0.6, (k) => {
      const e = k * k;
      this.packRoot.position.y = -3.2 * e;
      this.packRoot.position.z = -1.2 * easeOut(k);
      this.packRoot.rotation.z = 0.5 * e;
      this.shadow.material.opacity = 1 - k;
      this.leak.material.opacity *= 0.9;
      this.rays.material.opacity *= 0.92;
    }).then(() => (this.packRoot.visible = false));

    if (n === 1) {
      const c = this.cards[0];
      // Room under the card for the share button.
      this.view = { y: -0.12, w: 1.05, h: 1.95 };
      await this.tween(0.55, (k) => {
        const e = easeOut(k);
        c.pos.set(0, lerp(startY[0], 0, e), lerp(0, 0.15, e));
        c.idle = e;
      });
      c.home.set(0, 0, 0.15);
      this.phase = 'closed';
      this.hooks.phase('closed');
    } else {
      // Pick the column count that makes the cards largest on this stage.
      const tan = Math.tan(THREE.MathUtils.degToRad(this.camera.fov / 2));
      const fit = (cols: number) => {
        const rows = Math.ceil(n / cols);
        const w = cols * (CARD.w + 0.1) + 0.15,
          h = rows * (CARD.h + 0.1) + 1.15;
        return Math.max(h / 2 / tan, w / 2 / (tan * this.camera.aspect));
      };
      const cols = [2, 3, 4, 5].reduce((best, c) => (fit(c) < fit(best) ? c : best), 5);
      const slots = gridLayout(n, cols, CARD.w, CARD.h, 0.1);
      const rows = Math.ceil(n / cols);
      this.cards.forEach((c, i) => c.home.set(slots[i].x, slots[i].y, 0));
      // A little room at the bottom for the hint and at the top for the sound button.
      this.view = {
        y: -0.14,
        w: cols * (CARD.w + 0.1) + 0.15,
        h: rows * (CARD.h + 0.1) + 1.15,
      };
      await this.tween(0.35, (k) =>
        this.cards.forEach((c, i) => c.pos.set(c.pos.x, lerp(startY[i], 0, easeOut(k)), 0.25 * easeOut(k) + 0.002 * i)),
      );
      await Promise.all(
        this.cards.map(async (c, i) => {
          await this.wait(i * 0.07);
          if (i % 2 === 0) sfx.whoosh(false);
          const from = c.pos.clone();
          await this.tween(0.45, (k) => {
            const e = easeOut(k);
            c.pos.set(lerp(from.x, slots[i].x, e), lerp(from.y, slots[i].y, e), lerp(from.z, 0, e) + Math.sin(k * Math.PI) * 0.25);
            c.idle = e;
          });
        }),
      );
      this.phase = 'closed';
      this.hooks.phase('closed');
    }
  }

  /* ---------- Cards ---------- */

  private makeCardGeometry() {
    const shape = roundRectShape(CARD.w, CARD.h, CARD.r);
    const face = new THREE.ShapeGeometry(shape, 6);
    const uv = face.attributes.uv as THREE.BufferAttribute;
    const p = face.attributes.position as THREE.BufferAttribute;
    for (let i = 0; i < uv.count; i++) uv.setXY(i, p.getX(i) / CARD.w + 0.5, p.getY(i) / CARD.h + 0.5);
    const edge = new THREE.ExtrudeGeometry(shape, {
      depth: CARD.depth,
      bevelEnabled: false,
      curveSegments: 6,
    });
    edge.translate(0, 0, -CARD.depth / 2);
    return { face, edge };
  }

  private makeCards(drawn: Drawn[]) {
    const aniso = this.aniso;
    const { hidden, edgeMat } = this.edgeMats;
    this.cards = drawn.map((d, i) => {
      const [faceC, mrC] = d.art ?? drawCardFace(d.face!);
      const map = new THREE.CanvasTexture(faceC);
      map.colorSpace = THREE.SRGBColorSpace;
      map.anisotropy = aniso;
      const mr = new THREE.CanvasTexture(mrC);
      const r = d.tier ?? d.face!.tier;
      const holo = {
        uTilt: { value: new THREE.Vector2() },
        uTime: { value: 0 },
        uStrength: { value: HOLO[r] },
        uGlare: { value: r === 'S' ? 0.025 : 0.045 },
      };
      // The face shows its print exactly as drawn (unlit, no tone mapping): lighting and studio reflections lifted the dark
      // colors toward grey and faded the frames. The shader adds what light would: a slight shade as the card turns away and
      // one faint white glare passing over it.
      // Holo foil like a real trading card, and like the page cards: a repeating star pattern whose stars catch rainbow
      // colors that slide as the card tilts. The print between the stars keeps its own colors.
      const frontMat = new THREE.MeshBasicMaterial({ map, toneMapped: false });
      frontMat.onBeforeCompile = (sh) => {
        Object.assign(sh.uniforms, holo, { uPattern: { value: this.patternTex }, uMask: { value: mr } });
        sh.fragmentShader = `uniform vec2 uTilt;\nuniform float uTime;\nuniform float uStrength;\nuniform float uGlare;\nuniform sampler2D uPattern;\nuniform sampler2D uMask;\n${sh.fragmentShader.replace(
          '#include <opaque_fragment>',
          `vec2 holoUv = vMapUv;
            // Stars cover the whole card like the page cards, strongest where the material map marks foil (frame and picture).
            float holoMask = ( 0.6 + 0.4 * texture2D( uMask, holoUv ).r ) * uStrength;
            float holoPat = texture2D( uPattern, holoUv * vec2( 3.0, 4.2 ) ).a;
            float holoPhase = ( holoUv.x * 0.9 + holoUv.y * 1.3 ) * 1.2 + uTilt.x * 2.6 - uTilt.y * 2.0 + uTime * 0.05;
            vec3 holoRainbow = 0.5 + 0.5 * cos( 6.28318 * ( holoPhase + vec3( 0.0, 0.33, 0.67 ) ) );
            // A wave of light runs through the stars as the card turns, so they twinkle instead of sitting flat.
            float holoWave = 0.5 + 0.5 * sin( ( holoUv.x * 1.7 - holoUv.y * 1.1 ) * 8.0 + uTilt.x * 7.0 + uTilt.y * 5.0 + uTime * 0.6 );
            outgoingLight *= 1.0 - 0.1 * clamp( length( uTilt ), 0.0, 1.0 );
            outgoingLight += holoRainbow * holoPat * ( 0.45 + 0.55 * holoWave ) * 0.9 * holoMask;
            float holoD = ( holoUv.x + holoUv.y ) - 1.0 - uTilt.x * 2.0 + uTilt.y * 1.4 - sin( uTime * 0.5 ) * 0.35;
            outgoingLight += vec3( exp( -holoD * holoD * 14.0 ) ) * uGlare;
            #include <opaque_fragment>`,
        )}`;
      };
      // The back is a matte print like the front: its own colors with soft shading. (A glossy, metallic back mirrored the
      // studio lights as a hard-edged band across the card.)
      const backMat = new THREE.MeshStandardMaterial({
        map: this.backTex,
        color: new THREE.Color(0.12, 0.12, 0.12),
        emissiveMap: this.backTex,
        emissive: new THREE.Color(0xffffff),
        emissiveIntensity: BACK_LIGHT,
        metalness: 0,
        roughness: 0.6,
        envMapIntensity: 0.2,
        toneMapped: false,
      });
      const group = new THREE.Group();
      const front = new THREE.Mesh(this.cardGeo.face, frontMat);
      front.position.z = CARD.depth / 2 + 0.0004;
      const back = new THREE.Mesh(this.cardGeo.face, backMat);
      back.rotation.y = Math.PI;
      back.position.z = -CARD.depth / 2 - 0.0004;
      const edge = new THREE.Mesh(this.cardGeo.edge, [hidden, edgeMat]);
      const glow = new THREE.Sprite(
        new THREE.SpriteMaterial({
          map: this.glowTex,
          color: RARE_COLOR[r],
          blending: THREE.AdditiveBlending,
          transparent: true,
          depthWrite: false,
          opacity: 0,
        }),
      );
      under(glow, glow.material);
      glow.scale.set(1.5, 1.9, 1);
      group.add(glow, front, back, edge);
      group.userData.card = d.id;
      this.packRoot.add(group);
      const c: CardObj = {
        id: d.id,
        tier: r,
        group,
        backMat,
        glow,
        holo,
        pos: new THREE.Vector3(0, -0.12, -0.002 * i),
        home: new THREE.Vector3(),
        tilt: new THREE.Vector2(),
        rotY: Math.PI,
        scale: 1,
        idle: 0,
        flipped: false,
        flipping: false,
        seed: Math.random() * 10,
        dispose: () => {
          map.dispose();
          mr.dispose();
          frontMat.dispose();
          backMat.dispose();
          glow.material.dispose();
        },
      };
      this.placeCard(c, 0);
      return c;
    });
  }

  private placeCard(c: CardObj, t: number) {
    const g = c.group;
    const idle = c.idle;
    // A zoomed card tilts only a little, so its corners never dip behind the dimming layer.
    const tilt = c === this.focused ? 0.3 : c.flipped && !c.flipping ? 1 : 0.4;
    g.position.set(c.pos.x, c.pos.y + Math.sin(t * 1.4 + c.seed) * 0.02 * idle, c.pos.z);
    // Each card leans toward the pointer measured from its own center on screen, reaching full tilt at its edges, like a
    // card held in the hand; with no pointer it eases back to a gentle sway.
    let tx = 0,
      ty = 0;
    if (this.motion) {
      // Phones: the device's tilt (gyroscope) comes first and leans every face-up card; touch is only the fallback.
      tx = this.motion.x;
      ty = this.motion.y;
    } else if (this.pointerOn) {
      const center = this.ndc.copy(g.position).project(this.camera);
      const edge = this.ndc2
        .set(g.position.x + (CARD.w / 2) * c.scale, g.position.y + (CARD.h / 2) * c.scale, g.position.z)
        .project(this.camera);
      // Tilt only while the pointer is over the card: its position on the card maps straight to the angle (left edge = full
      // left, top edge = full back), and leaving the card lets it ease back. Easier to control than following the pointer
      // anywhere on the stage.
      const w = this.canvas.clientWidth / 2,
        h = this.canvas.clientHeight / 2;
      const hw = Math.max(8, Math.abs(edge.x - center.x) * w),
        hh = Math.max(8, Math.abs(edge.y - center.y) * h);
      const dx = (this.pointerTarget.x - center.x) * w,
        dy = (this.pointerTarget.y - center.y) * h;
      if (Math.abs(dx) <= hw * 1.05 && Math.abs(dy) <= hh * 1.05) {
        tx = clamp(dx / hw, -1, 1);
        ty = clamp(dy / hh, -1, 1);
      }
    }
    const f = 1 - Math.exp(-this.dt * 10);
    c.tilt.x = lerp(c.tilt.x, tx, f);
    c.tilt.y = lerp(c.tilt.y, ty, f);
    g.rotation.set(
      (-c.tilt.y * 0.55 * tilt + Math.sin(t * 0.9 + c.seed) * 0.03) * idle,
      c.rotY + (c.tilt.x * 0.6 * tilt + Math.sin(t * 0.7 + c.seed) * 0.04) * idle,
      0,
    );
    c.holo.uTilt.value.set(g.rotation.y - c.rotY, g.rotation.x);
    c.holo.uTime.value = t + c.seed * 3;
    g.scale.setScalar(c.scale);
    // Rare cards glow through their backs before the flip.
    if (!c.flipped && this.phase === 'closed' && (c.tier === 'L' || c.tier === 'XL')) {
      const p = 0.5 + 0.5 * Math.sin(t * (c.tier === 'XL' ? 7 : 4));
      // Glow: the self-light warms toward the rarity color and pulses.
      c.backMat.emissive.setHex(0xffffff).lerp(this.glowColor.setHex(RARE_COLOR[c.tier]), 0.6 * p);
      c.backMat.emissiveIntensity = BACK_LIGHT + (c.tier === 'XL' ? 0.35 : 0.2) * p;
      c.glow.material.opacity = (c.tier === 'XL' ? 0.9 : 0.55) * (0.6 + 0.4 * p);
      if (c.tier === 'XL') g.position.x += Math.sin(t * 50) * 0.003;
    }
  }

  async flip(c: CardObj) {
    if (c.flipped || c.flipping || this.phase !== 'closed') return;
    c.flipping = true;
    const single = this.cards.length === 1;
    const r = c.tier;
    if (r === 'XL') {
      // A held breath before a million-subscriber card turns.
      await this.tween(0.45, (k) => {
        c.scale = 1 + 0.06 * k;
        c.glow.material.opacity = 1;
      });
    }
    sfx.whoosh(false);
    await this.tween(r === 'XL' ? 0.8 : 0.55, (k) => {
      c.rotY = lerp(Math.PI, 0, easeBack(k));
      c.pos.z = (single ? 0.15 : 0) + Math.sin(k * Math.PI) * (single ? 0.35 : 0.2);
      if (k > 0.45 && !c.flipped) {
        c.flipped = true;
        this.hooks.turned?.(c.id);
        this.burst(c, r);
        sfx.chime(r);
        if (r !== 'S') sfx.buzz(r === 'XL' ? 60 : 20);
        if (r === 'XL') this.doFlash();
      }
    });
    c.backMat.emissive.setHex(0xffffff);
    c.backMat.emissiveIntensity = BACK_LIGHT;
    c.flipping = false;
    if (r === 'XL' && single) {
      this.rays.position.set(c.pos.x, c.pos.y, -0.4);
      void this.tween(0.6, (k) => {
        this.rays.material.opacity = 0.85 * k;
        c.scale = 1.06 - 0.06 * k;
      });
    } else c.scale = 1;
    void this.tween(0.8, (k) => (c.glow.material.opacity = r === 'XL' && single ? 0.55 : (r === 'L' || r === 'XL' ? 0.5 : 0.25) * (1 - k)));
    if (this.phase === 'closed' && this.cards.every((x) => x.flipped)) {
      this.phase = 'shown';
      this.hooks.phase('shown');
    }
  }

  /** Flips every face-down card in turn; rare cards take longer. */
  async flipAll() {
    if (this.focused) await this.focus(null);
    for (const c of this.cards) {
      if (this.phase !== 'closed') return;
      if (c.flipped) continue;
      void this.flip(c);
      await this.wait(c.tier === 'XL' ? 0.9 : c.tier === 'L' ? 0.45 : 0.16);
    }
  }

  private burst(c: CardObj, r: Tier) {
    const s = this.sparks;
    const n = r === 'XL' ? 140 : r === 'L' ? 70 : r === 'M' ? 30 : 14;
    const cols = SPARK_COLORS[r];
    const color = new THREE.Color();
    for (let i = 0; i < n; i++) {
      const k = s.next++ % s.life.length;
      const a = Math.random() * Math.PI * 2;
      const sp = (r === 'XL' ? 2.2 : 1.4) * (0.3 + Math.random());
      s.pos.set([c.pos.x + Math.cos(a) * 0.2, c.pos.y + Math.sin(a) * 0.3, c.pos.z + 0.05], k * 3);
      s.vel.set([Math.cos(a) * sp, Math.sin(a) * sp + 0.6, (Math.random() - 0.3) * sp * 0.6], k * 3);
      s.life[k] = 0.7 + Math.random() * (r === 'XL' ? 1.2 : 0.6);
      color.setHex(cols[i % cols.length]);
      s.base.set([color.r, color.g, color.b], k * 3);
    }
  }

  private doFlash() {
    this.flash.classList.remove('on');
    void this.flash.offsetWidth;
    this.flash.classList.add('on');
  }

  /* ---------- Input ---------- */

  private bindInput() {
    const el = this.canvas;
    const local = (e: PointerEvent) => {
      const b = el.getBoundingClientRect();
      return {
        x: e.clientX - b.left,
        y: e.clientY - b.top,
        w: b.width,
        h: b.height,
      };
    };
    el.addEventListener('pointermove', (e) => {
      const p = local(e);
      this.pointerTarget.set((p.x / p.w) * 2 - 1, -((p.y / p.h) * 2 - 1));
      this.pointerOn = true;
      const d = this.drag;
      if (!d || d.id !== e.pointerId) return;
      const ax = e.clientX - d.x,
        ay = e.clientY - d.y;
      d.moved = Math.max(d.moved, Math.hypot(ax, ay));
      if (!d.tearing && d.moved > 6 && (this.phase === 'sealed' || this.phase === 'tearing')) {
        // A sideways swipe anywhere tears along the line; on the pack itself an upward swipe tears too, which is what
        // most people try first on a phone.
        if (Math.abs(ax) > Math.abs(ay) || (d.onPack && -ay > Math.abs(ax))) {
          d.tearing = true;
          // Either end: a swipe to the right tears from the left end, to the left from the right end, and the two tears
          // can meet. An upward swipe carries on the end torn further (the left one at first).
          d.sideways = Math.abs(ax) > Math.abs(ay);
          d.dir =
            d.sideways
              ? Math.sign(ax)
              : this.tearL.value - X0 >= X1 - this.tearR.value
                ? 1
                : -1;
          el.setPointerCapture(e.pointerId);
        }
      }
      if (d.tearing && (this.phase === 'sealed' || this.phase === 'tearing')) {
        const push = Math.max(0, (e.clientX - d.lastX) * d.dir, d.onPack ? (d.lastY - e.clientY) * 1.3 : 0);
        const front = d.dir > 0 ? this.tearL.value : this.tearR.value;
        let x = (this.tearGoal?.dir === d.dir ? this.tearGoal.x : front) + d.dir * push * this.worldPerPx() * 1.1;
        // Along the line the tear goes to the finger itself (measured on the pack, so its lean and distance do not
        // matter), never back.
        const fx = d.sideways ? this.packX(local(e)) : null;
        if (fx !== null) x = d.dir > 0 ? Math.max(x, fx) : Math.min(x, fx);
        this.tearGoal = { dir: d.dir, x };
      }
      d.lastX = e.clientX;
      d.lastY = e.clientY;
    });
    el.addEventListener('pointerdown', (e) => {
      sfx.unlock();
      const sealed = this.phase === 'sealed' || this.phase === 'tearing';
      this.drag = {
        id: e.pointerId,
        x: e.clientX,
        y: e.clientY,
        lastX: e.clientX,
        lastY: e.clientY,
        moved: 0,
        tearing: false,
        dir: 1,
        sideways: false,
        onPack: sealed && this.hitsPack(local(e)),
        scroll: null,
      };
    });
    // A finger on the sealed pack must not scroll the page, or an upward swipe just moves the page and the pack never
    // opens. The first move decides: pulling down still scrolls (to go back up the page); anything else tears.
    el.addEventListener(
      'touchmove',
      (e) => {
        const d = this.drag;
        if (!d?.onPack || e.touches.length !== 1) return;
        if (d.scroll === null) {
          const t = e.touches[0];
          const dx = t.clientX - d.x,
            dy = t.clientY - d.y;
          d.scroll = dy > 0 && dy > Math.abs(dx);
        }
        if (!d.scroll && e.cancelable) e.preventDefault();
      },
      { passive: false },
    );
    // Taps are handled on click, not pointerup: click counts as a user gesture in every browser, so opening a channel in a
    // new tab is never blocked as a popup (iOS Safari is strict about this). A press that moved is a swipe, not a tap.
    let lastMoved = 0;
    const end = (e: PointerEvent) => {
      const d = this.drag;
      if (!d || d.id !== e.pointerId) return;
      this.drag = null;
      lastMoved = e.type === 'pointerup' ? d.moved : Infinity;
      if (e.pointerType !== 'mouse') this.pointerOn = false;
      // Letting go after tearing about a third of the way finishes the tear, so a short flick on a phone is enough.
      if (d.tearing && (this.phase === 'sealed' || this.phase === 'tearing') && this.tornSoon() > 0.3) void this.autoTear();
    };
    el.addEventListener('pointerup', end);
    el.addEventListener('pointercancel', end);
    el.addEventListener('click', (e) => {
      if (lastMoved >= 8) return;
      const b = el.getBoundingClientRect();
      this.tapAt({ x: e.clientX - b.left, y: e.clientY - b.top, w: b.width, h: b.height });
    });
    el.addEventListener('pointerleave', (e) => {
      if (e.pointerType === 'mouse') {
        this.pointerTarget.set(0, 0);
        this.pointerOn = false;
      }
    });
  }

  private hitsPack(p: { x: number; y: number; w: number; h: number }) {
    const ray = new THREE.Raycaster();
    ray.setFromCamera(new THREE.Vector2((p.x / p.w) * 2 - 1, -((p.y / p.h) * 2 - 1)), this.camera);
    return ray.intersectObject(this.packRoot, true).length > 0;
  }

  /** Where a point on the screen falls across the pack's width (pack-local x), on the pack's own plane. */
  private packX(p: { x: number; y: number; w: number; h: number }): number | null {
    const ray = new THREE.Raycaster();
    ray.setFromCamera(new THREE.Vector2((p.x / p.w) * 2 - 1, -((p.y / p.h) * 2 - 1)), this.camera);
    this.packRoot.updateMatrixWorld();
    const normal = new THREE.Vector3(0, 0, 1).transformDirection(this.packRoot.matrixWorld);
    const origin = new THREE.Vector3().setFromMatrixPosition(this.packRoot.matrixWorld);
    const hit = ray.ray.intersectPlane(new THREE.Plane().setFromNormalAndCoplanarPoint(normal, origin), new THREE.Vector3());
    return hit ? this.packRoot.worldToLocal(hit).x : null;
  }

  private tapAt(p: { x: number; y: number; w: number; h: number }) {
    const ray = new THREE.Raycaster();
    ray.setFromCamera(new THREE.Vector2((p.x / p.w) * 2 - 1, -((p.y / p.h) * 2 - 1)), this.camera);
    if (this.phase === 'sealed') {
      // A tap does not open the pack (a short swipe on a phone often lands as a tap, and the pack then seemed to open by
      // itself). It wiggles instead, as a nudge to swipe; the button under the stage still opens it in one press.
      if (ray.intersectObject(this.packRoot, true).length) {
        this.nudge = 1;
        sfx.buzz(10);
      }
      return;
    }
    const hit = ray
      .intersectObjects(
        this.cards.map((c) => c.group),
        true,
      )
      .find((h) => h.object.type === 'Mesh');
    let o: THREE.Object3D | null = hit?.object ?? null;
    while (o && !o.userData.card) o = o.parent;
    const c = this.cards.find((x) => x.group === o);
    if (!c) {
      if (this.focused) void this.focus(null);
      return;
    }
    if (!c.flipped) {
      if (this.focused) void this.focus(null);
      void this.flip(c);
    } else if (this.cards.length === 1) {
      if (this.phase === 'shown') this.hooks.tap(c.id);
    } else if (this.focused === c) this.hooks.tap(c.id);
    else {
      this.hooks.zoom(c.id);
      void this.focus(c);
    }
  }

  /** In a 10-pull, brings one face-up card to the front (first tap); null puts it back. */
  private async focus(c: CardObj | null) {
    if (this.focused === c || this.zooming) return;
    this.zooming = true;
    const prev = this.focused;
    this.focused = c;
    const jobs: Promise<void>[] = [];
    if (prev) {
      const from = prev.pos.clone(),
        s0 = prev.scale;
      jobs.push(
        this.tween(0.3, (k) => {
          const e = easeOut(k);
          prev.pos.lerpVectors(from, prev.home, e);
          prev.scale = lerp(s0, 1, e);
        }),
      );
    }
    if (c) {
      sfx.whoosh(false);
      const Z = 0.6,
        D = this.viewNow.dist;
      const hv = 2 * (D - Z) * Math.tan(THREE.MathUtils.degToRad(this.camera.fov / 2));
      const size = Math.min((0.8 * hv) / CARD.h, (0.85 * hv * this.camera.aspect) / CARD.w);
      // The point on the camera's line of sight at depth Z, so the card lands in the middle of the view.
      const to = new THREE.Vector3(0, this.viewNow.y + 0.07 * Z, Z);
      const from = c.pos.clone(),
        s0 = c.scale;
      jobs.push(
        this.tween(0.35, (k) => {
          const e = easeOut(k);
          c.pos.lerpVectors(from, to, e);
          c.scale = lerp(s0, size, e);
        }),
      );
    }
    const d0 = this.dim.material.opacity,
      d1 = c ? 0.62 : 0;
    jobs.push(this.tween(0.3, (k) => (this.dim.material.opacity = lerp(d0, d1, k))));
    await Promise.all(jobs);
    this.zooming = false;
  }

  /** World units per CSS pixel at the pack's depth. */
  private worldPerPx() {
    const h = 2 * this.viewNow.dist * Math.tan(THREE.MathUtils.degToRad(this.camera.fov / 2));
    return h / Math.max(1, this.canvas.clientHeight);
  }

  /* ---------- Loop ---------- */

  private tween(dur: number, fn: (k: number) => void): Promise<void> {
    return new Promise((done) => this.tweens.push({ t: 0, dur, fn, done }));
  }

  private wait(s: number) {
    return this.tween(s, () => {});
  }

  private resize() {
    const w = this.host.clientWidth,
      h = this.host.clientHeight;
    if (!w || !h) return;
    // Big screens also keep the drawing buffer within about 2.4 million pixels.
    this.renderer.setPixelRatio(Math.min(this.pace.ratio, Math.sqrt(2.4e6 / (w * h))));
    this.renderer.setSize(w, h, false);
    this.camera.aspect = w / h;
    this.camera.updateProjectionMatrix();
  }

  /** Draws at most about 60 frames a second (a 120 Hz screen draws every other frame), and when frames keep running
   * long lowers the resolution; a device that stays very slow even then gets the flat pack instead. False skips the frame. */
  private paced(now: number) {
    const p = this.pace;
    const step = 1000 / 60;
    if (now < p.next - 2) return false;
    p.next = Math.max(p.next + step, now + step - 4);
    const gap = now - p.last;
    p.last = now;
    if (!this.visible || document.hidden || gap > 250 || now < p.warm) return true;
    p.sum += gap;
    if (++p.count < 40) return true;
    const avg = p.sum / p.count;
    p.sum = p.count = 0;
    // About 28 fps or worse. (iOS Low Power Mode holds pages at a steady 30 fps; that alone is no reason to blur.)
    if (avg > 36 && p.ratio > p.min + 0.01) {
      p.ratio = Math.max(p.min, p.ratio * 0.8);
      p.warm = now + 600;
      this.resize();
    } else if (avg > 60 && this.phase === 'sealed') {
      this.destroy();
      this.hooks.lost();
      return false;
    }
    return true;
  }

  private frame() {
    if (!this.paced(performance.now())) return;
    const dt = Math.min(this.clock.getDelta(), 0.05);
    const t = this.clock.elapsedTime;
    for (const tw of [...this.tweens]) {
      tw.t += dt;
      const k = Math.min(tw.t / tw.dur, 1);
      tw.fn(k);
      if (k >= 1) {
        this.tweens.splice(this.tweens.indexOf(tw), 1);
        tw.done();
      }
    }
    // The tear front races to where the swipe wants it, then stays under the finger.
    const g = this.tearGoal;
    if (g && (this.phase === 'sealed' || this.phase === 'tearing')) {
      const front = g.dir > 0 ? this.tearL.value : this.tearR.value;
      const gap = g.x - front;
      if (gap * g.dir > 0.0005) {
        const step = gap * (1 - Math.exp(-dt * 22));
        this.setTear(g.dir, front + step, Math.min(2, Math.abs(step) / Math.max(dt, 0.008) / 6));
      }
    }
    if (!this.visible) return;
    this.dt = dt;
    this.pointer.lerp(this.pointerTarget, 1 - Math.exp(-dt * 10));

    // Camera framing.
    const fov = THREE.MathUtils.degToRad(this.camera.fov / 2);
    const want = Math.max(this.view.h / 2 / Math.tan(fov), this.view.w / 2 / (Math.tan(fov) * this.camera.aspect));
    const f = 1 - Math.exp(-dt * 4);
    this.viewNow.dist = lerp(this.viewNow.dist, want, f);
    this.viewNow.y = lerp(this.viewNow.y, this.view.y, f);
    this.camera.position.set(0, this.viewNow.y + this.viewNow.dist * 0.07, this.viewNow.dist);
    this.camera.lookAt(0, this.viewNow.y, 0);
    this.key.position.set(Math.sin(t * 0.8) * 2.2, 1.2 + Math.cos(t * 0.6) * 0.6, 2.2);

    // Pack idle: float and turn toward the pointer; hold steady while tearing.
    if (this.packRoot.visible) {
      if (this.dropT < 1) {
        this.dropT = Math.min(1, this.dropT + dt / 0.6);
        const e = easeBack(this.dropT);
        this.packRoot.position.y = lerp(2.6, 0, e);
        this.packRoot.rotation.z = lerp(-0.5, 0, e);
      }
      if (this.phase === 'sealed' || this.phase === 'tearing') {
        const steady = this.phase === 'tearing' ? 0.2 : 1;
        const lean = this.motion ?? this.pointer;
        const ry = (lean.x * 0.6 + Math.sin(t * 0.6) * 0.15) * steady - (1 - steady) * 0.12;
        const rx = (-lean.y * 0.3 + Math.sin(t * 0.9) * 0.04) * steady + (1 - steady) * 0.08;
        this.packRoot.rotation.y = lerp(this.packRoot.rotation.y, ry, f * 1.5);
        this.packRoot.rotation.x = lerp(this.packRoot.rotation.x, rx, f * 1.5);
        if (this.dropT >= 1) this.packRoot.position.y = Math.sin(t * 1.3) * 0.03 * steady;
        if (this.dropT >= 1 && this.nudge > 0) {
          this.nudge = Math.max(0, this.nudge - dt * 1.8);
          this.packRoot.rotation.z = Math.sin((1 - this.nudge) * 30) * 0.08 * this.nudge;
        }
      }
      if (this.phase === 'opening') {
        this.packRoot.rotation.x = lerp(this.packRoot.rotation.x, 0, f * 2);
        this.packRoot.rotation.y = lerp(this.packRoot.rotation.y, 0, f * 2);
      }
      this.shadow.scale.setScalar(1 - this.packRoot.position.y * 0.15);
    }
    if (this.flying) {
      const fl = this.flying;
      fl.v.y -= 4.5 * dt;
      this.topPivot.position.addScaledVector(fl.v, dt);
      this.topPivot.rotation.x += fl.w.x * dt;
      this.topPivot.rotation.y += fl.w.y * dt;
      this.topPivot.rotation.z += fl.w.z * dt;
      fl.life -= dt / 1.1;
      for (const m of this.topMats) m.opacity = clamp(fl.life * 2);
      if (fl.life <= 0) {
        this.topPivot.visible = false;
        this.flying = null;
      }
    }

    for (const c of this.cards) this.placeCard(c, t);
    if (this.rays.material.opacity > 0) this.rays.rotation.z += dt * 0.25;

    // Sparks.
    const s = this.sparks;
    for (let i = 0; i < s.life.length; i++) {
      if (s.life[i] <= 0) {
        s.col[i * 3] = s.col[i * 3 + 1] = s.col[i * 3 + 2] = 0;
        continue;
      }
      s.life[i] -= dt;
      s.vel[i * 3 + 1] -= 1.6 * dt;
      for (let j = 0; j < 3; j++) {
        s.vel[i * 3 + j] *= 1 - dt * 1.8;
        s.pos[i * 3 + j] += s.vel[i * 3 + j] * dt;
        s.col[i * 3 + j] = s.base[i * 3 + j] * clamp(s.life[i] * 1.5) * (0.6 + 0.4 * Math.sin(t * 30 + i));
      }
    }
    s.points.geometry.attributes.position.needsUpdate = true;
    s.points.geometry.attributes.color.needsUpdate = true;

    this.renderer.render(this.scene, this.camera);
    this.updateHint();
  }

  private updateHint() {
    let kind: HintKind | null = null;
    if (this.phase === 'sealed' && this.dropT >= 1) kind = 'tear';
    else if (this.focused) kind = 'open';
    else if (this.phase === 'closed') kind = this.cards.length > 1 ? 'flipAll' : 'flip';
    else if (this.phase === 'shown' && this.cards.length) kind = this.cards.length > 1 ? 'zoom' : 'open';
    const key = String(kind);
    if (key === this.hintAt) return;
    this.hintAt = key;
    this.hooks.hint(kind);
  }
}
