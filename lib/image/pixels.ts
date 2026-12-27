import type { Point, Settings, Preset } from "@/lib/settings";
import { ctxOf, makeCanvas, pixelsOf, type Cv } from "./core";

/* ---------- Размытие ---------- */

function blurPass(
  src: Uint8ClampedArray, dst: Uint8ClampedArray,
  lines: number, len: number, lineStride: number, step: number, r: number,
) {
  const div = 2 * r + 1;
  for (let line = 0; line < lines; line++) {
    for (let c = 0; c < 4; c++) {
      const base = line * lineStride + c;
      const last = base + (len - 1) * step;
      let sum = src[base] * (r + 1);
      for (let i = 1; i <= r; i++) sum += src[Math.min(base + i * step, last)];
      for (let i = 0; i < len; i++) {
        const p = base + i * step;
        dst[p] = sum / div;
        sum += src[Math.min(p + (r + 1) * step, last)] - src[Math.max(p - r * step, base)];
      }
    }
  }
}

/** Три прохода box-blur ≈ гауссово размытие. ctx.filter не используем: его нет в Safari. */
export function blurPixels(img: ImageData, radius: number) {
  const r = Math.round(radius);
  if (r < 1) return;
  const { width: w, height: h, data } = img;
  for (let i = 0; i < data.length; i += 4) {
    const a = data[i + 3] / 255;
    if (a < 1) { data[i] *= a; data[i + 1] *= a; data[i + 2] *= a; }
  }
  const tmp = new Uint8ClampedArray(data.length);
  for (let n = 0; n < 3; n++) {
    blurPass(data, tmp, h, w, w * 4, 4, r);
    blurPass(tmp, data, w, h, 4, w * 4, r);
  }
  for (let i = 0; i < data.length; i += 4) {
    const a = data[i + 3] / 255;
    if (a > 0 && a < 1) { data[i] /= a; data[i + 1] /= a; data[i + 2] /= a; }
  }
}

/* ---------- Резкость ---------- */

export function sharpen(c: Cv, amount: number) {
  const img = pixelsOf(c);
  const { width: w, height: h, data } = img;
  const src = new Uint8ClampedArray(data);
  const row = w * 4;
  for (let y = 1; y < h - 1; y++) {
    for (let x = 1; x < w - 1; x++) {
      const p = y * row + x * 4;
      for (let k = 0; k < 3; k++) {
        const i = p + k;
        const around = src[i - 4] + src[i + 4] + src[i - row] + src[i + row];
        data[i] = src[i] + amount * (src[i] - around / 4);
      }
    }
  }
  ctxOf(c).putImageData(img, 0, 0);
}

/* ---------- Цветокоррекция: одна матрица 3×4 на все ползунки ---------- */

type M = number[]; // 3 строки по 4 числа

const mul = (a: M, b: M): M => {
  const out: M = [];
  for (let r = 0; r < 3; r++)
    for (let c = 0; c < 4; c++)
      out.push(
        a[r * 4] * b[c] + a[r * 4 + 1] * b[4 + c] + a[r * 4 + 2] * b[8 + c] + (c === 3 ? a[r * 4 + 3] : 0),
      );
  return out;
};

const saturate = (s: number): M => {
  const [r, g, b] = [0.2126 * (1 - s), 0.7152 * (1 - s), 0.0722 * (1 - s)];
  return [r + s, g, b, 0, r, g + s, b, 0, r, g, b + s, 0];
};
const gain = (k: number): M => [k, 0, 0, 0, 0, k, 0, 0, 0, 0, k, 0];
const contrast = (k: number): M => {
  const o = 128 * (1 - k);
  return [k, 0, 0, o, 0, k, 0, o, 0, 0, k, o];
};
const shift = (r: number, g: number, b: number): M => [1, 0, 0, r, 0, 1, 0, g, 0, 0, 1, b];
const SEPIA: M = [0.393, 0.769, 0.189, 0, 0.349, 0.686, 0.168, 0, 0.272, 0.534, 0.131, 0];

const PRESETS: Record<Preset, M> = {
  none: gain(1),
  bw: saturate(0),
  sepia: SEPIA,
  vintage: mul(shift(22, 10, -8), mul(contrast(0.85), saturate(0.65))),
  warm: mul(shift(16, 4, -16), saturate(1.1)),
  cold: mul(shift(-14, 0, 18), saturate(0.95)),
  vivid: mul(contrast(1.12), saturate(1.45)),
  invert: [-1, 0, 0, 255, 0, -1, 0, 255, 0, 0, -1, 255],
};

export function adjust(src: Cv, s: Settings): Cv {
  const img = pixelsOf(src);
  const d = img.data;
  let m = PRESETS[s.preset];
  m = mul(gain(1 + s.brightness / 100), m);
  m = mul(contrast(1 + s.contrast / 100), m);
  m = mul(saturate(1 + s.saturation / 100), m);
  m = mul(shift(s.warmth * 0.35, 0, -s.warmth * 0.35), m);
  for (let i = 0; i < d.length; i += 4) {
    const r = d[i], g = d[i + 1], b = d[i + 2];
    d[i] = m[0] * r + m[1] * g + m[2] * b + m[3];
    d[i + 1] = m[4] * r + m[5] * g + m[6] * b + m[7];
    d[i + 2] = m[8] * r + m[9] * g + m[10] * b + m[11];
  }
  if (s.softBlur > 0) {
    blurPixels(img, Math.max(1, (s.softBlur / 100) * 0.03 * Math.min(src.width, src.height)));
  }
  const out = makeCanvas(src.width, src.height);
  ctxOf(out).putImageData(img, 0, 0);
  return out;
}

/* ---------- Удаление однотонного фона ---------- */

/** Самый частый цвет по периметру картинки. */
function borderColor(d: Uint8ClampedArray, w: number, h: number): [number, number, number] | null {
  const bins = new Map<number, [number, number, number, number]>();
  const add = (x: number, y: number) => {
    const p = (y * w + x) * 4;
    if (d[p + 3] < 128) return;
    const key = ((d[p] >> 4) << 8) | ((d[p + 1] >> 4) << 4) | (d[p + 2] >> 4);
    const bin = bins.get(key) ?? [0, 0, 0, 0];
    bin[0] += d[p]; bin[1] += d[p + 1]; bin[2] += d[p + 2]; bin[3]++;
    bins.set(key, bin);
  };
  for (let x = 0; x < w; x++) { add(x, 0); add(x, h - 1); }
  for (let y = 0; y < h; y++) { add(0, y); add(w - 1, y); }
  let best: [number, number, number, number] | null = null;
  for (const b of bins.values()) if (!best || b[3] > best[3]) best = b;
  return best && [best[0] / best[3], best[1] / best[3], best[2] / best[3]];
}

export function removeBackground(src: Cv, s: Settings, picks: Point[]): Cv {
  const img = pixelsOf(src);
  const { width: w, height: h, data: d } = img;
  const n = w * h;
  const tol = (s.bgTolerance / 100) * 441;
  const soft = Math.max(0.001, (s.bgSoft / 100) * 441);
  const alpha = new Uint8ClampedArray(n);
  for (let i = 0; i < n; i++) alpha[i] = d[i * 4 + 3];

  const seen = new Uint8Array(n);
  const stack = new Int32Array(n);

  const run = (ref: [number, number, number], seeds: Iterable<number>) => {
    const dist = (i: number) => {
      const p = i * 4;
      return Math.hypot(d[p] - ref[0], d[p + 1] - ref[1], d[p + 2] - ref[2]);
    };
    // Полностью стирает фон, а на границе даёт плавный переход прозрачности.
    const hit = (i: number) => {
      const q = dist(i);
      if (q <= tol) { alpha[i] = 0; return true; }
      if (q < tol + soft) alpha[i] = Math.min(alpha[i], ((q - tol) / soft) * d[i * 4 + 3]);
      return false;
    };
    if (s.bgGlobal) {
      for (let i = 0; i < n; i++) hit(i);
      return;
    }
    seen.fill(0);
    let top = 0;
    const visit = (i: number) => {
      if (seen[i]) return;
      seen[i] = 1;
      if (hit(i)) stack[top++] = i;
    };
    for (const i of seeds) visit(i);
    while (top) {
      const i = stack[--top];
      const x = i % w;
      if (x > 0) visit(i - 1);
      if (x < w - 1) visit(i + 1);
      if (i >= w) visit(i - w);
      if (i < n - w) visit(i + w);
    }
  };

  if (s.bgAuto) {
    const ref = borderColor(d, w, h);
    if (ref) {
      const seeds: number[] = [];
      for (let x = 0; x < w; x++) seeds.push(x, (h - 1) * w + x);
      for (let y = 0; y < h; y++) seeds.push(y * w, y * w + w - 1);
      run(ref, seeds);
    }
  }
  for (const pt of picks) {
    const x = Math.min(w - 1, Math.max(0, Math.floor(pt.x * w)));
    const y = Math.min(h - 1, Math.max(0, Math.floor(pt.y * h)));
    const i = y * w + x;
    run([d[i * 4], d[i * 4 + 1], d[i * 4 + 2]], [i]);
  }

  for (let i = 0; i < n; i++) d[i * 4 + 3] = alpha[i];
  const out = makeCanvas(w, h);
  ctxOf(out).putImageData(img, 0, 0);
  return out;
}
