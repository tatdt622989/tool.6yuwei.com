// Canvas-drawn textures, so the page ships no image files. All designs are generic: no real brands or logos.

import { GAUGE_MAX_KG, gaugeFrac } from './logic';

function canvas(w: number, h: number): [HTMLCanvasElement, CanvasRenderingContext2D] {
  const c = document.createElement('canvas');
  c.width = w;
  c.height = h;
  return [c, c.getContext('2d')!];
}

/** Yellow and black warning stripes for the edge of the ram plate. */
export function drawHazard(): HTMLCanvasElement {
  const [c, g] = canvas(512, 64);
  g.fillStyle = '#f2b705';
  g.fillRect(0, 0, 512, 64);
  g.fillStyle = '#16171a';
  for (let x = -64; x < 576; x += 64) {
    g.beginPath();
    g.moveTo(x, 64);
    g.lineTo(x + 32, 64);
    g.lineTo(x + 64, 0);
    g.lineTo(x + 32, 0);
    g.closePath();
    g.fill();
  }
  // Worn edges.
  for (let i = 0; i < 260; i++) {
    g.fillStyle = `rgba(120,110,100,${Math.random() * 0.35})`;
    g.fillRect(Math.random() * 512, Math.random() < 0.5 ? Math.random() * 6 : 58 + Math.random() * 6, 2 + Math.random() * 6, 1 + Math.random() * 2);
  }
  return c;
}

/** The plate on the press head: a capacity rating, the way industrial presses are labelled. */
export function drawNameplate(): HTMLCanvasElement {
  const [c, g] = canvas(512, 128);
  g.fillStyle = '#d9dde2';
  g.fillRect(0, 0, 512, 128);
  g.strokeStyle = '#30343a';
  g.lineWidth = 6;
  g.strokeRect(6, 6, 500, 116);
  g.fillStyle = '#1e2126';
  g.font = '800 64px system-ui, sans-serif';
  g.textAlign = 'center';
  g.textBaseline = 'middle';
  g.fillText('20 TON', 256, 58);
  g.font = '600 20px system-ui, sans-serif';
  g.fillText('HYDRAULIC PRESS', 256, 102);
  for (const [x, y] of [
    [22, 22],
    [490, 22],
    [22, 106],
    [490, 106],
  ]) {
    g.fillStyle = '#8a9099';
    g.beginPath();
    g.arc(x, y, 7, 0, Math.PI * 2);
    g.fill();
  }
  return c;
}

/** One soda brand's colours and name (all made up). */
export interface CanPalette {
  top: string;
  bottom: string;
  band: string;
  dots: string;
  name: string;
  sub: string;
  subColor: string;
}

/** Colourways for several cans on the press at once; the first is the default. */
export const CAN_PALETTES: CanPalette[] = [
  { top: '#0d6e8c', bottom: '#0a4b66', band: '#f4f1e8', dots: '#ff8a3d', name: 'FIZZ', sub: 'SPARKLING · 355 ml', subColor: '#ffd27a' },
  { top: '#c8102e', bottom: '#8a0b1f', band: '#ffffff', dots: '#ffd23f', name: 'POP', sub: 'CLASSIC · 355 ml', subColor: '#ffe08a' },
  { top: '#2e9e4f', bottom: '#1b6b33', band: '#f6ffe9', dots: '#d7f75b', name: 'LIME', sub: 'LEMON LIME · 355 ml', subColor: '#fff6b0' },
  { top: '#6a2c91', bottom: '#45195f', band: '#f3e9ff', dots: '#ff7ac6', name: 'GRAPE', sub: 'GRAPE SODA · 355 ml', subColor: '#ffd6f0' },
  { top: '#f07c1b', bottom: '#c2530a', band: '#fff4e0', dots: '#ffffff', name: 'SUNNY', sub: 'ORANGE · 355 ml', subColor: '#fff2c2' },
  { top: '#1d1d1f', bottom: '#050505', band: '#c6ff00', dots: '#c6ff00', name: 'VOLT', sub: 'ENERGY · 355 ml', subColor: '#c6ff00' },
];

/** A soda can wrap. v runs up the can (0 = bottom), so the canvas is drawn bottom-up. The brand faces the front
 * (u = 0.25); the back (u = 0.75) carries the small print a real can has: nutrition panel, barcode, recycling mark. */
export function drawCanLabel(p: CanPalette = CAN_PALETTES[0]): HTMLCanvasElement {
  const W = 2048;
  const H = 1024;
  const [c, g] = canvas(W, H);
  // Bare aluminium at the bottom (dome) and top (neck), the printed wrap between.
  g.fillStyle = '#cfd3d8';
  g.fillRect(0, 0, W, H);
  const y0 = H * (1 - 0.86);
  const y1 = H * (1 - 0.07);
  const grad = g.createLinearGradient(0, y0, 0, y1);
  grad.addColorStop(0, p.top);
  grad.addColorStop(1, p.bottom);
  g.fillStyle = grad;
  g.fillRect(0, y0, W, y1 - y0);
  // Thin printed rules where the print stops, like the edge of a real wrap.
  g.fillStyle = p.band;
  g.fillRect(0, y0 + 10, W, 6);
  g.fillRect(0, y1 - 16, W, 6);
  // A wave band all the way round.
  g.fillStyle = p.band;
  g.beginPath();
  g.moveTo(0, H * 0.55);
  for (let x = 0; x <= W; x += 8) g.lineTo(x, H * 0.55 + Math.sin((x / W) * Math.PI * 4) * 36);
  for (let x = W; x >= 0; x -= 8) g.lineTo(x, H * 0.63 + Math.sin((x / W) * Math.PI * 4 + 0.8) * 36);
  g.closePath();
  g.fill();
  // Bubbles rising round the brand.
  g.fillStyle = p.dots;
  for (let i = 0; i < 14; i++) {
    const x = 60 + i * 140 + ((i * 53) % 40);
    if (x > W * 0.56 && x < W * 0.94) continue;
    g.globalAlpha = 0.85;
    g.beginPath();
    g.arc(x, H * 0.3 + ((i * 37) % 90), 12 + (i % 4) * 8, 0, Math.PI * 2);
    g.fill();
  }
  g.globalAlpha = 1;
  g.textAlign = 'center';
  g.textBaseline = 'middle';
  // Front: the brand.
  g.fillStyle = '#ffffff';
  g.font = '900 250px system-ui, sans-serif';
  g.fillText(p.name, W * 0.25, H * 0.42);
  g.font = '700 58px system-ui, sans-serif';
  g.fillStyle = p.subColor;
  g.fillText(p.sub, W * 0.25, H * 0.73);
  // Sides: the name again, small and upright.
  g.font = '800 70px system-ui, sans-serif';
  g.fillStyle = '#ffffff';
  for (const x of [W * 0.5, W * 0.0, W]) g.fillText(p.name, x, H * 0.36);
  // Back: nutrition panel.
  const px = W * 0.62;
  const py = H * 0.18;
  const pw = W * 0.2;
  const ph = H * 0.33;
  g.fillStyle = 'rgba(255,255,255,0.94)';
  g.fillRect(px, py, pw, ph);
  g.fillStyle = '#1b1b1b';
  g.textAlign = 'left';
  g.font = '800 34px system-ui, sans-serif';
  g.fillText('NUTRITION FACTS', px + 16, py + 34);
  g.fillRect(px + 12, py + 58, pw - 24, 6);
  const rows = ['Serving size 355 mL', 'Calories 140', 'Total fat 0 g', 'Sodium 45 mg', 'Total sugars 38 g', 'Protein 0 g'];
  g.font = '500 24px system-ui, sans-serif';
  rows.forEach((r, i) => {
    g.fillText(r, px + 16, py + 92 + i * 36);
    g.fillRect(px + 12, py + 106 + i * 36, pw - 24, 2);
  });
  // Ingredients in tiny print.
  g.fillStyle = '#ffffff';
  g.font = '500 19px system-ui, sans-serif';
  for (let i = 0; i < 4; i++) g.fillText('CARBONATED WATER, SUGAR, NATURAL FLAVOURS, CITRIC ACID'.slice(i * 6), px, py + ph + 34 + i * 26);
  // Barcode.
  const bx = W * 0.85;
  const by = H * 0.18;
  g.fillStyle = '#ffffff';
  g.fillRect(bx, by, 150, 230);
  g.fillStyle = '#111111';
  let seed = 11;
  for (let y = by + 14; y < by + 200; ) {
    seed = (seed * 16807) % 2147483647;
    const w = 2 + (seed % 4) * 2;
    g.fillRect(bx + 14, y, 122, w);
    y += w + 2 + (seed % 3) * 2;
  }
  g.font = '600 18px system-ui, sans-serif';
  g.fillText('4 901234 567894', bx + 6, by + 218);
  // Recycling mark: three chasing arrows round a triangle.
  const rx = W * 0.9;
  const ry = H * 0.78;
  g.strokeStyle = '#ffffff';
  g.fillStyle = '#ffffff';
  g.lineWidth = 8;
  for (let k = 0; k < 3; k++) {
    const a0 = (k / 3) * Math.PI * 2 - Math.PI / 2;
    const a1 = a0 + (Math.PI * 2) / 3 - 0.45;
    const ax = rx + Math.cos(a0) * 44;
    const ay = ry + Math.sin(a0) * 44;
    const bxx = rx + Math.cos(a1) * 44;
    const byy = ry + Math.sin(a1) * 44;
    g.beginPath();
    g.moveTo(ax, ay);
    g.lineTo(bxx, byy);
    g.stroke();
    const d = Math.atan2(byy - ay, bxx - ax);
    g.beginPath();
    g.moveTo(bxx + Math.cos(d) * 14, byy + Math.sin(d) * 14);
    g.lineTo(bxx + Math.cos(d + 2.4) * 16, byy + Math.sin(d + 2.4) * 16);
    g.lineTo(bxx + Math.cos(d - 2.4) * 16, byy + Math.sin(d - 2.4) * 16);
    g.closePath();
    g.fill();
  }
  g.font = '700 22px system-ui, sans-serif';
  g.textAlign = 'center';
  g.fillText('ALUMINIUM', rx, ry + 80);
  return c;
}

/**
 * Height map (white = raised) of a can end's centre panel, seen from above with the front of the can at the bottom
 * of the canvas: the bead round the panel, the score line of the opening, the stiffening bead inside it, the rivet
 * boss and a line of embossed text.
 */
export function drawCanLid(): HTMLCanvasElement {
  const S = 512;
  const [c, g] = canvas(S, S);
  g.fillStyle = '#808080';
  g.fillRect(0, 0, S, S);
  const m = S / 2;
  // Raised bead round the panel edge.
  g.strokeStyle = '#d0d0d0';
  g.lineWidth = 9;
  g.beginPath();
  g.arc(m, m, m * 0.9, 0, Math.PI * 2);
  g.stroke();
  // The opening: a teardrop towards the front, its score line a fine groove with a raised bead just inside.
  const tear = (inset: number) => {
    g.beginPath();
    const cx = m;
    const cy = m + 118;
    const r = 82 - inset;
    g.moveTo(cx - r * 0.78, cy - r * 0.62);
    g.quadraticCurveTo(cx, cy - r * 1.05, cx + r * 0.78, cy - r * 0.62);
    g.arc(cx, cy, r, -0.67, Math.PI + 0.67);
    g.closePath();
  };
  g.strokeStyle = '#b8b8b8';
  g.lineWidth = 7;
  tear(12);
  g.stroke();
  g.strokeStyle = '#2a2a2a';
  g.lineWidth = 3;
  tear(0);
  g.stroke();
  // Rivet boss at the centre.
  const boss = g.createRadialGradient(m, m, 0, m, m, 26);
  boss.addColorStop(0, '#e6e6e6');
  boss.addColorStop(1, '#808080');
  g.fillStyle = boss;
  g.beginPath();
  g.arc(m, m, 26, 0, Math.PI * 2);
  g.fill();
  // Embossed text behind the tab.
  g.fillStyle = '#a8a8a8';
  g.font = '700 26px system-ui, sans-serif';
  g.textAlign = 'center';
  g.fillText('RECYCLE  ·  ALUMINIUM', m, m - 150);
  return c;
}

/** Warning label for the front of the press base: a crush-hazard pictogram and "keep hands clear". */
export function drawCautionDecal(): HTMLCanvasElement {
  const [c, g] = canvas(1024, 224);
  g.fillStyle = '#f2b705';
  g.fillRect(0, 0, 1024, 224);
  g.strokeStyle = '#16171a';
  g.lineWidth = 10;
  g.strokeRect(5, 5, 1014, 214);
  // Pictogram: a warning triangle with a hand under a descending block.
  g.fillStyle = '#16171a';
  g.beginPath();
  g.moveTo(112, 22);
  g.lineTo(202, 196);
  g.lineTo(22, 196);
  g.closePath();
  g.fill();
  g.fillStyle = '#f2b705';
  g.beginPath();
  g.moveTo(112, 52);
  g.lineTo(180, 182);
  g.lineTo(44, 182);
  g.closePath();
  g.fill();
  g.fillStyle = '#16171a';
  g.fillRect(84, 92, 56, 22);
  g.fillRect(106, 74, 12, 20);
  g.beginPath();
  g.moveTo(70, 160);
  g.lineTo(96, 132);
  g.lineTo(150, 132);
  g.lineTo(150, 146);
  g.lineTo(110, 146);
  g.lineTo(104, 160);
  g.closePath();
  g.fill();
  g.fillRect(70, 166, 84, 8);
  // Text.
  g.fillStyle = '#16171a';
  g.textAlign = 'left';
  g.textBaseline = 'middle';
  g.font = '900 86px system-ui, sans-serif';
  g.fillText('CAUTION', 236, 78);
  g.font = '700 38px system-ui, sans-serif';
  g.fillText('CRUSH HAZARD · KEEP HANDS CLEAR', 238, 158);
  // Wear at the edges.
  for (let i = 0; i < 160; i++) {
    g.fillStyle = `rgba(90,80,60,${Math.random() * 0.3})`;
    const edge = Math.random() < 0.5;
    g.fillRect(edge ? Math.random() * 1024 : Math.random() < 0.5 ? Math.random() * 14 : 1010 + Math.random() * 14, edge ? (Math.random() < 0.5 ? Math.random() * 12 : 212 + Math.random() * 12) : Math.random() * 224, 2 + Math.random() * 8, 1 + Math.random() * 3);
  }
  return c;
}

/**
 * Roughness (G) and metalness (B) for the can wrap, read from the printed colours: bare aluminium stays fully metallic,
 * opaque white ink is not metallic at all, and coloured ink is a thin tint over the metal.
 */
export function drawCanSurface(label: HTMLCanvasElement): HTMLCanvasElement {
  const c = document.createElement('canvas');
  c.width = label.width;
  c.height = label.height;
  const src = label.getContext('2d')!.getImageData(0, 0, c.width, c.height);
  const g = c.getContext('2d')!;
  const out = g.createImageData(c.width, c.height);
  for (let i = 0; i < src.data.length; i += 4) {
    const r = src.data[i];
    const gg = src.data[i + 1];
    const b = src.data[i + 2];
    const bare = Math.abs(r - 207) < 14 && Math.abs(gg - 211) < 14 && Math.abs(b - 216) < 14;
    const white = r > 225 && gg > 220 && b > 205;
    const [rough, metal] = bare ? [0.3, 1] : white ? [0.34, 0.05] : [0.27, 0.72];
    out.data[i] = 255;
    out.data[i + 1] = rough * 255;
    out.data[i + 2] = metal * 255;
    out.data[i + 3] = 255;
  }
  g.putImageData(out, 0, 0);
  return c;
}

/** A pressure gauge face, 0–20 tonnes over 270°, red from 16. */
export function drawGaugeFace(): HTMLCanvasElement {
  const S = 512;
  const c = document.createElement('canvas');
  c.width = c.height = S;
  const g = c.getContext('2d')!;
  const cx = S / 2;
  g.fillStyle = '#f4f2ec';
  g.beginPath();
  g.arc(cx, cx, cx, 0, Math.PI * 2);
  g.fill();
  const a0 = (135 * Math.PI) / 180;
  const sweep = (270 * Math.PI) / 180;
  // Logarithmic dial (see gaugeFrac): 0, 10 kg, 100 kg, 1 t, 10 t, 20 t, with the in-between steps of each decade.
  const at = (kg: number) => a0 + sweep * gaugeFrac(kg);
  g.strokeStyle = '#c62828';
  g.lineWidth = 22;
  g.beginPath();
  g.arc(cx, cx, cx * 0.78, at(15000), a0 + sweep);
  g.stroke();
  g.strokeStyle = '#1b1c1f';
  g.fillStyle = '#1b1c1f';
  g.textAlign = 'center';
  g.textBaseline = 'middle';
  const tick = (kg: number, major: boolean) => {
    const a = at(kg);
    const r1 = cx * (major ? 0.68 : 0.75);
    g.lineWidth = major ? 7 : 3;
    g.beginPath();
    g.moveTo(cx + Math.cos(a) * r1, cx + Math.sin(a) * r1);
    g.lineTo(cx + Math.cos(a) * cx * 0.86, cx + Math.sin(a) * cx * 0.86);
    g.stroke();
  };
  tick(0, true);
  for (let d = 1; d <= 1000; d *= 10) for (let m = 1; m <= 9; m++) if (d * m <= GAUGE_MAX_KG) tick(d * m, m === 1 && d >= 10);
  for (const kg of [10000, 15000, 20000]) tick(kg, kg !== 15000);
  const labels: [number, string][] = [
    [0, '0'],
    [10, '10'],
    [100, '100'],
    [1000, '1t'],
    [10000, '10t'],
    [20000, '20t'],
  ];
  g.font = '700 34px system-ui, sans-serif';
  for (const [kg, text] of labels) g.fillText(text, cx + Math.cos(at(kg)) * cx * 0.5, cx + Math.sin(at(kg)) * cx * 0.5);
  g.font = '800 30px system-ui, sans-serif';
  g.fillText('kg', cx, cx * 1.42);
  return c;
}

/** One drink's label colours, name and cap colour (all made up). */
export interface BottlePalette {
  top: string;
  bottom: string;
  art: string;
  name: string;
  cap: number;
}

export const BOTTLE_PALETTES: BottlePalette[] = [
  { top: '#1f7fc4', bottom: '#0f5a96', art: '#e8f4fb', name: 'AQUA', cap: 0x1565c0 },
  { top: '#3f9a3a', bottom: '#25702a', art: '#e9f7df', name: 'TEA', cap: 0x2e7d32 },
  { top: '#fb8c00', bottom: '#e65100', art: '#fff3e0', name: 'JUICE', cap: 0xff9800 },
  { top: '#e8eef3', bottom: '#c9d6e0', art: '#7fa7c4', name: 'PURE', cap: 0xf2f2f2 },
  { top: '#d32f2f', bottom: '#a31515', art: '#ffe3e3', name: 'SPARK', cap: 0xc62828 },
  { top: '#5e35b1', bottom: '#3f1f87', art: '#ede7f6', name: 'BERRY', cap: 0x6a1b9a },
];

/**
 * A water-bottle wrap. v runs up the bottle (0 = bottom), so the canvas is drawn bottom-up. Returns the colour map and
 * a transmission map (white = clear plastic, black = the opaque paper label).
 */
export function drawBottleLabel(
  height: number,
  from: number,
  to: number,
  p: BottlePalette = BOTTLE_PALETTES[0],
): { map: HTMLCanvasElement; clear: HTMLCanvasElement } {
  const W = 1024;
  const H = 512;
  const y0 = H * (1 - to / height);
  const y1 = H * (1 - from / height);
  const [map, g] = canvas(W, H);
  g.fillStyle = '#ffffff';
  g.fillRect(0, 0, W, H);
  const grad = g.createLinearGradient(0, y0, 0, y1);
  grad.addColorStop(0, p.top);
  grad.addColorStop(1, p.bottom);
  g.fillStyle = grad;
  g.fillRect(0, y0, W, y1 - y0);
  // Mountains and a white band, generic spring-water art.
  g.fillStyle = p.art;
  for (const off of [0, W / 2]) {
    g.beginPath();
    g.moveTo(off, y1 - (y1 - y0) * 0.18);
    g.lineTo(off + W * 0.12, y0 + (y1 - y0) * 0.38);
    g.lineTo(off + W * 0.2, y0 + (y1 - y0) * 0.55);
    g.lineTo(off + W * 0.3, y0 + (y1 - y0) * 0.3);
    g.lineTo(off + W * 0.5, y1 - (y1 - y0) * 0.18);
    g.closePath();
    g.fill();
  }
  g.fillStyle = p.top === '#e8eef3' ? '#1f4e79' : '#ffffff';
  g.font = `900 ${Math.round((y1 - y0) * 0.26)}px system-ui, sans-serif`;
  g.textAlign = 'center';
  g.textBaseline = 'middle';
  g.fillText(p.name, W * 0.25, y0 + (y1 - y0) * 0.78);
  g.fillText(p.name, W * 0.75, y0 + (y1 - y0) * 0.78);
  const [clear, c] = canvas(W, H);
  c.fillStyle = '#ffffff';
  c.fillRect(0, 0, W, H);
  c.fillStyle = '#000000';
  c.fillRect(0, y0, W, y1 - y0);
  return { map, clear };
}

/** A bowling ball's resin colours: base, two swirl shades, a dark and a light vein. */
export type BallPalette = [base: string, mid: string, bright: string, dark: string, light: string];

export const BALL_PALETTES: BallPalette[] = [
  ['#2a0f45', '#7b2cbf', '#c77dff', '#10002b', '#e0aaff'],
  ['#4a0d0d', '#c1121f', '#ff6b6b', '#1a0000', '#ffc2c2'],
  ['#0b1f4a', '#1f6feb', '#6cb6ff', '#020b1f', '#c7e3ff'],
  ['#0c3b24', '#1fa463', '#7ee2a8', '#03140b', '#c9f7dc'],
  ['#1a1a1a', '#ff7b00', '#ffb347', '#000000', '#ffe0b3'],
  ['#4a0e35', '#e0559d', '#ff9ed2', '#1c0013', '#ffd6ec'],
];

/** Reactive-resin bowling ball: marbled swirls in two colours, with the three finger holes drawn in. */
export function drawBallSwirl(p: BallPalette = BALL_PALETTES[0], swirlSeed = 7): HTMLCanvasElement {
  const W = 1024;
  const H = 512;
  const [c, g] = canvas(W, H);
  g.fillStyle = p[0];
  g.fillRect(0, 0, W, H);
  // Swirl bands: long sine ribbons that wrap around (x is periodic).
  const bands = [
    [p[1], 0.55],
    [p[2], 0.35],
    [p[3], 0.7],
    [p[4], 0.18],
  ] as const;
  let seed = swirlSeed;
  const rnd = () => {
    seed = (seed * 16807) % 2147483647;
    return seed / 2147483647;
  };
  for (let k = 0; k < 26; k++) {
    const [col, alpha] = bands[k % bands.length];
    g.strokeStyle = col;
    g.globalAlpha = alpha;
    g.lineWidth = 6 + rnd() * 26;
    const yBase = rnd() * H;
    const amp = 20 + rnd() * 90;
    const f1 = 1 + Math.floor(rnd() * 3);
    const f2 = 2 + Math.floor(rnd() * 4);
    const p1 = rnd() * 6.28;
    const p2 = rnd() * 6.28;
    g.beginPath();
    for (let x = 0; x <= W; x += 6) {
      const t = (x / W) * Math.PI * 2;
      const y = yBase + Math.sin(t * f1 + p1) * amp + Math.sin(t * f2 + p2) * amp * 0.4;
      if (x === 0) g.moveTo(x, y);
      else g.lineTo(x, y);
    }
    g.stroke();
  }
  g.globalAlpha = 1;
  // Finger holes on the upper front: u = 0.25 faces +z (the camera) on a SphereGeometry, and canvas y = 0 is the top.
  const hole = (x: number, y: number, r: number) => {
    const grad = g.createRadialGradient(x, y, 0, x, y, r);
    grad.addColorStop(0, '#000000');
    grad.addColorStop(0.75, '#050208');
    grad.addColorStop(1, 'rgba(20,10,30,0)');
    g.fillStyle = grad;
    g.beginPath();
    g.ellipse(x, y, r * 0.55, r, 0, 0, Math.PI * 2);
    g.fill();
  };
  hole(W * 0.235, H * 0.3, 26);
  hole(W * 0.265, H * 0.3, 26);
  hole(W * 0.25, H * 0.42, 30);
  return c;
}

/** One mug's glaze and decoration (all made up). */
export interface MugStyle {
  glaze: string;
  pattern: 'plain' | 'stripes' | 'dots' | 'dip' | 'speckle' | 'rim';
  accent: string;
  /** Bare clay showing below a dipped glaze. */
  clay?: string;
}

export const MUG_STYLES: MugStyle[] = [
  { glaze: '#2e6f9e', pattern: 'plain', accent: '#2e6f9e' },
  { glaze: '#b8322a', pattern: 'stripes', accent: '#f4efe4' },
  { glaze: '#efe6d2', pattern: 'dots', accent: '#d9543a' },
  { glaze: '#2f6b45', pattern: 'dip', accent: '#2f6b45', clay: '#cdb596' },
  { glaze: '#232427', pattern: 'speckle', accent: '#e8e2d4' },
  { glaze: '#f4f1ea', pattern: 'rim', accent: '#c9a13b' },
];

/**
 * A mug's glaze wrapped round it: u goes round, v = 0 at the foot to 0.9 at the rim on the outside. The top tenth
 * (v 0.9–1) is plain glaze for the inside and the handle.
 */
export function drawMugPattern(st: MugStyle, seed: number): HTMLCanvasElement {
  const W = 1024;
  const Hc = 512;
  const [c, g] = canvas(W, Hc);
  let s = seed;
  const rnd = () => ((s = (s * 16807) % 2147483647) - 1) / 2147483646;
  const top = Hc * 0.1;
  // Canvas y for a height v (0 foot .. 0.9 rim).
  const y = (v: number) => Hc - (v / 0.9) * (Hc - top);
  g.fillStyle = st.glaze;
  g.fillRect(0, 0, W, Hc);
  const dot = (x: number, yy: number, r: number) => {
    for (const dx of [-W, 0, W]) {
      g.beginPath();
      g.arc(x + dx, yy, r, 0, Math.PI * 2);
      g.fill();
    }
  };
  if (st.pattern === 'stripes') {
    g.fillStyle = st.accent;
    for (const [a, b] of [
      [0.62, 0.68],
      [0.72, 0.745],
      [0.12, 0.15],
    ])
      g.fillRect(0, y(b), W, y(a) - y(b));
  } else if (st.pattern === 'dots') {
    g.fillStyle = st.accent;
    for (let i = 0; i < 46; i++) dot(rnd() * W, y(0.08 + rnd() * 0.76), 10 + rnd() * 9);
  } else if (st.pattern === 'dip') {
    // Bare speckled clay at the foot, glaze above with a wavy edge and a few runs.
    g.fillStyle = st.clay ?? '#cdb596';
    g.beginPath();
    g.moveTo(0, Hc);
    for (let x = 0; x <= W; x += 8) {
      const a = (x / W) * Math.PI * 2;
      const edge = 0.3 + 0.025 * Math.sin(a * 3 + 1) + 0.015 * Math.sin(a * 7);
      g.lineTo(x, y(edge));
    }
    g.lineTo(W, Hc);
    g.closePath();
    g.fill();
    g.fillStyle = st.glaze;
    for (let i = 0; i < 7; i++) {
      const x = rnd() * W;
      const len = 0.06 + rnd() * 0.1;
      g.beginPath();
      g.ellipse(x, y(0.3 - len / 2), 6 + rnd() * 5, (y(0.3 - len) - y(0.3)) / 2, 0, 0, Math.PI * 2);
      g.fill();
    }
    g.fillStyle = 'rgba(90,70,50,0.5)';
    for (let i = 0; i < 400; i++) dot(rnd() * W, y(rnd() * 0.26), 1 + rnd() * 1.5);
  } else if (st.pattern === 'speckle') {
    g.fillStyle = st.accent;
    for (let i = 0; i < 900; i++) dot(rnd() * W, rnd() * Hc, 0.8 + rnd() * 1.8);
  } else if (st.pattern === 'rim') {
    g.fillStyle = st.accent;
    g.fillRect(0, y(0.9), W, y(0.865) - y(0.9));
    g.fillRect(0, y(0.06), W, y(0.045) - y(0.06));
  }
  // The inside and the handle: plain glaze (gold for a gold-rimmed mug would be too much: keep the body colour).
  g.fillStyle = st.glaze;
  g.fillRect(0, 0, W, top);
  return c;
}
