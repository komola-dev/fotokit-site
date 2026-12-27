import type { ImageType } from "@/lib/tools";

export type Cv = HTMLCanvasElement;

export type ErrorCode = "too-large" | "decode" | "heic" | "webp" | "html" | "encode" | "pdf" | "pdf-locked" | "pdf-images" | "pdf-text" | "ai";
export class ImageError extends Error {
  constructor(public code: ErrorCode) {
    super(code);
  }
}

const MAX_SIDE = 16384;
const MAX_AREA = 150e6;

export function makeCanvas(width: number, height: number): Cv {
  const w = Math.max(1, Math.round(width));
  const h = Math.max(1, Math.round(height));
  if (w > MAX_SIDE || h > MAX_SIDE || w * h > MAX_AREA) throw new ImageError("too-large");
  const c = document.createElement("canvas");
  c.width = w;
  c.height = h;
  return c;
}

export function ctxOf(c: Cv): CanvasRenderingContext2D {
  const ctx = c.getContext("2d");
  if (!ctx) throw new ImageError("too-large");
  ctx.imageSmoothingEnabled = true;
  ctx.imageSmoothingQuality = "high";
  return ctx;
}

export const pixelsOf = (c: Cv) => ctxOf(c).getImageData(0, 0, c.width, c.height);

export function cloneCanvas(src: Cv): Cv {
  const out = makeCanvas(src.width, src.height);
  ctxOf(out).drawImage(src, 0, 0);
  return out;
}

export function loadImg(url: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.onload = () => resolve(img);
    img.onerror = () => reject(new ImageError("decode"));
    img.src = url;
  });
}

/** Декодирует файл в canvas с учётом EXIF-ориентации. */
export async function decode(blob: Blob): Promise<Cv> {
  let source: ImageBitmap | HTMLImageElement;
  let url = "";
  try {
    source = await createImageBitmap(blob, { imageOrientation: "from-image" });
  } catch {
    url = URL.createObjectURL(blob);
    try {
      source = await loadImg(url);
    } catch (e) {
      URL.revokeObjectURL(url);
      throw e;
    }
  }
  try {
    const isImg = source instanceof HTMLImageElement;
    const w = isImg ? (source as HTMLImageElement).naturalWidth : source.width;
    const h = isImg ? (source as HTMLImageElement).naturalHeight : source.height;
    const out = makeCanvas(w, h);
    ctxOf(out).drawImage(source, 0, 0);
    return out;
  } finally {
    if ("close" in source) source.close();
    if (url) URL.revokeObjectURL(url);
  }
}

/** Масштабирование; сильное уменьшение идёт ступенями, чтобы не было «лесенок». */
export function resizeCanvas(src: Cv, width: number, height: number): Cv {
  const w = Math.max(1, Math.round(width));
  const h = Math.max(1, Math.round(height));
  let cur = src;
  while (cur.width > w * 2 && cur.height > h * 2) {
    const half = makeCanvas(cur.width / 2, cur.height / 2);
    ctxOf(half).drawImage(cur, 0, 0, half.width, half.height);
    cur = half;
  }
  const out = makeCanvas(w, h);
  ctxOf(out).drawImage(cur, 0, 0, w, h);
  return out;
}

export function fitInto(src: Cv, maxSide: number): Cv {
  const k = Math.min(1, maxSide / Math.max(src.width, src.height));
  return k === 1 ? src : resizeCanvas(src, src.width * k, src.height * k);
}

export function flatten(src: Cv, color: string): Cv {
  const out = makeCanvas(src.width, src.height);
  const ctx = ctxOf(out);
  ctx.fillStyle = color;
  ctx.fillRect(0, 0, out.width, out.height);
  ctx.drawImage(src, 0, 0);
  return out;
}

export function encode(c: Cv, mime: string, quality?: number): Promise<Blob> {
  return new Promise((resolve, reject) =>
    c.toBlob((b) => (b ? resolve(b) : reject(new ImageError("encode"))), mime, quality),
  );
}

/** Формат по сигнатуре: расширение и MIME-тип часто врут, а у HEIC в Windows MIME пустой. */
export async function sniffType(blob: Blob): Promise<ImageType | null> {
  const b = new Uint8Array(await blob.slice(0, 1024).arrayBuffer());
  const ascii = String.fromCharCode(...b);
  if (b[0] === 0xff && b[1] === 0xd8) return "jpeg";
  if (ascii.startsWith("\x89PNG")) return "png";
  if (ascii.startsWith("GIF8")) return "gif";
  if (ascii.startsWith("RIFF") && ascii.slice(8, 12) === "WEBP") return "webp";
  if (ascii.startsWith("BM")) return "bmp";
  if (ascii.slice(4, 8) === "ftyp") {
    const brand = ascii.slice(8, 12);
    if (brand === "avif" || brand === "avis") return "avif";
    if (["heic", "heix", "heim", "heis", "hevc", "hevx", "mif1", "msf1"].includes(brand)) return "heic";
  }
  if (ascii.includes("%PDF-")) return "pdf"; // перед заголовком допустимы посторонние байты
  return null;
}

/** HEIC → JPEG. Safari умеет HEIC сам, остальным браузерам помогает heic2any. */
export async function heicToJpeg(file: Blob): Promise<Blob> {
  try {
    return await encode(await decode(file), "image/jpeg", 0.95);
  } catch {
    try {
      const heic2any = (await import("heic2any")).default;
      const typed = new Blob([file], { type: "image/heic" });
      const out = await heic2any({ blob: typed, toType: "image/jpeg", quality: 0.95 });
      return Array.isArray(out) ? out[0] : out;
    } catch {
      throw new ImageError("heic");
    }
  }
}

export const nextFrame = () => new Promise<void>((r) => setTimeout(r, 0));
