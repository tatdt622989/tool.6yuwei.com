// Records a 3D tool as a portrait clip for Shorts: the address, a title and a readout on top, the 3D picture below.
// Only the tools' dev.ts files use it (the dev server's ?rec mode), so visitors never load it.

/** Shown on every clip, whatever host the page is served from. */
const SITE_HOST = 'tool.6yuwei.com';
const W = 1080;
const H = 1920;
/** Where the picture starts. It runs to the bottom edge, where the Shorts buttons and title cover it (below y ≈ 1600). */
const PICTURE_Y = 600;
const FONT = 'system-ui, -apple-system, "PingFang TC", "Hiragino Sans", "Noto Sans TC", "Noto Sans JP", sans-serif';

/** One side of a duel, as drawn over the picture. */
export interface CaptionSide {
  tag: string;
  name: string;
  force: string;
  color: string;
  win: boolean;
}

/** What the clip says around the picture; the page updates it as the press runs. */
export interface Caption {
  /** Title over the picture, e.g. "Can vs Bowling ball". With `sides`, drawn in their colours. */
  title: string;
  sides: [CaptionSide, CaptionSide] | null;
  /** Total force, when not a duel. */
  label: string;
  force: string;
  /** Result line that takes the title's place at the end; empty while pressing. */
  banner: string;
  /** The tool's name, next to the address. */
  brand: string;
}

const VIDEO_TYPES = ['video/mp4;codecs=avc1.640028', 'video/mp4;codecs=avc1', 'video/webm;codecs=vp9', 'video/webm;codecs=vp8', 'video/mp4', 'video/webm'];
const AV_TYPES = [
  'video/mp4;codecs=avc1.640028,mp4a.40.2',
  'video/mp4;codecs=avc1,mp4a.40.2',
  'video/webm;codecs=vp9,opus',
  'video/webm;codecs=vp8,opus',
  'video/mp4',
  'video/webm',
];

function pickType(audio: boolean): string | null {
  if (typeof MediaRecorder === 'undefined') return null;
  return (audio ? AV_TYPES : VIDEO_TYPES).find((t) => MediaRecorder.isTypeSupported(t)) ?? null;
}

/** Whether this browser can record the canvas at all. */
export function canRecord(): boolean {
  return typeof HTMLCanvasElement !== 'undefined' && typeof HTMLCanvasElement.prototype.captureStream === 'function' && !!pickType(false);
}

/** A finished clip. */
export interface Clip {
  blob: Blob;
  /** "mp4" or "webm". */
  ext: string;
}

export class ClipRecorder {
  caption: Caption = { title: '', sides: null, label: '', force: '', banner: '', brand: '' };
  private out = document.createElement('canvas');
  private g: CanvasRenderingContext2D;
  private rec: MediaRecorder | null = null;
  private chunks: Blob[] = [];
  private startedAt = 0;
  private video: MediaStreamTrack[] = [];

  constructor(private source: HTMLCanvasElement) {
    this.out.width = W;
    this.out.height = H;
    this.g = this.out.getContext('2d')!;
  }

  get recording(): boolean {
    return !!this.rec && this.rec.state === 'recording';
  }

  /** Seconds since the recording started. */
  get seconds(): number {
    return this.recording ? (performance.now() - this.startedAt) / 1000 : 0;
  }

  /** Starts a new clip, with the sound effects when a track is given. False if the browser refused. */
  start(audio: MediaStreamTrack | null): boolean {
    this.cancel();
    this.paint();
    const stream = this.out.captureStream(60);
    this.video = stream.getVideoTracks();
    let type = audio ? pickType(true) : null;
    if (audio && type) stream.addTrack(audio);
    else type = pickType(false);
    if (!type) return false;
    try {
      this.rec = new MediaRecorder(stream, { mimeType: type, videoBitsPerSecond: 16_000_000, audioBitsPerSecond: 192_000 });
    } catch {
      this.rec = null;
      return false;
    }
    this.chunks = [];
    this.rec.ondataavailable = (e) => {
      if (e.data.size) this.chunks.push(e.data);
    };
    this.rec.start(500);
    this.startedAt = performance.now();
    return true;
  }

  /** Ends the clip and hands it over; null if nothing was recorded. */
  stop(): Promise<Clip | null> {
    const rec = this.rec;
    const video = this.video;
    this.rec = null;
    if (!rec || rec.state === 'inactive') return Promise.resolve(null);
    return new Promise((resolve) => {
      rec.onstop = () => {
        // Only the picture tracks are ours: the sound track is shared with the page and keeps playing.
        for (const t of video) t.stop();
        const type = rec.mimeType || 'video/webm';
        const blob = new Blob(this.chunks, { type: type.split(';')[0] });
        this.chunks = [];
        resolve(blob.size ? { blob, ext: type.includes('mp4') ? 'mp4' : 'webm' } : null);
      };
      rec.stop();
    });
  }

  /** Drops the clip being recorded. */
  cancel() {
    const rec = this.rec;
    const video = this.video;
    this.rec = null;
    if (rec && rec.state !== 'inactive') {
      rec.ondataavailable = null;
      rec.onstop = () => {
        for (const t of video) t.stop();
      };
      rec.stop();
    }
    this.chunks = [];
  }

  /** Draws one frame of the clip from the 3D canvas as it is now. Call right after the 3D frame has been drawn. */
  paint() {
    const g = this.g;
    const c = this.caption;
    const bg = g.createLinearGradient(0, 0, 0, H);
    bg.addColorStop(0, '#1a1f27');
    bg.addColorStop(1, '#0b0d11');
    g.fillStyle = bg;
    g.fillRect(0, 0, W, H);
    g.textAlign = 'center';
    g.textBaseline = 'middle';

    this.fitText(`${c.brand}  ·  ${SITE_HOST}`, W / 2, 168, W - 120, 40, '#aab4c2', 700);

    // Title, then the result in its place.
    if (c.banner) this.fitText(c.banner, W / 2, 290, W - 90, 108, '#ffd34d');
    else if (c.sides) this.duelTitle(c.sides, 290);
    else this.fitText(c.title, W / 2, 290, W - 90, 100, '#ffffff');

    // Readout.
    if (c.sides) {
      c.sides.forEach((side, i) => {
        const x = i === 0 ? W * 0.27 : W * 0.73;
        this.fitText(`${side.tag}  ${side.name}`, x, 416, W * 0.42, 46, side.color, 700);
        this.fitText(side.force, x, 504, W * 0.42, 88, side.win ? '#ffd34d' : '#ffffff');
      });
      g.fillStyle = 'rgba(255,255,255,0.18)';
      g.fillRect(W / 2 - 1.5, 384, 3, 160);
    } else {
      this.fitText(c.label, W / 2, 404, W - 120, 42, '#aab4c2', 600);
      this.fitText(c.force, W / 2, 500, W - 120, 124, '#ffd34d');
    }

    // The picture fills its box: whatever does not match its shape is cropped off evenly.
    const boxH = H - PICTURE_Y;
    const sw = this.source.width;
    const sh = this.source.height;
    if (sw && sh) {
      const cropW = Math.min(sw, (sh * W) / boxH);
      const cropH = Math.min(sh, (sw * boxH) / W);
      g.imageSmoothingQuality = 'high';
      g.drawImage(this.source, (sw - cropW) / 2, (sh - cropH) / 2, cropW, cropH, 0, PICTURE_Y, W, boxH);
    }
  }

  /** "A vs B" with each name in its side's colour, shrunk to fit. */
  private duelTitle(sides: [CaptionSide, CaptionSide], y: number) {
    const g = this.g;
    const parts = [
      { text: sides[0].name, color: sides[0].color },
      { text: '  vs  ', color: '#8b95a3' },
      { text: sides[1].name, color: sides[1].color },
    ];
    let size = 108;
    let width = 0;
    for (; size > 30; size -= 2) {
      g.font = `800 ${size}px ${FONT}`;
      width = parts.reduce((a, p) => a + g.measureText(p.text).width, 0);
      if (width <= W - 90) break;
    }
    let x = (W - width) / 2;
    g.textAlign = 'left';
    for (const p of parts) {
      g.fillStyle = p.color;
      g.fillText(p.text, x, y);
      x += g.measureText(p.text).width;
    }
    g.textAlign = 'center';
  }

  private fitText(text: string, x: number, y: number, maxW: number, size: number, color: string, weight = 800) {
    const g = this.g;
    let s = size;
    g.font = `${weight} ${s}px ${FONT}`;
    while (s > 18 && g.measureText(text).width > maxW) {
      s -= 2;
      g.font = `${weight} ${s}px ${FONT}`;
    }
    g.fillStyle = color;
    g.fillText(text, x, y);
  }
}
