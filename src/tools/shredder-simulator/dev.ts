// Tools for making things with the shredder, on the dev server only (Tool.astro loads this behind import.meta.env.DEV, so
// it is not in the production build):
//   ?rec     records every run as a 1080×1920 clip with sound and offers it under the tool
//   ?thumbs  puts shThumb(id) on window: the thumbnail for thumbs/<id>.webp, cut out from the real 3D model; shSnap():
//            the hopper as it is now, for scripts/og-shredder-simulator.mjs; shPoster(): the empty machine; and shStage
import * as THREE from 'three';
import { ClipRecorder, canRecord } from '../../lib/studio3d/recorder';
import { duelWinner, formatLoad, type ItemId, type Mode } from './logic';
import { recordTrack } from './sfx';
import type { Reading, Stage, Status } from './stage';

/** The run as the page knows it, in words. */
export interface Run {
  mode: Mode;
  names: string[];
  status: Status;
  reading: Reading | null;
  /** What the machine is doing, as the display says it. */
  doing: string;
  load: string;
  win: string;
  tie: string;
}

const WORDS: Record<string, { brand: string; title: string }> = {
  'zh-TW': { brand: '粉碎機模擬器', title: '{name} vs 粉碎機' },
  en: { brand: 'Shredder Simulator', title: '{name} vs Shredder' },
  ja: { brand: '粉砕機シミュレーター', title: '{name} vs 粉砕機' },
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
    this.out.id = 'sh-clips';
    this.out.style.cssText = 'display:flex;flex-wrap:wrap;gap:12px;padding:16px';
    root.append(this.out);
    // The shape of the clip's picture, so nothing is cropped off.
    canvas.parentElement!.style.cssText = 'height:760px;width:622px;margin:0 auto';
  }

  status(now: Status, was: Status) {
    // Started over right after it finished: keep the clip that was just ending.
    if (now === 'ready') void this.end(was === 'done');
    else if (now === 'running' && was === 'ready') {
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
    const reading = r.reading;
    c.brand = this.words.brand;
    c.banner = '';
    c.sides = null;
    if (r.mode === 'duel') {
      const over = r.status === 'done' && reading;
      const w = over ? duelWinner(reading.run) : null;
      const side = (i: 0 | 1) => ({ tag: 'AB'[i], name: r.names[i], force: formatLoad(reading?.peaks[i] ?? 0), color: this.colors[i], win: w === i });
      c.sides = [side(0), side(1)];
      if (over) c.banner = w === null ? r.tie : r.win.replace('{name}', r.names[w]);
      return;
    }
    c.title = this.words.title.replace('{name}', r.names[0]);
    c.label = `${r.load} · ${r.doing}`;
    c.force = formatLoad(reading?.load ?? 0);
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
    const link = Object.assign(document.createElement('a'), { href: url, download: `shredder-${names.join(mode === 'duel' ? '-vs-' : '-')}.${clip.ext}`, textContent: '下載影片' });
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
    machine: { group: THREE.Object3D };
    cyc: { mesh: THREE.Object3D };
    debris: { group: THREE.Object3D };
    sides: { look: { root: THREE.Object3D } }[];
  };
  /** Flat or low things are seen more from above. */
  const ABOVE: Partial<Record<ItemId, number>> = { paper: 1.0, keyboard: 0.95, cds: 1.05, drive: 1.0, toycar: 1.15, plank: 1.2 };
  /** Turned a little so the best side shows. */
  const TURN: Partial<Record<ItemId, number>> = { toycar: 0.5, keyboard: 0.15, steel: 1.2, plank: 0.6, tyre: 0.5 };
  const thumb = async (id: ItemId, size = 192): Promise<Blob> => {
    stage.setLineup([id]);
    const { renderer, scene } = st;
    const root = st.sides[0].look.root;
    const big = 1536;
    const box = new THREE.Box3();
    const was = { rot: root.rotation.clone(), pos: root.position.clone() };
    root.rotation.set(0, TURN[id] ?? 0, 0);
    root.updateWorldMatrix(true, true);
    root.traverse((o) => {
      if (o instanceof THREE.Mesh && o.visible && o.parent?.visible) box.expandByObject(o, true);
    });
    const mid = box.getCenter(new THREE.Vector3());
    const ext = box.getSize(new THREE.Vector3());
    const cam = new THREE.PerspectiveCamera(20, 1, 0.05, 60);
    cam.position.setFromSpherical(new THREE.Spherical((Math.max(ext.y, ext.x, ext.z * 0.8) * 0.56) / Math.tan((10 * Math.PI) / 180) + ext.z / 2, ABOVE[id] ?? 1.3, 0.3)).add(mid);
    cam.lookAt(mid);
    const keep = { bg: scene.background, ratio: renderer.getPixelRatio(), size: renderer.getSize(new THREE.Vector2()) };
    st.machine.group.visible = st.cyc.mesh.visible = st.debris.group.visible = false;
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
    st.machine.group.visible = st.cyc.mesh.visible = st.debris.group.visible = true;
    scene.background = keep.bg;
    renderer.setPixelRatio(keep.ratio);
    renderer.setSize(keep.size.x, keep.size.y, false);
    root.rotation.copy(was.rot);
    root.position.copy(was.pos);
    const b = black.px.data;
    const w = white.px.data;
    for (let i = 0; i < b.length; i += 4) {
      const a = Math.min(1, Math.max(0, 1 - (w[i] - b[i] + w[i + 1] - b[i + 1] + w[i + 2] - b[i + 2]) / 765));
      for (let k = 0; k < 3; k++) b[i + k] = a > 0.004 ? Math.min(255, b[i + k] / a) : 0;
      b[i + 3] = a * 255;
    }
    black.g.putImageData(black.px, 0, 0);
    return new Promise((done) => black.c.toBlob((blob) => done(blob!), 'image/webp', 0.86));
  };
  /** The empty machine, as the stage first shows it. */
  const poster = () => {
    stage.setLineup([]);
    stage.step(0);
    return stage.frame().toDataURL('image/png');
  };
  /** Runs a fresh lineup on by `seconds` in fixed steps, then pauses there: for close-ups of every moment. */
  const at = (ids: ItemId[], seconds: number) => {
    stage.setLineup(ids);
    stage.toggle();
    for (let t = 0; t < seconds; t += 1 / 60) stage.step(1 / 60);
    if (stage.status === 'running') stage.toggle();
    return (stage as unknown as { run: { phase: string; t: number; load: number; sides: { p: number }[] } }).run;
  };
  /** Puts the camera anywhere: angles in radians, looking at (x, y, z). */
  const cam = (theta: number, phi: number, dist: number, x = 0, y = 1.5, z = 0) => {
    const c = stage as unknown as { camera: THREE.PerspectiveCamera; controls: { target: THREE.Vector3; update(): void; minDistance: number; maxDistance: number; minPolarAngle: number; maxPolarAngle: number; minAzimuthAngle: number; maxAzimuthAngle: number }; target: THREE.Vector3; swing: unknown };
    c.swing = null;
    Object.assign(c.controls, { minDistance: 0.1, maxDistance: 50, minPolarAngle: 0, maxPolarAngle: Math.PI, minAzimuthAngle: -Infinity, maxAzimuthAngle: Infinity });
    c.target.set(x, y, z);
    c.controls.target.set(x, y, z);
    c.camera.position.setFromSpherical(new THREE.Spherical(dist, phi, theta)).add(c.target);
    c.controls.update();
  };
  Object.assign(window, { shAt: at, shCam: cam, shThumb: thumb, shSnap: () => stage.snap().toDataURL('image/png'), shPoster: poster, shStage: stage });
}
