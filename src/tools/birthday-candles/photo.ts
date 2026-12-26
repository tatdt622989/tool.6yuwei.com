// Browser-only: turns a photo into the small icing portrait. The photo never leaves this page: it is
// shrunk into a canvas here, and only faceTones() output goes on.
import { FACE_SIZE, cropSquare, faceTones, type Framing } from './logic';
import { FACE_COLORS } from './themes';

export interface Photo {
  canvas: HTMLCanvasElement;
  width: number;
  height: number;
}

/** Longest side kept in memory; plenty for a 40-cell portrait at full zoom. */
const MAX_SIDE = 800;

function context(canvas: HTMLCanvasElement): CanvasRenderingContext2D {
  const ctx = canvas.getContext('2d', { willReadFrequently: true });
  if (!ctx) throw new Error('No 2D canvas');
  ctx.imageSmoothingEnabled = true;
  ctx.imageSmoothingQuality = 'high';
  return ctx;
}

/** Decode an image file the right way up. Throws when the browser can't read it. */
export async function loadPhoto(file: Blob): Promise<Photo> {
  const url = URL.createObjectURL(file);
  try {
    const img = new Image();
    img.src = url;
    await img.decode();
    const w = img.naturalWidth;
    const h = img.naturalHeight;
    if (!w || !h) throw new Error('Empty image');
    const scale = Math.min(1, MAX_SIDE / Math.max(w, h));
    const canvas = document.createElement('canvas');
    canvas.width = Math.max(1, Math.round(w * scale));
    canvas.height = Math.max(1, Math.round(h * scale));
    const ctx = context(canvas);
    // See-through pictures get a light background, not black.
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
    return { canvas, width: canvas.width, height: canvas.height };
  } finally {
    URL.revokeObjectURL(url);
  }
}

/** The framed part of the photo as icing shades. */
export function photoTones(photo: Photo, framing: Framing): Uint8Array {
  const { left, top, size } = cropSquare(photo.width, photo.height, framing);
  // Draw it larger first and average blocks by hand: browsers skip pixels when they shrink a lot in one go.
  const step = 5;
  const side = FACE_SIZE * step;
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = side;
  const ctx = context(canvas);
  ctx.drawImage(photo.canvas, left, top, size, size, 0, 0, side, side);
  const { data } = ctx.getImageData(0, 0, side, side);
  const gray = new Float32Array(FACE_SIZE * FACE_SIZE);
  for (let y = 0; y < side; y++) {
    for (let x = 0; x < side; x++) {
      const i = (y * side + x) * 4;
      const light = 0.299 * data[i] + 0.587 * data[i + 1] + 0.114 * data[i + 2];
      gray[Math.floor(y / step) * FACE_SIZE + Math.floor(x / step)] += light / (step * step);
    }
  }
  return faceTones(gray);
}

/** Paint a portrait on a FACE_SIZE × FACE_SIZE canvas; CSS scales it up. */
export function paintTones(canvas: HTMLCanvasElement, tones: Uint8Array): void {
  canvas.width = canvas.height = FACE_SIZE;
  const ctx = context(canvas);
  tones.forEach((tone, i) => {
    ctx.fillStyle = FACE_COLORS[tone];
    ctx.fillRect(i % FACE_SIZE, Math.floor(i / FACE_SIZE), 1, 1);
  });
}
