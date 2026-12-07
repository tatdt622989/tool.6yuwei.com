// Tools for making things with the press, on the dev server only (Tool.astro loads this behind import.meta.env.DEV, so
// it is not in the production build):
//   ?rec     records every press as a 1080×1920 clip with sound and offers it under the tool
//   ?thumbs  puts csThumb(id) on window: the thumbnail for thumbs/<id>.webp, cut out from the real 3D model;
//            and csSnap(): the intact things with the plate touching, for scripts/og-crush-simulator.mjs
import * as THREE from 'three';
import { duelResult, formatForce, type ItemId } from './logic';
import { ClipRecorder, canRecord } from './recorder';
import { recordTrack } from './sfx';
import type { Stage, Status } from './stage3d';
import type { Strings } from './i18n';

/** The run as the page knows it. */
export interface Run {
  mode: 'single' | 'mix' | 'duel';
  lineup: ItemId[];
  status: Status;
  kg: number;
  peakKg: number;
  partPeak: number[];
}

const WORDS: Record<string, { brand: string; title: string; peak: string }> = {
  'zh-TW': { brand: '油壓機模擬器', title: '油壓機 vs {name}', peak: '最大壓力' },
  ja: { brand: '油圧プレスシミュレーター', title: '油圧プレス vs {name}', peak: '最大圧力' },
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
    private s: Strings['client'],
    private colors: readonly [string, string],
    private run: () => Run,
  ) {
    if (!canRecord()) throw new Error('This browser cannot record the canvas.');
    this.rec = new ClipRecorder(canvas);
    this.words = WORDS[root.dataset.locale ?? 'zh-TW'] ?? WORDS['zh-TW'];
    this.out.id = 'cs-clips';
    this.out.style.cssText = 'display:flex;flex-wrap:wrap;gap:12px;padding:16px';
    root.append(this.out);
    // The shape of the clip's picture, so nothing is cropped off.
    const host = canvas.parentElement!;
    host.style.cssText = 'height:760px;width:622px;margin:0 auto';
  }

  status(now: Status, was: Status) {
    // Pressed again right after it finished: keep the clip that was just ending.
    if (now === 'ready') void this.end(was === 'done');
    else if (now === 'pressing' && was === 'ready') {
      this.caption();
      this.rec.start(recordTrack());
    } else if (now === 'done') {
      clearTimeout(this.stopTimer);
      this.stopTimer = window.setTimeout(() => void this.end(true), 1200);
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
    const { s, words } = this;
    const { mode, lineup, status, kg, peakKg, partPeak } = this.run();
    const over = status === 'raising' || status === 'done';
    const c = this.rec.caption;
    c.brand = words.brand;
    c.banner = '';
    c.sides = null;
    if (mode === 'duel') {
      const r = over ? duelResult(partPeak[0] ?? 0, partPeak[1] ?? 0) : null;
      const side = (i: 0 | 1) => ({
        tag: 'AB'[i],
        name: s.items[lineup[i]],
        force: formatForce(partPeak[i] ?? 0, s.units),
        color: this.colors[i],
        win: r?.winner === i,
      });
      c.sides = [side(0), side(1)];
      if (r) c.banner = r.winner === null ? s.tie : `🏆 ${s.win.replace('{name}', s.items[lineup[r.winner]])}`;
      return;
    }
    const n = new Map<ItemId, number>();
    for (const id of lineup) n.set(id, (n.get(id) ?? 0) + 1);
    c.title = words.title.replace('{name}', [...n].map(([id, k]) => s.items[id] + (k > 1 ? ` ×${k}` : '')).join('、'));
    // Once it is over, the most it took (the live force has dropped back to nothing by then).
    c.label = over ? words.peak : s.force;
    c.force = formatForce(over ? peakKg : kg, s.units);
  }

  private async end(keep: boolean) {
    clearTimeout(this.stopTimer);
    if (!this.rec.recording) return;
    if (!keep) return this.rec.cancel();
    const { mode, lineup } = this.run();
    const clip = await this.rec.stop();
    if (!clip) return;
    const url = URL.createObjectURL(clip.blob);
    const box = document.createElement('div');
    const video = Object.assign(document.createElement('video'), { src: url, controls: true, loop: true });
    video.style.cssText = 'width:200px;display:block;border-radius:10px';
    const link = Object.assign(document.createElement('a'), {
      href: url,
      download: `${lineup.map((id) => this.s.items[id]).join(mode === 'duel' ? '-vs-' : '-')}.${clip.ext}`,
      textContent: '下載影片',
    });
    link.style.cssText = 'color:#ffd34d;font-weight:700';
    box.append(video, link);
    this.out.prepend(box);
  }
}

/** Cuts each thing out of the real scene: drawn on black and on white, the difference gives the transparency. */
export function installThumbs(stage: Stage) {
  const st = stage as unknown as {
    renderer: THREE.WebGLRenderer;
    scene: THREE.Scene;
    press: { group: THREE.Object3D };
    cyc: { mesh: THREE.Object3D };
    props: { prop: { root: THREE.Object3D } }[];
  };
  const thumb = async (id: ItemId, size = 192): Promise<Blob> => {
    await stage.setLineup([id]);
    const { renderer, scene } = st;
    const big = 1536;
    const box = new THREE.Box3();
    st.props[0].prop.root.traverseVisible((o) => {
      if (o instanceof THREE.InstancedMesh) return;
      if (o instanceof THREE.Mesh && !o.userData.glow) box.union(new THREE.Box3().setFromBufferAttribute(o.geometry.attributes.position).applyMatrix4(o.matrixWorld));
      else if (o.userData.glow && o instanceof THREE.Mesh) o.visible = false;
    });
    const mid = box.getCenter(new THREE.Vector3());
    const ext = box.getSize(new THREE.Vector3());
    const cam = new THREE.PerspectiveCamera(20, 1, 0.05, 60);
    const dist = (Math.max(ext.y, ext.x) * 0.56) / Math.tan((10 * Math.PI) / 180) + ext.z / 2;
    cam.position.setFromSpherical(new THREE.Spherical(dist, 1.32, 0.25)).add(mid);
    cam.lookAt(mid);
    const was = { bg: scene.background, ratio: renderer.getPixelRatio(), size: renderer.getSize(new THREE.Vector2()) };
    st.press.group.visible = st.cyc.mesh.visible = false;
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
    st.press.group.visible = st.cyc.mesh.visible = true;
    scene.background = was.bg;
    renderer.setPixelRatio(was.ratio);
    renderer.setSize(was.size.x, was.size.y, false);
    const b = black.px.data;
    const w = white.px.data;
    // Clear things come out almost black on a dark tile: draw them as pale tinted glass with the highlights on top.
    const clear = id === 'glass' || id === 'ice';
    for (let i = 0; i < b.length; i += 4) {
      if (clear) {
        const lit = Math.min(1, (Math.max(b[i], b[i + 1], b[i + 2]) / 255) * 1.7);
        const y = i / 4 / size / size;
        [168, 208, 236].forEach((tint, k) => (b[i + k] = tint + (255 - tint) * lit));
        b[i + 3] = Math.max(shape[i] * (0.5 - 0.22 * y), lit * 255);
        continue;
      }
      const a = Math.min(1, Math.max(0, 1 - (w[i] - b[i] + w[i + 1] - b[i + 1] + w[i + 2] - b[i + 2]) / 765));
      for (let k = 0; k < 3; k++) b[i + k] = a > 0.004 ? b[i + k] / a : 0;
      b[i + 3] = a * 255;
    }
    black.g.putImageData(black.px, 0, 0);
    return new Promise((done) => black.c.toBlob((blob) => done(blob!), 'image/webp', 0.86));
  };
  /** The empty press for thumbs/poster.webp, at the camera's usual height and twice as wide as high. */
  const poster = async (): Promise<Blob> => {
    const s = stage as unknown as { camera: THREE.PerspectiveCamera; post: { setSize(w: number, h: number, r: number): void; render(): void }; placeCamera(): void; resize(): void };
    st.props[0].prop.root.visible = false;
    st.renderer.setPixelRatio(2);
    st.renderer.setSize(1200, 600, false);
    s.post.setSize(1200, 600, 2);
    s.camera.aspect = 2;
    s.camera.updateProjectionMatrix();
    s.placeCamera();
    s.post.render();
    const c = Object.assign(document.createElement('canvas'), { width: 1200, height: 600 });
    c.getContext('2d')!.drawImage(st.renderer.domElement, 0, 0, 1200, 600);
    st.props[0].prop.root.visible = true;
    s.resize();
    return new Promise((done) => c.toBlob((b) => done(b!), 'image/webp', 0.72));
  };
  // csRun(seconds) plays ahead at once, for looking at a moment without waiting for it.
  const run = (seconds: number) => {
    for (let t = 0; t < seconds; t += 1 / 60) (stage as unknown as { tick(dt: number): void }).tick(1 / 60);
  };
  // csSheet(ids, moments) lays the stage out as it looks at each moment (seconds after pressing), over the page.
  const sheet = async (ids: ItemId[], moments: number[], round = 0, cols = 3, zoom = 1, mid = 0.5) => {
    await stage.loadPhysics();
    await stage.setLineup(ids, round);
    const src = st.renderer.domElement;
    document.querySelector('#cs-sheet')?.remove();
    const out = Object.assign(document.createElement('canvas'), { id: 'cs-sheet', width: 1600, height: 1600 });
    out.style.cssText = 'position:fixed;inset:0 auto auto 0;width:min(100vw,100vh);z-index:99999;background:#000';
    document.body.append(out);
    const w = 1600 / cols;
    // The middle of the picture, where the things are.
    const ch = src.height / zoom;
    const cw = Math.min(src.width, ch * 1.4);
    const h = (w * ch) / cw;
    const top = Math.min(src.height - ch, Math.max(0, src.height * mid - ch / 2));
    let t = 0;
    run(0.05);
    stage.toggle();
    moments.forEach((m, i) => {
      run(m - t);
      t = m;
      out.getContext('2d')!.drawImage(src, (src.width - cw) / 2, top, cw, ch, (i % cols) * w, Math.floor(i / cols) * h, w, h);
    });
  };
  Object.assign(window, { csSheet: sheet, csPoster: poster, csStage: stage, csRun: run, csThumb: thumb, csSnap: () => stage.snap().toDataURL('image/png') });
}
