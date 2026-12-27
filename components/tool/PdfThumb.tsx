"use client";

import { ChevronLeft, ChevronRight, FileText } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { openPreview, type PdfPreview } from "@/lib/image/pdf-preview";
import type { Item } from "@/lib/image/process";
import { useApp } from "../Providers";

const SIDE = 1000; // с запасом для экранов высокой чёткости

/** Миниатюра страницы PDF с перелистыванием. Файл открывается, когда карточка попадает на экран. */
export function PdfThumb({ item }: { item: Item }) {
  const { t } = useApp();
  const box = useRef<HTMLDivElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);
  const [visible, setVisible] = useState(false);
  const [preview, setPreview] = useState<PdfPreview | null>(null);
  const [page, setPage] = useState(1);
  const [drawn, setDrawn] = useState(false);
  const total = item.pages ?? 1;

  useEffect(() => {
    const io = new IntersectionObserver(([e]) => e.isIntersecting && setVisible(true), { rootMargin: "200px" });
    io.observe(box.current!);
    return () => io.disconnect();
  }, []);

  useEffect(() => {
    if (!visible) return;
    let live = true;
    let opened: PdfPreview | null = null;
    openPreview(item.file).then(
      (p) => {
        if (!live) return p.close();
        opened = p;
        setPreview(p);
      },
      (e) => console.warn("PDF preview is unavailable", e), // останется значок, сжатию это не мешает
    );
    return () => {
      live = false;
      opened?.close();
      setPreview(null);
    };
  }, [visible, item.file]);

  useEffect(() => {
    if (!preview) return;
    let live = true;
    preview.render(page, SIDE).then(
      (out) => {
        const el = canvas.current;
        if (!live || !el) return;
        el.width = out.width;
        el.height = out.height;
        el.getContext("2d")!.drawImage(out, 0, 0);
        setDrawn(true);
      },
      (e) => {
        if (!live) return;
        console.warn("PDF page preview failed", e);
        setDrawn(false);
      },
    );
    return () => { live = false; };
  }, [preview, page]);

  const arrow =
    "grid size-8 place-items-center rounded-full bg-white shadow-md ring-1 ring-line hover:text-brand disabled:opacity-40 disabled:hover:text-ink";

  return (
    <div ref={box} data-pdf-thumb={drawn ? page : ""} className="relative grid grid-cols-[minmax(0,1fr)] grid-rows-[minmax(0,1fr)] aspect-square w-full cursor-grab place-items-center overflow-hidden rounded-lg bg-surface p-2">
      {!drawn && <FileText size={72} strokeWidth={1.25} className="text-[#c62a56]" aria-hidden />}
      <canvas
        ref={canvas}
        role="img"
        aria-label={`${item.file.name}, ${t("страница", "page")} ${page}`}
        className={`max-h-full max-w-full bg-white shadow ring-1 ring-line ${drawn ? "" : "hidden"}`}
      />
      {total > 1 && (
        <div className="absolute inset-x-1.5 bottom-1.5 flex items-center justify-between">
          <button type="button" className={arrow} disabled={page === 1} onClick={() => setPage(page - 1)} aria-label={t("Предыдущая страница", "Previous page")}>
            <ChevronLeft size={18} />
          </button>
          <span aria-live="polite" className="rounded-full bg-ink/85 px-2 py-0.5 text-xs font-medium tabular-nums text-white">{page} / {total}</span>
          <button type="button" className={arrow} disabled={page === total} onClick={() => setPage(page + 1)} aria-label={t("Следующая страница", "Next page")}>
            <ChevronRight size={18} />
          </button>
        </div>
      )}
    </div>
  );
}
