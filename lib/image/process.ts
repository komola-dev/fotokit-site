import type { Edit, Settings } from "@/lib/settings";
import type { ImageType, ToolSlug } from "@/lib/tools";
import { ctxOf, decode, encode, flatten, ImageError, makeCanvas, nextFrame, type Cv } from "./core";
import { encodeGif, encodePng8 } from "./palette";
import { createPdf } from "./pdf";
import { adjust, removeBackground } from "./pixels";
import {
  applyStrokes, blurRegions, crop, defaultCrop, meme, memeFont, resizeTo, rotate, targetSize, upscale, watermark,
} from "./transforms";
import { resizeCanvas } from "./core";

export interface Item {
  id: string;
  file: File;
  type: ImageType;
  /** Данные, которые браузер умеет читать: сам файл или JPEG, полученный из HEIC. */
  source: Blob;
  url: string;
  width: number;
  height: number;
  /** Число страниц, только для PDF. */
  pages?: number;
}

export interface Output { file: File; originalSize: number }
/** Страница, которая обрабатывается сейчас, и сколько их в файле. */
export type PageProgress = (page: number, total: number) => void;
export interface Failure { name: string; code: ImageError["code"] }

const baseName = (n: string) => n.replace(/\.[^.]+$/, "") || "image";
const EXT: Record<string, string> = {
  "image/jpeg": "jpg", "image/png": "png", "image/webp": "webp",
  "image/gif": "gif", "application/pdf": "pdf",
  "text/markdown": "md", "text/plain": "txt",
};
export const toFile = (blob: Blob, name: string) =>
  new File([blob], `${baseName(name)}.${EXT[blob.type] ?? "bin"}`, { type: blob.type });

/** Преобразование картинки без сохранения в файл; им же рисуется живое превью. */
export function transform(slug: ToolSlug, src: Cv, s: Settings, e: Edit): Cv {
  switch (slug) {
    case "upscale-image": return upscale(src, s.upscale, s.sharpen);
    case "remove-background": return applyStrokes(removeBackground(src, s, e.picks ?? []), src, e.strokes ?? []);
    case "meme-generator": return meme(src, s);
    case "photo-editor": return adjust(src, s);
    case "resize-image": {
      const t = targetSize(src.width, src.height, s);
      return resizeTo(src, t.w, t.h, s);
    }
    case "crop-image": return crop(src, e.crop ?? defaultCrop(src.width, src.height, s.cropRatio));
    case "rotate-image": return rotate(src, e);
    case "watermark-image": return watermark(src, s);
    case "blur-image": return blurRegions(src, e.regions ?? [], s);
    default: return src;
  }
}

/** Сохраняет в исходном формате; то, что canvas писать не умеет (GIF, BMP, AVIF), — в PNG. */
function encodeLike(c: Cv, type: ImageType): Promise<Blob> {
  if (type === "jpeg" || type === "heic") return encode(c, "image/jpeg", 0.93);
  if (type === "webp") return encode(c, "image/webp", 0.92);
  return encode(c, "image/png");
}

async function compress(item: Item, quality: number): Promise<Blob> {
  let out: Blob;
  if (item.type === "png" && quality < 95) {
    out = await encodePng8(await decode(item.source), Math.max(16, Math.round((quality / 95) * 256)));
  } else {
    const compressImage = (await import("browser-image-compression")).default;
    const typed = new File([item.source], item.file.name, { type: `image/${item.type}` });
    out = await compressImage(typed, {
      initialQuality: quality / 100,
      alwaysKeepResolution: true,
      useWebWorker: true,
      libURL: `${location.origin}/vendor/browser-image-compression.js`,
    });
  }
  // Файл уже был хорошо сжат — отдаём оригинал, а не более тяжёлую копию.
  return out.size < item.file.size ? out : new Blob([item.file], { type: `image/${item.type}` });
}

async function processOne(slug: ToolSlug, item: Item, s: Settings, e: Edit, onPage?: PageProgress): Promise<Blob> {
  if (slug === "compress-image") return compress(item, s.quality);
  if (slug === "compress-pdf") return (await import("./compress-pdf")).compressPdf(item.file, s, onPage);
  const src = await decode(item.source);
  if (slug === "convert-to-jpg") return encode(flatten(src, s.jpgBg), "image/jpeg", s.jpgQuality / 100);
  if (slug === "convert-from-jpg") {
    if (s.target === "gif") return encodeGif([src], 0);
    if (s.target === "webp") {
      const b = await encode(src, "image/webp", s.webpQuality / 100);
      if (b.type !== "image/webp") throw new ImageError("webp"); // Safari молча отдаёт PNG
      return b;
    }
    return encode(src, "image/png");
  }
  if (slug === "convert-to-png") return encode(src, "image/png");
  if (slug === "remove-background" && s.bgMethod === "ai") {
    const { applyMask, getMask } = await import("./ai");
    return encode(applyStrokes(applyMask(src, await getMask(item.source)), src, e.strokes ?? []), "image/png");
  }
  const out = transform(slug, src, s, e);
  if (slug === "remove-background") return encode(out, "image/png");
  if (PICK_FORMAT.includes(slug)) {
    return pickedFormat(item, s) === "png" ? encode(out, "image/png") : encode(flatten(out, "#ffffff"), "image/jpeg", 0.93);
  }
  return encodeLike(out, item.type);
}

/** Инструменты, где формат сохранения выбирает пользователь. */
export const PICK_FORMAT: ToolSlug[] = ["meme-generator", "photo-editor"];
export const pickedFormat = (item: Item, s: Settings): "png" | "jpeg" =>
  s.saveAs !== "auto" ? s.saveAs : item.type === "jpeg" || item.type === "heic" ? "jpeg" : "png";

/** Формат результата, известный ещё до обработки. */
export function outputMime(slug: ToolSlug, item: Item, s: Settings): string {
  switch (slug) {
    case "compress-image": return `image/${item.type}`;
    case "compress-pdf": case "images-to-pdf": case "merge-pdf": return "application/pdf";
    case "pdf-to-jpg": case "extract-images": return `image/${s.pdfRaster}`;
    case "pdf-to-markdown": return s.textFormat === "md" ? "text/markdown" : "text/plain";
    case "convert-to-jpg": return "image/jpeg";
    case "convert-to-png": case "remove-background": return "image/png";
    case "convert-from-jpg": return s.target === "pdf" ? "application/pdf" : `image/${s.target}`;
  }
  if (PICK_FORMAT.includes(slug)) return `image/${pickedFormat(item, s)}`;
  return item.type === "jpeg" || item.type === "heic" ? "image/jpeg" : item.type === "webp" ? "image/webp" : "image/png";
}

/** Все файлы собираются в один: PDF или GIF-анимация. */
const merges = (slug: ToolSlug, s: Settings, count: number) =>
  slug === "merge-pdf" ||
  ((slug === "images-to-pdf" || (slug === "convert-from-jpg" && s.target === "pdf")) && s.pdfMerge) ||
  (slug === "convert-from-jpg" && s.target === "gif" && s.gifAnimated && count > 1);

/**
 * Точный размер результата до нажатия кнопки: выполняет ту же обработку в фоне.
 * null — файл слишком большой, чтобы считать заранее, или не обработался.
 */
export async function estimate(slug: ToolSlug, items: Item[], active: Item, s: Settings, edits: Record<string, Edit>): Promise<File | null> {
  const list = merges(slug, s, items.length) ? items : [active];
  const target = (i: Item) => (slug === "resize-image" ? targetSize(i.width, i.height, s) : { w: i.width, h: i.height });
  const zoom = slug === "upscale-image" ? s.upscale ** 2 : 1;
  const pixels = list.reduce((n, i) => n + Math.max(i.width * i.height, target(i).w * target(i).h) * zoom, 0);
  const weight = list.reduce((n, i) => n + (i.type === "pdf" ? i.file.size : 0), 0);
  // Отрисовка всех страниц ради одной цифры заняла бы столько же, сколько сама обработка
  if (pixels > 30e6 || weight > 15e6 || slug === "pdf-to-jpg" || slug === "extract-images") return null;
  if (slug === "compress-pdf" && s.pdfLevel !== "light" && (active.pages ?? 0) > 12) return null;
  return (await processAll(slug, list, s, edits, () => {})).outputs[0]?.file ?? null;
}

const GIF_MAX = 1000;

export async function processAll(
  slug: ToolSlug,
  items: Item[],
  s: Settings,
  edits: Record<string, Edit>,
  onProgress: (done: number) => void,
  onPage?: PageProgress,
): Promise<{ outputs: Output[]; failures: Failure[] }> {
  const outputs: Output[] = [];
  const failures: Failure[] = [];
  const total = items.reduce((n, i) => n + i.file.size, 0);

  const each = async (fn: (item: Item) => Promise<void>) => {
    for (let i = 0; i < items.length; i++) {
      onProgress(i);
      await nextFrame(); // даём интерфейсу обновиться
      try {
        await fn(items[i]);
      } catch (err) {
        console.error(err);
        failures.push({ name: items[i].file.name, code: err instanceof ImageError ? err.code : "encode" });
      }
    }
    onProgress(items.length);
  };

  if (slug === "merge-pdf") {
    const { mergePdf } = await import("../pdf/ops");
    const file = await mergePdf(items.map((i) => i.file), onProgress, (f, e) =>
      failures.push({ name: f.name, code: e instanceof ImageError ? e.code : "pdf" }));
    if (file) outputs.push({ file, originalSize: total });
    return { outputs, failures };
  }

  if (slug === "pdf-to-jpg" || slug === "extract-images" || slug === "pdf-to-markdown") {
    const read = await import("../pdf/read");
    await each(async ({ file }) => {
      if (slug === "pdf-to-markdown") {
        outputs.push({ file: toFile(await read.pdfToText(file, s.textFormat), file.name), originalSize: file.size });
        return;
      }
      const name = baseName(file.name);
      if (slug === "extract-images" && s.extractFrom === "images") {
        (await read.embeddedImages(file, s.pdfRaster)).forEach((x, i) =>
          outputs.push({ file: toFile(x.blob, `${name}-image-${i + 1}.x`), originalSize: 0 }));
      } else {
        const pages = await read.pagesToImages(file, s.pdfRaster, s.pdfDpi);
        pages.forEach((b, i) => outputs.push({ file: toFile(b, pages.length > 1 ? `${name}-${i + 1}.x` : file.name), originalSize: 0 }));
      }
    });
    return { outputs, failures };
  }

  const isPdf = slug === "images-to-pdf" || (slug === "convert-from-jpg" && s.target === "pdf");

  if (isPdf && s.pdfMerge) {
    const pdf = await createPdf();
    await each(async (item) => pdf.addPage(await decode(item.source), s));
    if (failures.length < items.length) {
      const name = items.length === 1 ? items[0].file.name : "images.pdf";
      outputs.push({ file: toFile(await pdf.toBlob(), name), originalSize: total });
    }
  } else if (isPdf) {
    await each(async (item) => {
      const pdf = await createPdf();
      await pdf.addPage(await decode(item.source), s);
      outputs.push({ file: toFile(await pdf.toBlob(), item.file.name), originalSize: item.file.size });
    });
  } else if (slug === "convert-from-jpg" && s.target === "gif" && s.gifAnimated && items.length > 1) {
    const frames: Cv[] = [];
    await each(async (item) => {
      const img = await decode(item.source);
      if (!frames.length) {
        const k = Math.min(1, GIF_MAX / Math.max(img.width, img.height));
        frames.push(resizeCanvas(img, img.width * k, img.height * k));
        return;
      }
      // Все кадры одного размера: вписываем в первый на белом поле.
      const { width: w, height: h } = frames[0];
      const k = Math.min(w / img.width, h / img.height);
      const fit = resizeCanvas(img, img.width * k, img.height * k);
      const frame = flatten(makeCanvas(w, h), "#ffffff");
      ctxOf(frame).drawImage(fit, Math.round((w - fit.width) / 2), Math.round((h - fit.height) / 2));
      frames.push(frame);
    });
    if (frames.length) {
      const blob = await encodeGif(frames, Math.round(s.gifDelay * 1000));
      outputs.push({ file: toFile(blob, "animation.gif"), originalSize: total });
    }
  } else {
    if (slug === "meme-generator") {
      await document.fonts.load(`400 40px ${memeFont()}`, "Мем Meme").catch(() => []);
    }
    await each(async (item) => {
      const blob = await processOne(slug, item, s, edits[item.id] ?? {}, onPage);
      outputs.push({ file: toFile(blob, item.file.name), originalSize: item.file.size });
    });
  }
  return { outputs, failures };
}

export function saveBlob(blob: Blob, name: string) {
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = name;
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 60_000);
}

export async function downloadAll(files: File[], zipName: string) {
  if (files.length === 1) return saveBlob(files[0], files[0].name);
  const JSZip = (await import("jszip")).default;
  const zip = new JSZip();
  const used = new Set<string>();
  for (const f of files) {
    const dot = f.name.lastIndexOf(".");
    let name = f.name;
    for (let n = 1; used.has(name.toLowerCase()); n++) name = `${f.name.slice(0, dot)} (${n})${f.name.slice(dot)}`;
    used.add(name.toLowerCase());
    zip.file(name, f);
  }
  // Картинки уже сжаты, поэтому архив без повторного сжатия — так быстрее.
  saveBlob(await zip.generateAsync({ type: "blob", compression: "STORE" }), zipName);
}
