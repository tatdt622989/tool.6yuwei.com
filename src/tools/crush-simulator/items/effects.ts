// Effects only some things need: a spreading puddle, sparks, a flash of light, smoke, a spray of foam.
import * as THREE from 'three';
import { clamp, smoothstep } from '../logic';
import { FLOOR_Y, GRAVITY, PLATE_D, groundAt, type Effect } from './parts';

/** Liquid spreading over the bed from under something. */
export class Puddle implements Effect {
  readonly mesh: THREE.Mesh<THREE.BufferGeometry, THREE.MeshPhysicalMaterial>;
  private t = -1;
  constructor(
    parent: THREE.Object3D,
    at: { x: number; z: number },
    private o: { color: number; r: number; opacity?: number; seconds?: number; lift?: number },
  ) {
    const rings = 14;
    const around = 72;
    const seed = Math.random() * 9;
    const pos: number[] = [0, 1, 0];
    const index: number[] = [];
    for (let j = 1; j <= rings; j++)
      for (let i = 0; i < around; i++) {
        const a = (i / around) * Math.PI * 2;
        const rim = 1 + 0.13 * Math.sin(a * 3 + seed) + 0.08 * Math.sin(a * 5 + seed * 2) + 0.05 * Math.sin(a * 11 + seed * 3);
        const u = j / rings;
        // Flat on top with a round edge, the way a liquid stands.
        pos.push(Math.cos(a) * u * rim, Math.sqrt(Math.max(0, 1 - u ** 8)), Math.sin(a) * u * rim);
        const k = 1 + (j - 1) * around + i;
        const next = 1 + (j - 1) * around + ((i + 1) % around);
        if (j === 1) index.push(0, next, k);
        else index.push(k, k - around, next, next, k - around, next - around);
      }
    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
    geo.setIndex(index);
    const mat = new THREE.MeshPhysicalMaterial({
      color: o.color,
      roughness: 0.12,
      clearcoat: 1,
      clearcoatRoughness: 0.04,
      transparent: (o.opacity ?? 1) < 1,
      opacity: o.opacity ?? 1,
    });
    this.mesh = new THREE.Mesh(geo, mat);
    this.mesh.position.set(at.x, 0.001, at.z);
    this.mesh.receiveShadow = true;
    this.mesh.userData.noAO = true;
    this.mesh.visible = false;
    this.size(0.02);
    parent.add(this.mesh);
  }
  private size(k: number) {
    this.mesh.scale.set(this.o.r * k, (this.o.lift ?? 0.008) * (1.6 - 0.6 * k), this.o.r * 0.8 * k);
    this.mesh.geometry.computeVertexNormals();
  }
  start() {
    this.t = 0;
    this.mesh.visible = true;
  }
  update(dt: number) {
    if (this.t < 0 || this.t > 1) return;
    this.t += dt / (this.o.seconds ?? 1.1);
    this.size(1 - (1 - clamp(this.t)) ** 3);
  }
  dispose() {
    this.mesh.removeFromParent();
    this.mesh.geometry.dispose();
    this.mesh.material.dispose();
  }
}

/** Hot sparks that arc out, bounce and burn out. */
export class Sparks implements Effect {
  private lines: THREE.LineSegments<THREE.BufferGeometry, THREE.LineBasicMaterial>;
  private p: Float32Array;
  private v: Float32Array;
  private life: Float32Array;
  private on = false;
  constructor(parent: THREE.Object3D, at: THREE.Vector3, count: number, private color: THREE.Color, speed = 1) {
    this.p = new Float32Array(count * 3);
    this.v = new Float32Array(count * 3);
    this.life = new Float32Array(count);
    for (let i = 0; i < count; i++) {
      const d = new THREE.Vector3(Math.random() * 2 - 1, Math.random() * 1.5 - 0.2, Math.random() * 2 - 1).normalize();
      const s = (1.5 + Math.random() * 4) * speed;
      this.p.set([at.x, at.y, at.z], i * 3);
      this.v.set([d.x * s, d.y * s, d.z * s], i * 3);
      this.life[i] = 0.35 + Math.random() * 0.8;
    }
    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.BufferAttribute(new Float32Array(count * 6), 3));
    geo.setAttribute('color', new THREE.BufferAttribute(new Float32Array(count * 6), 3));
    this.lines = new THREE.LineSegments(geo, new THREE.LineBasicMaterial({ vertexColors: true, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending }));
    this.lines.frustumCulled = false;
    this.lines.visible = false;
    this.lines.userData.noAO = true;
    parent.add(this.lines);
  }
  start() {
    this.on = this.lines.visible = true;
  }
  update(dt: number) {
    if (!this.on) return;
    const pos = this.lines.geometry.attributes.position as THREE.BufferAttribute;
    const col = this.lines.geometry.attributes.color as THREE.BufferAttribute;
    let any = false;
    for (let i = 0; i < this.life.length; i++) {
      const k = i * 3;
      this.life[i] -= dt;
      const hot = clamp(this.life[i] * 2.2);
      any ||= hot > 0;
      this.v[k + 1] += GRAVITY * 0.5 * dt;
      for (let j = 0; j < 3; j++) this.p[k + j] += this.v[k + j] * dt;
      const ground = Math.abs(this.p[k]) < 1.1 && Math.abs(this.p[k + 2]) < 0.7 ? 0.005 : FLOOR_Y;
      if (this.p[k + 1] < ground) {
        this.p[k + 1] = ground;
        this.v[k + 1] *= -0.4;
      }
      const tail = 0.018;
      pos.setXYZ(i * 2, this.p[k], this.p[k + 1], this.p[k + 2]);
      pos.setXYZ(i * 2 + 1, this.p[k] - this.v[k] * tail, this.p[k + 1] - this.v[k + 1] * tail, this.p[k + 2] - this.v[k + 2] * tail);
      const c = this.color;
      col.setXYZ(i * 2, c.r * 9 * hot, c.g * 9 * hot * hot, c.b * 9 * hot * hot);
      col.setXYZ(i * 2 + 1, c.r * hot, c.g * hot * hot * 0.5, 0);
    }
    pos.needsUpdate = col.needsUpdate = true;
    if (!any) this.on = this.lines.visible = false;
  }
  dispose() {
    this.lines.removeFromParent();
    this.lines.geometry.dispose();
    this.lines.material.dispose();
  }
}

/** A burst of light: a glow that blooms out and is gone in a blink. */
export class Flash implements Effect {
  private sprite: THREE.Sprite;
  private t = -1;
  constructor(parent: THREE.Object3D, at: THREE.Vector3, color: THREE.Color, private size: number, private seconds = 0.22) {
    this.sprite = glow(color, 0, 0);
    this.sprite.position.copy(at);
    this.sprite.visible = false;
    parent.add(this.sprite);
  }
  start() {
    this.t = 0;
    this.sprite.visible = true;
  }
  update(dt: number) {
    if (this.t < 0) return;
    this.t += dt / this.seconds;
    this.sprite.material.opacity = (1 - clamp(this.t)) ** 2;
    this.sprite.scale.setScalar(this.size * (0.5 + 0.5 * Math.sqrt(clamp(this.t))));
    if (this.t >= 1) {
      this.t = -1;
      this.sprite.visible = false;
    }
  }
  dispose() {
    this.sprite.removeFromParent();
    this.sprite.material.dispose();
  }
}

let halo: THREE.Texture | undefined;
/** Light falling off smoothly to nothing, with no edge to see. */
function haloTexture(): THREE.Texture {
  if (halo) return halo;
  const c = Object.assign(document.createElement('canvas'), { width: 128, height: 128 });
  const g = c.getContext('2d')!;
  const fade = g.createRadialGradient(64, 64, 0, 64, 64, 64);
  for (let i = 0; i <= 12; i++) {
    const r = i / 12;
    fade.addColorStop(r, `rgba(255,255,255,${((1 - r) ** 2 * Math.exp(-3 * r * r)).toFixed(4)})`);
  }
  g.fillStyle = fade;
  g.fillRect(0, 0, 128, 128);
  return (halo = new THREE.CanvasTexture(c));
}

/** A soft additive glow, always facing the camera. */
export function glow(color: THREE.Color, size: number, opacity: number): THREE.Sprite {
  const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: haloTexture(), color, transparent: true, opacity, depthWrite: false, blending: THREE.AdditiveBlending }));
  s.scale.setScalar(size);
  s.userData.noAO = true;
  return s;
}

/** Puffs that rise, swell and thin out. */
export class Smoke implements Effect {
  private puffs: { s: THREE.Sprite; v: THREE.Vector3; wait: number; age: number }[] = [];
  private on = false;
  constructor(parent: THREE.Object3D, at: THREE.Vector3, count: number, color: number, private strength = 0.3) {
    for (let i = 0; i < count; i++) {
      const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: haloTexture(), color, transparent: true, opacity: 0, depthWrite: false, rotation: Math.random() * 6 }));
      s.position.set(at.x + (Math.random() - 0.5) * 0.25, at.y, at.z + (Math.random() - 0.5) * 0.15);
      s.userData.noAO = true;
      s.visible = false;
      parent.add(s);
      this.puffs.push({ s, v: new THREE.Vector3((Math.random() - 0.5) * 0.3, 0.2 + Math.random() * 0.3, (Math.random() - 0.5) * 0.3), wait: i * 0.07, age: 0 });
    }
  }
  start() {
    this.on = true;
  }
  update(dt: number) {
    if (!this.on) return;
    for (const p of this.puffs) {
      p.wait -= dt;
      if (p.wait > 0 || p.age > 1) continue;
      p.age += dt / 2.4;
      p.s.visible = p.age < 1;
      p.s.position.addScaledVector(p.v, dt);
      p.s.scale.setScalar(0.12 + p.age * 0.55);
      p.s.material.opacity = this.strength * smoothstep(0, 0.12, p.age) * (1 - clamp(p.age)) ** 1.5;
    }
  }
  dispose() {
    for (const p of this.puffs) {
      p.s.removeFromParent();
      p.s.material.dispose();
    }
  }
}

/** A pressurised drink letting go: a sheet all round under the plate and a few hard jets, dying down as the pressure
 * drops. Soft puffs make the body of the foam, fine streaks the liquid in it. */
export class Spray implements Effect {
  private puffs: THREE.Points<THREE.BufferGeometry, THREE.PointsMaterial>;
  private streaks: THREE.LineSegments<THREE.BufferGeometry, THREE.LineBasicMaterial>;
  private p: Float32Array;
  private v: Float32Array;
  private wait: Float32Array;
  private t = -1;
  /** Every third particle is a puff, the rest are streaks. */
  constructor(parent: THREE.Object3D, at: THREE.Vector3, count: number, colors: THREE.Color[], rand: () => number) {
    const jets = Array.from({ length: 5 }, (_, i) => ({ a: [0.3, Math.PI - 0.25, 1.3, 2.2, 4.4][i] + (rand() - 0.5) * 0.5, up: 0.15 + rand() * 0.75, power: i < 2 ? 1 : 0.7 }));
    this.p = new Float32Array(count * 3);
    this.v = new Float32Array(count * 3);
    this.wait = new Float32Array(count);
    const n = Math.ceil(count / 3);
    const puffCol = new Float32Array(n * 3);
    const lineCol = new Float32Array((count - n) * 6);
    let puff = 0;
    let line = 0;
    for (let i = 0; i < count; i++) {
      this.wait[i] = rand() ** 1.5 * 1.8;
      const left = 1 - this.wait[i] / 2.2;
      const sheet = rand() < 0.4;
      const j = jets[Math.floor(rand() * jets.length)];
      const a = sheet ? rand() * Math.PI * 2 : j.a + (rand() - 0.5) * 0.26;
      const s = (sheet ? 1 + rand() * 2 : j.power * (2.8 + rand() * 2.6)) * left;
      const up = sheet ? (rand() - 0.35) * 0.45 : j.up + (rand() - 0.5) * 0.2;
      // The can is getting shorter while it sprays.
      this.p.set([at.x + Math.cos(a) * 0.15, at.y * (0.35 + 0.65 * left) * (sheet ? 1 : 0.8), at.z + Math.sin(a) * 0.15], i * 3);
      this.v.set([Math.cos(a) * s, up * s, Math.sin(a) * s], i * 3);
      const c = colors[Math.floor(rand() * colors.length)];
      if (i % 3 === 0) puffCol.set([c.r, c.g, c.b], puff++ * 3);
      else lineCol.set([c.r, c.g, c.b, c.r, c.g, c.b], line++ * 6);
    }
    const make = (points: number, color: Float32Array) => {
      const geo = new THREE.BufferGeometry();
      geo.setAttribute('position', new THREE.BufferAttribute(new Float32Array(points * 3).fill(-50), 3));
      geo.setAttribute('color', new THREE.BufferAttribute(color, 3));
      return geo;
    };
    this.puffs = new THREE.Points(make(n, puffCol), new THREE.PointsMaterial({ map: haloTexture(), size: 0.34, vertexColors: true, transparent: true, opacity: 0.62, depthWrite: false }));
    this.streaks = new THREE.LineSegments(make((count - n) * 2, lineCol), new THREE.LineBasicMaterial({ vertexColors: true, transparent: true, opacity: 0.75, depthWrite: false }));
    for (const o of [this.puffs, this.streaks]) {
      o.frustumCulled = false;
      o.visible = false;
      o.userData.noAO = true;
      parent.add(o);
    }
  }
  start() {
    this.t = 0;
    this.puffs.visible = this.streaks.visible = true;
  }
  update(dt: number) {
    if (this.t < 0) return;
    this.t += dt;
    const puffs = this.puffs.geometry.attributes.position as THREE.BufferAttribute;
    const lines = this.streaks.geometry.attributes.position as THREE.BufferAttribute;
    let puff = 0;
    let line = 0;
    for (let i = 0; i < this.wait.length; i++) {
      const k = i * 3;
      const soft = i % 3 === 0;
      const at = soft ? puff++ : line++ * 2;
      if (this.t < this.wait[i] || this.p[k + 1] < -40) continue;
      this.v[k + 1] += GRAVITY * (soft ? 0.4 : 0.7) * dt;
      for (let j = 0; j < 3; j++) {
        this.v[k + j] *= 1 - (soft ? 2.2 : 0.8) * dt;
        this.p[k + j] += this.v[k + j] * dt;
      }
      // What lands joins the puddle.
      const ground = Math.abs(this.p[k]) < 1.1 && Math.abs(this.p[k + 2]) < 0.7 ? 0 : FLOOR_Y;
      if (this.p[k + 1] < ground || this.t > this.wait[i] + (soft ? 0.8 : 3)) this.p[k + 1] = -50;
      const [x, y, z] = [this.p[k], this.p[k + 1], this.p[k + 2]];
      if (soft) puffs.setXYZ(at, x, y, z);
      else {
        lines.setXYZ(at, x, y, z);
        lines.setXYZ(at + 1, x - this.v[k] * 0.02, y - this.v[k + 1] * 0.02, z - this.v[k + 2] * 0.02);
      }
    }
    puffs.needsUpdate = lines.needsUpdate = true;
    if (this.t > 5) {
      this.t = -1;
      this.puffs.visible = this.streaks.visible = false;
    }
  }
  dispose() {
    for (const o of [this.puffs, this.streaks]) {
      o.removeFromParent();
      o.geometry.dispose();
      o.material.dispose();
    }
  }
}

/** Light flat things (sheets of paper, onion skin) blown out by the burst, then rocking down through the air. */
export class Flutter implements Effect {
  private mesh: THREE.InstancedMesh;
  private bits: { p: THREE.Vector3; v: THREE.Vector3; turn: THREE.Euler; spin: THREE.Vector3; size: THREE.Vector3; phase: number; rest: number; down: boolean }[] = [];
  private t = 0;
  private m = new THREE.Matrix4();
  private q = new THREE.Quaternion();
  /** `geo` lies flat (y up); `size` is the spread of sizes it is drawn at. */
  constructor(
    parent: THREE.Object3D,
    at: THREE.Vector3,
    geo: THREE.BufferGeometry,
    mat: THREE.Material,
    private o: { count: number; colors: THREE.Color[]; r: number; speed: number; size: [number, number]; fall: number; rand: () => number },
  ) {
    const { rand } = o;
    this.mesh = new THREE.InstancedMesh(geo, mat, o.count);
    this.mesh.frustumCulled = false;
    this.mesh.castShadow = this.mesh.receiveShadow = true;
    this.mesh.visible = false;
    parent.add(this.mesh);
    for (let i = 0; i < o.count; i++) {
      const a = rand() * Math.PI * 2;
      const s = o.speed * (0.35 + rand());
      const size = o.size[0] + (o.size[1] - o.size[0]) * rand() ** 2;
      this.bits.push({
        p: new THREE.Vector3(at.x + Math.cos(a) * o.r * rand(), at.y * (0.5 + rand()), at.z + Math.sin(a) * o.r * rand()),
        v: new THREE.Vector3(Math.cos(a) * s, (0.25 + rand()) * s * 0.7, Math.sin(a) * s),
        turn: new THREE.Euler(rand() * 6, rand() * 6, rand() * 6),
        spin: new THREE.Vector3(rand() - 0.5, rand() - 0.5, rand() - 0.5).multiplyScalar(22),
        size: new THREE.Vector3(size, size, size * (0.6 + rand() * 0.7)),
        phase: rand() * 6,
        rest: 0.004 + rand() * 0.012,
        down: false,
      });
      this.mesh.setColorAt(i, o.colors[i % o.colors.length]);
    }
  }
  start() {
    this.mesh.visible = true;
  }
  update(dt: number, plateY = 9) {
    if (!this.mesh.visible) return;
    this.t += dt;
    let moved = false;
    this.bits.forEach((b, i) => {
      if (b.down) return;
      moved = true;
      // Air stops something this light almost at once; then it sinks slowly, rocking from side to side.
      const drag = Math.exp(-3.4 * dt);
      const fall = -this.o.fall * (0.75 + 0.25 * Math.sin(b.phase * 7));
      b.v.set(b.v.x * drag, fall + (b.v.y - fall) * drag, b.v.z * drag);
      const rock = Math.sin(this.t * 4.2 + b.phase);
      b.p.addScaledVector(b.v, dt);
      b.p.x += rock * 0.28 * dt;
      b.p.z += Math.cos(this.t * 3.1 + b.phase * 2) * 0.16 * dt;
      b.spin.multiplyScalar(Math.exp(-1.6 * dt));
      b.turn.x += b.spin.x * dt;
      b.turn.y += b.spin.y * dt;
      b.turn.z += b.spin.z * dt;
      // As it slows it settles towards lying flat.
      const calm = 1 - Math.exp(-1.5 * dt);
      const flatX = Math.round(b.turn.x / Math.PI) * Math.PI + rock * 0.35;
      const flatZ = Math.round(b.turn.z / Math.PI) * Math.PI + rock * 0.25;
      b.turn.x += (flatX - b.turn.x) * calm;
      b.turn.z += (flatZ - b.turn.z) * calm;
      const ground = groundAt(b.p.x, b.p.z) + b.rest;
      // The plate carries down whatever is still in the air under it.
      const under = Math.abs(b.p.x) < 0.95 && Math.abs(b.p.z) < PLATE_D / 2 && b.p.y < plateY + 0.1;
      if (under) b.p.y = Math.min(b.p.y, Math.max(ground, plateY - 0.02));
      if (b.p.y <= ground) {
        b.p.y = ground;
        b.turn.x = Math.round(b.turn.x / Math.PI) * Math.PI + (b.rest - 0.01) * 3;
        b.turn.z = Math.round(b.turn.z / Math.PI) * Math.PI;
        b.down = true;
      }
      this.mesh.setMatrixAt(i, this.m.compose(b.p, this.q.setFromEuler(b.turn), b.size));
    });
    if (moved) this.mesh.instanceMatrix.needsUpdate = true;
  }
  dispose() {
    this.mesh.removeFromParent();
    this.mesh.geometry.dispose();
    (this.mesh.material as THREE.Material).dispose();
    this.mesh.dispose();
  }
}
