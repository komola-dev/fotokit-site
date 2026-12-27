import type { PDFDocumentProxy } from "pdfjs-dist";
import { ctxOf, encode, ImageError, makeCanvas, type Cv } from "../image/core";
import { openPdfjs } from "../image/pdf-preview";

export type Raster = "jpeg" | "png";
const mime = (f: Raster) => `image/${f}`;

async function withPdf<T>(file: Blob, fn: (doc: PDFDocumentProxy, pdfjs: typeof import("pdfjs-dist")) => Promise<T>): Promise<T> {
  const { doc, pdfjs, close } = await openPdfjs(file);
  try {
    return await fn(doc, pdfjs);
  } finally {
    close();
  }
}

/** Страницы целиком: каждая превращается в картинку с заданной чёткостью. */
export function pagesToImages(file: Blob, format: Raster, dpi: number, limit = Infinity): Promise<Blob[]> {
  return withPdf(file, async (doc) => {
    const out: Blob[] = [];
    for (let n = 1; n <= Math.min(limit, doc.numPages); n++) {
      const page = await doc.getPage(n);
      const full = page.getViewport({ scale: 1 });
      // Большие чертежи ограничиваем, чтобы страница поместилась в память
      const scale = Math.min(dpi / 72, 10000 / Math.max(full.width, full.height), Math.sqrt(60e6 / (full.width * full.height)));
      const viewport = page.getViewport({ scale });
      const canvas = makeCanvas(Math.max(1, viewport.width), Math.max(1, viewport.height));
      await page.render({ canvas, viewport }).promise;
      page.cleanup();
      out.push(await encode(canvas, mime(format), 0.92));
      canvas.width = canvas.height = 0; // сразу отдаём память
    }
    return out;
  });
}

interface RawImage { width: number; height: number; bitmap?: ImageBitmap; data?: Uint8Array | Uint8ClampedArray; kind?: number }

function toCanvas(img: RawImage): Cv | null {
  const c = makeCanvas(img.width, img.height);
  const ctx = ctxOf(c);
  if (img.bitmap) {
    ctx.drawImage(img.bitmap, 0, 0);
    return c;
  }
  const { data, kind } = img;
  if (!data) return null;
  const px = ctx.createImageData(img.width, img.height);
  const total = img.width * img.height;
  if (kind === 3) px.data.set(data.subarray(0, total * 4));
  else if (kind === 2) {
    for (let i = 0; i < total; i++) {
      px.data[i * 4] = data[i * 3];
      px.data[i * 4 + 1] = data[i * 3 + 1];
      px.data[i * 4 + 2] = data[i * 3 + 2];
      px.data[i * 4 + 3] = 255;
    }
  } else if (kind === 1) {
    const row = (img.width + 7) >> 3;
    for (let y = 0; y < img.height; y++) {
      for (let x = 0; x < img.width; x++) {
        const v = (data[y * row + (x >> 3)] >> (7 - (x & 7))) & 1 ? 255 : 0;
        px.data.set([v, v, v, 255], (y * img.width + x) * 4);
      }
    }
  } else return null;
  ctx.putImageData(px, 0, 0);
  return c;
}

const hash = (b: Uint8Array) => {
  let h = 2166136261;
  for (let i = 0; i < b.length; i++) h = Math.imul(h ^ b[i], 16777619);
  return `${b.length}:${h >>> 0}`;
};

/** Картинки, вставленные в документ. Повторы (например, логотип на каждой странице) сохраняются один раз. */
export function embeddedImages(file: Blob, format: Raster): Promise<{ page: number; blob: Blob }[]> {
  return withPdf(file, async (doc, pdfjs) => {
    const out: { page: number; blob: Blob }[] = [];
    const seen = new Set<string>();
    for (let n = 1; n <= doc.numPages; n++) {
      const page = await doc.getPage(n);
      const ops = await page.getOperatorList();
      const names = new Set<string>();
      const images: RawImage[] = [];
      ops.fnArray.forEach((fn, i) => {
        const args = ops.argsArray[i];
        if (fn === pdfjs.OPS.paintImageXObject || fn === pdfjs.OPS.paintImageXObjectRepeat) names.add(args[0]);
        else if (fn === pdfjs.OPS.paintInlineImageXObject) images.push(args[0]);
      });
      for (const name of names) {
        const store = name.startsWith("g_") ? page.commonObjs : page.objs;
        const img = await new Promise<RawImage | null>((resolve) => store.get(name, resolve));
        if (img) images.push(img);
      }
      for (const img of images) {
        if (img.width < 16 || img.height < 16) continue; // линии и точки оформления
        const c = toCanvas(img);
        if (!c) continue;
        if (format === "jpeg") {
          const ctx = ctxOf(c);
          ctx.globalCompositeOperation = "destination-over";
          ctx.fillStyle = "#ffffff";
          ctx.fillRect(0, 0, c.width, c.height);
        }
        const blob = await encode(c, mime(format), 0.95);
        const id = hash(new Uint8Array(await blob.arrayBuffer()));
        if (seen.has(id)) continue;
        seen.add(id);
        out.push({ page: n, blob });
      }
      page.cleanup();
    }
    if (!out.length) throw new ImageError("pdf-images");
    return out;
  });
}

/* ---------- Текст ---------- */

interface Line { text: string; size: number; x: number; y: number; page: number }

async function readLines(doc: PDFDocumentProxy): Promise<Line[]> {
  const lines: Line[] = [];
  for (let n = 1; n <= doc.numPages; n++) {
    const page = await doc.getPage(n);
    const { items } = await page.getTextContent();
    let cur: (Line & { end: number }) | null = null;
    const flush = () => {
      if (cur?.text.trim()) lines.push({ ...cur, text: cur.text.replace(/\s+/g, " ").trim() });
      cur = null;
    };
    for (const it of items) {
      if (!("str" in it)) continue;
      const [a, b, , , x, y] = it.transform as number[];
      const size = Math.hypot(a, b) || it.height;
      if (it.str) {
        if (cur && Math.abs(cur.y - y) > Math.max(cur.size, size) * 0.5) flush();
        if (!cur) cur = { text: "", size, x, y, page: n, end: x };
        if (x - cur.end > size * 0.18 && !/\s$/.test(cur.text) && !/^\s/.test(it.str)) cur.text += " ";
        cur.text += it.str;
        cur.end = x + it.width;
        if (it.str.trim()) cur.size = Math.max(cur.size, size);
      }
      if (it.hasEOL) flush();
    }
    flush();
    page.cleanup();
  }
  return lines;
}

const BULLET = /^[•●▪◦‣∙·–—-]\s+/;
const NUMBERED = /^\d{1,3}[.)]\s+/;
const escapeMd = (s: string) => s.replace(/([\\`*_[\]<>|])/g, "\\$1").replace(/^([#+-])/, "\\$1");

function toMarkdown(lines: Line[]): string {
  // Основной размер шрифта — тот, которым набрано больше всего букв
  const weight = new Map<number, number>();
  for (const l of lines) {
    const k = Math.round(l.size * 2) / 2;
    weight.set(k, (weight.get(k) ?? 0) + l.text.length);
  }
  const body = [...weight].sort((a, b) => b[1] - a[1])[0][0];
  const level = (l: Line) => (l.text.length > 150 ? 0 : l.size >= body * 1.6 ? 1 : l.size >= body * 1.3 ? 2 : l.size >= body * 1.12 ? 3 : 0);

  const blocks: { text: string; level: number; list: boolean }[] = [];
  let prev: Line | null = null;
  for (const l of lines) {
    const lv = level(l);
    const bullet = BULLET.test(l.text);
    const numbered = NUMBERED.test(l.text) && !lv;
    const last = blocks[blocks.length - 1];
    const gap = prev && prev.page === l.page ? prev.y - l.y : Infinity;
    const joins = last && prev && !bullet && !numbered && last.level === lv && gap > 0 && gap <= Math.max(prev.size, l.size) * 1.75;
    const text = escapeMd(bullet ? l.text.replace(BULLET, "") : l.text);
    if (joins) {
      last.text = /\p{L}[-\u00ad]$/u.test(last.text) && /^\p{Ll}/u.test(l.text) ? last.text.slice(0, -1) + text : `${last.text} ${text}`;
    } else {
      blocks.push({ text: bullet ? `- ${text}` : text, level: lv, list: bullet || numbered });
    }
    prev = l;
  }
  return blocks
    .map((b, i) => (i ? (b.list && blocks[i - 1].list ? "\n" : "\n\n") : "") + (b.level ? `${"#".repeat(b.level)} ` : "") + b.text)
    .join("");
}

export function pdfToText(file: Blob, format: "md" | "txt"): Promise<Blob> {
  return withPdf(file, async (doc) => {
    const lines = await readLines(doc);
    if (!lines.length) throw new ImageError("pdf-text");
    const text =
      format === "md"
        ? toMarkdown(lines)
        : lines.map((l, i) => (i && lines[i - 1].page !== l.page ? "\n" : "") + l.text).join("\n");
    // BOM не нужен: современные редакторы читают UTF-8 сами
    return new Blob([`${text}\n`], { type: format === "md" ? "text/markdown" : "text/plain" });
  });
}
