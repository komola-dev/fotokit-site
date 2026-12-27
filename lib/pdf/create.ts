import { PDFDocument, rgb, type PDFFont } from "pdf-lib";
import { ctxOf, encode, type Cv } from "../image/core";
import { prepareHtml, textToHtml } from "../image/html";
import { embedFont } from "./font";

export interface PageSetup {
  size: "a4" | "letter";
  landscape: boolean;
  /** Поля в пунктах, 1 пункт = 1/72 дюйма. */
  margin: number;
}
export interface TextStyle { size: number; align: "left" | "center" | "right"; color: string }

const SIZES = { a4: [595.28, 841.89], letter: [612, 792] } as const;
const dims = (p: PageSetup): [number, number] => {
  const [short, long] = SIZES[p.size];
  return p.landscape ? [long, short] : [short, long];
};
const finish = async (doc: PDFDocument, name: string) =>
  new File([(await doc.save({ useObjectStreams: true })) as BlobPart], `${name}.pdf`, { type: "application/pdf" });

function wrap(line: string, width: number, measure: (s: string) => number): string[] {
  if (measure(line) <= width) return [line];
  const out: string[] = [];
  let cur = "";
  for (const word of line.split(/(?<=\s)/)) {
    if (measure(cur + word.trimEnd()) <= width) { cur += word; continue; }
    if (cur.trim()) { out.push(cur.trimEnd()); cur = ""; }
    if (measure(word.trimEnd()) <= width) { cur = word; continue; }
    // Слово длиннее строки, например ссылка: режем по символам
    for (const ch of word) {
      if (cur && measure(cur + ch) > width) { out.push(cur); cur = ""; }
      cur += ch;
    }
  }
  if (cur.trim()) out.push(cur.trimEnd());
  return out;
}

const measurer = (font: PDFFont, size: number) => {
  const widths = new Map<string, number>();
  return (s: string) => {
    let n = 0;
    for (const ch of s) {
      let w = widths.get(ch);
      if (w === undefined) widths.set(ch, (w = font.widthOfTextAtSize(ch, size)));
      n += w;
    }
    return n;
  };
};

/** Обычный текст становится настоящим текстом PDF: его можно выделять и искать. */
export async function textToPdf(raw: string, style: TextStyle, page: PageSetup): Promise<File> {
  const text = raw.replace(/\r\n?/g, "\n").replace(/\t/g, "    ").replace(/[\u200b\ufeff\ufe0f]/g, "");
  const doc = await PDFDocument.create();
  const font = await embedFont(doc);
  const known = new Set(font.getCharacterSet());
  if ([...text].some((c) => c !== "\n" && !known.has(c.codePointAt(0)!))) {
    // Эмодзи, иероглифы и другие символы, которых нет в шрифте, рисует браузер
    const px = style.size * (96 / 72);
    return htmlToPdf(textToHtml(text, { size: px, color: style.color, font: "Arial", align: style.align, padding: 0 }), page, "text");
  }
  const [w, h] = dims(page);
  const width = w - page.margin * 2;
  const measure = measurer(font, style.size);
  const step = style.size * 1.45;
  const c = style.color;
  const color = rgb(parseInt(c.slice(1, 3), 16) / 255, parseInt(c.slice(3, 5), 16) / 255, parseInt(c.slice(5, 7), 16) / 255);
  let sheet = doc.addPage([w, h]);
  let y = h - page.margin - style.size;
  for (const line of text.split("\n").flatMap((l) => wrap(l, width, measure))) {
    if (y < page.margin) {
      sheet = doc.addPage([w, h]);
      y = h - page.margin - style.size;
    }
    if (line.trim()) {
      const free = width - measure(line);
      const x = page.margin + (style.align === "right" ? free : style.align === "center" ? free / 2 : 0);
      sheet.drawText(line, { x, y, size: style.size, font, color });
    }
    y -= step;
  }
  return finish(doc, "text");
}

/** Ищет снизу строку без деталей, чтобы граница страницы не разрезала текст пополам. */
function cleanCut(c: Cv): number {
  const from = Math.floor(c.height * 0.8);
  const { data } = ctxOf(c).getImageData(0, from, c.width, c.height - from);
  for (let y = c.height - from - 1; y > 0; y--) {
    const row = y * c.width * 4;
    let same = true;
    for (let x = 4; x < c.width * 4 && same; x += 4) {
      same = Math.abs(data[row + x] - data[row]) + Math.abs(data[row + x + 1] - data[row + 1]) + Math.abs(data[row + x + 2] - data[row + 2]) < 12;
    }
    if (same) return from + y + 1;
  }
  return c.height;
}

const SCALE = 2;
export const HTML_MAX_PAGES = 100;

/** HTML рисует браузер, поэтому страницы получаются картинками с точной вёрсткой. */
export async function htmlToPdf(html: string, page: PageSetup, name = "page"): Promise<File> {
  const [w, h] = dims(page);
  const k = 96 / 72;
  const width = Math.floor((w - page.margin * 2) * k);
  const pageHeight = Math.floor((h - page.margin * 2) * k);
  const view = await prepareHtml(html, width);
  const doc = await PDFDocument.create();
  for (let y = 0; y < view.height && doc.getPageCount() < HTML_MAX_PAGES; ) {
    const rest = view.height - y;
    let c = await view.draw({ y, height: Math.min(rest, pageHeight), scale: SCALE, background: "#ffffff" });
    let used = Math.min(rest, pageHeight);
    if (rest > pageHeight) {
      used = Math.max(1, Math.floor(cleanCut(c) / SCALE));
      if (used < pageHeight) {
        const cut = document.createElement("canvas");
        cut.width = c.width;
        cut.height = used * SCALE;
        ctxOf(cut).drawImage(c, 0, 0);
        c = cut;
      }
    }
    const image = await doc.embedPng(await (await encode(c, "image/png")).arrayBuffer());
    const sheet = doc.addPage([w, h]);
    const ih = used / k;
    sheet.drawImage(image, { x: page.margin, y: h - page.margin - ih, width: width / k, height: ih });
    y += used;
  }
  return finish(doc, name);
}
