// The picture a visitor sends to friends: everything still in one piece with the plate just touching, the force hidden
// behind question marks, and a question only pressing it yourself answers. Drawn in the browser; nothing is uploaded.

const W = 1080;
const H = 1350;
/** The photo is square-ish and runs from here to the bottom edge. */
const PHOTO_Y = 230;

export interface TeaserText {
  /** What is on the press; a duel's two names in their colours with "vs" between them. */
  names: { text: string; color: string }[];
  question: string;
  /** Hidden force under the photo, one per side: "？？？ kg". */
  hidden: { text: string; color: string }[];
  /** "Guess first, then press it yourself". */
  call: string;
  host: string;
  font: string;
}

export function drawTeaser(photo: HTMLCanvasElement, c: TeaserText): HTMLCanvasElement {
  const out = Object.assign(document.createElement('canvas'), { width: W, height: H });
  const g = out.getContext('2d')!;
  g.fillStyle = '#12151b';
  g.fillRect(0, 0, W, H);

  const ph = H - PHOTO_Y;
  const cw = Math.min(photo.width, (photo.height * W) / ph);
  const ch = Math.min(photo.height, (photo.width * ph) / W);
  g.imageSmoothingQuality = 'high';
  g.drawImage(photo, (photo.width - cw) / 2, (photo.height - ch) / 2, cw, ch, 0, PHOTO_Y, W, ph);
  const shade = (y0: number, y1: number, from: string, to: string) => {
    const s = g.createLinearGradient(0, y0, 0, y1);
    s.addColorStop(0, from);
    s.addColorStop(1, to);
    g.fillStyle = s;
    g.fillRect(0, Math.min(y0, y1), W, Math.abs(y1 - y0));
  };
  shade(PHOTO_Y, PHOTO_Y + 190, '#12151b', 'rgba(18,21,27,0)');
  shade(H - 470, H - 130, 'rgba(18,21,27,0)', 'rgba(18,21,27,0.96)');
  g.fillStyle = 'rgba(18,21,27,0.96)';
  g.fillRect(0, H - 130, W, 130);

  g.textBaseline = 'middle';
  /** One centred line of coloured parts, shrunk to fit. */
  const line = (parts: { text: string; color: string }[], x: number, y: number, maxW: number, size: number, weight = 800) => {
    let width = 0;
    for (; size > 20; size -= 2) {
      g.font = `${weight} ${size}px ${c.font}`;
      width = parts.reduce((a, p) => a + g.measureText(p.text).width, 0);
      if (width <= maxW) break;
    }
    g.textAlign = 'left';
    let at = x - width / 2;
    for (const p of parts) {
      g.fillStyle = p.color;
      g.fillText(p.text, at, y);
      at += g.measureText(p.text).width;
    }
  };
  line(c.names, W / 2, 92, W - 100, 76);
  line([{ text: c.question, color: '#ffcf40' }], W / 2, 212, W - 100, 104, 900);
  c.hidden.forEach((h, i) => line([h], (W * (2 * i + 1)) / (2 * c.hidden.length), H - 204, (W - 120) / c.hidden.length, 88));
  line([{ text: c.call, color: '#ffffff' }, { text: `   ${c.host}`, color: '#9ba5b4' }], W / 2, H - 72, W - 100, 42, 700);
  return out;
}
