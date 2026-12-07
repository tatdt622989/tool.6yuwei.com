// Things that fold: the wall collapses pleat by pleat from below its stiff top and stays folded.
import * as THREE from 'three';
import { canFold, canForce, foldMax, type Item } from '../logic';
import * as sfx from '../sfx';
import { placeRoot, restLathe, type Ctx, type Place, type Prop } from './parts';

/** Smooth hash noise in -1..1, periodic in x every 18 cells so it wraps around the can. */
function crinkle(x: number, y: number): number {
  const hash = (i: number, j: number) => {
    const h = Math.sin((((i % 18) + 18) % 18) * 127.1 + j * 311.7) * 43758.5453;
    return (h - Math.floor(h)) * 2 - 1;
  };
  const x0 = Math.floor(x);
  const y0 = Math.floor(y);
  const tx = x - x0;
  const ty = y - y0;
  const sx = tx * tx * (3 - 2 * tx);
  const sy = ty * ty * (3 - 2 * ty);
  const a = hash(x0, y0) + (hash(x0 + 1, y0) - hash(x0, y0)) * sx;
  const b = hash(x0, y0 + 1) + (hash(x0 + 1, y0 + 1) - hash(x0, y0 + 1)) * sx;
  return a + (b - a) * sy;
}

/** What a folding object looks like: its outline, skin and the bits that ride on top. */
export interface FoldLook {
  profile: THREE.Vector2[];
  /** Radius of the straight wall (the bulge scales with distance from the axis). */
  wallR: number;
  mat: THREE.Material;
  textures: THREE.Texture[];
  /** Rides on the top as it comes down (lid panel and ring pull, cap), with its height below the top. */
  topper: THREE.Object3D;
  topperDrop: number;
  /** How deep the irregular dents in the folds go. */
  dent: number;
  /** Which sound one fold makes. */
  clip: 'crush' | 'bottle';
  transparent?: boolean;
}

/** An aluminium can or a plastic bottle: folds in pleats from below its stiff top and stays folded. */
export function makeFolding(ctx: Ctx, item: Item, at: Place, look: FoldLook): Prop {
  const H = item.height;
  const fold = item.fold!;
  const max = foldMax(fold);
  const { geo, rest } = restLathe(look.profile, 112);
  // UVs: around and up, matching the label canvas.
  const uv = geo.attributes.uv as THREE.BufferAttribute;
  for (let i = 0; i < uv.count; i++) uv.setY(i, rest[i * 3 + 1] / H);
  const mesh = new THREE.Mesh(geo, look.mat);
  mesh.castShadow = true;
  mesh.receiveShadow = true;
  if (look.transparent) mesh.userData.noAO = true;
  const tab = look.topper;
  tab.traverse((o) => {
    if (o instanceof THREE.Mesh) o.castShadow = true;
  });
  tab.position.y = H - look.topperDrop;
  const root = new THREE.Group();
  root.add(mesh, tab);
  placeRoot(root, at);

  let c = 0;
  let lastPleat = 0;
  let buckled = false;
  const pos = geo.attributes.position as THREE.BufferAttribute;

  const deform = () => {
    for (let i = 0; i < pos.count; i++) {
      const r0 = rest[i * 3];
      const y0 = rest[i * 3 + 1];
      const th = rest[i * 3 + 2];
      const s = (H - y0) / H;
      const { down, bulge } = canFold(c, s, th, fold);
      // Real sheet never folds cleanly: add small irregular dents where the wall has started to fold.
      const dent = bulge > 0 ? crinkle((th / (Math.PI * 2) + 0.5) * 18, s * 46) * Math.min(1, bulge * 60) * look.dent : 0;
      const r = r0 + bulge * H * (r0 / look.wallR) + dent;
      pos.setXYZ(i, Math.cos(th) * r, H - down * H, Math.sin(th) * r);
    }
    pos.needsUpdate = true;
    geo.computeVertexNormals();
    tab.position.y = H * (1 - c) - look.topperDrop;
  };

  return {
    root,
    press(want, _dt, pushing) {
      const top = H * (1 - c);
      if (want >= top) return { floor: -Infinity, kg: 0 };
      if (pushing) {
        const next = Math.min(max, (H - want) / H);
        if (next > c) {
          c = next;
          deform();
          if (!buckled && c > 0.012) {
            buckled = true;
            sfx.crumple(1.4, look.clip);
            ctx.shake(0.004);
          }
          const pleat = Math.floor(c / (fold.pitch * (1 - fold.density)));
          if (pleat > lastPleat) {
            lastPleat = pleat;
            sfx.crumple(0.8, look.clip);
          }
        }
      }
      return { floor: H * (1 - c), kg: canForce(c, fold) * item.failKg, done: c >= max - 1e-4 };
    },
    update() {},
    bounds: () => ({ r: item.width / 2, h: H * (1 - c) }),
    dispose() {
      geo.dispose();
      for (const t of look.textures) t.dispose();
      look.mat.dispose();
      tab.traverse((o) => {
        if (o instanceof THREE.Mesh) {
          o.geometry.dispose();
          (o.material as THREE.Material).dispose();
        }
      });
    },
  };
}
