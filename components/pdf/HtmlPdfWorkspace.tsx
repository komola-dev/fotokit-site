"use client";

import { LoaderCircle } from "lucide-react";
import { useCallback, useEffect, useState } from "react";
import { formatSize } from "@/lib/format";
import { ImageError } from "@/lib/image/core";
import { openPreview, type PdfPreview } from "@/lib/image/pdf-preview";
import type { PageSetup, TextStyle } from "@/lib/pdf/create";
import { getTool } from "@/lib/tools";
import { AdBanner } from "../AdBanner";
import { useApp } from "../Providers";
import { BackButton } from "../tool/BackButton";
import { useErrorText } from "../tool/errors";
import { FormatLine } from "../tool/OutputNote";
import { ResultView } from "../tool/ResultView";
import { ColorField, Field, Segmented, Slider } from "../ui";
import { PageStage } from "./PageView";

const SAMPLE = `<style>
  body { font-family: Arial, sans-serif; color: #1b2138; line-height: 1.5; }
  h1 { color: #1f5eff; }
  td, th { border: 1px solid #c3c8d8; padding: 8px 14px; }
  table { border-collapse: collapse; }
</style>
<h1>Счёт № 1</h1>
<p>Измените этот код, и документ обновится.</p>
<table>
  <tr><th>Услуга</th><th>Цена</th></tr>
  <tr><td>Дизайн логотипа</td><td>5 000</td></tr>
</table>`;

interface Built { file: File; preview: PdfPreview }

export function HtmlPdfWorkspace() {
  const { t, lang } = useApp();
  const errorText = useErrorText();
  const tool = getTool("html-to-pdf")!;
  const [mode, setMode] = useState<"text" | "html">("text");
  const [text, setText] = useState("");
  const [html, setHtml] = useState(SAMPLE);
  const [setup, setSetup] = useState<PageSetup>({ size: "a4", landscape: false, margin: 50 });
  const [style, setStyle] = useState<TextStyle>({ size: 12, align: "left", color: "#1b2138" });
  const [built, setBuilt] = useState<Built | null>(null);
  const [page, setPage] = useState(0);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const [done, setDone] = useState<File | null>(null);
  const value = mode === "html" ? html : text;

  // Превью — это уже готовый PDF: показываем ровно то, что скачается
  useEffect(() => {
    if (!value.trim()) {
      setBuilt(null);
      setBusy(false);
      setError("");
      return;
    }
    let live = true;
    setBusy(true);
    const id = setTimeout(async () => {
      try {
        const make = await import("@/lib/pdf/create");
        const file = mode === "html" ? await make.htmlToPdf(html, setup) : await make.textToPdf(text, style, setup);
        const preview = await openPreview(file);
        if (!live) return preview.close();
        setBuilt({ file, preview });
        setError("");
      } catch (e) {
        console.warn(e);
        if (live) setError(errorText(e instanceof ImageError ? e.code : "html"));
      } finally {
        if (live) setBusy(false);
      }
    }, 450);
    return () => { live = false; clearTimeout(id); };
  }, [value, mode, html, text, setup, style, errorText]);
  useEffect(() => () => built?.preview.close(), [built]);

  const total = built?.preview.pages ?? 1;
  const current = Math.min(page, total - 1);
  const draw = useCallback((n: number) => built!.preview.render(n + 1, 1400), [built]);

  if (done) {
    return (
      <ResultView
        slug="html-to-pdf"
        outputs={[{ file: done, originalSize: 0 }]}
        failures={[]}
        onBack={() => setDone(null)}
        onDelete={() => { setDone(null); setText(""); setHtml(""); }}
      />
    );
  }

  return (
    <div className="flex flex-1 flex-col lg:h-[calc(100dvh-4rem-1px)] lg:flex-none lg:flex-row">
      <section className="min-w-0 flex-1 overflow-y-auto bg-surface p-4 sm:p-6">
        <BackButton className="mb-4" />
        <AdBanner position="top-horizontal" className="mb-6" />
        <div className="mx-auto max-w-4xl">
          <label className="block font-semibold">
            {mode === "html" ? t("HTML-код", "HTML code") : t("Текст", "Text")}
            <textarea
              data-source
              value={value}
              rows={10}
              spellCheck={mode === "text"}
              placeholder={mode === "text" ? t("Вставьте или введите текст, из которого нужно сделать PDF", "Paste or type the text to turn into a PDF") : ""}
              onChange={(e) => (mode === "html" ? setHtml : setText)(e.target.value)}
              className={`mt-2 w-full resize-y rounded-xl border border-line bg-white p-4 font-normal leading-relaxed placeholder:text-[#7b8197] ${mode === "html" ? "font-mono text-sm" : "text-base"}`}
            />
          </label>
          {error && <p role="alert" className="mt-3 rounded-lg border border-[#f0b4c3] bg-[#fdeef2] p-3 text-sm">{error}</p>}
          {built && (
            <>
              <h2 className="mb-3 mt-6 font-semibold">{t("Как получится", "Preview")}</h2>
              <PageStage draw={draw} page={current} total={total} onPage={setPage} label="PDF" />
            </>
          )}
        </div>
      </section>

      <aside className="flex w-full shrink-0 flex-col border-line bg-white max-lg:border-t lg:w-[360px] lg:border-l">
        <h1 className="border-b border-line px-6 py-5 text-center text-2xl font-bold">{t(tool.title)}</h1>
        <div className="flex-1 space-y-6 px-6 py-6 lg:overflow-y-auto">
          <Segmented value={mode} onChange={(m) => { setMode(m); setPage(0); }} options={[{ value: "text", label: t("Текст", "Text") }, { value: "html", label: "HTML" }]} />
          <Field label={t("Размер страницы", "Page size")}>
            <Segmented value={setup.size} onChange={(size) => setSetup({ ...setup, size })} options={[{ value: "a4", label: "A4" }, { value: "letter", label: "Letter" }]} />
          </Field>
          <Field label={t("Ориентация", "Orientation")}>
            <Segmented value={setup.landscape} onChange={(landscape) => setSetup({ ...setup, landscape })} options={[{ value: false, label: t("Книжная", "Portrait") }, { value: true, label: t("Альбомная", "Landscape") }]} />
          </Field>
          <Field label={t("Поля", "Margins")}>
            <Segmented value={setup.margin} onChange={(margin) => setSetup({ ...setup, margin })} options={[{ value: 0, label: t("Нет", "None") }, { value: 25, label: t("Узкие", "Small") }, { value: 50, label: t("Обычные", "Normal") }]} />
          </Field>
          {mode === "text" ? (
            <>
              <Slider label={t("Размер текста", "Text size")} value={style.size} min={8} max={48} unit={t(" пт", " pt")} onChange={(size) => setStyle({ ...style, size })} />
              <Field label={t("Выравнивание", "Alignment")}>
                <Segmented value={style.align} onChange={(align) => setStyle({ ...style, align })} options={[{ value: "left", label: t("Слева", "Left") }, { value: "center", label: t("По центру", "Center") }, { value: "right", label: t("Справа", "Right") }]} />
              </Field>
              <ColorField label={t("Цвет текста", "Text color")} value={style.color} onChange={(color) => setStyle({ ...style, color })} />
            </>
          ) : (
            <p className="text-sm leading-snug text-muted">
              {t(
                "Страницы сохраняются как изображения, поэтому вёрстка точная, но текст в PDF нельзя выделить. Скрипты и файлы из интернета не загружаются. До 100 страниц.",
                "Pages are saved as images: the layout is exact, but text in the PDF cannot be selected. Scripts and files from the internet are not loaded. Up to 100 pages.",
              )}
            </p>
          )}
        </div>
        <div className="sticky bottom-0 border-t border-line bg-white p-4">
          <div className="mb-3 text-center text-sm">
            <FormatLine mimes={["application/pdf"]} size={busy ? t("считаем…", "calculating…") : built ? formatSize(built.file.size, lang) : "—"} />
          </div>
          <button
            data-run
            disabled={busy || !built || !!error}
            onClick={() => { setDone(built!.file); window.scrollTo({ top: 0 }); }}
            className="flex min-h-16 w-full items-center justify-center gap-2 rounded-xl bg-brand px-4 text-lg font-semibold text-white hover:bg-brand-dark disabled:bg-[#d5d9e6] disabled:text-[#5a6178]"
          >
            {busy && <LoaderCircle className="animate-spin" size={22} />}
            {t(tool.action.one)}
          </button>
        </div>
      </aside>
    </div>
  );
}
