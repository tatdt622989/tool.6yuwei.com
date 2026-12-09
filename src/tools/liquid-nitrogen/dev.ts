// Tools for making things with the machine, on the dev server only (Tool.astro loads this behind import.meta.env.DEV, so
// it is not in the production build):
//   ?rec     records every run as a 1080×1920 clip with sound and offers it under the tool
//   ?thumbs  puts lnThumb(id) on window: the thumbnail for thumbs/<id>.webp, cut out from the real 3D model; lnSnap():
//            the basket over the flask as it is now, for scripts/og-liquid-nitrogen.mjs; lnPoster(): the machine with
//            nothing in it; and lnStage
import * as THREE from 'three';
import { ClipRecorder, canRecord } from '../../lib/studio3d/recorder';
import { BROKEN, duelWinner, formatClock, type End, type Mode, type Test, type ThingId } from './logic';
import { recordTrack } from './sfx';
import type { Reading, Stage, Status } from './stage';
import type { Strings } from './i18n';

/** The run as the page knows it. */
export interface Run {
  mode: Mode;
  ids: ThingId[];
  names: string[];
  status: Status;
  test: Test | null;
  ends: (End | null)[];
  readings: Reading[];
  clock: number;
  speed: number;
  s: Strings['client'];
}

const WORDS: Record<string, { brand: string; title: string }> = {
  'zh-TW': { brand: '液態氮模擬器', title: '{name}泡液態氮' },
  en: { brand: 'Liquid Nitrogen Simulator', title: '{name} in liquid nitrogen' },
  ja: { brand: '液体窒素シミュレーター', title: '{name}を液体窒素に' },
};
/** A clip stops by itself after this long. */
const MAX_SECONDS = 60;

const temp = (c: number) => `${Math.round(c)}°C`.replace('-', '−');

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
    this.out.id = 'ln-clips';
    this.out.style.cssText = 'display:flex;flex-wrap:wrap;gap:12px;padding:16px';
    root.append(this.out);
    // The shape of the clip's picture, so nothing is cropped off.
    canvas.parentElement!.style.cssText = 'height:760px;width:622px;margin:0 auto';
  }

  status(now: Status, was: Status) {
    // Started over right after it finished: keep the clip that was just ending.
    if (now === 'ready') void this.end(was === 'done');
    else if (now === 'lowering' && was === 'ready') {
      this.caption();
      this.rec.start(recordTrack());
    } else if (now === 'done') {
      clearTimeout(this.stopTimer);
      this.stopTimer = window.setTimeout(() => void this.end(true), 2200);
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
    const s = r.s;
    c.brand = this.words.brand;
    c.banner = '';
    c.sides = null;
    const over = r.status === 'done';
    if (r.mode === 'duel') {
      const [a, b] = [r.ends[0] ?? 'hold', r.ends[1] ?? 'hold'];
      const w = over ? duelWinner(a, b) : null;
      const side = (i: 0 | 1) => ({ tag: 'AB'[i], name: r.names[i], force: r.ends[i] ? s.ends[r.ends[i]!] : temp(r.readings[i]?.core ?? 22), color: this.colors[i], win: w === i });
      c.sides = [side(0), side(1)];
      if (over) c.banner = w === null ? (BROKEN[a] >= 2 ? s.bothBroke : s.neitherBroke) : s.win.replace('{name}', r.names[w]);
      return;
    }
    c.title = this.words.title.replace('{name}', r.names[0]);
    const end = r.ends[0];
    if (over && r.test === 'warm') c.banner = s.warmed.replace('{time}', formatClock(r.clock));
    else if (over && end) c.banner = s.headlines[end];
    const x = r.speed > 1.05 ? ` ×${r.speed < 9.95 ? r.speed.toFixed(1) : Math.round(r.speed)}` : '';
    c.label = `${s.core}  ·  ${formatClock(r.clock)}${x}`;
    c.force = temp(r.readings[0]?.core ?? 22);
  }

  private async end(keep: boolean) {
    clearTimeout(this.stopTimer);
    if (!this.rec.recording) return;
    if (!keep) return this.rec.cancel();
    const { mode, ids } = this.run();
    const clip = await this.rec.stop();
    if (!clip) return;
    const url = URL.createObjectURL(clip.blob);
    const box = document.createElement('div');
    const video = Object.assign(document.createElement('video'), { src: url, controls: true, loop: true });
    video.style.cssText = 'width:200px;display:block;border-radius:10px';
    const link = Object.assign(document.createElement('a'), { href: url, download: `liquid-nitrogen-${ids.join(mode === 'duel' ? '-vs-' : '-')}.${clip.ext}`, textContent: '下載影片' });
    link.style.cssText = 'color:#8fdcff;font-weight:700';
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
    fog: { mesh: THREE.Object3D };
    bubbles: { mesh: THREE.Object3D };
    ln2: { mesh: THREE.Object3D };
    things: { thing: { root: THREE.Object3D; stay?: THREE.Object3D } }[];
  };
  /** Flat things are seen more from above. */
  const ABOVE: Partial<Record<ThingId, number>> = { lettuce: 0.85, spoon: 0.9, rose: 1.15, hose: 1.0, magnet: 1.0 };
  const thumb = async (id: ThingId, size = 192): Promise<Blob> => {
    stage.setLineup([id]);
    const { renderer, scene } = st;
    const { root, stay } = st.things[0].thing;
    const big = 1536;
    const box = new THREE.Box3();
    root.updateWorldMatrix(true, true);
    root.traverse((o) => {
      const loose = o instanceof THREE.InstancedMesh || (o instanceof THREE.Mesh && o.geometry instanceof THREE.InstancedBufferGeometry);
      if (o instanceof THREE.Mesh && !loose && o.visible && o.parent?.visible) box.expandByObject(o, true);
    });
    const mid = box.getCenter(new THREE.Vector3());
    const ext = box.getSize(new THREE.Vector3());
    const cam = new THREE.PerspectiveCamera(20, 1, 0.05, 60);
    cam.position.setFromSpherical(new THREE.Spherical((Math.max(ext.y, ext.x) * 0.56) / Math.tan((10 * Math.PI) / 180) + ext.z / 2, ABOVE[id] ?? 1.3, 0.25)).add(mid);
    cam.lookAt(mid);
    const was = { bg: scene.background, ratio: renderer.getPixelRatio(), size: renderer.getSize(new THREE.Vector2()) };
    const hide = [st.rig.group, st.cyc.mesh, st.fog.mesh, st.bubbles.mesh, st.ln2.mesh, ...(stay ? [stay] : [])];
    for (const o of hide) o.visible = false;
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
    for (const o of hide) o.visible = true;
    scene.background = was.bg;
    renderer.setPixelRatio(was.ratio);
    renderer.setSize(was.size.x, was.size.y, false);
    const b = black.px.data;
    const w = white.px.data;
    for (let i = 0; i < b.length; i += 4) {
      const a = Math.min(1, Math.max(0, 1 - (w[i] - b[i] + w[i + 1] - b[i + 1] + w[i + 2] - b[i + 2]) / 765));
      for (let k = 0; k < 3; k++) b[i + k] = a > 0.004 ? b[i + k] / a : 0;
      b[i + 3] = a * 255;
    }
    black.g.putImageData(black.px, 0, 0);
    return new Promise((done) => black.c.toBlob((blob) => done(blob!), 'image/webp', 0.86));
  };
  /** The machine with nothing in the basket. */
  const poster = () => {
    const { root } = st.things[0].thing;
    root.visible = false;
    stage.step(0);
    const c = stage.frame();
    root.visible = true;
    return c.toDataURL('image/png');
  };
  Object.assign(window, { lnThumb: thumb, lnSnap: () => stage.snap().toDataURL('image/png'), lnPoster: poster, lnStage: stage });
}
