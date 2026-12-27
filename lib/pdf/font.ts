import type { PDFDocument, PDFFont } from "pdf-lib";

/*
 * Встроенные шрифты PDF не знают кириллицы, поэтому в документ добавляется Liberation Sans (аналог Arial).
 * Файл уже лежит в public/vendor вместе с pdf.js.
 */
let bytes: Promise<ArrayBuffer> | null = null;
const load = () =>
  (bytes ??= fetch("/vendor/pdfjs/standard_fonts/LiberationSans-Regular.ttf")
    .then((r) => {
      if (!r.ok) throw new Error(`font: ${r.status}`);
      return r.arrayBuffer();
    })
    .catch((e) => {
      bytes = null;
      throw e;
    }));

export async function embedFont(doc: PDFDocument): Promise<PDFFont> {
  const fontkit = (await import("@pdf-lib/fontkit")).default;
  doc.registerFontkit(fontkit);
  return doc.embedFont(await load(), { subset: true });
}
