// The share picture: a 1080×1350 image (4:5, fits Instagram, Threads, LINE and Facebook) of the cards just drawn, with the
// tool's name and address so a screenshot alone brings people back. Drawn on a canvas from the same card art as the 3D stage.
import { drawCardFace, drawRays, type FaceText } from './art';
import type { Tier } from './logic';

export interface ShareText {
  brand: string;
  title: string;
  /** Line under a 10-card grid, or empty. */
  note: string;
  cta: string;
  /** Address shown at the bottom, without the scheme. */
  url: string;
}

const W = 1080,
  H = 1350;
const GLOW: Record<Tier, string> = { XL: '#ffc93c', L: '#b47bff', M: '#7cc4ff', S: '#7fe0b0' };
const ORDER: Tier[] = ['XL', 'L', 'M', 'S'];

const font = () => getComputedStyle(document.documentElement).getPropertyValue('--display').trim() || 'system-ui, sans-serif';

function fit(g: CanvasRenderingContext2D, text: string, max: number, size: number, weight: number) {
  let s = size;
  do g.font = `${weight} ${s}px ${font()}`;
  while (g.measureText(text).width > max && --s > 14);
}

/** A card for the share picture: a YouTuber face drawn here, or a ready-made picture with its size tier. */
export type ShareCard = FaceText | { canvas: HTMLCanvasElement; tier: Tier };

function card(g: CanvasRenderingContext2D, face: ShareCard, x: number, y: number, w: number, rot: number) {
  const c = 'canvas' in face ? face.canvas : drawCardFace(face, { bake: true })[0];
  const h = (w * c.height) / c.width;
  g.save();
  g.translate(x, y);
  g.rotate(rot);
  g.shadowColor = GLOW[face.tier];
  g.shadowBlur = face.tier === 'XL' ? w * 0.18 : face.tier === 'L' ? w * 0.12 : w * 0.06;
  g.beginPath();
  g.roundRect(-w / 2, -h / 2, w, h, w * 0.06);
  g.fillStyle = '#fff';
  g.fill();
  g.shadowColor = 'rgb(0 0 0 / 0.45)';
  g.shadowBlur = w * 0.08;
  g.shadowOffsetY = w * 0.03;
  g.clip();
  g.drawImage(c, -w / 2, -h / 2, w, h);
  g.restore();
  return h;
}

export function drawShare(faces: ShareCard[], text: ShareText): HTMLCanvasElement {
  const c = document.createElement('canvas');
  c.width = W;
  c.height = H;
  const g = c.getContext('2d')!;
  const F = font();
  const best = ORDER.find((t) => faces.some((f) => f.tier === t)) ?? 'S';

  const bg = g.createRadialGradient(W / 2, H * 0.45, 0, W / 2, H * 0.5, H * 0.75);
  bg.addColorStop(0, '#3a2f74');
  bg.addColorStop(0.55, '#1a1538');
  bg.addColorStop(1, '#0c0a1c');
  g.fillStyle = bg;
  g.fillRect(0, 0, W, H);

  // Rays behind the cards, colored by the biggest channel in the pull.
  g.save();
  g.globalAlpha = best === 'XL' ? 0.55 : 0.3;
  g.globalCompositeOperation = 'lighter';
  const rays = drawRays();
  const tint = document.createElement('canvas');
  tint.width = rays.width;
  tint.height = rays.height;
  const tg = tint.getContext('2d')!;
  tg.drawImage(rays, 0, 0);
  tg.globalCompositeOperation = 'source-in';
  tg.fillStyle = GLOW[best];
  tg.fillRect(0, 0, tint.width, tint.height);
  g.drawImage(tint, W / 2 - 900, H * 0.52 - 900, 1800, 1800);
  g.restore();

  // Header.
  g.textAlign = 'center';
  g.fillStyle = 'rgb(255 255 255 / 0.7)';
  fit(g, text.brand, W - 160, 34, 700);
  g.fillText(text.brand, W / 2, 96);
  g.fillStyle = '#fff';
  fit(g, text.title, W - 140, 76, 900);
  g.fillText(text.title, W / 2, 178);

  if (faces.length === 1) {
    card(g, faces[0], W / 2, 690, 640, -0.035);
  } else {
    const cols = 5,
      gap = 16,
      w = (W - 80 - gap * (cols - 1)) / cols;
    const h = (w * 896) / 640;
    const rows = Math.ceil(faces.length / cols);
    const top = 680 - (rows * h + (rows - 1) * gap) / 2;
    faces.forEach((f, i) => {
      const r = Math.floor(i / cols),
        k = i % cols;
      card(g, f, 40 + w / 2 + k * (w + gap), top + h / 2 + r * (h + gap), w, 0);
    });
    if (text.note) {
      g.fillStyle = '#fff';
      fit(g, text.note, W - 140, 40, 800);
      g.fillText(text.note, W / 2, top + rows * h + (rows - 1) * gap + 80);
    }
  }

  // Footer: a call to action and the address.
  g.fillStyle = 'rgb(0 0 0 / 0.35)';
  g.fillRect(0, H - 170, W, 170);
  g.fillStyle = '#ffd54a';
  fit(g, text.cta, W - 140, 44, 900);
  g.fillText(text.cta, W / 2, H - 98);
  g.fillStyle = 'rgb(255 255 255 / 0.85)';
  g.font = `600 32px ${F}`;
  g.fillText(text.url, W / 2, H - 46);
  return c;
}

export function toBlob(c: HTMLCanvasElement): Promise<Blob> {
  return new Promise((res, rej) => c.toBlob((b) => (b ? res(b) : rej(new Error('toBlob'))), 'image/png'));
}

/** Social share links for a URL and text. */
export function socialLinks(url: string, text: string): { id: 'x' | 'facebook' | 'line' | 'threads'; href: string }[] {
  const u = encodeURIComponent(url),
    t = encodeURIComponent(text);
  return [
    { id: 'x', href: `https://twitter.com/intent/tweet?text=${t}&url=${u}` },
    { id: 'facebook', href: `https://www.facebook.com/sharer/sharer.php?u=${u}` },
    { id: 'line', href: `https://social-plugins.line.me/lineit/share?url=${u}&text=${t}` },
    { id: 'threads', href: `https://www.threads.net/intent/post?text=${encodeURIComponent(`${text} ${url}`)}` },
  ];
}

/** Channel ids carried in a shared link (?c=id.id…), kept only when they are in the pool; at most ten. */
export function sharedIds(search: string, known: (id: string) => boolean): string[] {
  const raw = new URLSearchParams(search).get('c') ?? '';
  return [...new Set(raw.split('.'))].filter((id) => /^UC[\w-]{22}$/.test(id) && known(id)).slice(0, 10);
}
