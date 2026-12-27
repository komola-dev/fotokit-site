import { degrees, PDFArray, PDFDict, PDFDocument, PDFName, rgb, type PDFPage } from "pdf-lib";
import type { ToolSlug } from "@/lib/tools";
import { ctxOf, encode, makeCanvas } from "../image/core";
import { openPdf } from "../image/compress-pdf";
import { loadFonts, measure, REF, renderLayer, type Layer } from "../layers";
import { embedFont } from "./font";
import { parseRanges, type PageRef, type PdfOptions, type Placement, type SheetFormat } from "./pages";

export interface PdfJob {
  slug: ToolSlug;
  file: File;
  pages: PageRef[];
  options: PdfOptions;
  signs: Placement[];
  /** Текст, фигуры и таблицы; page — ключ страницы из pages. */
  layers: Layer[];
  format: SheetFormat;
  /** Сколько страниц превратить в картинки; для расчёта размера хватает нескольких. */
  limit?: number;
  lang: "ru" | "en";
}

const N = (s: string) => PDFName.of(s);
export const base = (name: string) => name.replace(/\.[^.]+$/, "") || "document";
const pdfFile = (bytes: Uint8Array, name: string) => new File([bytes as BlobPart], `${name}.pdf`, { type: "application/pdf" });
const save = (doc: PDFDocument) => doc.save({ useObjectStreams: true, addDefaultPage: false, updateFieldAppearances: false });
const hex = (c: string) => rgb(parseInt(c.slice(1, 3), 16) / 255, parseInt(c.slice(3, 5), 16) / 255, parseInt(c.slice(5, 7), 16) / 255);

/* ---------- Копирование страниц ---------- */

/**
 * Убирает из аннотаций ссылки на другие страницы. Без этого вместе с нужной страницей скопировались бы
 * и удалённые: их не видно, но содержимое осталось бы внутри файла.
 */
function detach(doc: PDFDocument) {
  for (const page of doc.getPages()) {
    page.node.delete(N("B"));
    const annots = page.node.Annots();
    if (!annots) continue;
    for (let i = 0; i < annots.size(); i++) {
      const a = annots.lookup(i);
      if (!(a instanceof PDFDict)) continue;
      a.delete(N("P"));
      a.delete(N("StructParent"));
      if (a.lookup(N("Dest")) instanceof PDFArray) a.delete(N("Dest"));
      const action = a.lookup(N("A"));
      if (action instanceof PDFDict && action.lookup(N("S")) === N("GoTo")) a.delete(N("A"));
      // Поле формы ссылается на все свои копии, в том числе на других страницах
      const parent = a.lookup(N("Parent"));
      if (a.lookup(N("Subtype")) === N("Widget") && parent instanceof PDFDict) {
        for (const key of ["FT", "T", "V", "DA", "Ff", "Opt"]) if (!a.has(N(key)) && parent.has(N(key))) a.set(N(key), parent.get(N(key))!);
        a.delete(N("Parent"));
      }
    }
  }
}

async function build(src: PDFDocument, list: { index: number; rotate?: number }[]): Promise<PDFDocument> {
  const out = await PDFDocument.create();
  // Повторы копируем отдельными проходами: одна и та же страница не может стоять в документе дважды.
  const seen = new Map<number, number>();
  const rounds: { at: number; index: number }[][] = [];
  list.forEach((p, at) => {
    const n = seen.get(p.index) ?? 0;
    seen.set(p.index, n + 1);
    (rounds[n] ??= []).push({ at, index: p.index });
  });
  const pages: PDFPage[] = [];
  for (const round of rounds) {
    const copies = await out.copyPages(src, round.map((r) => r.index));
    copies.forEach((c, i) => { pages[round[i].at] = c; });
  }
  pages.forEach((p, i) => {
    const turn = list[i].rotate ?? 0;
    if (turn) p.setRotation(degrees((((p.getRotation().angle + turn) % 360) + 360) % 360));
    out.addPage(p);
  });
  return out;
}

export async function mergePdf(files: File[], onProgress: (i: number) => void, onFail: (f: File, e: unknown) => void): Promise<File | null> {
  const out = await PDFDocument.create();
  for (let i = 0; i < files.length; i++) {
    onProgress(i);
    await new Promise((r) => setTimeout(r));
    try {
      const src = await openPdf(files[i]);
      detach(src);
      (await out.copyPages(src, src.getPageIndices())).forEach((p) => out.addPage(p));
    } catch (e) {
      onFail(files[i], e);
    }
  }
  return out.getPageCount() ? pdfFile(await save(out), "merged") : null;
}

/* ---------- Рисование поверх страницы ---------- */

/** Видимая область страницы с учётом поворота и обрезки; переводит «как на экране» в координаты PDF. */
function view(page: PDFPage) {
  const box = page.getCropBox();
  const r = ((page.getRotation().angle % 360) + 360) % 360;
  const side = r === 90 || r === 270;
  return {
    w: side ? box.height : box.width,
    h: side ? box.width : box.height,
    turn: r,
    at(x: number, y: number) {
      const [ux, uy] =
        r === 90 ? [box.width - y, x] : r === 180 ? [box.width - x, box.height - y] : r === 270 ? [y, box.height - x] : [x, y];
      return { x: box.x + ux, y: box.y + uy };
    },
  };
}

async function drawNumbers(doc: PDFDocument, o: PdfOptions, lang: "ru" | "en", total: number, at: (i: number) => number) {
  const font = await embedFont(doc);
  const last = o.numStart + total - o.numFrom;
  doc.getPages().forEach((page, i) => {
    const index = at(i);
    if (index + 1 < o.numFrom) return;
    const n = o.numStart + index + 1 - o.numFrom;
    const text = o.numFormat === "n" ? `${n}` : o.numFormat === "of" ? `${n} / ${last}` : lang === "ru" ? `Страница ${n} из ${last}` : `Page ${n} of ${last}`;
    const v = view(page);
    const width = font.widthOfTextAtSize(text, o.numSize);
    const x = o.numPos[1] === "l" ? o.numMargin : o.numPos[1] === "r" ? v.w - o.numMargin - width : (v.w - width) / 2;
    const y = o.numPos[0] === "b" ? o.numMargin : v.h - o.numMargin - o.numSize * 0.72;
    page.drawText(text, { ...v.at(x, y), size: o.numSize, font, color: hex(o.numColor), rotate: degrees(v.turn) });
  });
}

/** Водяной знак рисуется картинкой: так в нём работают любые символы, включая эмодзи. */
async function watermarkImage(o: PdfOptions) {
  const lines = o.wmText.trim().split("\n");
  const size = 150;
  const font = `700 ${size}px Arial, "Liberation Sans", sans-serif`;
  const probe = ctxOf(makeCanvas(1, 1));
  probe.font = font;
  const width = Math.max(...lines.map((l) => probe.measureText(l).width), 1) + size * 0.2;
  const k = Math.min(1, 4000 / width);
  const c = makeCanvas(width * k, (lines.length * 1.2 + 0.1) * size * k);
  const ctx = ctxOf(c);
  ctx.scale(k, k);
  ctx.font = font;
  ctx.fillStyle = o.wmColor;
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  lines.forEach((l, i) => ctx.fillText(l, width / 2, (i * 1.2 + 0.65) * size));
  return encode(c, "image/png");
}

async function drawWatermark(doc: PDFDocument, o: PdfOptions, total: number, at: (i: number) => number) {
  const image = await doc.embedPng(await (await watermarkImage(o)).arrayBuffer());
  const only = new Set(parseRanges(o.ranges, total)?.flat() ?? []);
  const a = (o.wmAngle * Math.PI) / 180;
  const [cos, sin] = [Math.cos(a), Math.sin(a)];
  doc.getPages().forEach((page, i) => {
    if (only.size && !only.has(at(i))) return;
    const v = view(page);
    const put = (cx: number, cy: number, w: number) => {
      const h = (w * image.height) / image.width;
      const x = cx - (cos * w - sin * h) / 2;
      const y = cy - (sin * w + cos * h) / 2;
      page.drawImage(image, { ...v.at(x, y), width: w, height: h, opacity: o.wmOpacity / 100, rotate: degrees(o.wmAngle + v.turn) });
    };
    if (!o.wmTile) return put(v.w / 2, v.h / 2, (v.w * o.wmSize) / 100);
    const w = Math.max(20, (v.w * o.wmSize) / 250);
    const h = (w * image.height) / image.width;
    const stepX = Math.abs(cos) * w + Math.abs(sin) * h + w * 0.25;
    const stepY = Math.abs(sin) * w + Math.abs(cos) * h + w * 0.25;
    for (let y = stepY / 2, row = 0; y < v.h + stepY / 2; y += stepY, row++) {
      for (let x = row % 2 ? 0 : stepX / 2; x < v.w + stepX / 2; x += stepX) put(x, y, w);
    }
  });
}

async function drawSigns(doc: PDFDocument, signs: Placement[]) {
  const images = new Map<Blob, Awaited<ReturnType<PDFDocument["embedPng"]>>>();
  for (const s of signs) {
    let image = images.get(s.sig.png);
    if (!image) images.set(s.sig.png, (image = await doc.embedPng(await s.sig.png.arrayBuffer())));
    const page = doc.getPage(s.page);
    const v = view(page);
    const w = s.w * v.w;
    const h = w / s.sig.ratio;
    page.drawImage(image, { ...v.at(s.x * v.w, v.h - s.y * v.h - h), width: w, height: h, rotate: degrees(v.turn) });
  }
}

/** Слои рисуются картинками с чёткостью около 300 dpi: так работают любые шрифты и символы. */
async function drawLayers(doc: PDFDocument, keys: string[], layers: Layer[]) {
  await loadFonts(layers);
  for (const l of layers) {
    const at = keys.indexOf(l.page);
    if (at < 0 || at >= doc.getPageCount()) continue;
    const page = doc.getPage(at);
    const v = view(page);
    const k = v.w / REF;
    const { canvas, pad } = renderLayer(l, Math.min(k * 4.2, 5000 / Math.max(l.w, measure(l).h)));
    const image = await doc.embedPng(await (await encode(canvas, "image/png")).arrayBuffer());
    const [w, h] = [(l.w + pad * 2) * k, (measure(l).h + pad * 2) * k];
    const [cx, cy] = [(l.x + l.w / 2) * k, v.h - (l.y + measure(l).h / 2) * k];
    const a = (-l.angle * Math.PI) / 180;
    const x = cx - (Math.cos(a) * w - Math.sin(a) * h) / 2;
    const y = cy - (Math.sin(a) * w + Math.cos(a) * h) / 2;
    page.drawImage(image, { ...v.at(x, y), width: w, height: h, opacity: l.opacity / 100, rotate: degrees(v.turn - l.angle) });
  }
}

const SHEET_DPI = 200;
async function toFormat(file: File, format: SheetFormat, limit?: number): Promise<File[]> {
  if (format === "pdf") return [file];
  const { pagesToImages } = await import("./read");
  const pages = await pagesToImages(file, format, SHEET_DPI, limit);
  const ext = format === "png" ? "png" : "jpg";
  return pages.map((b, i) => new File([b], `${base(file.name)}${pages.length > 1 ? `-${i + 1}` : ""}.${ext}`, { type: b.type }));
}

/** Готовый PDF со слоями поверх страниц в выбранном формате; keys — ключи страниц по порядку. */
export async function finishSheets(file: File, keys: string[], layers: Layer[], format: SheetFormat, limit?: number): Promise<File[]> {
  if (!layers.length) return toFormat(file, format, limit);
  const doc = await openPdf(file);
  await drawLayers(doc, keys, layers);
  return toFormat(pdfFile(await save(doc), base(file.name)), format, limit);
}

/* ---------- Запуск ---------- */

export async function runPdf({ slug, file, pages, options: o, signs, layers, format, limit, lang }: PdfJob): Promise<File[]> {
  const doc = await openPdf(file);
  const count = doc.getPageCount();
  const name = base(file.name);
  const same = (i: number) => i;
  const finish = async (out: PDFDocument, suffix: string) => {
    await drawLayers(out, pages.map((p) => p.key), layers);
    return toFormat(pdfFile(await save(out), `${name}-${suffix}`), format, limit);
  };
  switch (slug) {
    case "split-pdf": {
      const all = doc.getPageIndices();
      const groups =
        o.splitMode === "ranges"
          ? parseRanges(o.ranges, count) ?? []
          : Array.from({ length: Math.ceil(count / o.splitEvery) }, (_, i) => all.slice(i * o.splitEvery, (i + 1) * o.splitEvery));
      const parts = o.splitMode === "ranges" && o.splitJoin ? [groups.flat()] : groups;
      detach(doc);
      const out: File[] = [];
      for (const g of parts) out.push(pdfFile(await save(await build(doc, g.map((index) => ({ index })))), `${name}-${formatPart(g)}`));
      return out;
    }
    case "remove-pages": {
      const drop = new Set(parseRanges(o.ranges, count)?.flat() ?? []);
      detach(doc);
      return [pdfFile(await save(await build(doc, doc.getPageIndices().filter((i) => !drop.has(i)).map((index) => ({ index })))), `${name}-edited`)];
    }
    case "organize-pdf":
      detach(doc);
      return finish(await build(doc, pages), "organized");
    case "rotate-pdf":
      for (const p of pages) {
        const page = doc.getPage(p.index);
        if (p.rotate % 360) page.setRotation(degrees((((page.getRotation().angle + p.rotate) % 360) + 360) % 360));
      }
      return [pdfFile(await save(doc), `${name}-rotated`)];
    case "page-numbers":
      await drawNumbers(doc, o, lang, count, same);
      return finish(doc, "numbered");
    case "watermark-pdf":
      if (o.wmText.trim()) await drawWatermark(doc, o, count, same);
      return finish(doc, "watermark");
    case "sign-pdf":
      await drawSigns(doc, signs);
      return finish(doc, "signed");
  }
  throw new Error(`no PDF operation for ${slug}`);
}

const formatPart = (g: number[]) => (g.length === 1 ? `${g[0] + 1}` : `${g[0] + 1}-${g[g.length - 1] + 1}`);

/** Видимая ширина страницы в пунктах. */
export const sheetWidth = (doc: PDFDocument, index: number) => view(doc.getPage(index)).w;

/** Одна страница с уже нанесёнными номером или знаком: превью строится тем же кодом, что и результат. */
export async function previewPage(src: PDFDocument, index: number, slug: ToolSlug, o: PdfOptions, lang: "ru" | "en"): Promise<Blob> {
  const doc = await PDFDocument.create();
  const [page] = await doc.copyPages(src, [index]);
  doc.addPage(page);
  if (slug === "page-numbers") await drawNumbers(doc, o, lang, src.getPageCount(), () => index);
  else if (o.wmText.trim()) await drawWatermark(doc, o, src.getPageCount(), () => index);
  return new Blob([(await save(doc)) as BlobPart]);
}

/** Копия для превью: из неё безопасно брать отдельные страницы. */
export async function openForPreview(file: Blob): Promise<PDFDocument> {
  const doc = await openPdf(file);
  detach(doc);
  return doc;
}

