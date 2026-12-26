// Card faces for custom packs, in the same style as the YouTuber cards (frame, picture window, foil mask), but with the
// player's emoji, name and description. Uses the shared drawing helpers and the same foil map channels.
import {
  ART,
  bakeFoil,
  canvas,
  CX,
  CY,
  emblem,
  fitText,
  font,
  PAD,
  rng,
  roundRect,
  sparkle,
  TIER,
  wrap,
  type PackStyle,
  type PackTheme,
} from '../youtuber-gacha/art';
import type { Tier } from '../youtuber-gacha/logic';
import { fitWords } from './layout';
import { graphemes, type CustomPack } from './schema';

export interface CustomFace {
  name: string;
  emoji: string;
  text: string;
  hue: number;
  rarityName: string;
  tier: Tier;
  /** Card number, e.g. No.03 / 15. */
  number: string;
  packTitle: string;
  fresh: boolean;
  /** Card design, matching the pack's wrapper; classic by default. */
  style?: PackStyle;
  /** An open-source icon, already loaded (icons.ts); drawn instead of the emoji. */
  icon?: CanvasImageSource | null;
  /** Break lines between words (English) instead of between characters. */
  byWord?: boolean;
}

/** The pack's colors for the 3D foil pack. */
export function packTheme(pack: CustomPack): PackTheme {
  return { a: `hsl(${pack.hue} 58% 24%)`, b: `hsl(${(pack.hue + 35) % 360} 72% 52%)`, ink: '#ffd54a' };
}

/** Card face plus the material map: R = holo foil mask, G = roughness, B = metalness (as for the YouTuber cards). */
export function drawCustomFace(t: CustomFace, { bake = false } = {}): [HTMLCanvasElement, HTMLCanvasElement] {
  const [c, g] = canvas(CX, CY);
  const [m, mg] = canvas(CX, CY);
  const F = font();
  const st = TIER[t.tier];
  const shiny = t.tier !== 'S';
  const rand = rng(t.hue * 7 + t.name.length + 1);
  const style = t.style ?? 'classic';
  const dark = style === 'galaxy';
  const ink = { name: dark ? '#ffffff' : '#15171c', text: dark ? '#d5d8ff' : '#3d414a', soft: dark ? '#9aa0c8' : '#8a8f99' };

  // Frame: the rarity's metal, finished to match the style.
  if (style === 'minimal') {
    g.fillStyle = st.b;
    g.fillRect(0, 0, CX, CY);
  } else {
    const frame = g.createLinearGradient(0, 0, CX, CY);
    frame.addColorStop(0, st.a);
    frame.addColorStop(0.35, st.b);
    frame.addColorStop(0.7, st.c);
    frame.addColorStop(1, st.b);
    g.fillStyle = frame;
    g.fillRect(0, 0, CX, CY);
    g.strokeStyle = 'rgb(255 255 255 / 0.12)';
    g.lineWidth = 1;
    for (let k = -CY; k < CX; k += 7) {
      g.beginPath();
      g.moveTo(k, 0);
      g.lineTo(k + CY, CY);
      g.stroke();
    }
    if (style === 'candy') {
      g.fillStyle = 'rgb(255 255 255 / 0.35)';
      g.fillRect(0, 0, CX, CY);
    } else if (dark) {
      g.fillStyle = 'rgb(10 8 40 / 0.25)';
      g.fillRect(0, 0, CX, CY);
    }
  }
  g.strokeStyle = style === 'comic' ? '#111' : st.line;
  g.lineWidth = style === 'comic' ? 10 : 2.5;
  roundRect(g, 8, 8, CX - 16, CY - 16, 26);
  g.stroke();
  mg.fillStyle = shiny ? 'rgb(255 120 50)' : 'rgb(0 130 40)';
  mg.fillRect(0, 0, CX, CY);

  // Panel: paper (classic), night sky (galaxy), comic paper with dots, flat (minimal) or pastel with polka dots (candy).
  const panel = g.createLinearGradient(0, PAD, 0, CY - PAD);
  const [p0, p1] = {
    classic: ['#fffdf8', '#f1efe9'],
    galaxy: ['#221b52', '#0c0a24'],
    comic: ['#ffffff', '#ffffff'],
    minimal: ['#fafafa', '#fafafa'],
    candy: [`hsl(${t.hue} 90% 97%)`, `hsl(${(t.hue + 30) % 360} 85% 93%)`],
  }[style];
  panel.addColorStop(0, p0);
  panel.addColorStop(1, p1);
  g.fillStyle = panel;
  roundRect(g, PAD, PAD, CX - PAD * 2, CY - PAD * 2, 20);
  g.fill();
  g.save();
  roundRect(g, PAD, PAD, CX - PAD * 2, CY - PAD * 2, 20);
  g.clip();
  if (style === 'classic')
    for (let k = 0; k < 2600; k++) {
      g.fillStyle = rand() < 0.5 ? 'rgb(0 0 0 / 0.035)' : 'rgb(255 255 255 / 0.5)';
      g.fillRect(PAD + rand() * (CX - PAD * 2), PAD + rand() * (CY - PAD * 2), 1.4, 1.4);
    }
  else if (dark)
    for (let k = 0; k < 220; k++) {
      g.fillStyle = `rgb(255 255 255 / ${0.2 + rand() * 0.6})`;
      const s = 0.8 + rand() * 2;
      g.fillRect(PAD + rand() * (CX - PAD * 2), PAD + rand() * (CY - PAD * 2), s, s);
    }
  else if (style === 'comic') {
    g.fillStyle = 'rgb(0 0 0 / 0.08)';
    for (let y = PAD; y < CY; y += 18)
      for (let x = PAD + ((y / 18) % 2 ? 9 : 0); x < CX; x += 18) {
        const r = 3.5 * Math.max(0, (x + y) / (CX + CY) - 0.55) * 4;
        if (r > 0.4) {
          g.beginPath();
          g.arc(x, y, r, 0, Math.PI * 2);
          g.fill();
        }
      }
  } else if (style === 'candy') {
    g.fillStyle = 'rgb(255 255 255 / 0.75)';
    for (let y = PAD + 20; y < CY; y += 64)
      for (let x = PAD + ((y / 64) % 2 ? 40 : 8); x < CX; x += 64) {
        g.beginPath();
        g.arc(x, y, 9, 0, Math.PI * 2);
        g.fill();
      }
  }
  g.restore();
  g.strokeStyle = style === 'comic' ? '#111' : st.c;
  g.lineWidth = style === 'comic' ? 4 : 2;
  roundRect(g, PAD, PAD, CX - PAD * 2, CY - PAD * 2, 20);
  g.stroke();
  mg.fillStyle = shiny ? 'rgb(16 225 0)' : 'rgb(0 225 0)';
  roundRect(mg, PAD, PAD, CX - PAD * 2, CY - PAD * 2, 20);
  mg.fill();
  for (const [x, y] of [
    [PAD + 14, PAD + 14],
    [CX - PAD - 14, PAD + 14],
    [PAD + 14, CY - PAD - 14],
    [CX - PAD - 14, CY - PAD - 14],
  ])
    emblem(g, x, y, 9, { a: '', b: '', ink: st.b });

  // Header: rarity and NEW.
  fitText(g, t.rarityName, 300, 34, 900, 18);
  const pw = g.measureText(t.rarityName).width + 40;
  const pill = g.createLinearGradient(44, 0, 44 + pw, 0);
  pill.addColorStop(0, st.b);
  pill.addColorStop(1, st.c);
  g.fillStyle = pill;
  roundRect(g, 44, 46, pw, 48, 24);
  g.fill();
  g.fillStyle = '#fff';
  g.textAlign = 'center';
  g.fillText(t.rarityName, 44 + pw / 2, 82);
  if (t.fresh) {
    g.font = `900 30px ${F}`;
    const nw = g.measureText('NEW').width + 32;
    g.fillStyle = '#e8402f';
    roundRect(g, CX - 44 - nw, 48, nw, 44, 8);
    g.fill();
    g.fillStyle = '#fff';
    g.fillText('NEW', CX - 44 - nw / 2, 81);
  }

  // Picture window: the card's colors, rays, stars and its emoji.
  g.save();
  roundRect(g, ART.x, ART.y, ART.w, ART.h, 16);
  g.clip();
  const cx = ART.x + ART.w / 2,
    cy = ART.y + ART.h / 2;
  drawArtBackground(g, t.hue, style, rand, cx, cy);
  // The picture is an emoji (drawn in color) or a character or two (drawn bold and white with an outline); with neither,
  // the first character of the name.
  const mark = t.emoji || graphemes(t.name)[0] || '?';
  const isEmoji = /\p{Extended_Pictographic}/u.test(mark);
  const big = graphemes(mark).length > 1 ? 170 : 220;
  g.textAlign = 'center';
  g.textBaseline = 'middle';
  g.lineJoin = 'round';
  g.shadowColor = 'rgb(0 0 0 / 0.3)';
  g.shadowBlur = 24;
  g.shadowOffsetY = 10;
  if (t.icon) {
    const size = 250;
    g.drawImage(t.icon, cx - size / 2, cy - size / 2 + 6, size, size);
  } else if (isEmoji) {
    g.font = `400 ${big}px 'Apple Color Emoji', 'Segoe UI Emoji', 'Noto Color Emoji', ${F}`;
    g.fillText(mark, cx, cy + 14);
  } else {
    g.font = `900 ${big + 16}px ${F}`;
    g.strokeStyle = 'rgb(0 0 0 / 0.22)';
    g.lineWidth = 14;
    g.strokeText(mark, cx, cy + 12);
    g.shadowColor = 'transparent';
    g.fillStyle = '#fff';
    g.fillText(mark, cx, cy + 12);
  }
  g.shadowColor = 'transparent';
  g.textBaseline = 'alphabetic';
  g.restore();
  g.strokeStyle = style === 'comic' ? '#111' : st.b;
  g.lineWidth = style === 'comic' ? 8 : style === 'minimal' ? 3 : 5;
  roundRect(g, ART.x, ART.y, ART.w, ART.h, 16);
  g.stroke();
  if (style !== 'minimal' && style !== 'comic') {
    g.strokeStyle = 'rgb(255 255 255 / 0.8)';
    g.lineWidth = 1.5;
    roundRect(g, ART.x + 5, ART.y + 5, ART.w - 10, ART.h - 10, 12);
    g.stroke();
  }
  mg.fillStyle = shiny ? 'rgb(255 150 0)' : 'rgb(0 160 0)';
  roundRect(mg, ART.x - 3, ART.y - 3, ART.w + 6, ART.h + 6, 18);
  mg.fill();

  // Name (comic cards get a marker highlight behind it).
  g.textAlign = 'center';
  let lines: string[];
  if (t.byWord) {
    const fit = fitWords(t.name, CX - 110, 2, [50, 42, 36], measureAt(g, 900));
    g.font = `900 ${fit.lines.length > 1 ? Math.min(fit.size, 42) : fit.size}px ${F}`;
    lines = fit.lines;
  } else {
    g.font = `900 50px ${F}`;
    lines = wrap(g, t.name, CX - 110);
    if (lines.length > 1) {
      g.font = `900 42px ${F}`;
      lines = wrap(g, t.name, CX - 110);
    }
  }
  const ny = lines.length > 1 ? 532 : 548;
  if (style === 'comic') {
    g.fillStyle = 'hsl(52 100% 62%)';
    lines.forEach((l, k) => {
      const w = g.measureText(l).width + 24;
      g.fillRect((CX - w) / 2, ny + k * 48 - 30, w, 26);
    });
  }
  g.fillStyle = ink.name;
  lines.forEach((l, k) => g.fillText(l, CX / 2, ny + k * 48));

  // Description, up to three lines.
  const ty = ny + (lines.length - 1) * 48 + 30;
  g.strokeStyle = dark ? 'rgb(255 255 255 / 0.2)' : style === 'comic' ? '#111' : 'rgb(0 0 0 / 0.12)';
  g.lineWidth = 2;
  g.beginPath();
  g.moveTo(80, ty);
  g.lineTo(CX / 2 - 20, ty);
  g.moveTo(CX / 2 + 20, ty);
  g.lineTo(CX - 80, ty);
  g.stroke();
  emblem(g, CX / 2, ty, 10, { a: '', b: '', ink: st.b });
  if (t.text && t.byWord) {
    g.fillStyle = ink.text;
    const fit = fitWords(t.text, CX - 110, 3, [30, 27, 24], measureAt(g, 600));
    g.font = `600 ${fit.size}px ${F}`;
    fit.lines.forEach((l, k) => g.fillText(l, CX / 2, ty + 50 + k * 42));
  } else if (t.text) {
    g.fillStyle = ink.text;
    g.font = `600 30px ${F}`;
    const words = graphemes(t.text);
    const out: string[] = [];
    let line = '';
    // Closing punctuation never starts a line (it stays at the end of the previous one).
    const closing = /^[。、，．！？!?」』）)〉》…ー〜]$/;
    for (const ch of words) {
      if (g.measureText(line + ch).width > CX - 120 && !closing.test(ch)) {
        out.push(line);
        line = '';
      }
      line += ch;
    }
    if (line) out.push(line);
    const shown = out.slice(0, 3);
    if (out.length > 3) shown[2] = shown[2].slice(0, -1) + '…';
    shown.forEach((l, k) => g.fillText(l, CX / 2, ty + 50 + k * 42));
  }

  // Footer: pack title and card number.
  g.font = `700 22px ${F}`;
  g.fillStyle = ink.soft;
  g.textAlign = 'left';
  fitText(g, t.packTitle, 330, 22, 700, 14);
  g.fillText(t.packTitle, 52, 846);
  g.font = `700 22px ${F}`;
  g.textAlign = 'right';
  g.fillText(t.number, CX - 52, 846);

  if (bake)
    bakeFoil(g, t.tier, (x) => {
      x.beginPath();
      x.rect(0, 0, CX, CY);
      x.roundRect(PAD, PAD, CX - PAD * 2, CY - PAD * 2, 20);
      x.roundRect(ART.x, ART.y, ART.w, ART.h, 16);
      x.clip('evenodd');
    });
  return [c, m];
}

const measureAt = (g: CanvasRenderingContext2D, weight: number) => (text: string, size: number) => {
  g.font = `${weight} ${size}px ${font()}`;
  return g.measureText(text).width;
};

/** The picture window's background in each style; the picture itself is drawn on top. */
function drawArtBackground(g: CanvasRenderingContext2D, hue: number, style: PackStyle, rand: () => number, cx: number, cy: number) {
  const { x, y, w, h } = ART;
  const rays = (light: string, dim: string) => {
    g.save();
    g.translate(cx, cy);
    for (let k = 0; k < 28; k++) {
      g.rotate((Math.PI * 2) / 28);
      g.fillStyle = k % 2 ? light : dim;
      g.beginPath();
      g.moveTo(0, 0);
      g.lineTo(-40, -420);
      g.lineTo(40, -420);
      g.fill();
    }
    g.restore();
  };
  if (style === 'galaxy') {
    const bg = g.createRadialGradient(cx, cy, 10, cx, cy, w * 0.7);
    bg.addColorStop(0, `hsl(${hue} 70% 45%)`);
    bg.addColorStop(0.5, `hsl(${(hue + 30) % 360} 60% 20%)`);
    bg.addColorStop(1, '#070616');
    g.fillStyle = bg;
    g.fillRect(x, y, w, h);
    for (let k = 0; k < 160; k++) {
      g.fillStyle = `rgb(255 255 255 / ${0.3 + rand() * 0.7})`;
      const s = 0.8 + rand() * 2.2;
      g.fillRect(x + rand() * w, y + rand() * h, s, s);
    }
    for (let k = 0; k < 6; k++) sparkle(g, x + rand() * w, y + rand() * h, 6 + rand() * 10, 'rgb(255 255 255 / 0.9)');
    return;
  }
  if (style === 'comic') {
    g.fillStyle = `hsl(${hue} 85% 62%)`;
    g.fillRect(x, y, w, h);
    g.save();
    g.translate(cx, cy);
    g.strokeStyle = 'rgb(0 0 0 / 0.2)';
    g.lineWidth = 3;
    for (let k = 0; k < 60; k++) {
      const a = (k / 60) * Math.PI * 2;
      g.beginPath();
      g.moveTo(Math.cos(a) * 120, Math.sin(a) * 120);
      g.lineTo(Math.cos(a) * 520, Math.sin(a) * 520);
      g.stroke();
    }
    g.restore();
    return;
  }
  if (style === 'minimal') {
    g.fillStyle = `hsl(${hue} 50% 64%)`;
    g.fillRect(x, y, w, h);
    return;
  }
  if (style === 'candy') {
    g.fillStyle = `hsl(${hue} 90% 86%)`;
    g.fillRect(x, y, w, h);
    g.save();
    g.translate(cx, cy);
    g.rotate(-0.5);
    g.fillStyle = `hsl(${hue} 90% 92%)`;
    for (let k = -600; k < 600; k += 56) g.fillRect(k, -600, 26, 1200);
    g.restore();
    const colors = ['#ff6fae', '#ffd23f', '#5ce1b5', '#58b7ff', '#b78bff'];
    for (let k = 0; k < 36; k++) {
      g.save();
      g.translate(x + rand() * w, y + rand() * h);
      g.rotate(rand() * Math.PI);
      g.fillStyle = colors[k % colors.length];
      roundRect(g, -9, -3, 18, 6, 3);
      g.fill();
      g.restore();
    }
    return;
  }
  // classic: neighboring hues only, so the picture stays clean (a wide hue jump turns orange into a muddy olive).
  const bg = g.createLinearGradient(x, y, x + w, y + h);
  bg.addColorStop(0, `hsl(${hue} 88% 70%)`);
  bg.addColorStop(1, `hsl(${(hue + 22) % 360} 78% 46%)`);
  g.fillStyle = bg;
  g.fillRect(x, y, w, h);
  rays('rgb(255 255 255 / 0.1)', 'rgb(0 0 0 / 0.04)');
  for (let k = 0; k < 18; k++) emblem(g, x + rand() * w, y + rand() * h, 4 + rand() * 9, { a: '', b: '', ink: 'rgb(255 255 255 / 0.35)' });
  const glow = g.createRadialGradient(cx, cy, 10, cx, cy, h * 0.55);
  glow.addColorStop(0, 'rgb(255 255 255 / 0.45)');
  glow.addColorStop(1, 'rgb(255 255 255 / 0)');
  g.fillStyle = glow;
  g.fillRect(x, y, w, h);
  const vig = g.createRadialGradient(cx, cy, h * 0.25, cx, cy, w * 0.75);
  vig.addColorStop(0, 'rgb(0 0 0 / 0)');
  vig.addColorStop(1, 'rgb(0 0 0 / 0.3)');
  g.fillStyle = vig;
  g.fillRect(x, y, w, h);
}
