// Browser-only: the 3D ball machine. A glass globe of tumbling balls, a gold track that winds down round its post, and a
// cup where the winner's ball twists open in a burst of light; the page puts the name over it. `lite` draws the same scene without lights, reflections and shadows, for
// computers without a working graphics chip. Everything is built here from code: shapes, materials, textures and the
// environment the metal reflects, so nothing is fetched. The winners are decided before any of this runs.
import * as THREE from 'three';
import { ballLines, MAX_BALLS, TUMBLE_MS, type BallTurn } from './logic';

export interface BallScene {
  /** Names on the balls in the globe, winners first. */
  balls: string[];
  /** Every winner in the order the balls come out. */
  winners: string[];
  turns: BallTurn[];
  /** The page's own font stack, which has every script the names may use. */
  font: string;
}

/** The strips of the view that the page's own text and buttons cover, in px. */
export interface Insets {
  top: number;
  bottom: number;
}

const COLORS = ['#f0522e', '#f5b82e', '#16a37b', '#2f7de1', '#e84f86', '#7a5cf0', '#ff8a3d', '#22a6c4'];
const INK = '#151826';

const GLOBE = new THREE.Vector3(0, 3.05, 0);
const GLOBE_R = 1.22;
const BALL_R = 0.27;
const CUP = new THREE.Vector3(0, 0.66, 1.55);
/** Turns of the track round the post. */
const COILS = 1.25;
/** Share of a ball's turn, up to the opening, spent on the way from the globe to the cup. */
const TRAVEL_SHARE = 0.84;
/** A ball is on its way at least this long; in a big batch several are on the track at once. */
const MIN_TRAVEL_MS = 620;
/** Turns shorter than this show the name on the ball without opening it. */
const OPEN_TURN_MS = 1000;
/** Frame time to aim for when choosing how finely to draw, in ms. */
const TARGET_FRAME_MS = 22;
/** Coarsest drawing that still looks like a picture, in canvas pixels per CSS pixel; a small view keeps more. */
const MIN_RATIO = 0.55;
const SMALL_VIEW_PX = 200_000;

const clamp01 = (v: number) => Math.min(1, Math.max(0, v));
const smooth = (v: number) => {
  const x = clamp01(v);
  return x * x * (3 - 2 * x);
};

function canvas2d(width: number, height: number): CanvasRenderingContext2D {
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  return canvas.getContext('2d')!;
}

function colorTexture(g: CanvasRenderingContext2D, plain = false): THREE.CanvasTexture {
  const texture = new THREE.CanvasTexture(g.canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  if (plain) {
    texture.generateMipmaps = false;
    texture.minFilter = THREE.LinearFilter;
  } else texture.anisotropy = 4;
  return texture;
}

/** Lite mode: a picture of a lit ball in one material, which stands in for the lights. Stops run from light to dark. */
function matcap(stops: [number, string][], shine: number): THREE.CanvasTexture {
  const g = canvas2d(128, 128);
  const body = g.createRadialGradient(44, 38, 4, 60, 58, 78);
  for (const [at, color] of stops) body.addColorStop(at, color);
  g.fillStyle = body;
  g.fillRect(0, 0, 128, 128);
  const spot = g.createRadialGradient(42, 32, 0, 42, 32, 17);
  spot.addColorStop(0, `rgb(255 255 255 / ${shine})`);
  spot.addColorStop(1, 'rgb(255 255 255 / 0)');
  g.fillStyle = spot;
  g.fillRect(0, 0, 128, 128);
  return colorTexture(g, true);
}

/** Lite mode: the glass globe as one picture that always faces the camera. The glass itself has a radius of 120 px. */
function glassPicture(): THREE.CanvasTexture {
  const g = canvas2d(256, 256);
  const rim = g.createRadialGradient(128, 128, 60, 128, 128, 120);
  rim.addColorStop(0, 'rgb(255 255 255 / 0.03)');
  rim.addColorStop(0.75, 'rgb(255 240 225 / 0.1)');
  rim.addColorStop(1, 'rgb(255 244 232 / 0.55)');
  g.fillStyle = rim;
  g.beginPath();
  g.arc(128, 128, 120, 0, Math.PI * 2);
  g.fill();
  g.translate(84, 62);
  g.rotate(-0.6);
  g.fillStyle = 'rgb(255 255 255 / 0.4)';
  g.beginPath();
  g.ellipse(0, 0, 30, 11, 0, 0, Math.PI * 2);
  g.fill();
  return colorTexture(g, true);
}

/** Largest font size, in px, at which the lines fit a box; leaves that font set on the context. */
function fitFont(g: CanvasRenderingContext2D, lines: string[], width: number, height: number, max: number, font: string): number {
  g.font = `800 100px ${font}`;
  const widest = Math.max(1, ...lines.map((line) => g.measureText(line).width));
  const size = Math.floor(Math.min(max, (width / widest) * 100, height / (lines.length * 1.12)));
  g.font = `800 ${size}px ${font}`;
  return size;
}

function drawLines(g: CanvasRenderingContext2D, lines: string[], x: number, y: number, size: number): void {
  g.textAlign = 'center';
  g.textBaseline = 'middle';
  lines.forEach((line, i) => g.fillText(line, x, y + (i - (lines.length - 1) / 2) * size * 1.12));
}

const BALL_TEX_W = 1024;
const BALL_TEX_H = 512;

/** One ball's surface: its colour, and the name on a white label on both sides. */
class BallSkin {
  private g: CanvasRenderingContext2D;
  readonly texture: THREE.CanvasTexture;
  private text: string | null = null;

  constructor(
    private readonly color: string,
    lite: boolean,
  ) {
    const scale = lite ? 0.5 : 1;
    this.g = canvas2d(BALL_TEX_W * scale, BALL_TEX_H * scale);
    this.g.scale(scale, scale);
    this.texture = colorTexture(this.g, lite);
  }

  print(name: string, font: string): void {
    if (this.text === name) return;
    this.text = name;
    const { g } = this;
    g.fillStyle = this.color;
    g.fillRect(0, 0, BALL_TEX_W, BALL_TEX_H);
    const lines = ballLines(name);
    for (const x of [BALL_TEX_W * 0.25, BALL_TEX_W * 0.75]) {
      g.fillStyle = '#ffffff';
      g.beginPath();
      g.roundRect(x - 178, BALL_TEX_H / 2 - 122, 356, 244, 96);
      g.fill();
      g.fillStyle = INK;
      const size = fitFont(g, lines, 314, lines.length > 1 ? 206 : 170, 128, font);
      drawLines(g, lines, x, BALL_TEX_H / 2 + 4, size);
    }
    // The seam where the two halves meet, away from the labels.
    g.fillStyle = 'rgb(21 24 38 / 0.35)';
    for (const [from, to] of [[0, 78], [434, 590], [946, 1024]]) g.fillRect(from, BALL_TEX_H / 2 - 2, to - from, 4);
    this.texture.needsUpdate = true;
  }
}

/** The light that bursts out of an opening ball. */
function glowTexture(): THREE.CanvasTexture {
  const g = canvas2d(256, 256);
  const glow = g.createRadialGradient(128, 128, 0, 128, 128, 128);
  glow.addColorStop(0, 'rgb(255 250 232 / 1)');
  glow.addColorStop(0.16, 'rgb(255 232 172 / 0.85)');
  glow.addColorStop(0.45, 'rgb(255 188 92 / 0.28)');
  glow.addColorStop(1, 'rgb(255 170 70 / 0)');
  g.fillStyle = glow;
  g.fillRect(0, 0, 256, 256);
  return colorTexture(g, true);
}

/** What gold and glass reflect: a dark warm hall with a few big soft lights. */
function hallEnvironment(renderer: THREE.WebGLRenderer): THREE.Texture {
  const scene = new THREE.Scene();
  const trash: { dispose(): void }[] = [];
  const add = (geometry: THREE.BufferGeometry, color: number, power: number, side: THREE.Side, at: [number, number, number], aim = true) => {
    const material = new THREE.MeshBasicMaterial({ color: new THREE.Color(color).multiplyScalar(power), side });
    const mesh = new THREE.Mesh(geometry, material);
    mesh.position.set(...at);
    if (aim) mesh.lookAt(0, 0, 0);
    scene.add(mesh);
    trash.push(geometry, material);
  };
  add(new THREE.BoxGeometry(20, 14, 20), 0x4a1720, 1, THREE.BackSide, [0, 2, 0], false);
  add(new THREE.PlaneGeometry(7, 3), 0xfff4e2, 7, THREE.DoubleSide, [0, 7, 2]);
  add(new THREE.PlaneGeometry(2.4, 5), 0xffe2b8, 6, THREE.DoubleSide, [7, 3, 5]);
  add(new THREE.PlaneGeometry(0.9, 6), 0xe6eeff, 8, THREE.DoubleSide, [-7, 3, 3]);
  add(new THREE.PlaneGeometry(4, 1.2), 0xffc98a, 2.5, THREE.DoubleSide, [0, 1, 9]);
  const pmrem = new THREE.PMREMGenerator(renderer);
  const texture = pmrem.fromScene(scene, 0.03).texture;
  pmrem.dispose();
  for (const item of trash) item.dispose();
  return texture;
}

const HALL_ASPECT = 1024 / 640;

/** A wine-red hall with out-of-focus lights. */
function backdrop(plain: boolean): THREE.CanvasTexture {
  const g = canvas2d(1024, 640);
  const glow = g.createRadialGradient(512, 300, 20, 512, 320, 640);
  glow.addColorStop(0, '#a02b35');
  glow.addColorStop(0.45, '#6d1a27');
  glow.addColorStop(1, '#2a0a13');
  g.fillStyle = glow;
  g.fillRect(0, 0, 1024, 640);
  let seed = 7;
  const rand = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  for (let i = 0; i < 46; i++) {
    const [x, y, r] = [rand() * 1024, rand() * 400, 8 + rand() * 30];
    const alpha = 0.05 + rand() * 0.13;
    const dot = g.createRadialGradient(x, y, r * 0.7, x, y, r);
    dot.addColorStop(0, `rgb(255 205 120 / ${alpha})`);
    dot.addColorStop(1, 'rgb(255 205 120 / 0)');
    g.fillStyle = dot;
    g.fillRect(x - r, y - r, r * 2, r * 2);
  }
  return colorTexture(g, plain);
}

/** The floor: a lit circle that fades into the backdrop. */
function floorTexture(): THREE.CanvasTexture {
  const g = canvas2d(512, 512);
  const fade = g.createRadialGradient(256, 256, 30, 256, 256, 250);
  fade.addColorStop(0, 'rgb(150 40 50 / 1)');
  fade.addColorStop(0.45, 'rgb(120 30 42 / 0.9)');
  fade.addColorStop(1, 'rgb(70 18 28 / 0)');
  g.fillStyle = fade;
  g.fillRect(0, 0, 512, 512);
  return colorTexture(g);
}

/** Where a ball's centre runs: out of the collar under the globe, round the post, into the cup. */
function trackCurve(): THREE.CatmullRomCurve3 {
  const points: THREE.Vector3[] = [];
  const steps = 40;
  for (let k = 0; k <= steps; k++) {
    const u = k / steps;
    const angle = Math.PI / 2 - (1 - u) * COILS * Math.PI * 2;
    const radius = 0.3 + (CUP.z - 0.3) * smooth(u * 1.9);
    points.push(new THREE.Vector3(Math.cos(angle) * radius, 1.62 + (CUP.y - 1.62) * u, Math.sin(angle) * radius));
  }
  return new THREE.CatmullRomCurve3(points);
}

type SkinMaterial = THREE.MeshStandardMaterial | THREE.MeshMatcapMaterial;
type SkinMesh = THREE.Mesh<THREE.SphereGeometry, SkinMaterial>;

interface Ball {
  mesh: SkinMesh;
  skin: BallSkin;
  velocity: THREE.Vector3;
  spin: THREE.Vector3;
  /** Inside the globe, following the physics. */
  free: boolean;
}

/** The upper or lower half of a ball, wearing its own half of the picture a whole ball wears. */
export function halfBall(upper: boolean): THREE.SphereGeometry {
  const half = new THREE.SphereGeometry(BALL_R, 40, 14, 0, Math.PI * 2, upper ? 0 : Math.PI / 2, Math.PI / 2);
  const uv = half.attributes.uv;
  // three.js spreads the whole picture over whatever part of a sphere it builds.
  for (let i = 0; i < uv.count; i++) uv.setY(i, uv.getY(i) / 2 + (upper ? 0.5 : 0));
  return half;
}

export class BallStage {
  /** Balls knocking together and running over the joints of the track. */
  onClack: () => void = () => {};

  private renderer: THREE.WebGLRenderer;
  private scene = new THREE.Scene();
  private camera = new THREE.PerspectiveCamera(34, 1, 0.1, 40);
  private lookAt = new THREE.Vector3();
  private key: THREE.DirectionalLight;
  private balls: Ball[] = [];
  private curve = trackCurve();
  private glow: THREE.Mesh<THREE.PlaneGeometry, THREE.MeshBasicMaterial>;
  private halves = new THREE.Group();
  private top: SkinMesh;
  private bottom: SkinMesh;
  /** Lite mode: the globe's glass. */
  private glass: THREE.Mesh | null = null;
  private shine: THREE.Texture | null = null;
  private show: BallScene | null = null;
  /** The winner whose colours the opening ball has. */
  private dressed = -1;
  /** The last winner whose ball has left the globe. */
  private launched = -1;
  private exits: THREE.Vector3[] = [];
  private joints = new Map<number, number>();
  private clock = 0;
  private lastClack = 0;
  private ratio = Math.min(2, window.devicePixelRatio || 1);
  private size = { width: 1, height: 1 };
  private insets: Insets = { top: 0, bottom: 0 };

  /** Throws when the browser cannot make a WebGL context. */
  constructor(
    canvas: HTMLCanvasElement,
    private readonly lite: boolean,
  ) {
    this.renderer = new THREE.WebGLRenderer({ canvas, antialias: !lite, powerPreference: 'high-performance' });
    this.scene.background = backdrop(lite);
    if (lite) {
      this.shine = matcap([[0, '#ffffff'], [0.45, '#f2f2f2'], [0.8, '#b4b0b4'], [1, '#77707a']], 1);
    } else {
      this.renderer.toneMapping = THREE.NeutralToneMapping;
      this.renderer.toneMappingExposure = 1.05;
      this.renderer.shadowMap.enabled = true;
      this.renderer.shadowMap.type = THREE.PCFShadowMap;
      this.scene.environment = hallEnvironment(this.renderer);
      this.scene.environmentIntensity = 0.75;
    }

    this.key = new THREE.DirectionalLight(0xfff1dc, 2.3);
    this.key.position.set(3, 7, 5);
    this.key.target.position.set(0, 1.4, 0);
    this.key.castShadow = !lite;
    this.key.shadow.mapSize.set(1024, 1024);
    Object.assign(this.key.shadow.camera, { left: -3.2, right: 3.2, top: 3.6, bottom: -3.2, near: 2, far: 16 });
    this.key.shadow.normalBias = 0.03;
    if (!lite) this.scene.add(this.key, this.key.target, new THREE.HemisphereLight(0xffe9d2, 0x5a1c26, 0.9));

    this.buildMachine();

    const sphere = new THREE.SphereGeometry(BALL_R, lite ? 24 : 32, lite ? 14 : 20);
    for (let i = 0; i < MAX_BALLS; i++) {
      const skin = new BallSkin(COLORS[i % COLORS.length], lite);
      const mesh: SkinMesh = new THREE.Mesh(sphere, this.skinMaterial(skin.texture));
      mesh.castShadow = true;
      this.scene.add(mesh);
      this.balls.push({ mesh, skin, velocity: new THREE.Vector3(), spin: new THREE.Vector3(), free: false });
    }

    const half = (upper: boolean) => {
      const material = this.skinMaterial(this.balls[0].skin.texture);
      material.side = THREE.DoubleSide;
      const mesh: SkinMesh = new THREE.Mesh(halfBall(upper), material);
      mesh.castShadow = true;
      return mesh;
    };
    this.top = half(true);
    this.bottom = half(false);
    this.halves.add(this.top, this.bottom);
    this.scene.add(this.halves);

    this.glow = new THREE.Mesh(
      new THREE.PlaneGeometry(1, 1),
      new THREE.MeshBasicMaterial({ map: glowTexture(), transparent: true, toneMapped: false, depthTest: false, depthWrite: false, blending: THREE.AdditiveBlending }),
    );
    this.glow.renderOrder = 10;
    this.scene.add(this.glow);
  }

  private skinMaterial(map: THREE.Texture): SkinMaterial {
    return this.lite ? new THREE.MeshMatcapMaterial({ map, matcap: this.shine }) : new THREE.MeshStandardMaterial({ map, roughness: 0.32 });
  }

  private buildMachine(): void {
    const { lite } = this;
    const painted = (stops: [number, string][], shine: number) => new THREE.MeshMatcapMaterial({ matcap: matcap(stops, shine) });
    const gold = lite
      ? painted([[0, '#fff0b8'], [0.3, '#f0bf55'], [0.55, '#a8701f'], [0.75, '#e2a840'], [1, '#6b3f12']], 0.9)
      : new THREE.MeshStandardMaterial({ color: 0xffc65c, metalness: 1, roughness: 0.27, envMapIntensity: 2.4 });
    const lacquer = lite
      ? painted([[0, '#ff7a68'], [0.35, '#cf2f33'], [0.8, '#7a141f'], [1, '#430a13']], 0.75)
      : new THREE.MeshStandardMaterial({ color: 0xa82329, metalness: 0.1, roughness: 0.28 });
    const dark = lite ? new THREE.MeshBasicMaterial({ color: 0x1d080c }) : new THREE.MeshStandardMaterial({ color: 0x2a0d12, roughness: 0.7 });
    const add = (geometry: THREE.BufferGeometry, material: THREE.Material, at = new THREE.Vector3(), shadow = true) => {
      const mesh = new THREE.Mesh(geometry, material);
      mesh.position.copy(at);
      mesh.castShadow = shadow;
      mesh.receiveShadow = shadow;
      this.scene.add(mesh);
      return mesh;
    };
    const lathe = (profile: [number, number][]) => new THREE.LatheGeometry(profile.map(([x, y]) => new THREE.Vector2(x, y)), 48);

    const floor = add(
      new THREE.CircleGeometry(6.5, 48).rotateX(-Math.PI / 2),
      lite
        ? new THREE.MeshBasicMaterial({ map: floorTexture(), transparent: true })
        : new THREE.MeshStandardMaterial({ map: floorTexture(), color: 0x8a8a8a, transparent: true, roughness: 0.55, envMapIntensity: 0.4 }),
    );
    floor.castShadow = false;

    // Foot, post and the collar the globe sits in.
    add(lathe([[0, 0], [0.92, 0], [0.92, 0.1], [0.84, 0.18], [0.5, 0.24], [0.3, 0.36], [0, 0.36]]), lacquer);
    add(new THREE.TorusGeometry(0.86, 0.035, 10, 64).rotateX(Math.PI / 2), gold, new THREE.Vector3(0, 0.17, 0));
    add(lathe([[0.13, 0.3], [0.13, 1.3], [0.2, 1.42], [0.44, 1.78], [0.62, 1.98], [0.58, 2.04], [0, 2.0]]), lacquer);
    add(new THREE.TorusGeometry(0.6, 0.045, 12, 64).rotateX(Math.PI / 2), gold, new THREE.Vector3(0, 2.0, 0));
    add(new THREE.TorusGeometry(0.15, 0.03, 10, 40).rotateX(Math.PI / 2), gold, new THREE.Vector3(0, 1.32, 0));

    // Globe: the far side is drawn before the balls and the near side after them.
    if (lite) {
      const size = (GLOBE_R * 2 * 256) / 240;
      this.glass = add(new THREE.PlaneGeometry(size, size), new THREE.MeshBasicMaterial({ map: glassPicture(), transparent: true, depthWrite: false }), GLOBE, false);
      this.glass.renderOrder = 5;
    }
    const glass = (side: THREE.Side, opacity: number) =>
      new THREE.MeshStandardMaterial({ color: 0xffffff, transparent: true, opacity, roughness: 0.04, metalness: 0, envMapIntensity: 2.2, depthWrite: false, side });
    const shell = new THREE.SphereGeometry(GLOBE_R, 64, 40);
    if (!lite) {
      add(shell, glass(THREE.BackSide, 0.1), GLOBE, false).renderOrder = -1;
      add(shell, glass(THREE.FrontSide, 0.13), GLOBE, false).renderOrder = 5;
    }
    // Gold hoops hold the globe, clear of the balls' faces.
    add(new THREE.TorusGeometry(GLOBE_R + 0.03, 0.035, 12, 96).rotateY(Math.PI / 2), gold, GLOBE);
    add(lathe([[0, 0], [0.24, 0], [0.16, 0.06], [0.05, 0.1], [0.08, 0.17], [0.05, 0.24], [0, 0.26]]), gold, new THREE.Vector3(0, GLOBE.y + GLOBE_R - 0.01, 0));

    // Two rails under the path of the balls, tied together and held by thin struts from the post.
    const up = new THREE.Vector3(0, 1, 0);
    const samples = 110;
    const [along, around] = lite ? [90, 6] : [160, 8];
    const rails: THREE.Vector3[][] = [[], []];
    for (let i = 0; i <= samples; i++) {
      const u = i / samples;
      const point = this.curve.getPoint(u * 0.985);
      const side = this.curve.getTangent(u * 0.985).cross(up).normalize();
      rails.forEach((rail, k) => rail.push(point.clone().addScaledVector(side, k ? 0.16 : -0.16).addScaledVector(up, -BALL_R * 0.84)));
    }
    for (const rail of rails) add(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(rail), along, 0.026, around), gold);
    const rod = (from: THREE.Vector3, to: THREE.Vector3, radius: number) => {
      const mesh = add(new THREE.CylinderGeometry(radius, radius, from.distanceTo(to), 8), gold, from.clone().lerp(to, 0.5));
      mesh.quaternion.setFromUnitVectors(up, to.clone().sub(from).normalize());
    };
    for (let i = 22; i < samples - 6; i += 11) {
      const [left, right] = [rails[0][i], rails[1][i]];
      rod(left, right, 0.014);
      const middle = left.clone().lerp(right, 0.5);
      rod(middle, new THREE.Vector3(0, middle.y - 0.12, 0), 0.012);
    }

    // The cup on its own little stand.
    const cup = new THREE.Vector3(CUP.x, CUP.y - BALL_R, CUP.z);
    add(lathe([[0, -cup.y], [0.26, -cup.y], [0.26, 0.03 - cup.y], [0.04, 0.05 - cup.y], [0.05, -0.08], [0.15, -0.06], [0.27, 0.03], [0.32, 0.14], [0.3, 0.14], [0.25, 0.05], [0.14, -0.02], [0, -0.03]]), gold, cup);
    // The mouth in the collar where the balls come out: a short housing with a gold ring round a dark hole.
    const mouth = this.curve.getPoint(0.03);
    const outward = this.curve.getTangent(0.03).setY(0).normalize();
    const facing = new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 0, 1), outward);
    const behind = mouth.clone().addScaledVector(outward, -0.12);
    add(new THREE.SphereGeometry(0.33, 28, 18), lacquer, mouth.clone().addScaledVector(outward, -0.28));
    add(new THREE.TorusGeometry(0.29, 0.035, 10, 40), gold, behind).quaternion.copy(facing);
    add(new THREE.CircleGeometry(0.29, 32), dark, behind.clone().addScaledVector(outward, 0.012)).quaternion.copy(facing);
  }

  resize(width: number, height: number, insets = this.insets): void {
    if (width < 1 || height < 1) return;
    this.size = { width, height };
    this.insets = insets;
    this.renderer.setPixelRatio(this.ratio);
    this.renderer.setSize(width, height, false);
    this.camera.aspect = width / height;
    // The middle of the picture moves to the middle of what the page leaves free.
    this.camera.setViewOffset(width, height, 0, (insets.bottom - insets.top) / 2, width, height);
    // The backdrop covers the view without being stretched.
    const hall = this.scene.background as THREE.Texture;
    const shape = this.camera.aspect / HALL_ASPECT;
    hall.repeat.set(Math.min(1, shape), Math.min(1, 1 / shape));
    hall.offset.set((1 - hall.repeat.x) / 2, (1 - hall.repeat.y) / 2);
  }

  /** Puts the balls of a draw into the globe. */
  prepare(show: BallScene): void {
    this.show = show;
    this.clock = 0;
    this.lastClack = 0;
    this.dressed = -1;
    this.launched = -1;
    this.exits = [];
    this.joints.clear();
    this.halves.visible = false;
    this.glow.visible = false;
    // Winners take random places, so nobody can spot them before they come out.
    const places = Array.from({ length: MAX_BALLS }, (_, i) => i).sort(() => Math.random() - 0.5);
    this.balls.forEach((ball, i) => {
      ball.free = i < show.balls.length;
      ball.mesh.visible = ball.free;
      ball.mesh.scale.setScalar(1);
      if (!ball.free) return;
      ball.skin.print(show.balls[i], show.font);
      const place = places[i];
      const layer = Math.floor(place / 8);
      const angle = (place % 8) * (Math.PI / 4) + layer * 0.4;
      const radius = place % 8 === 0 && layer === 0 ? 0.05 : 0.68;
      ball.mesh.position.set(Math.cos(angle) * radius, GLOBE.y - 0.55 + layer * 0.55, Math.sin(angle) * radius);
      ball.velocity.set(Math.random() - 0.5, Math.random(), Math.random() - 0.5).multiplyScalar(2);
      ball.spin.set(Math.random() - 0.5, Math.random() - 0.5, Math.random() - 0.5).multiplyScalar(5);
      ball.mesh.rotation.set((Math.random() - 0.5) * 0.9, Math.random() * Math.PI * 2, (Math.random() - 0.5) * 0.9);
    });
    this.camera.position.copy(this.wideView().at);
    this.lookAt.copy(this.wideView().look);
    this.aim();
  }

  /**
   * Builds the shaders and uploads the textures, then picks a resolution this device can draw smoothly. Returns false
   * when it is too slow at any resolution.
   */
  async warm(): Promise<boolean> {
    this.halves.visible = this.glow.visible = true;
    await this.renderer.compileAsync(this.scene, this.camera);
    this.render();
    this.halves.visible = this.glow.visible = false;
    const pixel = new Uint8Array(4);
    const gl = this.renderer.getContext();
    const frameTime = () => {
      const start = performance.now();
      for (let i = 0; i < 2; i++) {
        this.render();
        // Reading a pixel back waits until the drawing is really done.
        gl.readPixels(0, 0, 1, 1, gl.RGBA, gl.UNSIGNED_BYTE, pixel);
      }
      return (performance.now() - start) / 2;
    };
    frameTime();
    const floor = Math.max(MIN_RATIO, Math.min(1, Math.sqrt(SMALL_VIEW_PX / (this.size.width * this.size.height))));
    for (let i = 0; i < 4; i++) {
      if (frameTime() <= TARGET_FRAME_MS) return true;
      if (this.key.castShadow) this.key.castShadow = false;
      this.ratio = Math.max(floor, this.ratio * 0.72);
      this.resize(this.size.width, this.size.height);
      this.render();
    }
    return frameTime() <= TARGET_FRAME_MS;
  }

  render(): void {
    this.renderer.render(this.scene, this.camera);
  }

  /** Moves everything to `clock` ms into the show. `step` is the time since the last call, in ms. */
  update(clock: number, step: number): void {
    const show = this.show;
    if (!show) return;
    this.clock = clock;
    const dt = Math.min(0.1, step / 1000);
    const turns = show.turns;
    const t = clock - TUMBLE_MS;
    let current = 0;
    while (current < turns.length - 1 && t >= turns[current].end) current++;

    const lastExit = turns.at(-1)!.start + 500;
    const power = smooth(clock / 500) * (t > lastExit ? 0.45 : 1);
    const substeps = dt > 0.024 ? 3 : 2;
    for (let i = 0; i < substeps; i++) this.tumble(dt / substeps, power);
    for (let i = Math.max(0, current - 1); i < turns.length; i++) {
      const travel = this.travelOf(turns[i]);
      if (t < travel.from) break;
      this.guide(i, t, travel);
    }
    this.openCurrent(current, t);
    this.follow(current, t, dt);
  }

  private travelOf(turn: BallTurn): { from: number; ms: number } {
    const ms = Math.max(MIN_TRAVEL_MS, (turn.open - turn.start) * TRAVEL_SHARE);
    const arrive = turn.start + (turn.open - turn.start) * TRAVEL_SHARE;
    // Never before the tumbling is over, even for the first balls of a very fast batch.
    const from = Math.max(0, arrive - ms);
    return { from, ms: arrive - from };
  }

  private ballOf(winner: number): Ball {
    return this.balls[winner % Math.min(MAX_BALLS, this.show!.balls.length)];
  }

  /** The ball of one winner on its way: sinks to the collar, runs down the track, waits in the cup. */
  private guide(winner: number, t: number, travel: { from: number; ms: number }): void {
    const show = this.show!;
    const ball = this.ballOf(winner);
    if (winner > this.launched) {
      this.launched = winner;
      // Its ball may have been out before with another name: it goes back to the globe reprinted.
      if (!ball.free) ball.mesh.position.set(0, GLOBE.y - 0.5, 0);
      ball.skin.print(show.winners[winner], show.font);
      ball.free = false;
      this.exits[winner] = ball.mesh.position.clone();
    }
    const later = winner + Math.min(MAX_BALLS, show.balls.length);
    if (later <= this.launched) return;
    // The next ball in the cup sends this one away.
    const next = show.turns[winner + 1];
    const gone = next ? this.travelOf(next).from + this.travelOf(next).ms * 0.8 : Infinity;
    ball.mesh.visible = t < gone;
    if (!ball.mesh.visible) return;

    const u = clamp01((t - travel.from) / travel.ms);
    const sink = 0.2;
    const mesh = ball.mesh;
    if (u < sink) {
      const k = smooth(u / sink);
      const from = this.exits[winner];
      const mouth = this.curve.getPoint(0);
      const floor = new THREE.Vector3(0, GLOBE.y - GLOBE_R + BALL_R * 1.1, 0);
      if (k < 0.6) mesh.position.lerpVectors(from, floor, k / 0.6);
      else mesh.position.lerpVectors(floor, mouth, (k - 0.6) / 0.4);
      return;
    }
    // Gathers speed on the way down and settles into the cup.
    const run = (u - sink) / (1 - sink);
    const s = run < 0.88 ? 0.93 * (0.55 * (run / 0.88) + 0.45 * (run / 0.88) ** 2) : 0.93 + 0.07 * Math.sin(((run - 0.88) / 0.12) * (Math.PI / 2));
    const before = mesh.position.clone();
    this.curve.getPoint(s, mesh.position);
    const move = mesh.position.clone().sub(before);
    const distance = move.length();
    if (distance > 0.0005 && run < 0.9) {
      const axis = new THREE.Vector3(0, 1, 0).cross(move).normalize();
      mesh.quaternion.premultiply(new THREE.Quaternion().setFromAxisAngle(axis, distance / BALL_R));
    }
    const joint = Math.floor(s * 12);
    if (joint !== (this.joints.get(winner) ?? 0)) {
      this.joints.set(winner, joint);
      this.clack();
    }
    // Turns its label to the audience as it settles.
    if (run > 0.72) mesh.quaternion.slerp(this.facing(mesh.position), smooth((run - 0.72) / 0.28));
  }

  /** The way a ball at a point has to turn for its label to face the camera. */
  private facing(from: THREE.Vector3): THREE.Quaternion {
    const to = this.camera.position.clone().sub(from);
    const yaw = Math.atan2(to.x, to.z);
    const pitch = Math.atan2(to.y, Math.hypot(to.x, to.z));
    // The label's centre is at +z of the sphere's own axes.
    return new THREE.Quaternion().setFromEuler(new THREE.Euler(-pitch * 0.8, yaw, 0, 'YXZ'));
  }

  /** The current winner's ball twists open and light comes out of it. */
  private openCurrent(winner: number, t: number): void {
    const show = this.show!;
    const turn = show.turns[winner];
    const ms = turn.end - turn.start;
    const opening = ms >= OPEN_TURN_MS && t >= turn.start + (turn.open - turn.start) * TRAVEL_SHARE;
    this.halves.visible = opening;
    this.glow.visible = false;
    if (!opening) return;
    const ball = this.ballOf(winner);
    ball.mesh.visible = false;
    if (this.dressed !== winner) {
      this.dressed = winner;
      this.top.material.map = this.bottom.material.map = ball.skin.texture;
    }
    // Twist first, then the lid lifts off; it opens at `open`, when the winner is announced.
    const wait = turn.start + (turn.open - turn.start) * TRAVEL_SHARE;
    const twist = smooth((t - wait) / (turn.open - wait));
    const lift = smooth((t - turn.open + ms * 0.02) / (ms * 0.12));
    this.halves.position.copy(CUP);
    this.halves.quaternion.copy(this.facing(CUP));
    this.top.rotation.y = twist * Math.PI * 1.5;
    this.top.position.set(-0.36 * lift, 0.34 * lift + 0.02 * twist, -0.08 * lift);
    this.top.rotation.z = lift * 1.15;

    // A gleam through the seam while it twists, then the burst.
    this.glow.visible = true;
    this.glow.position.copy(CUP);
    this.glow.quaternion.copy(this.camera.quaternion);
    this.glow.scale.setScalar(0.7 * twist + 4.2 * lift);
    this.glow.material.opacity = 0.45 * twist + 0.55 * lift;
  }

  /** Balls thrown about inside the globe by a jet of air from below. */
  private tumble(dt: number, power: number): void {
    const free = this.balls.filter((ball) => ball.free);
    const room = GLOBE_R - BALL_R - 0.02;
    const offset = new THREE.Vector3();
    const now = this.clock / 1000;
    for (const ball of free) {
      const { position } = ball.mesh;
      const v = ball.velocity;
      offset.copy(position).sub(GLOBE);
      const middle = Math.max(0, 1 - Math.hypot(offset.x, offset.z) / 0.75);
      const low = clamp01((0.9 - offset.y) / 1.6);
      v.y += (-9 + power * (middle * low * 46 + 4)) * dt;
      // The jet wanders, so the pile never settles into a pattern.
      v.x += power * (Math.sin(now * 2.3) * 5 - offset.z * 5) * dt;
      v.z += power * (Math.cos(now * 1.9) * 5 + offset.x * 5) * dt;
      v.multiplyScalar(1 - 0.35 * dt);
      if (v.lengthSq() > 30) v.setLength(5.4);
      position.addScaledVector(v, dt);
      offset.copy(position).sub(GLOBE);
      const distance = offset.length();
      if (distance > room) {
        offset.divideScalar(distance);
        position.copy(GLOBE).addScaledVector(offset, room);
        const out = v.dot(offset);
        if (out > 0) {
          v.addScaledVector(offset, -1.65 * out);
          ball.spin.addScaledVector(offset.clone().cross(v), 0.9);
        }
      }
      ball.spin.multiplyScalar(1 - 1.1 * dt);
      if (ball.spin.lengthSq() > 49) ball.spin.setLength(7);
      const turn = ball.spin.length() * dt;
      if (turn > 0.0001) ball.mesh.quaternion.premultiply(new THREE.Quaternion().setFromAxisAngle(offset.copy(ball.spin).normalize(), turn));
    }
    for (let i = 0; i < free.length; i++) {
      for (let j = i + 1; j < free.length; j++) {
        const [a, b] = [free[i], free[j]];
        offset.copy(b.mesh.position).sub(a.mesh.position);
        const distance = offset.length();
        if (distance >= BALL_R * 2 || distance === 0) continue;
        offset.divideScalar(distance);
        const overlap = (BALL_R * 2 - distance) / 2;
        a.mesh.position.addScaledVector(offset, -overlap);
        b.mesh.position.addScaledVector(offset, overlap);
        const closing = a.velocity.dot(offset) - b.velocity.dot(offset);
        if (closing <= 0) continue;
        a.velocity.addScaledVector(offset, -0.9 * closing);
        b.velocity.addScaledVector(offset, 0.9 * closing);
        if (closing > 2.4) this.clack();
      }
    }
  }

  private clack(): void {
    if (this.clock - this.lastClack < 85) return;
    this.lastClack = this.clock;
    this.onClack();
  }

  /** Steps back on a narrow screen, so the machine still fits across it. */
  private back(): number {
    return Math.max(1, 0.98 / this.camera.aspect);
  }

  /** Steps back further for the whole machine when the page's text takes some of the height. */
  private wideBack(): number {
    const { top, bottom } = this.insets;
    return Math.max(this.back(), 1.07 / (1 - Math.min(0.45, (top + bottom) / this.size.height)));
  }

  private wideView(): { at: THREE.Vector3; look: THREE.Vector3 } {
    return { at: new THREE.Vector3(0.5, 2.75, 7.9 * this.wideBack()), look: new THREE.Vector3(0, 2.18, 0) };
  }

  /** Starts on the whole machine, follows the first ball down, and ends close to the cup. */
  private follow(winner: number, t: number, dt: number): void {
    const wide = this.wideView();
    const back = this.back();
    const cup = { at: new THREE.Vector3(0.25, 1.35, CUP.z + 3.5 * back), look: new THREE.Vector3(0, 0.8, CUP.z) };
    const turn = this.show!.turns[winner];
    const travel = this.travelOf(turn);
    const u = clamp01((t - travel.from) / travel.ms);
    let view = wide;
    let speed = 2.4;
    if (t >= 0) {
      if (winner === 0) {
        const ball = this.ballOf(0).mesh.position;
        const near = {
          at: new THREE.Vector3(ball.x * 0.55 + 0.2, ball.y + 0.75, Math.max(ball.z, 0) * 0.6 + 4.1 * Math.sqrt(back)),
          look: new THREE.Vector3(ball.x * 0.8, ball.y + 0.05, ball.z * 0.8),
        };
        view = u >= 0.86 ? cup : near;
        speed = u >= 0.86 ? 4.2 : 3.4;
      } else {
        // From the second ball on the camera stays by the cup: swinging back for every ball would be tiring to watch.
        view = turn.end - turn.start >= OPEN_TURN_MS ? cup : { at: new THREE.Vector3(0.3, 1.8, CUP.z + 4.2 * back), look: new THREE.Vector3(0, 1.1, CUP.z * 0.6) };
        speed = 2.2;
      }
    }
    const k = 1 - Math.exp(-speed * dt);
    this.camera.position.lerp(view.at, k);
    this.lookAt.lerp(view.look, k);
    this.aim();
  }

  private aim(): void {
    this.camera.lookAt(this.lookAt);
    this.camera.updateMatrixWorld();
    this.glass?.quaternion.copy(this.camera.quaternion);
  }

  dispose(): void {
    this.scene.traverse((item) => {
      if (!(item instanceof THREE.Mesh)) return;
      item.geometry.dispose();
      const material = item.material as SkinMaterial;
      material.map?.dispose();
      if (material instanceof THREE.MeshMatcapMaterial) material.matcap?.dispose();
      material.dispose();
    });
    (this.scene.background as THREE.Texture).dispose();
    this.scene.environment?.dispose();
    this.key.dispose();
    this.renderer.dispose();
    if (!this.renderer.getContext().isContextLost()) this.renderer.forceContextLoss();
  }
}
