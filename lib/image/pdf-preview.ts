import type { PDFWorker } from "pdfjs-dist";

const BASE = "/vendor/pdfjs/";
let worker: PDFWorker | null = null; // один воркер на все открытые файлы

async function load() {
  // legacy-сборка работает и в не самых новых браузерах
  const pdfjs = await import("pdfjs-dist/legacy/build/pdf.mjs");
  pdfjs.GlobalWorkerOptions.workerSrc = `${BASE}pdf.worker.min.mjs`;
  worker ??= new pdfjs.PDFWorker();
  return { pdfjs, worker };
}

export interface PdfPreview {
  pages: number;
  /** Рисует страницу (с 1) в новый canvas, вписывая её в квадрат side × side. */
  render(page: number, side: number): Promise<HTMLCanvasElement>;
  close(): void;
}

export async function openPdfjs(file: Blob) {
  const { pdfjs, worker } = await load();
  const task = pdfjs.getDocument({
    data: new Uint8Array(await file.arrayBuffer()),
    worker,
    cMapUrl: `${BASE}cmaps/`,
    standardFontDataUrl: `${BASE}standard_fonts/`,
    wasmUrl: `${BASE}wasm/`,
    iccUrl: `${BASE}iccs/`,
  });
  const doc = await task.promise;
  return { doc, pdfjs, close: () => void task.destroy() };
}

export async function openPreview(file: Blob): Promise<PdfPreview> {
  const { doc, close } = await openPdfjs(file);
  return {
    pages: doc.numPages,
    async render(number, side) {
      const page = await doc.getPage(number);
      const full = page.getViewport({ scale: 1 });
      const viewport = page.getViewport({ scale: side / Math.max(full.width, full.height) });
      const canvas = document.createElement("canvas");
      canvas.width = Math.max(1, Math.round(viewport.width));
      canvas.height = Math.max(1, Math.round(viewport.height));
      await page.render({ canvas, viewport }).promise;
      page.cleanup();
      return canvas;
    },
    close,
  };
}
