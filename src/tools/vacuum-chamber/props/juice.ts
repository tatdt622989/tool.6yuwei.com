import * as THREE from 'three';
import { P0, clamp, juiceLeft, smoothstep } from '../logic';
import * as sfx from '../sfx';
import { GRAVITY, Rings, canvas, disposeTree, noise3, texture, type Make } from './parts';

const W = 0.27;
const H = 0.41;
const D = 0.18;
const ORANGE = 0xf28c00;

/** The printed sides of the carton. */
function art(w: number, front: boolean): THREE.CanvasTexture {
  const h = 820;
  const [c, g] = canvas(w, h);
  const bg = g.createLinearGradient(0, 0, 0, h);
  bg.addColorStop(0, '#0e7a4b');
  bg.addColorStop(0.46, '#13995c');
  bg.addColorStop(0.46, '#ffc93a');
  bg.addColorStop(1, '#ff9d12');
  g.fillStyle = bg;
  g.fillRect(0, 0, w, h);
  g.fillStyle = '#fff3cf';
  g.beginPath();
  g.moveTo(0, h * 0.44);
  g.bezierCurveTo(w * 0.3, h * 0.37, w * 0.7, h * 0.52, w, h * 0.44);
  g.lineTo(w, h * 0.475);
  g.bezierCurveTo(w * 0.7, h * 0.555, w * 0.3, h * 0.405, 0, h * 0.475);
  g.fill();
  g.textAlign = 'center';
  g.textBaseline = 'middle';
  if (front) {
    g.font = "900 138px 'Arial Black', Impact, system-ui, sans-serif";
    g.lineJoin = 'round';
    g.lineWidth = 22;
    g.strokeStyle = '#07492c';
    g.strokeText('JUICE', w / 2, 178, w * 0.86);
    g.fillStyle = '#fff';
    g.fillText('JUICE', w / 2, 178, w * 0.86);
    g.font = '800 44px system-ui, sans-serif';
    g.fillStyle = '#ffd84f';
    g.fillText('ORANGE', w / 2, 278);
    // Half an orange.
    g.translate(w / 2, 598);
    for (const [r, color] of [[158, '#e66a00'], [146, '#fff1cc'], [134, '#ff8a0a']] as const) {
      g.fillStyle = color;
      g.beginPath();
      g.arc(0, 0, r, 0, 6.3);
      g.fill();
    }
    g.strokeStyle = '#ffe7b0';
    g.lineWidth = 9;
    for (let i = 0; i < 10; i++) {
      g.beginPath();
      g.moveTo(0, 0);
      g.lineTo(Math.cos((i / 5) * Math.PI) * 134, Math.sin((i / 5) * Math.PI) * 134);
      g.stroke();
    }
  } else {
    g.fillStyle = 'rgba(255,255,255,0.9)';
    g.fillRect(w * 0.16, 90, w * 0.68, 210);
    g.fillStyle = '#4a4a4a';
    for (let i = 0; i < 7; i++) g.fillRect(w * 0.22, 116 + i * 25, w * (0.34 + ((i * 37) % 20) / 100), 8);
  }
  return texture(c);
}

/** A carton of orange juice with a straw in it. Its own bit of air squirts the juice out; the returning air crushes it. */
export const make: Make = (ctx) => {
  const { rand, jar } = ctx;
  // In a pair it squirts towards the middle of the jar, where there is room.
  const dir = jar.x < -0.01 ? -1 : 1;
  const root = new THREE.Group();
  const geo = new THREE.BoxGeometry(W, H, D, 18, 26, 12);
  geo.translate(0, H / 2, 0);
  const pos = geo.attributes.position as THREE.BufferAttribute;
  const rest = Float32Array.from(pos.array);
  const paper = (map?: THREE.Texture) => new THREE.MeshPhysicalMaterial({ map: map ?? null, color: map ? 0xffffff : 0x0d6b42, roughness: 0.42, clearcoat: 0.5, clearcoatRoughness: 0.25 });
  const box = new THREE.Mesh(geo, [paper(art(360, false)), paper(art(360, false)), paper(), paper(), paper(art(540, true)), paper(art(540, false))]);
  box.castShadow = box.receiveShadow = true;
  box.frustumCulled = false;
  const body = new THREE.Group();
  body.rotation.y = dir * -0.3;
  body.position.x = dir * -0.1;
  body.add(box);

  const foot = new THREE.Vector3(dir * 0.06, H - 0.01, 0.01);
  const knee = new THREE.Vector3(dir * 0.06, H + 0.13, 0.01);
  const tip = new THREE.Vector3(dir * 0.135, H + 0.225, 0.02);
  const path = new THREE.CatmullRomCurve3([foot, knee.clone().lerp(foot, 0.4), knee, knee.clone().lerp(tip, 0.5).add(new THREE.Vector3(dir * -0.006, 0.006, 0)), tip], false, 'catmullrom', 0.3);
  const tube = new THREE.TubeGeometry(path, 70, 0.0135, 18);
  // The bendy part is ribbed.
  const tp = tube.attributes.position as THREE.BufferAttribute;
  const tn = tube.attributes.normal as THREE.BufferAttribute;
  for (let i = 0; i < tp.count; i++) {
    const row = Math.floor(i / 19);
    const rib = row > 30 && row < 46 ? 0.003 * Math.sin(row * 2.2) : 0;
    tp.setXYZ(i, tp.getX(i) + tn.getX(i) * rib, tp.getY(i) + tn.getY(i) * rib, tp.getZ(i) + tn.getZ(i) * rib);
  }
  const straw = new THREE.Mesh(tube, new THREE.MeshPhysicalMaterial({ color: 0xf4f4f0, roughness: 0.3, clearcoat: 0.6, side: THREE.DoubleSide }));
  straw.castShadow = true;
  body.add(straw);
  root.add(body);
  body.updateWorldMatrix(false, true);
  const mouth = body.localToWorld(tip.clone());
  const aim = body.localToWorld(tip.clone().add(tip.clone().sub(knee).normalize())).sub(mouth);

  const wet = new THREE.MeshPhysicalMaterial({ color: ORANGE, emissive: 0x7a3000, roughness: 0.12, clearcoat: 1, clearcoatRoughness: 0.03 });
  // The stream: a chain of points in free fall with a skin around it, newest first.
  const ROWS = 56;
  /** Seconds between two points of the chain. */
  const EVERY = 1 / 60;
  const SIDES = 10;
  const skin = new THREE.BufferGeometry();
  const sp3 = new THREE.BufferAttribute(new Float32Array(ROWS * SIDES * 3), 3).setUsage(THREE.DynamicDrawUsage);
  const sn3 = new THREE.BufferAttribute(new Float32Array(ROWS * SIDES * 3), 3).setUsage(THREE.DynamicDrawUsage);
  skin.setAttribute('position', sp3);
  skin.setAttribute('normal', sn3);
  const idx: number[] = [];
  for (let i = 0; i < ROWS - 1; i++)
    for (let k = 0; k < SIDES; k++) {
      const [a, b] = [i * SIDES + k, i * SIDES + ((k + 1) % SIDES)];
      idx.push(a, a + SIDES, b, b, a + SIDES, b + SIDES);
    }
  skin.setIndex(idx);
  const stream = new THREE.Mesh(skin, new THREE.MeshPhysicalMaterial({ color: ORANGE, emissive: 0x7a3000, roughness: 0.2, clearcoat: 0.8, clearcoatRoughness: 0.1, side: THREE.DoubleSide }));
  stream.frustumCulled = false;
  stream.castShadow = true;
  const chain: { p: THREE.Vector3; v: THREE.Vector3; r: number }[] = [];
  /** Drops thrown up where it lands. */
  const drops = new THREE.InstancedMesh(new THREE.SphereGeometry(1, 10, 8), wet, 48);
  drops.frustumCulled = false;
  const list = Array.from({ length: drops.count }, () => ({ on: false, p: new THREE.Vector3(), v: new THREE.Vector3(), r: 0 }));
  const pool = new Rings(96, 8, wet);
  pool.mesh.castShadow = false;
  pool.mesh.visible = false;
  root.add(stream, drops, pool.mesh);

  let left = 1;
  let inside = P0;
  let flow = 0;
  let crush = 0;
  let worst = 0;
  /** Juice on the plate: how much, and where it landed. */
  let spilt = 0;
  const spot = new THREE.Vector3(dir * 0.3, 0, 0);
  let tick = 0;
  let due = 0;
  let drawn = '';
  const m4 = new THREE.Matrix4();
  const q = new THREE.Quaternion();
  const s3 = new THREE.Vector3();
  const n3 = new THREE.Vector3();
  const along = new THREE.Vector3();
  const side = new THREE.Vector3();
  const up = new THREE.Vector3();

  const drawStream = () => {
    stream.visible = chain.length > 2;
    if (!stream.visible) return;
    const pts = chain.map((c) => c.p);
    const thick = chain.map((c) => c.r);
    // From the straw's mouth, while it runs.
    if (flow > 0.01) {
      pts.unshift(mouth);
      thick.unshift(thick[0]);
    }
    const [a, b] = pts.slice(-2);
    if (b.y < 0.004) pts[pts.length - 1] = b.clone().lerp(a, clamp((0.004 - b.y) / Math.max(1e-4, a.y - b.y)));
    for (let i = 0; i < ROWS; i++) {
      const at = Math.min(i, pts.length - 1);
      const c = pts[at];
      along.copy(pts[Math.max(0, at - 1)]).sub(pts[Math.min(pts.length - 1, at + 1)]).normalize();
      // It flies in a nearly upright plane, so "towards the viewer" is always across it.
      side.set(0, 0, 1).addScaledVector(along, -along.z).normalize();
      up.crossVectors(along, side);
      const r = thick[i] ?? 0;
      for (let k = 0; k < SIDES; k++) {
        const a = (k / SIDES) * Math.PI * 2;
        n3.copy(side).multiplyScalar(Math.cos(a)).addScaledVector(up, Math.sin(a));
        sn3.setXYZ(i * SIDES + k, n3.x, n3.y, n3.z);
        sp3.setXYZ(i * SIDES + k, c.x + n3.x * r, Math.max(0.002, c.y + n3.y * r), c.z + n3.z * r);
      }
    }
    sp3.needsUpdate = sn3.needsUpdate = true;
  };

  const draw = () => {
    drawStream();
    const key = `${crush.toFixed(3)} ${spilt.toFixed(3)}`;
    if (key === drawn) return;
    drawn = key;
    for (let i = 0; i < pos.count; i++) {
      const [x, y, z] = [rest[i * 3], rest[i * 3 + 1], rest[i * 3 + 2]];
      const [u, w] = [(x / W) * 2, (z / D) * 2];
      const mid = Math.sin((Math.PI * y) / H) ** 0.7;
      // Faces cave in, most in the middle; the edges buckle a little. Creases run across.
      const fold = 0.5 + 0.5 * noise3(u * 1.5 + 4, y * 11, w * 1.5);
      const in1 = crush * mid * (0.6 * (1 - 0.75 * u * u) * (0.6 + 0.6 * fold));
      const in2 = crush * mid * (0.34 * (1 - 0.75 * w * w) * (0.6 + 0.6 * fold));
      const kink = crush * 0.02 * mid * noise3(u * 2, y * 17 + 3, w * 2 + 8);
      pos.setXYZ(i, x * (1 - in2) + kink, y * (1 - 0.06 * Math.max(0, crush)), z * (1 - in1) + kink);
    }
    pos.needsUpdate = true;
    geo.computeVertexNormals();
    straw.position.y = -H * 0.06 * Math.max(0, crush);
    pool.mesh.visible = spilt > 0.01;
    if (!pool.mesh.visible) return;
    const r = 0.21 * Math.sqrt(spilt);
    // Never up against the glass.
    const out = Math.hypot(spot.x - jar.x, spot.z);
    const room = Math.min(1, (jar.r - 0.06 - r * 1.2) / Math.max(out, 1e-3));
    pool.mesh.position.set(jar.x + (spot.x - jar.x) * room, 0, spot.z * room);
    pool.shape((k, cx, cz, out) => {
      const th = Math.atan2(cz, cx);
      const far = r * (1 + 0.1 * Math.cos(2 * th + 0.6) + 0.07 * Math.cos(3 * th + 2) + 0.03 * Math.cos(5 * th));
      const rr = Math.min(1, k * 1.15) * far;
      out.set(cx * rr, k > 0.87 ? 0.0005 : 0.0085 * Math.sqrt(Math.max(0, 1 - (k / 0.87) ** 4)) + 0.0015, cz * rr);
    });
  };
  draw();

  const fly = (o: { p: THREE.Vector3; v: THREE.Vector3 }, dt: number, gap: number) => {
    o.v.y += GRAVITY * dt;
    o.p.addScaledVector(o.v, dt);
    const dx = o.p.x - jar.x;
    const far = Math.hypot(dx, o.p.z);
    // Runs down the glass.
    if (far > jar.r - gap) {
      o.p.x = jar.x + (dx / far) * (jar.r - gap);
      o.v.x = 0;
    }
    if (o.p.y > jar.h - 0.1) o.v.y = Math.min(0, o.v.y);
  };

  return {
    root,
    update(dt, kPa) {
      const was = left;
      if (kPa < inside) {
        // The air inside follows: first by pushing juice out, then by leaving after it.
        left = Math.min(left, juiceLeft(kPa));
        inside = kPa;
      } else inside += (kPa - inside) * (1 - Math.exp(-dt / 1.6));
      const now = (was - left) / Math.max(dt, 1e-4);
      flow += (now - flow) * (1 - Math.exp(-dt * 14));
      // Crushed while the air outside is ahead; paper keeps most of its creases.
      const squeeze = clamp((kPa - inside) / 55);
      if (squeeze > worst + 0.02) {
        if (Math.floor(squeeze * 6) > Math.floor(worst * 6)) sfx.crackle(7, 0.16, 1500, 0.45);
        worst = squeeze;
      }
      const want = kPa > inside + 0.5 ? Math.max(squeeze, worst * 0.72) : worst ? worst * 0.72 : -0.12 * clamp(flow * 4);
      crush += (want - crush) * (1 - Math.exp(-dt * 12));

      tick += dt;
      for (const o of chain) fly(o, dt, 0.015);
      due += dt;
      const next = due >= EVERY - 1e-6;
      if (next) due = Math.max(0, due - EVERY);
      if (next && flow > 0.01 && chain.length < ROWS - 1) {
        // Faster when more is coming; it wavers a little.
        const sp = (1.6 + 1.9 * Math.sqrt(Math.min(0.5, flow))) * (1 + 0.025 * noise3(tick * 9, 1, 4));
        const v = aim.clone().multiplyScalar(sp);
        v.z += 0.05 * noise3(tick * 5, 8, 2);
        const o = { p: mouth.clone(), v, r: 0.0125 * smoothstep(0.005, 0.06, flow) * (1 + 0.22 * noise3(tick * 30, 3, 6)) };
        // It left the straw a little before this step ended.
        fly(o, due, 0.015);
        chain.unshift(o);
      }
      // The last one stays under the plate until the next is through too, so the stream reaches all the way down.
      while (chain.length && chain[Math.max(0, chain.length - 2)].p.y <= 0.004) {
        const end = chain.pop()!;
        spot.lerp(n3.copy(end.p).setY(0), spilt < 0.05 ? 0.5 : 2 / (90 + 900 * spilt));
        const o = rand() < 0.35 ? list.find((d) => !d.on) : undefined;
        if (!o) continue;
        o.on = true;
        o.p.copy(end.p).setY(0.01);
        o.v.set((rand() - 0.5) * 0.7, 0.35 + rand() * 0.6, (rand() - 0.5) * 0.7);
        o.r = 0.003 + rand() * 0.004;
      }
      // What has left the carton and is no longer in the air.
      spilt = Math.max(spilt, 1 - left - chain.length * 0.003);
      list.forEach((o, i) => {
        if (o.on) {
          fly(o, dt, 0.03);
          if (o.p.y < 0.004) o.on = false;
        }
        drops.setMatrixAt(i, m4.compose(o.p, q, s3.setScalar(o.on ? o.r : 0)));
      });
      drops.visible = left < 1;
      drops.instanceMatrix.needsUpdate = true;
    },
    draw,
    size: () => 1,
    reading: () => ({ kind: 'left', value: left }),
    top: () => H + 0.24,
    happened: () => left < 0.97,
    get boiling() {
      return 0.7 * smoothstep(0.01, 0.35, flow);
    },
    dispose: () => disposeTree(root),
  };
};
