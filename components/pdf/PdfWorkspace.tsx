"use client";

import { ChevronLeft, ChevronRight, Copy, FileText, LoaderCircle, PencilLine, RotateCw, Trash2 } from "lucide-react";
import type { PDFDocument } from "pdf-lib";
import { useCallback, useEffect, useRef, useState } from "react";
import { formatSize } from "@/lib/format";
import { ImageError, sniffType } from "@/lib/image/core";
import { openPreview, type PdfPreview } from "@/lib/image/pdf-preview";
import type { Output } from "@/lib/image/process";
import { formatRanges, parseRanges, PDF_DEFAULTS, type PageRef, type PdfOptions, type Placement, type SheetFormat, type Signature } from "@/lib/pdf/pages";
import type { PdfJob } from "@/lib/pdf/ops";
import type { Layer } from "@/lib/layers";
import { getTool, type L, type ToolSlug } from "@/lib/tools";
import { AdBanner } from "../AdBanner";
import { LayerBoard } from "../layers/LayerBoard";
import { LayerPanel } from "../layers/LayerPanel";
import { useHistory, useLayers } from "../layers/useLayers";
import { useApp } from "../Providers";
import { BackButton } from "../tool/BackButton";
import { useErrorText } from "../tool/errors";
import { FormatLine } from "../tool/OutputNote";
import { ResultView } from "../tool/ResultView";
import { DropHint, ErrorBox, UploadScreen } from "../tool/UploadScreen";
import { PanelButton, Segmented } from "../ui";
import { PageStage, PageThumb } from "./PageView";
import { PdfSettings } from "./PdfSettings";
import { SheetFormatField, sheetSize } from "./SheetFormat";
import { SignaturePad } from "./SignaturePad";
import { SignLayer } from "./SignLayer";

interface Doc { file: File; preview: PdfPreview; source: PDFDocument; count: number }
/** Здесь на страницы можно добавлять текст, фигуры и таблицы, а результат сохранять и картинками. */
const EDITABLE: ToolSlug[] = ["sign-pdf", "watermark-pdf", "page-numbers", "organize-pdf"];
const DRAG = "application/x-page";
let uid = 0;
const allPages = (count: number): PageRef[] => Array.from({ length: count }, (_, index) => ({ key: `p${uid++}`, index, rotate: 0 }));

/** Инструменты, которые работают со страницами одного документа. */
export function PdfWorkspace({ slug, title, desc }: { slug: ToolSlug; title: L; desc: L }) {
  const { t, lang, takeHandoff } = useApp();
  const errorText = useErrorText();
  const tool = getTool(slug)!;
  const [doc, setDoc] = useState<Doc | null>(null);
  const [pages, setPages] = useState<PageRef[]>([]);
  const [options, setOptions] = useState<PdfOptions>(PDF_DEFAULTS);
  const [signature, setSignature] = useState<Signature | null>(null);
  const [signs, setSigns] = useState<Placement[]>([]);
  const [page, setPage] = useState(0);
  const [loading, setLoading] = useState(false);
  const [busy, setBusy] = useState(false);
  const [errors, setErrors] = useState<string[]>([]);
  const [outputs, setOutputs] = useState<Output[] | null>(null);
  const [size, setSize] = useState<{ bytes: number; approx: boolean } | null | undefined>(undefined);
  const [layers, setLayers] = useState<Layer[]>([]);
  const [tab, setTab] = useState<"main" | "layers">("main");
  const [format, setFormat] = useState<SheetFormat>("pdf");
  const [points, setPoints] = useState(595);
  const [over, setOver] = useState(false);
  const opened = useRef<PdfPreview | null>(null);
  const alive = useRef(true);

  const set = useCallback((p: Partial<PdfOptions>) => setOptions((o) => ({ ...o, ...p })), []);

  const clear = useCallback(() => {
    opened.current?.close();
    opened.current = null;
    setDoc(null);
    setPages([]);
    setSigns([]);
    setLayers([]);
    setTab("main");
    setPage(0);
    setErrors([]);
    setOutputs(null);
    set({ ranges: "", numFrom: 1, splitEvery: 1 });
  }, [set]);

  const open = useCallback(async (files: File[]) => {
    const file = files[0];
    if (!file) return;
    setLoading(true);
    setErrors([]);
    try {
      if ((await sniffType(file)) !== "pdf") throw new ImageError("pdf");
      const source = await (await import("@/lib/pdf/ops")).openForPreview(file);
      const preview = await openPreview(file).catch(() => { throw new ImageError("pdf"); });
      if (!alive.current) return preview.close();
      clear();
      opened.current = preview;
      setDoc({ file, preview, source, count: preview.pages });
      setPages(allPages(preview.pages));
      if (files.length > 1) setErrors([t(`Этот инструмент работает с одним документом. Открыт ${file.name}.`, `This tool works with one document. Opened ${file.name}.`)]);
    } catch (e) {
      setErrors([`${file.name}: ${errorText(e instanceof ImageError ? e.code : "pdf")}`]);
    } finally {
      setLoading(false);
    }
  }, [clear, errorText, t]);

  useEffect(() => { void open(takeHandoff(slug)); }, [open, takeHandoff, slug]);
  useEffect(() => {
    alive.current = true;
    return () => { alive.current = false; opened.current?.close(); };
  }, []);

  const count = doc?.count ?? 0;
  const editable = EDITABLE.includes(slug);
  const editing = editable && tab === "layers";
  const current = Math.min(page, Math.max(0, pages.length - 1));
  const sheet = pages[current];
  const ctl = useLayers(layers, sheet?.key ?? "", useHistory(layers, setLayers, doc?.file.name ?? ""), false);
  const used = layers.filter((l) => pages.some((p) => p.key === l.page)); // страницу со слоями могли убрать
  const index = sheet?.index ?? 0;
  useEffect(() => {
    if (!doc) return;
    let live = true;
    void import("@/lib/pdf/ops").then((m) => live && setPoints(m.sheetWidth(doc.source, index)));
    return () => { live = false; };
  }, [doc, index]);
  const parsed = doc ? parseRanges(options.ranges, count) : [];
  const picked = new Set(parsed?.flat() ?? []);
  const usesRanges = slug === "remove-pages" || slug === "watermark-pdf" || (slug === "split-pdf" && options.splitMode === "ranges");
  const blocker =
    usesRanges && !parsed ? t(`Проверьте номера: в документе страниц ${count}.`, `Check the numbers: the document has ${count} pages.`)
    : slug === "split-pdf" && options.splitMode === "ranges" && !picked.size ? t("Выберите страницы.", "Choose pages.")
    : slug === "remove-pages" && !picked.size ? t("Отметьте страницы, которые нужно удалить.", "Mark the pages to remove.")
    : slug === "remove-pages" && picked.size === count ? t("Нельзя удалить все страницы.", "You cannot remove every page.")
    : slug === "organize-pdf" && !pages.length ? t("Не осталось ни одной страницы.", "There are no pages left.")
    : slug === "rotate-pdf" && !pages.some((p) => p.rotate % 360) ? t("Поверните хотя бы одну страницу.", "Rotate at least one page.")
    : slug === "watermark-pdf" && !options.wmText.trim() && !used.length ? t("Введите текст водяного знака или добавьте объект на лист.", "Enter the watermark text or add an object to the sheet.")
    : slug === "sign-pdf" && !signs.length && !used.length ? t("Поставьте подпись или добавьте текст на страницу.", "Place a signature or add text to a page.")
    : "";

  // Размер результата: та же обработка в фоне, когда настройки перестали меняться
  useEffect(() => {
    setSize(undefined);
    if (!doc || blocker || outputs || busy) return;
    if (doc.file.size > 15e6) return setSize(null);
    let live = true;
    const id = setTimeout(async () => {
      const job: PdfJob = { slug, file: doc.file, pages, options, signs, layers, format, limit: 3, lang };
      const list = await import("@/lib/pdf/ops").then((m) => m.runPdf(job)).catch(() => null);
      if (live) setSize(list && sheetSize(list, format, pages.length));
    }, 700);
    return () => { live = false; clearTimeout(id); };
  }, [doc, slug, pages, options, signs, layers, format, lang, blocker, outputs, busy]);

  const run = async () => {
    if (!doc) return;
    setBusy(true);
    setErrors([]);
    try {
      const { runPdf } = await import("@/lib/pdf/ops");
      await new Promise((r) => setTimeout(r, 30)); // даём кнопке показать, что работа началась
      const files = await runPdf({ slug, file: doc.file, pages, options, signs, layers, format, lang });
      setOutputs(files.map((file) => ({ file, originalSize: doc.file.size })));
      window.scrollTo({ top: 0 });
    } catch (e) {
      console.error(e);
      setErrors([errorText(e instanceof ImageError ? e.code : "pdf")]);
    } finally {
      setBusy(false);
    }
  };

  const draw = useCallback(async (n: number) => {
    if (!doc) throw new Error("closed");
    if (slug === "sign-pdf" || slug === "organize-pdf") return doc.preview.render(index + 1, 1400);
    const { previewPage } = await import("@/lib/pdf/ops");
    const one = await openPreview(await previewPage(doc.source, n, slug, options, lang));
    try {
      return await one.render(1, 1400);
    } finally {
      one.close();
    }
  }, [doc, slug, options, lang, index]);

  if (outputs) return <ResultView slug={slug} outputs={outputs} failures={[]} onBack={() => setOutputs(null)} onDelete={clear} />;
  if (!doc) return <UploadScreen tool={tool} title={title} desc={desc} single loading={loading} onFiles={(f) => void open(f)} errors={errors} onCloseErrors={() => setErrors([])} />;

  const move = (from: string, to: number) =>
    setPages((l) => {
      const a = l.findIndex((p) => p.key === from);
      if (a < 0 || to < 0 || to >= l.length || a === to) return l;
      const next = [...l];
      next.splice(to, 0, ...next.splice(a, 1));
      return next;
    });
  const togglePage = (i: number) => {
    const next = new Set(picked);
    if (!next.delete(i)) next.add(i);
    set({ ranges: formatRanges(next) });
  };
  /** Копия страницы получает и копии её надписей. */
  const copyPage = (p: PageRef) => {
    const key = `p${uid++}`;
    setPages((l) => l.flatMap((x) => (x.key === p.key ? [x, { ...x, key }] : [x])));
    setLayers((l) => [...l, ...l.filter((x) => x.page === p.key).map((x) => ({ ...x, id: `${x.id}-${key}`, page: key }))]);
  };
  const place = () => {
    if (!signature) return;
    const w = Math.min(0.32, 0.12 * signature.ratio);
    setSigns((l) => [...l, { id: `s${uid++}`, page: current, x: 0.6 - w / 2, y: 0.72, w, sig: signature }]);
  };

  const staged = editing || slug === "page-numbers" || slug === "watermark-pdf" || slug === "sign-pdf";
  const selectable = slug === "remove-pages" || (slug === "split-pdf" && options.splitMode === "ranges");
  const organize = slug === "organize-pdf";
  const small = "grid size-10 place-items-center rounded-lg hover:bg-surface hover:text-brand disabled:opacity-35";
  const named = "flex min-h-10 items-center justify-center gap-1.5 rounded-lg border border-line px-1 text-[13px] font-medium hover:border-brand hover:text-brand";

  const caption = (p: PageRef, i: number) => {
    if (slug === "split-pdf" && options.splitMode === "every") return t(`Стр. ${p.index + 1} · файл ${Math.floor(i / options.splitEvery) + 1}`, `Page ${p.index + 1} · file ${Math.floor(i / options.splitEvery) + 1}`);
    return `${t("Страница", "Page")} ${p.index + 1}`;
  };

  return (
    <div className="flex flex-1 flex-col lg:h-[calc(100dvh-4rem-1px)] lg:flex-none lg:flex-row">
      <section
        aria-label={t("Документ", "Document")}
        onDragOver={(e) => { e.preventDefault(); if (e.dataTransfer.types.includes("Files")) setOver(true); }}
        onDragLeave={(e) => !e.currentTarget.contains(e.relatedTarget as Node) && setOver(false)}
        onDrop={(e) => { e.preventDefault(); setOver(false); if (e.dataTransfer.files.length) void open([...e.dataTransfer.files]); }}
        className="relative min-w-0 flex-1 bg-surface"
      >
        <div className="h-full overflow-y-auto p-4 sm:p-6">
          <div className="mb-4 flex flex-wrap items-center gap-x-4 gap-y-2">
            <BackButton onClick={clear} disabled={busy} />
            <p data-file-info className="flex min-w-0 items-center gap-2">
              <FileText size={20} className="shrink-0 text-[#c62a56]" />
              <span className="truncate font-semibold">{doc.file.name}</span>
              <span className="shrink-0 text-sm tabular-nums text-muted">{count} {t("стр.", "p.")} • {formatSize(doc.file.size, lang)}</span>
            </p>
          </div>
          <AdBanner position="top-horizontal" className="mb-6" />
          <ErrorBox errors={errors} onClose={() => setErrors([])} />
          {staged ? (
            <PageStage draw={draw} page={current} total={pages.length} onPage={setPage} label={doc.file.name}>
              {editable && <LayerBoard ctl={ctl} />}
              {slug === "sign-pdf" && <SignLayer signs={signs} page={current} onChange={setSigns} />}
            </PageStage>
          ) : (
            <ul className="grid grid-cols-[repeat(auto-fill,minmax(min(100%,180px),1fr))] gap-4 max-sm:grid-cols-2">
              {pages.map((p, i) => {
                const on = selectable && picked.has(p.index);
                const drop = slug === "remove-pages" && on;
                return (
                  <li
                    key={p.key}
                    data-page={p.index + 1}
                    draggable={organize}
                    onDragStart={(e) => e.dataTransfer.setData(DRAG, p.key)}
                    onDrop={(e) => {
                      const from = e.dataTransfer.getData(DRAG);
                      if (from) { e.preventDefault(); e.stopPropagation(); move(from, i); }
                    }}
                    className={`relative rounded-xl border bg-white p-3 ${drop ? "border-[#c62a56] ring-2 ring-[#c62a56]" : on ? "border-brand ring-2 ring-brand" : "border-line"} ${organize ? "cursor-grab" : ""}`}
                  >
                    {selectable || slug === "rotate-pdf" ? (
                      <button
                        type="button"
                        aria-pressed={selectable ? on : undefined}
                        aria-label={`${slug === "rotate-pdf" ? t("Повернуть страницу", "Rotate page") : slug === "remove-pages" ? t("Удалить страницу", "Remove page") : t("Выбрать страницу", "Select page")} ${p.index + 1}`}
                        onClick={() => (selectable ? togglePage(p.index) : setPages((l) => l.map((x) => (x.key === p.key ? { ...x, rotate: x.rotate + 90 } : x))))}
                        className={`relative block w-full ${drop ? "opacity-40" : ""}`}
                      >
                        <PageThumb preview={doc.preview} index={p.index} rotate={p.rotate} />
                        {slug === "rotate-pdf" && <span className="absolute right-0 top-0 grid size-9 place-items-center rounded-full bg-white shadow-md ring-1 ring-line"><RotateCw size={18} /></span>}
                      </button>
                    ) : (
                      <PageThumb preview={doc.preview} index={p.index} rotate={p.rotate} />
                    )}
                    {drop && <Trash2 size={40} className="pointer-events-none absolute left-1/2 top-[40%] -translate-x-1/2 -translate-y-1/2 text-[#c62a56]" />}
                    {organize ? (
                      <div className="mt-2 flex items-center justify-between">
                        <button type="button" className={small} disabled={!i} onClick={() => move(p.key, i - 1)} aria-label={t(`Раньше: место ${i + 1}`, `Move earlier: position ${i + 1}`)}><ChevronLeft size={20} /></button>
                        <p className="text-center text-sm font-medium tabular-nums">{caption(p, i)}</p>
                        <button type="button" className={small} disabled={i === pages.length - 1} onClick={() => move(p.key, i + 1)} aria-label={t(`Позже: место ${i + 1}`, `Move later: position ${i + 1}`)}><ChevronRight size={20} /></button>
                      </div>
                    ) : <p className="mt-2 text-center text-sm font-medium tabular-nums">{caption(p, i)}</p>}
                    {organize && (
                      <div className="mt-1.5 grid grid-cols-2 gap-1.5">
                        <button type="button" className={named} onClick={() => copyPage(p)} aria-label={t(`Копировать: место ${i + 1}`, `Copy: position ${i + 1}`)}><Copy size={15} />{t("Копия", "Copy")}</button>
                        <button type="button" className={named} onClick={() => setPages((l) => l.filter((x) => x.key !== p.key))} aria-label={t(`Убрать: место ${i + 1}`, `Drop: position ${i + 1}`)}><Trash2 size={15} />{t("Убрать", "Drop")}</button>
                        <button type="button" className={`${named} col-span-2`} onClick={() => { setPage(i); setTab("layers"); }} aria-label={t(`Править страницу: место ${i + 1}`, `Edit page: position ${i + 1}`)}>
                          <PencilLine size={15} />{layers.some((l) => l.page === p.key) ? t("Есть правки", "Edited") : t("Текст, таблица", "Text, table")}
                        </button>
                      </div>
                    )}
                  </li>
                );
              })}
            </ul>
          )}
        </div>
        {over && <DropHint />}
      </section>

      <aside className="flex w-full shrink-0 flex-col border-line bg-white max-lg:border-t lg:w-[360px] lg:border-l">
        <h1 className="border-b border-line px-6 py-5 text-center text-2xl font-bold">{t(title)}</h1>
        <div className="panel-scroll">
        <div className="flex-1 space-y-6 px-6 py-6">
          {editable && (
            <Segmented value={tab} onChange={setTab} options={[
              { value: "main", label: slug === "sign-pdf" ? t("Подпись", "Signature") : slug === "watermark-pdf" ? t("Водяной знак", "Watermark") : slug === "page-numbers" ? t("Номера", "Numbers") : t("Страницы", "Pages") },
              { value: "layers", label: t("Текст и таблицы", "Text and tables") },
            ]} />
          )}
          {editing ? (
            <LayerPanel ctl={ctl} unit={{ width: points, name: t("пт", "pt") }} />
          ) : slug === "sign-pdf" ? (
            <>
              <SignaturePad onChange={setSignature} />
              <PanelButton disabled={!signature} onClick={place}>{t(`Поставить на страницу ${current + 1}`, `Place on page ${current + 1}`)}</PanelButton>
              <p className="text-sm leading-snug text-muted">
                {t(
                  "Подпись можно двигать, а за синий уголок — менять размер. Это изображение подписи, а не электронная подпись с сертификатом.",
                  "Drag the signature to move it and use the blue corner to resize. This is an image of a signature, not a certificate-based digital signature.",
                )}
              </p>
            </>
          ) : (
            <PdfSettings slug={slug} count={count} pages={pages} setPages={setPages} reset={() => setPages(allPages(count))} options={options} set={set} />
          )}
        </div>
        {editable && <div className="panel-format px-6 py-4"><SheetFormatField value={format} onChange={setFormat} /></div>}
        </div>
        <div className="sticky bottom-0 border-t border-line bg-white p-4">
          <div className="mb-3 text-center text-sm">
            <FormatLine
              mimes={[format === "pdf" ? "application/pdf" : `image/${format}`]}
              size={size ? `${size.approx ? "≈ " : ""}${formatSize(size.bytes, lang)}` : size === null || blocker ? t("узнаете после обработки", "shown after processing") : t("считаем…", "calculating…")}
            />
          </div>
          {blocker && <p className="mb-2 text-center text-sm text-muted">{blocker}</p>}
          <button
            data-run
            onClick={run}
            disabled={busy || loading || !!blocker}
            className="flex min-h-16 w-full items-center justify-center gap-2 rounded-xl bg-brand px-4 text-lg font-semibold leading-tight text-white hover:bg-brand-dark disabled:bg-[#d5d9e6] disabled:text-[#5a6178]"
          >
            {busy && <LoaderCircle className="animate-spin" size={22} />}
            {busy ? t("Обработка", "Processing") : t(tool.action.one)}
          </button>
        </div>
      </aside>
    </div>
  );
}
