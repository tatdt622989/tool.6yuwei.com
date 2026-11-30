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
  TIER,
  wrap,
  type PackTheme,
} from '../youtuber-gacha/art';
import type { Tier } from '../youtuber-gacha/logic';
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

  // Frame.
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
  g.strokeStyle = st.line;
  g.lineWidth = 2.5;
  roundRect(g, 8, 8, CX - 16, CY - 16, 26);
  g.stroke();
  mg.fillStyle = shiny ? 'rgb(255 120 50)' : 'rgb(0 130 40)';
  mg.fillRect(0, 0, CX, CY);

  // Paper panel.
  const panel = g.createLinearGradient(0, PAD, 0, CY - PAD);
  panel.addColorStop(0, '#fffdf8');
  panel.addColorStop(1, '#f1efe9');
  g.fillStyle = panel;
  roundRect(g, PAD, PAD, CX - PAD * 2, CY - PAD * 2, 20);
  g.fill();
  g.save();
  roundRect(g, PAD, PAD, CX - PAD * 2, CY - PAD * 2, 20);
  g.clip();
  for (let k = 0; k < 2600; k++) {
    g.fillStyle = rand() < 0.5 ? 'rgb(0 0 0 / 0.035)' : 'rgb(255 255 255 / 0.5)';
    g.fillRect(PAD + rand() * (CX - PAD * 2), PAD + rand() * (CY - PAD * 2), 1.4, 1.4);
  }
  g.restore();
  g.strokeStyle = st.c;
  g.lineWidth = 2;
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
  const bg = g.createLinearGradient(ART.x, ART.y, ART.x + ART.w, ART.y + ART.h);
  // Neighboring hues only, so the picture stays clean (a wide hue jump turns orange into a muddy olive).
  bg.addColorStop(0, `hsl(${t.hue} 88% 70%)`);
  bg.addColorStop(1, `hsl(${(t.hue + 22) % 360} 78% 46%)`);
  g.fillStyle = bg;
  g.fillRect(ART.x, ART.y, ART.w, ART.h);
  const cx = ART.x + ART.w / 2,
    cy = ART.y + ART.h / 2;
  g.save();
  g.translate(cx, cy);
  for (let k = 0; k < 28; k++) {
    g.rotate((Math.PI * 2) / 28);
    g.fillStyle = k % 2 ? 'rgb(255 255 255 / 0.1)' : 'rgb(0 0 0 / 0.04)';
    g.beginPath();
    g.moveTo(0, 0);
    g.lineTo(-40, -420);
    g.lineTo(40, -420);
    g.fill();
  }
  g.restore();
  for (let k = 0; k < 18; k++)
    emblem(g, ART.x + rand() * ART.w, ART.y + rand() * ART.h, 4 + rand() * 9, { a: '', b: '', ink: 'rgb(255 255 255 / 0.35)' });
  const glow = g.createRadialGradient(cx, cy, 10, cx, cy, ART.h * 0.55);
  glow.addColorStop(0, 'rgb(255 255 255 / 0.45)');
  glow.addColorStop(1, 'rgb(255 255 255 / 0)');
  g.fillStyle = glow;
  g.fillRect(ART.x, ART.y, ART.w, ART.h);
  const vig = g.createRadialGradient(cx, cy, ART.h * 0.25, cx, cy, ART.w * 0.75);
  vig.addColorStop(0, 'rgb(0 0 0 / 0)');
  vig.addColorStop(1, 'rgb(0 0 0 / 0.3)');
  g.fillStyle = vig;
  g.fillRect(ART.x, ART.y, ART.w, ART.h);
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
  if (isEmoji) {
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
  g.strokeStyle = st.b;
  g.lineWidth = 5;
  roundRect(g, ART.x, ART.y, ART.w, ART.h, 16);
  g.stroke();
  g.strokeStyle = 'rgb(255 255 255 / 0.8)';
  g.lineWidth = 1.5;
  roundRect(g, ART.x + 5, ART.y + 5, ART.w - 10, ART.h - 10, 12);
  g.stroke();
  mg.fillStyle = shiny ? 'rgb(255 150 0)' : 'rgb(0 160 0)';
  roundRect(mg, ART.x - 3, ART.y - 3, ART.w + 6, ART.h + 6, 18);
  mg.fill();

  // Name.
  g.textAlign = 'center';
  g.fillStyle = '#15171c';
  g.font = `900 50px ${F}`;
  let lines = wrap(g, t.name, CX - 110);
  if (lines.length > 1) {
    g.font = `900 42px ${F}`;
    lines = wrap(g, t.name, CX - 110);
  }
  const ny = lines.length > 1 ? 532 : 548;
  lines.forEach((l, k) => g.fillText(l, CX / 2, ny + k * 48));

  // Description, up to three lines.
  const ty = ny + (lines.length - 1) * 48 + 30;
  g.strokeStyle = 'rgb(0 0 0 / 0.12)';
  g.lineWidth = 2;
  g.beginPath();
  g.moveTo(80, ty);
  g.lineTo(CX / 2 - 20, ty);
  g.moveTo(CX / 2 + 20, ty);
  g.lineTo(CX - 80, ty);
  g.stroke();
  emblem(g, CX / 2, ty, 10, { a: '', b: '', ink: st.b });
  if (t.text) {
    g.fillStyle = '#3d414a';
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
  g.fillStyle = '#8a8f99';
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
