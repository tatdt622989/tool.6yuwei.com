// The picture a player posts: a red-and-gold card with how the money went, drawn in the browser. Nothing is uploaded.

const W = 1080;
const H = 1350;
const GOLD = '#f7d27a';
const GOLD_DEEP = '#d9a634';
const CREAM = '#fff6e0';

export interface ShareCardText {
  /** Small line at the top, e.g. 「紅包錢挑戰」. */
  kicker: string;
  /** The title the result earned, e.g. 「只剩零頭」; set large. */
  title: string;
  /** The main sentence, e.g. 「拿 1 萬紅包錢，刮了 23 張」. */
  lead: string;
  /** The big number, e.g. 「剩 3,200 元」. */
  big: string;
  /** Up to four smaller facts. */
  facts: string[];
  /** The dare at the bottom, e.g. 「你能剩更多嗎？」. */
  call: string;
  /** 「純模擬・不是真的彩券」 */
  note: string;
  host: string;
  font: string;
}

export function drawShareCard(c: ShareCardText): HTMLCanvasElement {
  const out = Object.assign(document.createElement('canvas'), { width: W, height: H });
  const g = out.getContext('2d')!;

  // Deep red with a warm glow in the middle.
  const bg = g.createRadialGradient(W / 2, H * 0.42, 80, W / 2, H * 0.42, H * 0.8);
  bg.addColorStop(0, '#d8262e');
  bg.addColorStop(0.55, '#a5121c');
  bg.addColorStop(1, '#6d0910');
  g.fillStyle = bg;
  g.fillRect(0, 0, W, H);

  // Scattered coins and sparkles: fixed positions so every card looks the same.
  const dots: [number, number, number][] = [
    [90, 150, 26], [990, 210, 34], [140, 1060, 30], [960, 1010, 22], [70, 640, 16], [1010, 620, 18], [880, 120, 12], [210, 90, 10],
  ];
  for (const [x, y, r] of dots) coin(g, x, y, r);
  for (const [x, y, r] of [[300, 210, 14], [800, 330, 10], [96, 902, 12], [984, 902, 14]] as const) sparkle(g, x, y, r, GOLD);

  // Gold double frame.
  g.strokeStyle = GOLD;
  g.lineWidth = 6;
  roundRect(g, 40, 40, W - 80, H - 80, 36);
  g.stroke();
  g.globalAlpha = 0.5;
  g.lineWidth = 2;
  roundRect(g, 58, 58, W - 116, H - 116, 26);
  g.stroke();
  g.globalAlpha = 1;

  g.textAlign = 'center';
  g.textBaseline = 'middle';
  const fit = (text: string, size: number, weight: number, maxW: number) => {
    for (; size > 20; size -= 2) {
      g.font = `${weight} ${size}px ${c.font}`;
      if (g.measureText(text).width <= maxW) break;
    }
  };

  // Kicker pill.
  fit(c.kicker, 40, 800, 700);
  const kw = g.measureText(c.kicker).width + 72;
  g.fillStyle = GOLD;
  roundRect(g, (W - kw) / 2, 128, kw, 72, 36);
  g.fill();
  g.fillStyle = '#7a0b12';
  g.fillText(c.kicker, W / 2, 166);

  // Title, gold with a soft shadow.
  fit(c.title, 132, 900, 900);
  g.save();
  g.shadowColor = 'rgba(0,0,0,0.35)';
  g.shadowBlur = 18;
  g.shadowOffsetY = 6;
  const tg = g.createLinearGradient(0, 270, 0, 400);
  tg.addColorStop(0, '#fff1c1');
  tg.addColorStop(1, GOLD_DEEP);
  g.fillStyle = tg;
  g.fillText(c.title, W / 2, 330);
  g.restore();

  fit(c.lead, 50, 700, 920);
  g.fillStyle = CREAM;
  g.fillText(c.lead, W / 2, 480);

  // The big number on a cream ticket.
  g.fillStyle = CREAM;
  roundRect(g, 110, 548, W - 220, 230, 28);
  g.fill();
  g.strokeStyle = GOLD_DEEP;
  g.lineWidth = 4;
  g.setLineDash([14, 10]);
  roundRect(g, 128, 566, W - 256, 194, 20);
  g.stroke();
  g.setLineDash([]);
  fit(c.big, 120, 900, W - 300);
  g.fillStyle = '#a5121c';
  g.fillText(c.big, W / 2, 664);

  // Facts, two per row.
  g.fillStyle = CREAM;
  c.facts.slice(0, 4).forEach((fact, i) => {
    const x = i % 2 === 0 ? W * 0.29 : W * 0.71;
    const y = 860 + Math.floor(i / 2) * 84;
    fit(fact, 40, 700, W * 0.4);
    g.fillText(fact, x, y);
  });

  fit(c.call, 64, 900, 900);
  g.fillStyle = GOLD;
  g.fillText(c.call, W / 2, 1076);

  g.font = `600 30px ${c.font}`;
  g.fillStyle = 'rgba(255,246,224,0.78)';
  g.fillText(c.note, W / 2, 1164);
  g.font = `800 38px ${c.font}`;
  g.fillStyle = CREAM;
  g.fillText(c.host, W / 2, 1230);
  return out;
}

function coin(g: CanvasRenderingContext2D, x: number, y: number, r: number): void {
  const grad = g.createRadialGradient(x - r * 0.3, y - r * 0.3, r * 0.1, x, y, r);
  grad.addColorStop(0, '#fff1c1');
  grad.addColorStop(1, GOLD_DEEP);
  g.fillStyle = grad;
  g.beginPath();
  g.arc(x, y, r, 0, Math.PI * 2);
  g.fill();
  // Square hole, like an old copper coin.
  g.fillStyle = 'rgba(122,11,18,0.55)';
  const s = r * 0.42;
  g.fillRect(x - s / 2, y - s / 2, s, s);
}

function sparkle(g: CanvasRenderingContext2D, x: number, y: number, r: number, color: string): void {
  const k = r * 0.28;
  g.fillStyle = color;
  g.beginPath();
  g.moveTo(x, y - r);
  g.quadraticCurveTo(x + k, y - k, x + r, y);
  g.quadraticCurveTo(x + k, y + k, x, y + r);
  g.quadraticCurveTo(x - k, y + k, x - r, y);
  g.quadraticCurveTo(x - k, y - k, x, y - r);
  g.fill();
}

function roundRect(g: CanvasRenderingContext2D, x: number, y: number, w: number, h: number, r: number): void {
  g.beginPath();
  if (typeof g.roundRect === 'function') g.roundRect(x, y, w, h, r);
  else g.rect(x, y, w, h);
}
