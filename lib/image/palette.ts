import { quantize, type Palette } from "gifenc";
import { encode, ImageError, pixelsOf, type Cv } from "./core";

/**
 * Переводит картинку в палитру до 256 цветов с дизерингом Флойда — Стейнберга.
 * Используется для GIF и для сжатия PNG.
 */
export function toIndexed(c: Cv, maxColors: number): { index: Uint8Array; palette: Palette; hasAlpha: boolean } {
  const { width: w, height: h, data } = pixelsOf(c);
  let hasAlpha = false;
  let hasEmpty = false;
  for (let i = 3; i < data.length; i += 4) {
    if (data[i] === 255) continue;
    hasAlpha = true;
    if (data[i] === 0) { hasEmpty = true; data[i - 1] = data[i - 2] = data[i - 3] = 0; }
  }
  const palette = quantize(data, hasEmpty ? maxColors - 1 : maxColors, {
    format: hasAlpha ? "rgba4444" : "rgb565",
  }).map(([r, g, b, a = 255]) => [r, g, b, a > 247 ? 255 : a]);
  const emptyIndex = palette.length;
  if (hasEmpty) palette.push([0, 0, 0, 0]);

  const cache = new Int16Array(1 << 19).fill(-1);
  const nearest = (r: number, g: number, b: number, a: number) => {
    const key = ((r >> 3) << 14) | ((g >> 3) << 9) | ((b >> 3) << 4) | (a >> 4);
    if (cache[key] >= 0) return cache[key];
    let best = 0;
    let bestD = Infinity;
    for (let i = 0; i < palette.length; i++) {
      const p = palette[i];
      const dr = p[0] - r, dg = p[1] - g, db = p[2] - b, da = p[3] - a;
      const q = dr * dr + dg * dg * 1.5 + db * db + da * da * 2;
      if (q < bestD) { bestD = q; best = i; }
    }
    return (cache[key] = best);
  };

  const index = new Uint8Array(w * h);
  const clamp = (v: number) => (v < 0 ? 0 : v > 255 ? 255 : v);
  let cur = new Float32Array((w + 2) * 3);
  let next = new Float32Array((w + 2) * 3);
  const STRENGTH = 0.8;
  for (let y = 0; y < h; y++) {
    for (let x = 0; x < w; x++) {
      const i = y * w + x;
      const p = i * 4;
      const a = data[p + 3];
      if (a === 0) { index[i] = emptyIndex; continue; }
      const e = (x + 1) * 3;
      const r = clamp(data[p] + cur[e]);
      const g = clamp(data[p + 1] + cur[e + 1]);
      const b = clamp(data[p + 2] + cur[e + 2]);
      const k = nearest(r, g, b, a);
      index[i] = k;
      const q = palette[k];
      for (let ch = 0; ch < 3; ch++) {
        const err = ((ch === 0 ? r : ch === 1 ? g : b) - q[ch]) * STRENGTH;
        cur[e + 3 + ch] += (err * 7) / 16;
        next[e - 3 + ch] += (err * 3) / 16;
        next[e + ch] += (err * 5) / 16;
        next[e + 3 + ch] += err / 16;
      }
    }
    [cur, next] = [next, cur];
    next.fill(0);
  }
  return { index, palette, hasAlpha };
}

/* ---------- Запись PNG с палитрой ---------- */

const CRC = new Uint32Array(256).map((_, n) => {
  let c = n;
  for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1;
  return c;
});

function chunk(type: string, data: Uint8Array): Uint8Array {
  const out = new Uint8Array(data.length + 12);
  const view = new DataView(out.buffer);
  view.setUint32(0, data.length);
  for (let i = 0; i < 4; i++) out[4 + i] = type.charCodeAt(i);
  out.set(data, 8);
  let crc = 0xffffffff;
  for (let i = 4; i < data.length + 8; i++) crc = CRC[(crc ^ out[i]) & 255] ^ (crc >>> 8);
  view.setUint32(data.length + 8, (crc ^ 0xffffffff) >>> 0);
  return out;
}

/** PNG-8: обычно в 2–4 раза легче PNG-24 при близком виде. */
export async function encodePng8(c: Cv, maxColors: number): Promise<Blob> {
  if (typeof CompressionStream === "undefined") return encode(c, "image/png");
  const { index, palette, hasAlpha } = toIndexed(c, maxColors);
  const { width: w, height: h } = c;
  const raw = new Uint8Array((w + 1) * h); // первый байт каждой строки — фильтр 0
  for (let y = 0; y < h; y++) raw.set(index.subarray(y * w, (y + 1) * w), y * (w + 1) + 1);
  const stream = new Blob([raw]).stream().pipeThrough(new CompressionStream("deflate"));
  const idat = new Uint8Array(await new Response(stream).arrayBuffer());

  const ihdr = new Uint8Array(13);
  const view = new DataView(ihdr.buffer);
  view.setUint32(0, w);
  view.setUint32(4, h);
  ihdr[8] = 8; // бит на пиксель
  ihdr[9] = 3; // индексированный цвет

  const parts = [
    new Uint8Array([137, 80, 78, 71, 13, 10, 26, 10]),
    chunk("IHDR", ihdr),
    chunk("PLTE", new Uint8Array(palette.flatMap((p) => [p[0], p[1], p[2]]))),
    ...(hasAlpha ? [chunk("tRNS", new Uint8Array(palette.map((p) => p[3])))] : []),
    chunk("IDAT", idat),
    chunk("IEND", new Uint8Array(0)),
  ];
  return new Blob(parts as BlobPart[], { type: "image/png" });
}

export async function encodeGif(frames: Cv[], delayMs: number): Promise<Blob> {
  if (!frames.length) throw new ImageError("encode");
  const { GIFEncoder } = await import("gifenc");
  const gif = GIFEncoder();
  for (const f of frames) {
    const { index, palette } = toIndexed(f, 256);
    gif.writeFrame(index, f.width, f.height, {
      palette,
      delay: delayMs,
      repeat: frames.length > 1 ? 0 : -1,
    });
    await new Promise((r) => setTimeout(r, 0));
  }
  gif.finish();
  return new Blob([gif.bytes() as BlobPart], { type: "image/gif" });
}
