// What the cold makes in the air and in the liquid: heavy white fog that pours over the rim and creeps along the floor,
// bubbles of nitrogen vapour streaming off a warm thing, drops of liquid, and small bits that fly when something breaks.
import * as THREE from 'three';
import { ConvexGeometry } from 'three/addons/geometries/ConvexGeometry.js';
import { BASE, DEWAR, PLATE } from './rig';
import { GRAVITY, glassy, type Rand } from './parts';

/** What is under a point: the steel block, the machine's base, or the studio floor. */
export function groundAt(x: number, z: number): number {
  if (Math.abs(x - PLATE.x) < PLATE.w / 2 && Math.abs(z - PLATE.z) < PLATE.d / 2) return PLATE.top;
  return x > BASE.x0 && x < BASE.x1 && z > BASE.z0 && z < BASE.z1 ? BASE.top : 0;
}

/** Inside the dewar's glass, above its floor and below its rim. */
export const inDewar = (x: number, y: number, z: number) => Math.hypot(x - DEWAR.x, z) < DEWAR.r && y < DEWAR.top + 0.02;

// ---------- Fog ----------

interface Puff {
  p: THREE.Vector3;
  v: THREE.Vector3;
  age: number;
  life: number;
  size: number;
  a: number;
  /** How fast it sinks (fog is colder and heavier than the air round it); 0 drifts. */
  heavy: number;
}

/**
 * Soft white puffs that always face the camera. All one colour, so the order they are drawn in never shows and nothing
 * flickers as they pass each other.
 */
export class Fog {
  readonly mesh: THREE.Mesh;
  /** How hard the nitrogen boils now (0–1): the vapour it gives off pushes the fog up and out of the dewar. */
  lift = 0;
  /** The nitrogen's surface: fog in the dewar does not sink below it. */
  level = DEWAR.level;
  private puffs: Puff[];
  private at: THREE.InstancedBufferAttribute;
  private alpha: THREE.InstancedBufferAttribute;
  private spin: THREE.InstancedBufferAttribute;
  private owed = 0;
  private free: number[] = [];
  private tex: THREE.CanvasTexture;

  constructor(
    private rand: Rand,
    count: number,
    color = 0xf2f6fa,
  ) {
    const geo = new THREE.InstancedBufferGeometry();
    const quad = new THREE.PlaneGeometry(1, 1);
    geo.index = quad.index;
    geo.setAttribute('position', quad.attributes.position);
    geo.setAttribute('uv', quad.attributes.uv);
    geo.setAttribute('aAt', (this.at = new THREE.InstancedBufferAttribute(new Float32Array(count * 4), 4)));
    geo.setAttribute('aAlpha', (this.alpha = new THREE.InstancedBufferAttribute(new Float32Array(count), 1)));
    geo.setAttribute('aSpin', (this.spin = new THREE.InstancedBufferAttribute(new Float32Array(count * 2), 2)));
    this.tex = cloudAtlas(rand);
    geo.instanceCount = count;
    const mat = new THREE.ShaderMaterial({
      uniforms: { uColor: { value: new THREE.Color(color) }, uMap: { value: this.tex } },
      vertexShader: `attribute vec4 aAt; attribute float aAlpha; attribute vec2 aSpin; varying vec2 vUv; varying float vAlpha; varying float vLow;
void main() {
  // Turned, and one of four cloud shapes from the atlas.
  float c = cos(aSpin.x), s = sin(aSpin.x);
  vec2 q = mat2(c, s, -s, c) * (uv - 0.5) + 0.5;
  vUv = (clamp(q, 0.0, 1.0) + vec2(mod(aSpin.y, 2.0), floor(aSpin.y / 2.0))) * 0.5;
  vAlpha = aAlpha;
  vec4 mv = viewMatrix * vec4(aAt.xyz, 1.0);
  mv.xy += position.xy * aAt.w;
  vLow = position.y;
  gl_Position = projectionMatrix * mv;
}`,
      fragmentShader: `uniform vec3 uColor; uniform sampler2D uMap; varying vec2 vUv; varying float vAlpha; varying float vLow;
void main() {
  float a = texture2D(uMap, vUv).r;
  // A touch brighter on top, like a cloud lit from above.
  gl_FragColor = vec4(uColor * (0.84 + 0.2 * (vLow + 0.5)), a * vAlpha);
}`,
      transparent: true,
      depthWrite: false,
    });
    this.mesh = glassy(new THREE.Mesh(geo, mat), 9);
    this.mesh.frustumCulled = false;
    this.puffs = Array.from({ length: count }, () => ({ p: new THREE.Vector3(), v: new THREE.Vector3(), age: 1, life: 1, size: 0, a: 0, heavy: 0 }));
    for (let i = count - 1; i >= 0; i--) this.free.push(i);
  }

  /** One puff now. */
  puff(p: THREE.Vector3, v: THREE.Vector3, size: number, a: number, life: number, heavy = 1) {
    const i = this.free.pop();
    if (i === undefined) return;
    const o = this.puffs[i];
    o.p.copy(p);
    o.v.copy(v);
    Object.assign(o, { age: 0, life, size, a, heavy });
    this.spin.setXY(i, this.rand() * Math.PI * 2, Math.floor(this.rand() * 4));
    this.spin.needsUpdate = true;
  }

  /** `rate` puffs a second round `from`, spread over a disc of radius `spread`. */
  emit(dt: number, rate: number, from: THREE.Vector3, spread: number, v: THREE.Vector3, size: number, a: number, life: number, heavy = 1) {
    this.owed += rate * dt;
    const r = this.rand;
    const p = new THREE.Vector3();
    const vv = new THREE.Vector3();
    while (this.owed >= 1) {
      this.owed--;
      const ang = r() * Math.PI * 2;
      const rad = Math.sqrt(r()) * spread;
      p.set(from.x + Math.cos(ang) * rad, from.y + (r() - 0.5) * 0.02, from.z + Math.sin(ang) * rad);
      vv.set(v.x + (r() - 0.5) * 0.08, v.y + (r() - 0.5) * 0.04, v.z + (r() - 0.5) * 0.08);
      this.puff(p, vv, size * (0.75 + r() * 0.5), a, life * (0.75 + r() * 0.5), heavy);
    }
  }

  update(dt: number) {
    let any = false;
    const { r, outer, top } = DEWAR;
    this.puffs.forEach((o, i) => {
      if (o.age >= o.life) {
        if (o.a) {
          o.a = 0;
          this.free.push(i);
        }
        this.alpha.setX(i, 0);
        return;
      }
      any = true;
      o.age += dt;
      const k = Math.min(1, o.age / o.life);
      const size = o.size * (1 + 1.6 * k);
      const dx = o.p.x - DEWAR.x;
      const d = Math.hypot(dx, o.p.z) || 1e-6;
      const inside = d < r && o.p.y < top + 0.02;
      if (inside && o.heavy > 0) {
        // In the dewar the boil-off pushes it up, and near the mouth out towards the rim.
        o.v.y += (0.1 + 0.85 * this.lift - o.v.y) * (1 - Math.exp(-dt * 3));
        const out = smooth(top - 0.16, top, o.p.y) * (0.18 + 0.3 * this.lift);
        o.v.x += ((dx / d) * out - o.v.x * 0.5) * dt * 3;
        o.v.z += ((o.p.z / d) * out - o.v.z * 0.5) * dt * 3;
      } else {
        // Out in the room, cold fog is heavier than the air: it sinks, slides off the dewar and the block, and spreads
        // along the floor.
        o.v.y += (-0.42 * o.heavy - o.v.y) * (1 - Math.exp(-dt * 2.2 * o.heavy)) + 0.05 * (1 - o.heavy) * dt;
        o.v.x *= Math.exp(-dt * 0.8);
        o.v.z *= Math.exp(-dt * 0.8);
        // Just over the rim, the next puffs push it on outwards, so it rolls over the edge and down the glass.
        if (o.heavy > 0 && d < outer + 0.08 && o.p.y > top - 0.02 && o.p.y < top + 0.25) {
          const want = 0.22 + 0.25 * this.lift;
          const radial = (o.v.x * dx + o.v.z * o.p.z) / d;
          if (radial < want) {
            o.v.x += (dx / d) * (want - radial) * Math.min(1, dt * 4);
            o.v.z += (o.p.z / d) * (want - radial) * Math.min(1, dt * 4);
          }
        }
      }
      o.p.addScaledVector(o.v, dt);
      // Kept off the outside of the glass.
      const d2 = Math.hypot(o.p.x - DEWAR.x, o.p.z) || 1e-6;
      const wall = outer + 0.03 + size * 0.2;
      if (!inside && o.p.y < top && d2 < wall) {
        const push = wall - d2;
        o.p.x += ((o.p.x - DEWAR.x) / d2) * push;
        o.p.z += (o.p.z / d2) * push;
      }
      const g = (inside ? this.level : groundAt(o.p.x, o.p.z)) + size * 0.3;
      if (o.p.y < g) {
        o.p.y = g;
        if (o.v.y < 0) {
          // Falling turns into spreading.
          const s = -o.v.y * 0.7;
          const ang = Math.atan2(o.p.z - 0.01, o.p.x - DEWAR.x * 0.2) + (this.rand() - 0.5);
          o.v.x += Math.cos(ang) * s;
          o.v.z += Math.sin(ang) * s;
          o.v.y = 0;
        }
      }
      this.at.setXYZW(i, o.p.x, o.p.y, o.p.z, size);
      // Thinner inside the dewar, so what is in the nitrogen still shows through the glass.
      const thin = inside ? 0.4 + 0.6 * smooth(DEWAR.level, top + 0.05, o.p.y) : 1;
      this.alpha.setX(i, o.a * thin * Math.min(1, k * 6) * (1 - k) ** 1.1);
    });
    this.mesh.visible = any;
    this.at.needsUpdate = this.alpha.needsUpdate = true;
  }

  clear() {
    for (const o of this.puffs) o.age = o.life;
    this.update(0);
  }

  dispose() {
    this.mesh.geometry.dispose();
    (this.mesh.material as THREE.Material).dispose();
    this.tex.dispose();
  }
}

const smooth = (a: number, b: number, x: number) => {
  const t = Math.min(1, Math.max(0, (x - a) / (b - a)));
  return t * t * (3 - 2 * t);
};

/** Four soft, lumpy cloud shapes in a 2×2 atlas (red channel), so the fog has some texture and no two puffs match. */
function cloudAtlas(rand: Rand): THREE.CanvasTexture {
  const S = 128;
  const atlas = Object.assign(document.createElement('canvas'), { width: S * 2, height: S * 2 });
  const out = atlas.getContext('2d')!;
  out.fillStyle = '#000';
  out.fillRect(0, 0, S * 2, S * 2);
  for (let v = 0; v < 4; v++) {
    // Each shape on its own canvas: a heap of soft blobs, then faded to nothing well inside its edge.
    const cell = Object.assign(document.createElement('canvas'), { width: S, height: S });
    const g = cell.getContext('2d')!;
    g.globalCompositeOperation = 'lighter';
    for (let i = 0; i < 26; i++) {
      const a = rand() * Math.PI * 2;
      const d = Math.sqrt(rand()) * S * 0.22;
      const rr = S * (0.1 + rand() * 0.15);
      const x = S / 2 + Math.cos(a) * d;
      const y = S / 2 + Math.sin(a) * d;
      const grad = g.createRadialGradient(x, y, 0, x, y, rr);
      const k = 0.12 + rand() * 0.14;
      grad.addColorStop(0, `rgba(255,255,255,${k})`);
      grad.addColorStop(0.6, `rgba(255,255,255,${k * 0.45})`);
      grad.addColorStop(1, 'rgba(255,255,255,0)');
      g.fillStyle = grad;
      g.fillRect(x - rr, y - rr, rr * 2, rr * 2);
    }
    g.globalCompositeOperation = 'destination-in';
    const fade = g.createRadialGradient(S / 2, S / 2, 0, S / 2, S / 2, S * 0.5);
    fade.addColorStop(0, 'rgba(0,0,0,1)');
    fade.addColorStop(0.5, 'rgba(0,0,0,0.85)');
    fade.addColorStop(1, 'rgba(0,0,0,0)');
    g.fillStyle = fade;
    g.fillRect(0, 0, S, S);
    out.drawImage(cell, (v % 2) * S, Math.floor(v / 2) * S);
  }
  const tex = new THREE.CanvasTexture(atlas);
  tex.colorSpace = THREE.NoColorSpace;
  return tex;
}

// ---------- Bubbles in the nitrogen ----------

/** Bubbles of vapour that leave a thing's surface, rise through the liquid and burst at the top. */
export class Bubbles {
  readonly mesh: THREE.InstancedMesh;
  private b: { p: THREE.Vector3; v: number; r: number; ph: number; on: boolean }[];
  private owed = 0;
  private m = new THREE.Matrix4();
  private q = new THREE.Quaternion();
  private s = new THREE.Vector3();
  private hidden = new THREE.Matrix4().makeScale(0, 0, 0);
  /** Bubbles that reached the top since last asked. */
  popped = 0;

  constructor(
    private rand: Rand,
    count: number,
  ) {
    // Clear in the middle with a bright silvery rim, like a bubble seen through liquid.
    const mat = new THREE.ShaderMaterial({
      vertexShader: `varying vec3 vN; varying vec3 vV;
void main() {
  vec4 mv = modelViewMatrix * instanceMatrix * vec4(position, 1.0);
  vN = normalize(normalMatrix * mat3(instanceMatrix) * normal);
  vV = normalize(-mv.xyz);
  gl_Position = projectionMatrix * mv;
}`,
      fragmentShader: `varying vec3 vN; varying vec3 vV;
void main() {
  float f = 1.0 - abs(dot(normalize(vN), normalize(vV)));
  float rim = pow(f, 2.2);
  // A small highlight up and to the left.
  float spec = pow(max(0.0, dot(normalize(vN), normalize(vec3(-0.4, 0.7, 0.6)))), 24.0);
  gl_FragColor = vec4(vec3(0.9, 0.95, 1.0) + spec * 0.4, 0.06 + 0.7 * rim + 0.8 * spec);
}`,
      transparent: true,
      depthWrite: false,
    });
    this.mesh = glassy(new THREE.InstancedMesh(new THREE.SphereGeometry(1, 12, 8), mat, count), 5);
    this.mesh.frustumCulled = false;
    this.b = Array.from({ length: count }, () => ({ p: new THREE.Vector3(), v: 0, r: 0, ph: 0, on: false }));
    for (let i = 0; i < count; i++) this.mesh.setMatrixAt(i, this.hidden);
  }

  /** `rate` bubbles a second from these points (in the scene), each about `size` across. */
  emit(dt: number, rate: number, from: THREE.Vector3[], size: number, level: number) {
    if (!from.length) return;
    this.owed = Math.min(this.owed + rate * dt, 40);
    while (this.owed >= 1) {
      this.owed--;
      const o = this.b.find((x) => !x.on);
      if (!o) return;
      const at = from[Math.floor(this.rand() * from.length)];
      if (at.y > level - 0.01) continue;
      o.p.copy(at);
      o.r = size * (0.35 + this.rand() ** 2 * 1.1);
      o.v = 0.25 + this.rand() * 0.2;
      o.ph = this.rand() * 6.3;
      o.on = true;
    }
  }

  update(dt: number, level: number) {
    let any = false;
    this.b.forEach((o, i) => {
      if (!o.on) return;
      o.v = Math.min(o.v + dt * 1.6, 0.55 + o.r * 6);
      o.p.y += o.v * dt;
      o.ph += dt * 9;
      const wob = o.r * 0.6;
      // Pushed back inside the glass.
      const dx = o.p.x - DEWAR.x;
      const d = Math.hypot(dx, o.p.z);
      if (d > DEWAR.r - o.r - 0.006) {
        const k = (DEWAR.r - o.r - 0.006) / d;
        o.p.x = DEWAR.x + dx * k;
        o.p.z *= k;
      }
      if (o.p.y > level) {
        o.on = false;
        this.popped++;
        this.mesh.setMatrixAt(i, this.hidden);
        return;
      }
      any = true;
      this.s.set(o.r * (1 + 0.15 * Math.sin(o.ph)), o.r * (0.85 - 0.1 * Math.sin(o.ph)), o.r * (1 + 0.15 * Math.cos(o.ph)));
      this.m.compose(new THREE.Vector3(o.p.x + Math.sin(o.ph) * wob, o.p.y, o.p.z + Math.cos(o.ph * 0.8) * wob), this.q, this.s);
      this.mesh.setMatrixAt(i, this.m);
    });
    this.mesh.visible = any;
    this.mesh.instanceMatrix.needsUpdate = true;
  }

  clear() {
    for (let i = 0; i < this.b.length; i++) {
      this.b[i].on = false;
      this.mesh.setMatrixAt(i, this.hidden);
    }
    this.mesh.instanceMatrix.needsUpdate = true;
    this.mesh.visible = false;
  }
}

// ---------- Drops ----------

/** Drops that fly and fall: nitrogen spattering off the surface, dripping off a lifted basket, juice from a squashed thing. */
export class Drops {
  readonly mesh: THREE.InstancedMesh;
  private d: { p: THREE.Vector3; v: THREE.Vector3; r: number; on: boolean; life: number }[];
  private m = new THREE.Matrix4();
  private q = new THREE.Quaternion();
  private s = new THREE.Vector3();
  private hidden = new THREE.Matrix4().makeScale(0, 0, 0);

  constructor(
    count: number,
    mat: THREE.Material,
    /** Lands in the dewar's liquid (nitrogen) instead of splashing on it. */
    private sinks: (p: THREE.Vector3) => boolean = () => false,
  ) {
    this.mesh = new THREE.InstancedMesh(new THREE.SphereGeometry(1, 10, 8), mat, count);
    this.mesh.frustumCulled = false;
    this.mesh.castShadow = true;
    this.d = Array.from({ length: count }, () => ({ p: new THREE.Vector3(), v: new THREE.Vector3(), r: 0, on: false, life: 0 }));
    for (let i = 0; i < count; i++) this.mesh.setMatrixAt(i, this.hidden);
  }

  throw(p: THREE.Vector3, v: THREE.Vector3, r: number, life = 3) {
    const o = this.d.find((x) => !x.on);
    if (!o) return;
    o.p.copy(p);
    o.v.copy(v);
    o.r = r;
    o.life = life;
    o.on = true;
  }

  update(dt: number) {
    let any = false;
    this.d.forEach((o, i) => {
      if (!o.on) return;
      o.life -= dt;
      o.v.y += GRAVITY * dt;
      o.p.addScaledVector(o.v, dt);
      const g = groundAt(o.p.x, o.p.z) + o.r * 0.4;
      if (this.sinks(o.p) || o.life <= 0) {
        o.on = false;
        this.mesh.setMatrixAt(i, this.hidden);
        return;
      }
      if (o.p.y < g) {
        // Flattens where it lands and stays a moment.
        o.p.y = g;
        o.v.set(0, 0, 0);
        o.life = Math.min(o.life, 1.2);
      }
      any = true;
      const flat = o.p.y <= g + 1e-4 ? 0.35 : 1;
      const stretch = flat < 1 ? 1.5 : 1 + Math.min(0.6, Math.abs(o.v.y) * 0.08);
      this.s.set(o.r * (flat < 1 ? 1.5 : 1), o.r * flat * stretch, o.r * (flat < 1 ? 1.5 : 1));
      this.m.compose(o.p, this.q, this.s);
      this.mesh.setMatrixAt(i, this.m);
    });
    this.mesh.visible = any;
    this.mesh.instanceMatrix.needsUpdate = true;
  }

  clear() {
    for (let i = 0; i < this.d.length; i++) {
      this.d[i].on = false;
      this.mesh.setMatrixAt(i, this.hidden);
    }
    this.mesh.instanceMatrix.needsUpdate = true;
    this.mesh.visible = false;
  }
}

// ---------- Small pieces ----------

/** A chip: a flat-bottomed lump whose top face is the thing's skin and whose other faces are its insides. */
function chipGeometry(rand: Rand, flake: boolean): THREE.BufferGeometry {
  const pts: THREE.Vector3[] = [];
  const n = flake ? 7 : 9;
  for (let i = 0; i < n; i++) {
    const a = (i / n) * Math.PI * 2 + (rand() - 0.5) * 0.6;
    const r = 0.7 + rand() * 0.5;
    pts.push(new THREE.Vector3(Math.cos(a) * r, flake ? 0.08 : 0.35 + rand() * 0.2, Math.sin(a) * r));
    pts.push(new THREE.Vector3(Math.cos(a) * r * (flake ? 1 : 0.55), flake ? -0.08 : -0.3 - rand() * 0.4, Math.sin(a) * r * (flake ? 1 : 0.55)));
  }
  const geo = new ConvexGeometry(pts);
  // Skin on top (faces pointing up), insides elsewhere: the shader picks the colour from this.
  const nrm = geo.attributes.normal as THREE.BufferAttribute;
  const skin = new Float32Array(nrm.count);
  for (let i = 0; i < nrm.count; i++) skin[i] = flake || nrm.getY(i) > 0.7 ? 1 : 0;
  geo.setAttribute('aSkin', new THREE.BufferAttribute(skin, 1));
  return geo;
}

interface Chip {
  p: THREE.Vector3;
  v: THREE.Vector3;
  q: THREE.Quaternion;
  axis: THREE.Vector3;
  spin: number;
  flat: THREE.Quaternion;
  s: THREE.Vector3;
  rest: boolean;
  kind: number;
}

/**
 * Bits that fly when something breaks: each takes the colour of the spot it came from on the outside, and the colour of
 * the insides on its broken faces. They bounce off the plate and the floor and lie still where they stop.
 */
export class Chips {
  readonly group = new THREE.Group();
  private meshes: THREE.InstancedMesh[];
  private chips: Chip[][] = [];
  private m = new THREE.Matrix4();
  private dq = new THREE.Quaternion();
  readonly inside: { value: THREE.Color };
  private used: number[] = [];

  constructor(
    private rand: Rand,
    count: number,
    look: { flake: boolean; rough: number; inside: THREE.ColorRepresentation; clearcoat?: number; sheen?: number },
  ) {
    this.inside = { value: new THREE.Color(look.inside) };
    const mat = new THREE.MeshPhysicalMaterial({ roughness: look.rough, clearcoat: look.clearcoat ?? 0, sheen: look.sheen ?? 0, sheenColor: new THREE.Color(0xffffff), side: look.flake ? THREE.DoubleSide : THREE.FrontSide });
    const inside = this.inside;
    mat.onBeforeCompile = (sh) => {
      sh.uniforms.uInside = inside;
      sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nattribute float aSkin;\nvarying float vSkin;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvSkin = aSkin;');
      sh.fragmentShader = sh.fragmentShader
        .replace('#include <common>', '#include <common>\nvarying float vSkin;\nuniform vec3 uInside;')
        .replace('#include <color_fragment>', '#include <color_fragment>\ndiffuseColor.rgb = mix(uInside, diffuseColor.rgb, vSkin);');
    };
    mat.customProgramCacheKey = () => `ln-chip${look.flake ? 'f' : 'c'}`;
    // A few shapes, so no two neighbours look alike.
    this.meshes = [0, 1, 2].map(() => {
      const im = new THREE.InstancedMesh(chipGeometry(rand, look.flake), mat, count);
      im.castShadow = true;
      im.receiveShadow = true;
      im.frustumCulled = false;
      im.count = 0;
      this.group.add(im);
      return im;
    });
    this.chips = this.meshes.map(() => []);
    this.used = [0, 0, 0];
    this.group.visible = false;
  }

  /**
   * Throws bits from these surface points (in the scene): away from `from` at about `speed`, each about `size` across.
   * `skin` is the colour of the outside at each point.
   */
  burst(points: { p: THREE.Vector3; n: THREE.Vector3; color: THREE.Color }[], from: THREE.Vector3, speed: number, size: number, upward = 0.6) {
    const r = this.rand;
    const Y = new THREE.Vector3(0, 1, 0);
    for (const pt of points) {
      const k = Math.floor(r() * 3);
      const im = this.meshes[k];
      const i = this.used[k];
      if (i >= im.instanceMatrix.count) continue;
      this.used[k]++;
      const away = pt.p.clone().sub(from);
      away.y = Math.max(away.y, 0);
      away.normalize().multiplyScalar(speed * (0.35 + r() * 0.9));
      away.x += (r() - 0.5) * speed * 0.5;
      away.z += (r() - 0.5) * speed * 0.5;
      away.y += speed * upward * (0.3 + r() * 0.8);
      const s = size * (0.5 + r() * r() * 1.3);
      const q = new THREE.Quaternion().setFromUnitVectors(Y, pt.n);
      this.chips[k].push({
        p: pt.p.clone(),
        v: away,
        q,
        axis: new THREE.Vector3(r() - 0.5, r() - 0.5, r() - 0.5).normalize(),
        spin: 5 + r() * 16,
        flat: new THREE.Quaternion().setFromEuler(new THREE.Euler((r() - 0.5) * 0.4, r() * 6.3, (r() - 0.5) * 0.4)),
        s: new THREE.Vector3(s, s * (0.6 + r() * 0.5), s * (0.7 + r() * 0.6)),
        rest: false,
        kind: k,
      });
      im.setColorAt(i, pt.color);
      im.count = this.used[k];
      if (im.instanceColor) im.instanceColor.needsUpdate = true;
    }
    this.group.visible = true;
  }

  /** Whether any are still moving. */
  get moving(): boolean {
    return this.chips.some((list) => list.some((c) => !c.rest));
  }

  update(dt: number) {
    if (!this.group.visible) return;
    this.chips.forEach((list, k) => {
      list.forEach((b, i) => {
        if (!b.rest) {
          b.v.y += GRAVITY * dt;
          b.p.addScaledVector(b.v, dt);
          // Off the dewar's glass.
          const dx = b.p.x - DEWAR.x;
          const d = Math.hypot(dx, b.p.z);
          if (d < DEWAR.outer + 0.02 && b.p.y < DEWAR.top) {
            const nx = dx / d;
            const nz = b.p.z / d;
            b.p.x = DEWAR.x + nx * (DEWAR.outer + 0.02);
            b.p.z = nz * (DEWAR.outer + 0.02);
            const vn = b.v.x * nx + b.v.z * nz;
            if (vn < 0) {
              b.v.x -= 1.5 * vn * nx;
              b.v.z -= 1.5 * vn * nz;
            }
          }
          const lift = groundAt(b.p.x, b.p.z) + b.s.y * 0.3;
          if (b.p.y < lift) {
            b.p.y = lift;
            b.v.set(b.v.x * 0.5, -b.v.y * 0.3, b.v.z * 0.5);
            b.spin *= 0.45;
            if (Math.abs(b.v.y) < 0.3) b.rest = true;
          }
          b.q.premultiply(this.dq.setFromAxisAngle(b.axis, b.spin * dt));
        } else {
          b.q.slerp(b.flat, 1 - Math.exp(-dt * 14));
          // Pieces resting near the edge of the plate drop to the floor.
          const lift = groundAt(b.p.x, b.p.z) + b.s.y * 0.3;
          if (b.p.y > lift + 0.01) b.rest = false;
        }
        this.m.compose(b.p, b.q, b.s);
        this.meshes[k].setMatrixAt(i, this.m);
      });
      this.meshes[k].instanceMatrix.needsUpdate = true;
    });
  }

  clear() {
    this.chips = this.meshes.map(() => []);
    this.used = [0, 0, 0];
    for (const im of this.meshes) im.count = 0;
    this.group.visible = false;
  }

  dispose() {
    for (const im of this.meshes) {
      im.geometry.dispose();
      im.dispose();
    }
    (this.meshes[0].material as THREE.Material).dispose();
  }
}
