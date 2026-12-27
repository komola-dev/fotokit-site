"use client";

import { ChevronLeft, ChevronRight, LoaderCircle } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import type { PdfPreview } from "@/lib/image/pdf-preview";
import { useApp } from "../Providers";

/** Миниатюра страницы. Рисуется, когда попадает на экран, и дальше просто переставляется. */
export function PageThumb({ preview, index, rotate }: { preview: PdfPreview; index: number; rotate: number }) {
  const { t } = useApp();
  const ref = useRef<HTMLCanvasElement>(null);
  const [drawn, setDrawn] = useState(false);
  useEffect(() => {
    const el = ref.current!;
    let live = true;
    const io = new IntersectionObserver(([e]) => {
      if (!e.isIntersecting) return;
      io.disconnect();
      preview.render(index + 1, 420).then(
        (c) => {
          if (!live) return;
          el.width = c.width;
          el.height = c.height;
          el.getContext("2d")!.drawImage(c, 0, 0);
          setDrawn(true);
        },
        (e) => live && console.warn("PDF thumbnail failed", e),
      );
    }, { rootMargin: "300px" });
    io.observe(el);
    return () => { live = false; io.disconnect(); };
  }, [preview, index]);
  return (
    <span className="grid aspect-square w-full grid-cols-[minmax(0,1fr)] grid-rows-[minmax(0,1fr)] place-items-center overflow-hidden">
      <canvas
        ref={ref}
        data-drawn={drawn}
        role="img"
        aria-label={`${t("Страница", "Page")} ${index + 1}`}
        style={{ transform: `rotate(${rotate}deg)` }}
        className={`max-h-full max-w-full bg-white shadow ring-1 ring-line transition-transform ${drawn ? "" : "opacity-30"}`}
      />
    </span>
  );
}

/** Крупная страница с перелистыванием. draw возвращает готовую картинку страницы; поверх неё можно класть children. */
export function PageStage({ draw, page, total, onPage, label, children }: {
  draw: (page: number) => Promise<HTMLCanvasElement>; page: number; total: number; onPage: (p: number) => void; label: string; children?: React.ReactNode;
}) {
  const { t } = useApp();
  const ref = useRef<HTMLCanvasElement>(null);
  const [busy, setBusy] = useState(true);
  useEffect(() => {
    let live = true;
    setBusy(true);
    const id = setTimeout(() => {
      draw(page).then(
        (c) => {
          const el = ref.current;
          if (!live || !el) return;
          el.width = c.width;
          el.height = c.height;
          el.style.width = `min(900px, ${((68 * c.width) / c.height).toFixed(3)}vh)`;
          el.getContext("2d")!.drawImage(c, 0, 0);
          setBusy(false);
        },
        (e) => { if (live) { console.warn("PDF page preview failed", e); setBusy(false); } },
      );
    }, 150);
    return () => { live = false; clearTimeout(id); };
  }, [draw, page]);
  const arrow = "grid size-11 place-items-center rounded-full bg-white shadow-md ring-1 ring-line hover:text-brand disabled:opacity-40";
  return (
    <div className="flex flex-col items-center gap-4" data-page-stage={busy ? "" : page + 1}>
      <div className="relative" data-page-box>
        <canvas ref={ref} role="img" aria-label={`${label}, ${t("страница", "page")} ${page + 1}`} className="block h-auto max-w-full select-none bg-white shadow-md ring-1 ring-line" />
        {children}
        {busy && <LoaderCircle className="absolute right-3 top-3 animate-spin text-brand" size={26} />}
      </div>
      {total > 1 && (
        <div className="flex items-center gap-3">
          <button type="button" className={arrow} disabled={!page} onClick={() => onPage(page - 1)} aria-label={t("Предыдущая страница", "Previous page")}><ChevronLeft size={22} /></button>
          <span className="min-w-20 text-center font-semibold tabular-nums" aria-live="polite">{page + 1} / {total}</span>
          <button type="button" className={arrow} disabled={page === total - 1} onClick={() => onPage(page + 1)} aria-label={t("Следующая страница", "Next page")}><ChevronRight size={22} /></button>
        </div>
      )}
    </div>
  );
}
