// The photo studio the 3D tools stand in: an environment map built from softboxes and strip lights (what metal and glass
// reflect), the key light with soft shadows, a concrete floor that curves up into a back wall, and the post-processing
// chain (ambient occlusion, bloom, multisampling, filmic tone mapping) that makes the render read as a photograph.
import * as THREE from 'three';
import { EffectComposer } from 'three/addons/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/addons/postprocessing/RenderPass.js';
import { GTAOPass } from 'three/addons/postprocessing/GTAOPass.js';
import { UnrealBloomPass } from 'three/addons/postprocessing/UnrealBloomPass.js';
import { OutputPass } from 'three/addons/postprocessing/OutputPass.js';
import { concrete, type PbrSet } from './pbr';

/** HDR-bright panel for the environment scene. */
function panel(w: number, h: number, power: number, at: THREE.Vector3, tint = 0xffffff): THREE.Mesh {
  const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ color: new THREE.Color(tint).multiplyScalar(power), side: THREE.DoubleSide }));
  m.position.copy(at);
  m.lookAt(0, 0.5, 0);
  return m;
}

function disposeScene(s: THREE.Scene) {
  s.traverse((o) => {
    if (o instanceof THREE.Mesh) {
      o.geometry.dispose();
      (o.material as THREE.Material).dispose();
    }
  });
}

/**
 * The environment map: a dark studio with a big overhead softbox, a warm key box, cool strip lights at the sides and
 * rims behind; long strip reflections down chrome columns are what make metal look real.
 */
export function studioEnvironment(renderer: THREE.WebGLRenderer): THREE.Texture {
  const pmrem = new THREE.PMREMGenerator(renderer);
  const s = new THREE.Scene();
  // Room shell: near-black walls, a slightly lighter floor so undersides pick up a little bounce.
  const shell = new THREE.Mesh(
    new THREE.BoxGeometry(24, 14, 24),
    new THREE.MeshBasicMaterial({ color: new THREE.Color(0x0b0c0e), side: THREE.BackSide }),
  );
  shell.position.y = 6;
  s.add(shell);
  const floor = new THREE.Mesh(new THREE.PlaneGeometry(24, 24), new THREE.MeshBasicMaterial({ color: new THREE.Color(0x2a2b2e) }));
  floor.rotation.x = -Math.PI / 2;
  floor.position.y = -0.9;
  s.add(floor);
  s.add(panel(7, 3.5, 5, new THREE.Vector3(0, 7.5, 1.5)));
  s.add(panel(3.5, 4.5, 6, new THREE.Vector3(6.5, 3.5, 5.5), 0xfff0dc));
  s.add(panel(0.7, 6, 9, new THREE.Vector3(-7, 3, 1.5), 0xdce8ff));
  s.add(panel(0.5, 5, 7, new THREE.Vector3(4.5, 3, -7), 0xe8f0ff));
  s.add(panel(0.5, 5, 7, new THREE.Vector3(-4.5, 3, -7), 0xe8f0ff));
  s.add(panel(5, 1.4, 0.8, new THREE.Vector3(0, 0.4, 8)));
  const env = pmrem.fromScene(s, 0.02).texture;
  disposeScene(s);
  pmrem.dispose();
  return env;
}

/** Where the studio walls stand: the back wall where it always was, the sides and front far enough out that the camera never reaches them. */
export const STUDIO = { back: -3.6, side: 10, front: 12, corner: 5, cove: 2.4, top: 12 };

/** Points round the foot of the walls (a rounded rectangle in x/z), counter-clockwise seen from above, with the inward normal at each. */
function outline(inset: number): { x: number; z: number; nx: number; nz: number }[] {
  const { back, side, front, corner } = STUDIO;
  const r = corner - inset;
  const out: { x: number; z: number; nx: number; nz: number }[] = [];
  // Corner centres in walking order (back-left, back-right, front-right, front-left), each with the direction its
  // arc starts from; each arc turns 90°, and the straight walls join one arc's end to the next one's start.
  const cx = side - corner;
  const corners: [number, number, number][] = [
    [-cx, back + corner, Math.PI],
    [cx, back + corner, Math.PI * 1.5],
    [cx, front - corner, 0],
    [-cx, front - corner, Math.PI * 0.5],
  ];
  const seg = 24;
  for (const [x0, z0, t0] of corners) {
    for (let i = 0; i <= seg; i++) {
      const t = t0 + (i / seg) * (Math.PI / 2);
      const ox = Math.cos(t);
      const oz = Math.sin(t);
      out.push({ x: x0 + ox * r, z: z0 + oz * r, nx: -ox, nz: -oz });
    }
  }
  return out;
}

/**
 * A photo studio's infinity cove that goes all the way round: a polished concrete floor that curves up into walls on
 * every side, so the camera can turn and pull back without ever seeing an edge or the empty space past it.
 */
export function cyclorama(floorY: number): { mesh: THREE.Group; pbr: PbrSet } {
  const { cove, top } = STUDIO;
  const pbr = concrete(17, [1, 1]);
  const mat = new THREE.MeshStandardMaterial({
    map: pbr.map,
    roughnessMap: pbr.roughnessMap,
    normalMap: pbr.normalMap,
    normalScale: new THREE.Vector2(0.6, 0.6),
    roughness: 1,
    metalness: 0,
    envMapIntensity: 0.7,
    side: THREE.DoubleSide,
  });
  const group = new THREE.Group();

  // Flat floor inside the line where the cove starts, textured from above.
  const inner = outline(cove);
  const shape = new THREE.Shape(inner.map((p) => new THREE.Vector2(p.x, -p.z)));
  const floorGeo = new THREE.ShapeGeometry(shape, 8);
  floorGeo.rotateX(-Math.PI / 2);
  floorGeo.translate(0, floorY, 0);
  const fp = floorGeo.attributes.position;
  const fuv = floorGeo.attributes.uv;
  for (let i = 0; i < fp.count; i++) fuv.setXY(i, fp.getX(i) / 3, -fp.getZ(i) / 3);
  floorGeo.computeVertexNormals();
  floorGeo.computeTangents?.();

  // Cove and walls: the cross-section (quarter circle, then straight up) swept along the outline.
  const prof: [number, number][] = []; // [inset from the wall, height above the floor]
  for (let i = 0; i <= 16; i++) {
    const a = (i / 16) * (Math.PI / 2);
    prof.push([cove - Math.sin(a) * cove, cove - Math.cos(a) * cove]);
  }
  for (let i = 1; i <= 8; i++) prof.push([0, cove + ((top - cove) * i) / 8]);
  const foot = outline(0);
  const ring = foot.concat([foot[0]]);
  const pos: number[] = [];
  const uv: number[] = [];
  const idx: number[] = [];
  let along = 0;
  for (let k = 0; k < ring.length; k++) {
    if (k > 0) along += Math.hypot(ring[k].x - ring[k - 1].x, ring[k].z - ring[k - 1].z);
    const p = ring[k];
    let arc = 0;
    for (let r = 0; r < prof.length; r++) {
      if (r > 0) arc += Math.hypot(prof[r][0] - prof[r - 1][0], prof[r][1] - prof[r - 1][1]);
      pos.push(p.x + p.nx * prof[r][0], floorY + prof[r][1], p.z + p.nz * prof[r][0]);
      uv.push(along / 3, arc / 3);
    }
  }
  const rows = prof.length;
  for (let k = 0; k + 1 < ring.length; k++) {
    for (let r = 0; r + 1 < rows; r++) {
      const a = k * rows + r;
      const b = a + rows;
      idx.push(a, a + 1, b, a + 1, b + 1, b);
    }
  }
  const wallGeo = new THREE.BufferGeometry();
  wallGeo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  wallGeo.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2));
  wallGeo.setIndex(idx);
  wallGeo.computeVertexNormals();
  wallGeo.computeTangents?.();

  for (const g of [floorGeo, wallGeo]) {
    const m = new THREE.Mesh(g, mat);
    m.receiveShadow = true;
    group.add(m);
  }
  return { mesh: group, pbr };
}

/** Key, fill and rim lights. Only the key casts shadows (soft, from a wide spot like a softbox). */
export function studioLights(scene: THREE.Scene, high: boolean) {
  const key = new THREE.SpotLight(0xfff4e6, 70, 0, 0.62, 0.95, 2);
  key.position.set(2.4, 5.2, 3.4);
  key.target.position.set(0, 0.3, 0);
  key.castShadow = true;
  key.shadow.mapSize.set(high ? 4096 : 2048, high ? 4096 : 2048);
  key.shadow.camera.near = 2;
  key.shadow.camera.far = 14;
  key.shadow.bias = -0.00012;
  key.shadow.normalBias = 0.015;
  key.shadow.radius = 6;
  key.shadow.blurSamples = 16;
  scene.add(key, key.target);
  const rim = new THREE.SpotLight(0xcfe0ff, 45, 0, 0.7, 0.9, 2);
  rim.position.set(-3, 3.8, -3.2);
  rim.target.position.set(0, 0.4, 0);
  scene.add(rim, rim.target);
  const fill = new THREE.HemisphereLight(0xd8e4ff, 0x1a1612, 0.18);
  scene.add(fill);
}

/** A GTAO pass that also skips objects marked `userData.noAO` (glass: it should not darken what is behind it). */
class SelectiveGTAO extends GTAOPass {
  _overrideVisibility() {
    // @ts-expect-error: private in the typings, a plain method at runtime.
    super._overrideVisibility();
    const cache = (this as unknown as { _visibilityCache: THREE.Object3D[] })._visibilityCache;
    this.scene.traverse((o) => {
      if (o.userData.noAO && o.visible) {
        o.visible = false;
        cache.push(o);
      }
    });
  }
}

export class Post {
  readonly composer: EffectComposer;
  private ao: SelectiveGTAO | null = null;
  private bloom: UnrealBloomPass;
  private target: THREE.WebGLRenderTarget;

  constructor(
    renderer: THREE.WebGLRenderer,
    scene: THREE.Scene,
    camera: THREE.Camera,
    high: boolean,
  ) {
    this.target = new THREE.WebGLRenderTarget(1, 1, { type: THREE.HalfFloatType, samples: high ? 4 : 2 });
    this.composer = new EffectComposer(renderer, this.target);
    this.composer.addPass(new RenderPass(scene, camera));
    if (high) {
      this.ao = new SelectiveGTAO(scene, camera, 1, 1);
      this.ao.updateGtaoMaterial({ radius: 0.32, distanceExponent: 1.6, thickness: 1.2, scale: 1, samples: 16 });
      this.ao.updatePdMaterial({ lumaPhi: 10, depthPhi: 2, normalPhi: 3, radius: 6, rings: 2, samples: 16 });
      this.ao.blendIntensity = 0.9;
      this.composer.addPass(this.ao);
    }
    this.bloom = new UnrealBloomPass(new THREE.Vector2(1, 1), 0.22, 0.45, 0.95);
    this.composer.addPass(this.bloom);
    this.composer.addPass(new OutputPass());
  }

  setSize(w: number, h: number, ratio: number) {
    this.composer.setPixelRatio(ratio);
    this.composer.setSize(w, h);
  }

  render() {
    this.composer.render();
  }

  /** Compiles the shaders of everything in the scene, hidden things included, for the target this chain draws into. */
  warm(scene: THREE.Scene, camera: THREE.Camera) {
    const { renderer } = this.composer;
    const was = renderer.getRenderTarget();
    renderer.setRenderTarget(this.target);
    renderer.compile(scene, camera);
    renderer.setRenderTarget(was);
  }

  /** Drop the expensive passes when the device cannot keep up. */
  lighten() {
    if (this.ao) this.ao.enabled = false;
  }

  dispose() {
    this.ao?.dispose();
    this.bloom.dispose();
    this.target.dispose();
    this.composer.dispose();
  }
}

/** Phones and small or weak devices get the light pipeline. */
export function isHighEnd(): boolean {
  const coarse = matchMedia('(pointer: coarse)').matches;
  const cores = navigator.hardwareConcurrency || 4;
  return !coarse && cores >= 6 && Math.min(screen.width, screen.height) >= 700;
}
