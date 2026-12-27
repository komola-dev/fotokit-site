import {
  decodePDFRawStream, PDFArray, PDFDict, PDFDocument, PDFName, PDFNumber, PDFRawStream, PDFRef, PDFStream,
  type PDFContext, type PDFObject, type PDFPage,
} from "pdf-lib";
import type { Settings } from "@/lib/settings";
import { ctxOf, encode, ImageError, makeCanvas, nextFrame, resizeCanvas, type Cv } from "./core";
import { openPdfjs } from "./pdf-preview";

/*
 * «Слабое» сжатие не трогает страницы: пережимает картинки, убирает лишние объекты и пакует структуру.
 * Два других режима дополнительно рисуют каждую страницу в JPEG и отдают тот вариант, который легче.
 * Поэтому документ из одного текста не раздувается, а его текст остаётся текстом.
 */

export const PDF_LEVELS: Record<Settings["pdfLevel"], { dpi: number; quality: number; raster: boolean }> = {
  strong: { dpi: 96, quality: 0.42, raster: true },
  medium: { dpi: 120, quality: 0.65, raster: true },
  light: { dpi: 150, quality: 0.85, raster: false },
};

const N = (s: string) => PDFName.of(s);

export async function openPdf(blob: Blob): Promise<PDFDocument> {
  try {
    const doc = await PDFDocument.load(await blob.arrayBuffer(), { updateMetadata: false, ignoreEncryption: true });
    if (doc.isEncrypted) throw new ImageError("pdf-locked");
    doc.getPageCount();
    return doc;
  } catch (e) {
    throw e instanceof ImageError ? e : new ImageError("pdf");
  }
}

/** Убирает EXIF и ICC: PDF их не учитывает, а браузер повернул бы или перекрасил картинку. */
function cleanJpeg(b: Uint8Array): { data: Uint8Array; components: number } | null {
  if (b[0] !== 0xff || b[1] !== 0xd8) return null;
  const parts = [b.subarray(0, 2)];
  let components = 0;
  let i = 2;
  while (i + 4 <= b.length) {
    if (b[i] !== 0xff) return null;
    const m = b[i + 1];
    if (m === 0xff) { i++; continue; }
    if (m === 0xda) { parts.push(b.subarray(i)); break; }
    const end = i + 2 + ((b[i + 2] << 8) | b[i + 3]);
    if (m >= 0xc0 && m <= 0xcf && m !== 0xc4 && m !== 0xc8 && m !== 0xcc) components = b[i + 9];
    if (m !== 0xe1 && m !== 0xe2) parts.push(b.subarray(i, end));
    i = end;
  }
  const data = new Uint8Array(parts.reduce((n, p) => n + p.length, 0));
  let at = 0;
  for (const p of parts) { data.set(p, at); at += p.length; }
  return { data, components };
}

/** Число каналов для простых цветовых пространств; остальные (CMYK, палитры, плашки) не трогаем. */
function channels(cs: PDFObject | undefined, ctx: PDFContext): 1 | 3 | null {
  if (cs === N("DeviceRGB")) return 3;
  if (cs === N("DeviceGray")) return 1;
  if (cs instanceof PDFArray && cs.lookup(0) === N("ICCBased")) {
    const profile = ctx.lookup(cs.get(1));
    const n = profile instanceof PDFStream ? profile.dict.lookup(N("N")) : undefined;
    if (n instanceof PDFNumber && (n.asNumber() === 1 || n.asNumber() === 3)) return n.asNumber() as 1 | 3;
  }
  return null;
}

const numberOf = (d: PDFDict, key: string, fallback = 0) => {
  const v = d.lookup(N(key));
  return v instanceof PDFNumber ? v.asNumber() : fallback;
};

/** Снимает PNG-предсказатель, которым обычно закодированы Flate-картинки. */
function unfilter(src: Uint8Array, row: number, bpp: number, rows: number): Uint8Array | null {
  if (src.length < (row + 1) * rows) return null;
  const out = new Uint8Array(row * rows);
  for (let y = 0; y < rows; y++) {
    const type = src[y * (row + 1)];
    if (type > 4) return null;
    for (let x = 0; x < row; x++) {
      const p = y * row + x;
      const a = x >= bpp ? out[p - bpp] : 0;
      const b = y ? out[p - row] : 0;
      const c = y && x >= bpp ? out[p - row - bpp] : 0;
      let add = 0;
      if (type === 1) add = a;
      else if (type === 2) add = b;
      else if (type === 3) add = (a + b) >> 1;
      else if (type === 4) {
        const q = a + b - c;
        const pa = Math.abs(q - a), pb = Math.abs(q - b), pc = Math.abs(q - c);
        add = pa <= pb && pa <= pc ? a : pb <= pc ? b : c;
      }
      out[p] = src[y * (row + 1) + 1 + x] + add;
    }
  }
  return out;
}

async function decodeImage(s: PDFRawStream, w: number, h: number, ch: 1 | 3): Promise<Cv | null> {
  const f = s.dict.lookup(N("Filter"));
  const filter = f instanceof PDFArray ? (f.size() === 1 ? f.lookup(0) : undefined) : f;
  const p = s.dict.lookup(N("DecodeParms"));
  const parms = p instanceof PDFArray ? p.lookup(0) : p;

  if (filter === N("DCTDecode")) {
    if (parms instanceof PDFDict) return null;
    const jpeg = cleanJpeg(s.getContents());
    if (!jpeg || jpeg.components !== ch) return null;
    const bmp = await createImageBitmap(new Blob([jpeg.data as BlobPart], { type: "image/jpeg" }));
    const c = makeCanvas(bmp.width, bmp.height);
    ctxOf(c).drawImage(bmp, 0, 0);
    bmp.close();
    return c;
  }
  if (filter !== N("FlateDecode") || numberOf(s.dict, "BitsPerComponent") !== 8) return null;

  let px: Uint8Array | null = decodePDFRawStream(s).decode();
  const predictor = parms instanceof PDFDict ? numberOf(parms, "Predictor", 1) : 1;
  if (predictor >= 10) {
    const d = parms as PDFDict;
    if (numberOf(d, "Colors", 1) !== ch || numberOf(d, "Columns", 1) !== w || numberOf(d, "BitsPerComponent", 8) !== 8) return null;
    px = unfilter(px, w * ch, ch, h);
  } else if (predictor !== 1) return null;
  if (!px || px.length < w * h * ch) return null;

  const img = new ImageData(w, h);
  for (let i = 0, j = 0; i < w * h; i++, j += ch) {
    img.data[i * 4] = px[j];
    img.data[i * 4 + 1] = px[ch === 3 ? j + 1 : j];
    img.data[i * 4 + 2] = px[ch === 3 ? j + 2 : j];
    img.data[i * 4 + 3] = 255;
  }
  const c = makeCanvas(w, h);
  ctxOf(c).putImageData(img, 0, 0);
  return c;
}

async function recompressImage(s: PDFRawStream, ctx: PDFContext, maxSide: number, quality: number): Promise<PDFRawStream | null> {
  const d = s.dict;
  // Маски и нестандартная раскладка цвета зависят от точных значений пикселей
  if (d.has(N("ImageMask")) || d.has(N("Decode")) || d.lookup(N("Mask")) instanceof PDFArray) return null;
  const smask = d.lookup(N("SMask"));
  if (smask instanceof PDFStream && smask.dict.has(N("Matte"))) return null;
  const w = numberOf(d, "Width");
  const h = numberOf(d, "Height");
  const cs = d.lookup(N("ColorSpace"));
  const ch = channels(cs, ctx);
  if (!ch || w * h < 4096) return null;

  let c = await decodeImage(s, w, h, ch);
  if (!c) return null;
  const k = Math.min(1, maxSide / Math.max(c.width, c.height));
  if (k < 1) c = resizeCanvas(c, c.width * k, c.height * k);
  const jpg = await encode(c, "image/jpeg", quality);
  if (jpg.size > s.getContentsSize() * 0.9) return null; // выигрыш не стоит потери качества

  const dict = d.clone(ctx);
  dict.set(N("Filter"), N("DCTDecode"));
  dict.delete(N("DecodeParms"));
  dict.set(N("Width"), PDFNumber.of(c.width));
  dict.set(N("Height"), PDFNumber.of(c.height));
  dict.set(N("BitsPerComponent"), PDFNumber.of(8));
  if (ch === 1) dict.set(N("ColorSpace"), N("DeviceRGB")); // canvas всегда пишет три канала
  return PDFRawStream.of(dict, new Uint8Array(await jpg.arrayBuffer()));
}

/** Все объекты, до которых можно дойти от корня документа. */
function reachable(ctx: PDFContext): Set<PDFRef> {
  const seen = new Set<PDFRef>();
  const { Root, Info } = ctx.trailerInfo;
  const stack: (PDFObject | undefined)[] = [Root, Info];
  while (stack.length) {
    const o = stack.pop();
    if (o instanceof PDFRef) {
      if (!seen.has(o)) { seen.add(o); stack.push(ctx.lookup(o)); }
    } else if (o instanceof PDFDict) stack.push(...o.values());
    else if (o instanceof PDFArray) stack.push(...o.asArray());
    else if (o instanceof PDFStream) stack.push(o.dict);
  }
  return seen;
}

async function deflate(data: Uint8Array): Promise<Uint8Array> {
  const stream = new Blob([data as BlobPart]).stream().pipeThrough(new CompressionStream("deflate"));
  return new Uint8Array(await new Response(stream).arrayBuffer());
}

/** Картинки страницы, включая вложенные в формы и аннотации. */
function pageImages(page: PDFPage, ctx: PDFContext): Map<PDFRef, PDFRawStream> {
  const found = new Map<PDFRef, PDFRawStream>();
  const seen = new Set<PDFObject>();
  const stack: (PDFObject | undefined)[] = [page.node.Resources(), page.node.get(N("Annots"))];
  const back = new Set(["Parent", "P", "Dest", "A", "Popup", "IRT"].map(N)); // ведут на другие страницы
  while (stack.length) {
    const o = stack.pop();
    if (!o || seen.has(o)) continue;
    seen.add(o);
    if (o instanceof PDFRef) {
      const target = ctx.lookup(o);
      if (target instanceof PDFRawStream && target.dict.lookup(N("Subtype")) === N("Image")) found.set(o, target);
      else stack.push(target);
    } else if (o instanceof PDFArray) stack.push(...o.asArray());
    else {
      const dict = o instanceof PDFStream ? o.dict : o;
      if (dict instanceof PDFDict) for (const [k, v] of dict.entries()) if (!back.has(k)) stack.push(v);
    }
  }
  return found;
}

const A3 = 1200; // длинная сторона в пунктах, с запасом
const A4_INCHES = 11.7;

/** Длинная сторона страницы в пикселях при заданной чёткости. */
function targetSide(page: PDFPage, images: Iterable<PDFRawStream>, dpi: number): number {
  const w = page.getWidth(), h = page.getHeight();
  const long = Math.max(w, h);
  let inches = long / 72;
  if (long > A3) {
    // Многие программы кладут снимок «пиксель = пункт», и лист A4 выходит размером с плакат.
    // Для таких страниц считаем настоящий размер по числу пикселей: сканируют обычно от 200 dpi.
    const ratio = long / Math.min(w, h);
    let px = 0;
    for (const s of images) {
      const iw = numberOf(s.dict, "Width"), ih = numberOf(s.dict, "Height");
      const side = Math.max(iw, ih);
      if (side >= 1000 && Math.abs(side / Math.min(iw, ih) / ratio - 1) < 0.03) px = Math.max(px, side);
    }
    if (px) inches = Math.min(inches, Math.max(A4_INCHES, px / 200));
  }
  return inches * dpi;
}

type Pdfjs = Awaited<ReturnType<typeof openPdfjs>>;

async function renderPage(src: Pdfjs, n: number, scale: number, quality: number) {
  const page = await src.doc.getPage(n);
  const full = page.getViewport({ scale: 1 });
  const k = Math.min(scale / page.userUnit, 10000 / Math.max(full.width, full.height), Math.sqrt(60e6 / (full.width * full.height)));
  const viewport = page.getViewport({ scale: k });
  const canvas = makeCanvas(viewport.width, viewport.height);
  // Режим print рисует без requestAnimationFrame: сжатие не замирает, если уйти на другую вкладку
  await page.render({ canvas, viewport, intent: "print" }).promise;
  page.cleanup();
  const jpg = new Uint8Array(await (await encode(canvas, "image/jpeg", quality)).arrayBuffer());
  canvas.width = canvas.height = 0; // сразу отдаём память
  return { jpg, width: full.width, height: full.height };
}

function copyInfo(from: PDFDocument, to: PDFDocument) {
  try {
    const title = from.getTitle(), author = from.getAuthor(), subject = from.getSubject(), keywords = from.getKeywords();
    if (title) to.setTitle(title);
    if (author) to.setAuthor(author);
    if (subject) to.setSubject(subject);
    if (keywords) to.setKeywords([keywords]);
  } catch (e) {
    console.warn("Document info skipped", e);
  }
}

export async function compressPdf(file: Blob, s: Settings, onPage: (page: number, total: number) => void = () => {}): Promise<Blob> {
  const doc = await openPdf(file);
  const ctx = doc.context;
  const { dpi, quality, raster } = PDF_LEVELS[s.pdfLevel];
  const pages = doc.getPages();

  for (const p of pages) p.node.delete(N("Thumb"));
  if (s.pdfStrip) {
    doc.catalog.delete(N("Metadata"));
    ctx.trailerInfo.Info = undefined;
  }

  const alive = reachable(ctx);
  const masks = new Set<PDFObject>();
  for (const [ref, o] of ctx.enumerateIndirectObjects()) {
    if (!alive.has(ref)) { ctx.delete(ref); continue; }
    if (o instanceof PDFStream) {
      for (const key of ["SMask", "Mask"]) {
        const m = o.dict.get(N(key));
        if (m instanceof PDFRef) masks.add(m);
      }
    }
  }

  const done = new Set<PDFRef>();
  const shrink = async (ref: PDFRef, image: PDFRawStream, maxSide: number) => {
    if (done.has(ref) || masks.has(ref)) return;
    done.add(ref);
    try {
      const next = await recompressImage(image, ctx, maxSide, quality);
      if (next) ctx.assign(ref, next);
    } catch (e) {
      console.warn("PDF image left as is", e); // одна необычная картинка не должна срывать весь файл
    }
  };

  let src: Pdfjs | null = null;
  let flat: PDFDocument | null = null;
  const dropFlat = () => { src?.close(); src = null; flat = null; };
  if (raster) {
    try {
      src = await openPdfjs(file);
      flat = src.doc.numPages === pages.length ? await PDFDocument.create({ updateMetadata: false }) : null;
    } catch (e) {
      console.warn("Pages cannot be drawn, compressing images only", e);
    }
  }

  let flatSize = 0;
  let largest = A4_INCHES * dpi;
  try {
    for (let i = 0; i < pages.length; i++) {
      onPage(i + 1, pages.length);
      await nextFrame();
      const images = pageImages(pages[i], ctx);
      const side = targetSide(pages[i], images.values(), dpi);
      largest = Math.max(largest, side);
      for (const [ref, image] of images) await shrink(ref, image, side);
      if (!src || !flat) continue;
      try {
        const long = Math.max(pages[i].getWidth(), pages[i].getHeight());
        const { jpg, width, height } = await renderPage(src, i + 1, side / long, quality);
        flat.addPage([width, height]).drawImage(await flat.embedJpg(jpg), { x: 0, y: 0, width, height });
        flatSize += jpg.length;
        if (flatSize > file.size) dropFlat(); // картинки уже тяжелее исходника, дальше рисовать незачем
      } catch (e) {
        console.warn("Page cannot be drawn, compressing images only", e);
        dropFlat();
      }
    }
    const info = flat;
    if (info && !s.pdfStrip) copyInfo(doc, info);
  } finally {
    (src as Pdfjs | null)?.close();
  }

  for (const [ref, o] of ctx.enumerateIndirectObjects()) {
    if (!(o instanceof PDFRawStream)) continue;
    if (o.dict.lookup(N("Subtype")) === N("Image")) {
      await shrink(ref, o, largest);
    } else if (!o.dict.has(N("Filter")) && o.dict.lookup(N("Type")) !== N("Metadata") && typeof CompressionStream !== "undefined") {
      const packed = await deflate(o.getContents());
      if (packed.length < o.getContentsSize()) {
        const dict = o.dict.clone(ctx);
        dict.set(N("Filter"), N("FlateDecode"));
        ctx.assign(ref, PDFRawStream.of(dict, packed));
      }
    }
  }

  let best = await doc.save({ useObjectStreams: true, addDefaultPage: false, updateFieldAppearances: false });
  const drawn = flat as PDFDocument | null;
  if (drawn) {
    const bytes = await drawn.save({ useObjectStreams: true, addDefaultPage: false });
    if (bytes.length < best.length) best = bytes;
  }
  return new Blob([best.length < file.size ? (best as BlobPart) : file], { type: "application/pdf" });
}
