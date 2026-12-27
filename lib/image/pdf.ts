import type { Settings } from "@/lib/settings";
import { encode, flatten, type Cv } from "./core";

const PAGES = { a4: [595.28, 841.89], letter: [612, 792] } as const;

export async function createPdf() {
  const { PDFDocument } = await import("pdf-lib");
  const doc = await PDFDocument.create();

  return {
    async addPage(c: Cv, s: Pick<Settings, "pdfMargin" | "pdfPage" | "pdfOrient">, quality = 0.95) {
      const jpg = await encode(flatten(c, "#ffffff"), "image/jpeg", quality);
      const image = await doc.embedJpg(await jpg.arrayBuffer());
      const m = s.pdfMargin;
      let pw: number, ph: number;
      if (s.pdfPage === "fit") {
        // 1 CSS-пиксель = 0,75 пункта; у PDF есть предел страницы 14400 пунктов
        const k = Math.min(0.75, (14400 - m * 2) / Math.max(c.width, c.height));
        pw = c.width * k + m * 2;
        ph = c.height * k + m * 2;
      } else {
        const [short, long] = PAGES[s.pdfPage];
        const wide = s.pdfOrient === "landscape" || (s.pdfOrient === "auto" && c.width > c.height);
        [pw, ph] = wide ? [long, short] : [short, long];
      }
      const k = Math.min((pw - m * 2) / c.width, (ph - m * 2) / c.height);
      const w = c.width * k;
      const h = c.height * k;
      doc.addPage([pw, ph]).drawImage(image, { x: (pw - w) / 2, y: (ph - h) / 2, width: w, height: h });
    },
    async toBlob() {
      return new Blob([(await doc.save()) as BlobPart], { type: "application/pdf" });
    },
  };
}
