// Tools for making things with the chamber, on the dev server only (Tool.astro loads this behind import.meta.env.DEV, so
// it is not in the production build):
//   ?rec     records every run as a 1080×1920 clip with sound and offers it under the tool
//   ?thumbs  puts vcThumb(id) on window: the thumbnail for thumbs/<id>.webp, cut out from the real 3D model; vcSnap():
//            the jar as it is now, for scripts/og-vacuum-chamber.mjs; vcPoster(): the empty chamber; and vcStage
import * as THREE from 'three';
import { ClipRecorder, canRecord } from '../../lib/studio3d/recorder';
import { duelWinner, formatPressure, type ItemId, type Mode } from './logic';
import { recordTrack } from './sfx';
import type { Stage, Status } from './stage';

/** The run as the page knows it, in words. */
export interface Run {
  mode: Mode;
  names: string[];
  status: Status;
  kPa: number;
  peaks: number[];
  place: string;
  height: string;
  win: string;
  tie: string;
}

const WORDS: Record<string, { brand: string; title: string }> = {
  'zh-TW': { brand: '真空艙模擬器', title: '{name}放進真空' },
  en: { brand: 'Vacuum Chamber Simulator', title: '{name} in a vacuum' },
  ja: { brand: '真空チャンバーシミュレーター', title: '{name}を真空に入れると？' },
};
/** A clip stops by itself after this long. */
const MAX_SECONDS = 60;

export class ClipDesk {
  private rec: ClipRecorder;
  private words: (typeof WORDS)[string];
  private stopTimer = 0;
  private out = document.createElement('div');

  constructor(
    root: HTMLElement,
    canvas: HTMLCanvasElement,
    private colors: readonly [string, string],
    private run: () => Run,
  ) {
    if (!canRecord()) throw new Error('This browser cannot record the canvas.');
    this.rec = new ClipRecorder(canvas);
    this.words = WORDS[root.dataset.locale ?? 'zh-TW'] ?? WORDS['zh-TW'];
    this.out.id = 'vc-clips';
    this.out.style.cssText = 'display:flex;flex-wrap:wrap;gap:12px;padding:16px';
    root.append(this.out);
    // The shape of the clip's picture, so nothing is cropped off.
    canvas.parentElement!.style.cssText = 'height:760px;width:622px;margin:0 auto';
  }

  status(now: Status, was: Status) {
    // Started over right after it finished: keep the clip that was just ending.
    if (now === 'ready') void this.end(was === 'done');
    else if (now === 'pumping' && was === 'ready') {
      this.caption();
      this.rec.start(recordTrack());
    } else if (now === 'done') {
      clearTimeout(this.stopTimer);
      this.stopTimer = window.setTimeout(() => void this.end(true), 1500);
    }
  }

  /** Call right after each 3D frame. */
  frame() {
    if (!this.rec.recording) return;
    if (this.rec.seconds > MAX_SECONDS) return void this.end(true);
    this.caption();
    this.rec.paint();
  }

  private caption() {
    const r = this.run();
    const c = this.rec.caption;
    c.brand = this.words.brand;
    c.banner = '';
    c.sides = null;
    if (r.mode === 'duel') {
      const over = r.status === 'vacuum' || r.status === 'venting' || r.status === 'done';
      const w = over ? duelWinner(r.peaks[0], r.peaks[1]) : null;
      const side = (i: 0 | 1) => ({ tag: 'AB'[i], name: r.names[i], force: `×${r.peaks[i].toFixed(1)}`, color: this.colors[i], win: w === i });
      c.sides = [side(0), side(1)];
      if (over) c.banner = w === null ? r.tie : r.win.replace('{name}', r.names[w]);
      return;
    }
    c.title = this.words.title.replace('{name}', r.names[0]);
    c.label = `${r.place}  ${r.height}`;
    c.force = formatPressure(r.kPa);
  }

  private async end(keep: boolean) {
    clearTimeout(this.stopTimer);
    if (!this.rec.recording) return;
    if (!keep) return this.rec.cancel();
    const { mode, names } = this.run();
    const clip = await this.rec.stop();
    if (!clip) return;
    const url = URL.createObjectURL(clip.blob);
    const box = document.createElement('div');
    const video = Object.assign(document.createElement('video'), { src: url, controls: true, loop: true });
    video.style.cssText = 'width:200px;display:block;border-radius:10px';
    const link = Object.assign(document.createElement('a'), { href: url, download: `vacuum-${names.join(mode === 'duel' ? '-vs-' : '-')}.${clip.ext}`, textContent: '下載影片' });
    link.style.cssText = 'color:#6fd3ff;font-weight:700';
    box.append(video, link);
    this.out.prepend(box);
  }
}

/** Cuts each thing out of the real scene: drawn on black and on white, the difference gives the transparency. */
export function installThumbs(stage: Stage) {
  const st = stage as unknown as {
    renderer: THREE.WebGLRenderer;
    scene: THREE.Scene;
    rig: { group: THREE.Object3D };
    cyc: { mesh: THREE.Object3D };
    props: { root: THREE.Object3D; top(): number }[];
  };
  /** Clear things come out almost black on a dark tile, so they get a floor of pale tint. */
  const CLEAR: ItemId[] = ['water'];
  /** Flat things are seen more from above. */
  const ABOVE: Partial<Record<ItemId, number>> = { drone: 0.95, pillow: 0.85, feather: 1.1 };
  const thumb = async (id: ItemId, size = 192): Promise<Blob> => {
    stage.setLineup([id]);
    const { renderer, scene } = st;
    const root = st.props[0].root;
    const big = 1536;
    const box = new THREE.Box3();
    root.updateWorldMatrix(true, true);
    root.traverse((o) => {
      // Rings of sound are drawn, not part of the thing.
      if (o instanceof THREE.Mesh && o.material instanceof THREE.MeshBasicMaterial) o.visible = false;
      // The stand is too thin to see this small: just the feather over the ball.
      if (id === 'feather' && o instanceof THREE.Mesh) {
        if (o.geometry instanceof THREE.SphereGeometry) {
          o.position.x -= 0.4;
          o.position.y -= 0.24;
          o.scale.setScalar(1.25);
          o.updateWorldMatrix(false, false);
        } else if (!(o.geometry instanceof THREE.PlaneGeometry)) o.visible = false;
      }
      // Nor do drops, steam and the plane a flame is painted on say how big it is.
      const loose = o instanceof THREE.InstancedMesh || (o instanceof THREE.Mesh && (o.geometry instanceof THREE.InstancedBufferGeometry || o.material instanceof THREE.ShaderMaterial));
      if (o instanceof THREE.Mesh && !loose && o.visible && o.parent?.visible) box.expandByObject(o, true);
    });
    // Room for the flame.
    if (id === 'candle') box.max.y += (box.max.y - box.min.y) * 0.55;
    const mid = box.getCenter(new THREE.Vector3());
    const ext = box.getSize(new THREE.Vector3());
    const cam = new THREE.PerspectiveCamera(20, 1, 0.05, 60);
    cam.position.setFromSpherical(new THREE.Spherical((Math.max(ext.y, ext.x) * 0.56) / Math.tan((10 * Math.PI) / 180) + ext.z / 2, ABOVE[id] ?? 1.32, 0.25)).add(mid);
    cam.lookAt(mid);
    const was = { bg: scene.background, ratio: renderer.getPixelRatio(), size: renderer.getSize(new THREE.Vector2()) };
    st.rig.group.visible = st.cyc.mesh.visible = false;
    renderer.setRenderTarget(null);
    renderer.setPixelRatio(1);
    renderer.setSize(big, big, false);
    const shot = (color: number) => {
      scene.background = new THREE.Color(color);
      renderer.render(scene, cam);
      const c = Object.assign(document.createElement('canvas'), { width: size, height: size });
      const g = c.getContext('2d')!;
      g.imageSmoothingQuality = 'high';
      g.drawImage(renderer.domElement, 0, 0, size, size);
      return { c, g, px: g.getImageData(0, 0, size, size) };
    };
    const black = shot(0x000000);
    const white = shot(0xffffff);
    scene.overrideMaterial = new THREE.MeshBasicMaterial({ color: 0xffffff });
    const shape = shot(0x000000).px.data;
    scene.overrideMaterial = null;
    st.rig.group.visible = st.cyc.mesh.visible = true;
    scene.background = was.bg;
    renderer.setPixelRatio(was.ratio);
    renderer.setSize(was.size.x, was.size.y, false);
    const b = black.px.data;
    const w = white.px.data;
    for (let i = 0; i < b.length; i += 4) {
      const a = Math.min(1, Math.max(0, 1 - (w[i] - b[i] + w[i + 1] - b[i + 1] + w[i + 2] - b[i + 2]) / 765));
      if (CLEAR.includes(id)) {
        const lit = Math.min(1, (Math.max(b[i], b[i + 1], b[i + 2]) / 255) * 1.6);
        [160, 206, 236].forEach((tint, k) => (b[i + k] = tint + (255 - tint) * lit));
        b[i + 3] = Math.max(shape[i] * 0.34, lit * 255);
        continue;
      }
      for (let k = 0; k < 3; k++) b[i + k] = a > 0.004 ? b[i + k] / a : 0;
      b[i + 3] = a * 255;
    }
    black.g.putImageData(black.px, 0, 0);
    return new Promise((done) => black.c.toBlob((blob) => done(blob!), 'image/webp', 0.86));
  };
  const poster = () => {
    const { root } = st.props[0];
    root.visible = false;
    stage.step(0);
    const c = stage.frame();
    root.visible = true;
    return c.toDataURL('image/png');
  };
  Object.assign(window, { vcThumb: thumb, vcSnap: () => stage.snap().toDataURL('image/png'), vcPoster: poster, vcStage: stage });
}
