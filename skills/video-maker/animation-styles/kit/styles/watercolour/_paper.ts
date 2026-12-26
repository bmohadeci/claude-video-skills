// Cold-press watercolour paper, generated once into a canvas that sits over the whole frame with multiply blending.
// It is locked to the frame (the camera moves the SVG viewBox, never this canvas), so the tooth never swims.
// Seeded value noise only: the same sheet on every load, no image files.

function hash(x: number, y: number, s: number): number {
  let h = (x * 374761393 + y * 668265263 + s * 2147483647) | 0;
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
}

/** Smooth value noise sampled on a grid of `cell` pixels, added into `out` with weight `amp`. */
function octave(out: Float32Array, w: number, h: number, cell: number, amp: number, seed: number) {
  const gw = Math.ceil(w / cell) + 2, gh = Math.ceil(h / cell) + 2;
  const g = new Float32Array(gw * gh);
  for (let j = 0; j < gh; j++) for (let i = 0; i < gw; i++) g[j * gw + i] = hash(i, j, seed) * 2 - 1;
  for (let y = 0; y < h; y++) {
    const fy = y / cell, j = fy | 0, ty = fy - j, sy = ty * ty * (3 - 2 * ty);
    for (let x = 0; x < w; x++) {
      const fx = x / cell, i = fx | 0, tx = fx - i, sx = tx * tx * (3 - 2 * tx);
      const a = g[j * gw + i], b = g[j * gw + i + 1], c = g[(j + 1) * gw + i], d = g[(j + 1) * gw + i + 1];
      out[y * w + x] += amp * ((a + (b - a) * sx) * (1 - sy) + (c + (d - c) * sx) * sy);
    }
  }
}

export interface PaperOptions {
  /** Strength of the tooth (relief shading). 0.06 is a cold-press sheet; 0.1 rough. */
  tooth?: number;
  /** Large soft unevenness in the sizing, like a sheet that took the water unevenly. */
  mottle?: number;
  /** Darkening toward the corners, as in a photographed sketchbook page. */
  vignette?: number;
  seed?: number;
}

/** A canvas the size of the frame (device pixels), greyscale, meant for `mix-blend-mode: multiply`. */
export function paperCanvas(w: number, h: number, o: PaperOptions = {}): HTMLCanvasElement {
  const tooth = o.tooth ?? 0.07, mottle = o.mottle ?? 0.025, vig = o.vignette ?? 0.05, seed = o.seed ?? 3;
  const k = Math.min(w, h) / 1080; // keep the tooth the same physical size at any render size
  const relief = new Float32Array(w * h);
  octave(relief, w, h, 2.2 * k, 0.32, seed);
  octave(relief, w, h, 4.5 * k, 0.4, seed + 1);
  octave(relief, w, h, 9 * k, 0.22, seed + 2);
  octave(relief, w, h, 22 * k, 0.12, seed + 3);
  const soft = new Float32Array(w * h);
  octave(soft, w, h, 260 * k, 0.7, seed + 4);
  octave(soft, w, h, 90 * k, 0.3, seed + 5);

  const c = document.createElement('canvas');
  c.width = w; c.height = h;
  const ctx = c.getContext('2d')!;
  const img = ctx.createImageData(w, h);
  const px = img.data;
  for (let y = 0; y < h; y++) {
    for (let x = 0; x < w; x++) {
      const i = y * w + x;
      // light from the top left: the slope of the relief toward the light brightens, away from it darkens
      const dx = relief[i + (x < w - 1 ? 1 : 0)] - relief[i - (x > 0 ? 1 : 0)];
      const dy = relief[i + (y < h - 1 ? w : 0)] - relief[i - (y > 0 ? w : 0)];
      const lit = -(dx * 0.7 + dy * 0.7) * 1.6;
      const pit = Math.max(0, -relief[i]) * 0.35; // valleys hold a little shadow
      const nx = x / w - 0.5, ny = y / h - 0.5;
      const v = 1 - tooth * (0.55 - lit + pit) - mottle * (0.5 + 0.5 * soft[i]) - vig * Math.pow(nx * nx * 1.6 + ny * ny * 0.9, 1.4) * 3;
      const g = Math.max(0, Math.min(255, Math.round(255 * Math.min(1, v + tooth * 0.45))));
      px[i * 4] = g; px[i * 4 + 1] = g; px[i * 4 + 2] = Math.max(0, g - 2); px[i * 4 + 3] = 255;
    }
  }
  ctx.putImageData(img, 0, 0);
  return c;
}
