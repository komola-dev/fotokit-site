"use client";

import { ArrowDownAZ, ArrowDownWideNarrow, ChevronLeft, ChevronRight, LoaderCircle, Plus, RotateCw, X } from "lucide-react";
import { useCallback, useEffect, useRef, useState } from "react";
import { formatSize } from "@/lib/format";
import { heicToJpeg, ImageError, loadImg, sniffType } from "@/lib/image/core";
import { processAll, type Failure, type Item, type Output } from "@/lib/image/process";
import { DEFAULTS, type Edit, type Settings } from "@/lib/settings";
import { acceptAttr, getTool, typeNames, type L, type ToolSlug } from "@/lib/tools";
import { AdBanner } from "../AdBanner";
import { BackButton } from "./BackButton";
import { OutputNote } from "./OutputNote";
import { useApp } from "../Providers";
import { useErrorText } from "./errors";
import { PdfThumb } from "./PdfThumb";
import { ResultView } from "./ResultView";
import { SettingsPanel, turn } from "./SettingsPanel";
import { Stage, STAGE_TOOLS } from "./Stage";
import { DropHint, ErrorBox, UploadScreen } from "./UploadScreen";

type Result = { outputs: Output[]; failures: Failure[] };
const DRAG_TYPE = "application/x-card";

export function ToolWorkspace({ slug, title, desc }: { slug: ToolSlug; title: L; desc: L }) {
  const { t, lang, takeHandoff } = useApp();
  const errorText = useErrorText();
  const tool = getTool(slug)!;
  const pdfTool = tool.accepts.includes("pdf");
  const [items, setItems] = useState<Item[]>([]);
  const [settings, setSettings] = useState<Settings>(DEFAULTS);
  const [edits, setEdits] = useState<Record<string, Edit>>({});
  const [activeId, setActiveId] = useState("");
  const [loading, setLoading] = useState(0);
  const [errors, setErrors] = useState<string[]>([]);
  const [progress, setProgress] = useState<number | null>(null);
  const [page, setPage] = useState<{ n: number; of: number } | null>(null);
  const [result, setResult] = useState<Result | null>(null);
  const [over, setOver] = useState(false);
  const [sort, setSort] = useState<{ key: "name" | "size"; dir: 1 | -1 } | null>(null);
  const input = useRef<HTMLInputElement>(null);
  const urls = useRef(new Set<string>());

  const set = useCallback((p: Partial<Settings>) => setSettings((s) => ({ ...s, ...p })), []);

  const addFiles = useCallback(async (files: File[]) => {
    if (!files.length) return;
    setErrors([]);
    setLoading((n) => n + files.length);
    for (const file of files) {
      try {
        const type = await sniffType(file);
        if (!type) throw new ImageError(pdfTool ? "pdf" : "decode");
        if (!tool.accepts.includes(type)) {
          setErrors((e) => [...e, `${file.name}: ${t("здесь поддерживаются только", "only these formats work here:")} ${typeNames(tool.accepts)}`]);
          continue;
        }
        if (type === "pdf") {
          const doc = await (await import("@/lib/image/compress-pdf")).openPdf(file);
          const id = crypto.randomUUID?.() ?? `${file.name}-${performance.now()}`;
          setItems((list) => [...list, { id, file, type, source: file, url: "", width: 0, height: 0, pages: doc.getPageCount() }]);
          continue;
        }
        const source = type === "heic" ? await heicToJpeg(file) : file;
        const url = URL.createObjectURL(source);
        urls.current.add(url);
        const img = await loadImg(url);
        const item: Item = { id: crypto.randomUUID?.() ?? url, file, type, source, url, width: img.naturalWidth, height: img.naturalHeight };
        setItems((list) => [...list, item]);
      } catch (e) {
        setErrors((list) => [...list, `${file.name}: ${errorText(e instanceof ImageError ? e.code : "decode")}`]);
      } finally {
        setLoading((n) => n - 1);
      }
    }
  }, [tool, pdfTool, t, errorText]);

  // Файлы, переданные из другого инструмента кнопкой «Продолжить»
  useEffect(() => { void addFiles(takeHandoff(slug)); }, [addFiles, takeHandoff, slug]);

  useEffect(() => {
    const paste = (e: ClipboardEvent) => {
      const files = [...(e.clipboardData?.files ?? [])];
      if (files.length && !result) void addFiles(files);
    };
    window.addEventListener("paste", paste);
    return () => window.removeEventListener("paste", paste);
  }, [addFiles, result]);

  useEffect(() => {
    const set = urls.current;
    return () => { set.forEach((u) => URL.revokeObjectURL(u)); set.clear(); };
  }, []);

  // Размер задаётся для конкретной картинки: у новой снова показываем её собственные пиксели.
  const empty = !items.length;
  useEffect(() => {
    if (!empty) return;
    const { resizeMode, resizeW, resizeH, resizeBy, resizeLock, resizeFit, resizePercent, noEnlarge } = DEFAULTS;
    set({ resizeMode, resizeW, resizeH, resizeBy, resizeLock, resizeFit, resizePercent, noEnlarge });
  }, [empty, set]);

  const active = items.find((i) => i.id === activeId) ?? items[0];
  const editItems = useCallback(
    (id: string, fn: (e: Edit, item: Item) => Partial<Edit>) =>
      setEdits((all) => {
        const next = { ...all };
        for (const i of items) if (id === "all" || i.id === id) next[i.id] = { ...next[i.id], ...fn(next[i.id] ?? {}, i) };
        return next;
      }),
    [items],
  );

  const remove = (item: Item) => {
    URL.revokeObjectURL(item.url);
    urls.current.delete(item.url);
    setItems((l) => l.filter((x) => x.id !== item.id));
  };
  const clear = () => {
    items.forEach((i) => URL.revokeObjectURL(i.url));
    urls.current.clear();
    setItems([]);
    setEdits({});
    setErrors([]);
    setResult(null);
  };
  const sortBy = (key: "name" | "size") => {
    const dir = sort?.key === key && sort.dir === 1 ? -1 : 1;
    setSort({ key, dir });
    setItems((l) => [...l].sort((a, b) => dir * (key === "name" ? a.file.name.localeCompare(b.file.name, lang, { numeric: true }) : a.file.size - b.file.size)));
  };
  const reorder = (from: string, to: string) =>
    setItems((l) => {
      const a = l.findIndex((x) => x.id === from);
      const b = l.findIndex((x) => x.id === to);
      if (a < 0 || b < 0 || a === b) return l;
      const next = [...l];
      next.splice(b, 0, ...next.splice(a, 1));
      return next;
    });

  // Подсказка вместо запуска, когда обрабатывать ещё нечего
  const blocker =
    slug === "merge-pdf" && items.length === 1 ? t("Добавьте ещё хотя бы один PDF.", "Add at least one more PDF.")
    : slug === "meme-generator" && !settings.memeTop.trim() && !settings.memeBottom.trim() ? t("Введите текст сверху или снизу.", "Enter top or bottom text.")
    : slug === "watermark-image" && settings.wmKind === "text" && !settings.wmText.trim() ? t("Введите текст водяного знака.", "Enter the watermark text.")
    : slug === "watermark-image" && settings.wmKind === "logo" && !settings.wmLogo ? t("Выберите файл логотипа.", "Choose a logo file.")
    : slug === "blur-image" && !items.some((i) => edits[i.id]?.regions?.length) ? t("Выделите хотя бы одну область на картинке.", "Select at least one area on the picture.")
    : "";

  const run = async () => {
    setProgress(0);
    setErrors([]);
    try {
      const r = await processAll(slug, items, settings, edits, (n) => { setProgress(n); setPage(null); }, (n, of) => setPage({ n, of }));
      if (r.outputs.length) {
        setResult(r);
        window.scrollTo({ top: 0 });
      } else {
        setErrors(r.failures.map((f) => `${f.name}: ${errorText(f.code)}`));
      }
    } catch (e) {
      console.error(e);
      setErrors([errorText("encode")]);
    } finally {
      setProgress(null);
      setPage(null);
    }
  };

  if (result) return <ResultView slug={slug} {...result} onBack={() => setResult(null)} onDelete={clear} />;

  const dropProps = {
    onDragOver: (e: React.DragEvent) => {
      e.preventDefault();
      if (e.dataTransfer.types.includes("Files")) setOver(true);
    },
    onDragLeave: (e: React.DragEvent) => !e.currentTarget.contains(e.relatedTarget as Node) && setOver(false),
    onDrop: (e: React.DragEvent) => {
      e.preventDefault();
      setOver(false);
      void addFiles([...e.dataTransfer.files]);
    },
  };
  const fileInput = (
    <input
      ref={input}
      type="file"
      multiple
      hidden
      data-file-input
      accept={acceptAttr(tool.accepts)}
      onChange={(e) => { void addFiles([...(e.target.files ?? [])]); e.target.value = ""; }}
    />
  );
  const errorBox = <ErrorBox errors={errors} onClose={() => setErrors([])} />;
  const dropHint = over && <DropHint />;

  if (!active) {
    return <UploadScreen tool={tool} title={title} desc={desc} loading={loading > 0} onFiles={(f) => void addFiles(f)} errors={errors} onCloseErrors={() => setErrors([])} />;
  }

  const stage = STAGE_TOOLS.includes(slug);
  const many = items.length > 1;
  const cardWidth = !many ? "w-full max-w-[600px]" : stage ? "w-44 sm:w-52" : items.length <= 4 ? "w-full max-w-[300px]" : "w-full max-w-[240px]";
  const arrow = "grid size-10 place-items-center rounded-lg border border-line hover:border-brand hover:text-brand disabled:opacity-40";
  const icon = "grid size-11 place-items-center rounded-full bg-white shadow-md ring-1 ring-line hover:text-brand aria-pressed:text-brand";

  return (
    <div className="flex flex-1 flex-col lg:h-[calc(100dvh-4rem-1px)] lg:flex-none lg:flex-row">
      <section {...dropProps} aria-label={t("Файлы", "Files")} className="relative min-w-0 flex-1 bg-surface">
        <div className="h-full overflow-y-auto p-4 sm:p-6">
          <BackButton onClick={clear} disabled={progress !== null || loading > 0} className="mb-4" />
          <AdBanner position="top-horizontal" className="mb-6" />
          {errorBox}
          <div className="flex gap-4">
            <div className="min-w-0 flex-1">
              {stage && (
                <Stage
                  key={active.id}
                  slug={slug}
                  item={active}
                  settings={settings}
                  edit={edits[active.id] ?? {}}
                  onEdit={(e) => editItems(active.id, () => e)}
                />
              )}
              <ul className={`flex flex-wrap justify-center gap-4 ${stage ? "mt-5" : ""}`}>
                {items.map((item, i) => {
                  const e = edits[item.id] ?? {};
                  const current = item.id === active.id;
                  return (
                    <li
                      key={item.id}
                      data-card
                      draggable
                      onDragStart={(ev) => ev.dataTransfer.setData(DRAG_TYPE, item.id)}
                      onDrop={(ev) => {
                        const from = ev.dataTransfer.getData(DRAG_TYPE);
                        if (from) { ev.preventDefault(); ev.stopPropagation(); setSort(null); reorder(from, item.id); }
                      }}
                      className={`relative rounded-xl border bg-white p-3 ${cardWidth} ${current && many ? "border-brand ring-2 ring-brand" : "border-line"}`}
                    >
                      {stage && !many ? null : item.type === "pdf" ? <PdfThumb item={item} /> : (
                      <button
                        type="button"
                        tabIndex={many ? 0 : -1}
                        aria-label={many ? `${t("Выбрать", "Select")} ${item.file.name}` : item.file.name}
                        aria-pressed={many ? current : undefined}
                        onClick={() => setActiveId(item.id)}
                        className={`checker grid grid-cols-[minmax(0,1fr)] grid-rows-[minmax(0,1fr)] w-full place-items-center overflow-hidden rounded-lg ${!many && slug !== "rotate-image" ? "aspect-[4/3]" : "aspect-square"} ${stage ? "" : "cursor-grab"}`}
                      >
                        {/* eslint-disable-next-line @next/next/no-img-element */}
                        <img
                          src={item.url}
                          alt=""
                          draggable={false}
                          className="size-full object-contain transition-transform"
                          style={slug === "rotate-image" ? { transform: `rotate(${e.angle ?? 0}deg) scale(${e.flipH ? -1 : 1}, ${e.flipV ? -1 : 1})` } : undefined}
                        />
                      </button>
                      )}
                      <div data-file-info className={many ? "" : "text-center"}>
                        <p className={`${stage && !many ? "" : "mt-3"} font-semibold ${many ? "truncate" : "break-words"}`} title={item.file.name}>{item.file.name}</p>
                        <p className="mt-0.5 text-sm tabular-nums text-muted">
                          {item.pages ? `${item.pages} ${t("стр.", "p.")}` : `${item.width} × ${item.height} px`} • {formatSize(item.file.size, lang)}
                        </p>
                      </div>
                      {tool.ordered && many && (
                        <div className="mt-2 flex items-center justify-between">
                          <button type="button" disabled={!i} onClick={() => { setSort(null); reorder(item.id, items[i - 1].id); }} aria-label={`${t("Раньше", "Move earlier")}: ${item.file.name}`} className={arrow}><ChevronLeft size={20} /></button>
                          <span className="font-semibold tabular-nums">{i + 1}</span>
                          <button type="button" disabled={i === items.length - 1} onClick={() => { setSort(null); reorder(item.id, items[i + 1].id); }} aria-label={`${t("Позже", "Move later")}: ${item.file.name}`} className={arrow}><ChevronRight size={20} /></button>
                        </div>
                      )}
                      <button onClick={() => remove(item)} aria-label={`${t("Удалить", "Remove")} ${item.file.name}`} className="absolute -right-2 -top-2 grid size-8 place-items-center rounded-full bg-white shadow-md ring-1 ring-line hover:text-[#c62a56]">
                        <X size={16} />
                      </button>
                      {slug === "rotate-image" && (
                        <button onClick={() => editItems(item.id, turn(90))} aria-label={`${t("Повернуть", "Rotate")} ${item.file.name}`} className="absolute -left-2 -top-2 grid size-8 place-items-center rounded-full bg-white shadow-md ring-1 ring-line hover:text-brand">
                          <RotateCw size={16} />
                        </button>
                      )}
                    </li>
                  );
                })}
              </ul>
              {loading > 0 && (
                <p role="status" className="mt-4 flex items-center justify-center gap-2 text-muted"><LoaderCircle size={18} className="animate-spin" />{t("Открываем файлы…", "Opening files…")}</p>
              )}
            </div>
            <div className="sticky top-0 flex shrink-0 flex-col items-center gap-3 self-start">
              <button onClick={() => input.current?.click()} aria-label={t("Добавить файлы", "Add files")} title={t("Добавить файлы", "Add files")} className="relative grid size-14 place-items-center rounded-full bg-brand text-white shadow-lg hover:bg-brand-dark">
                <Plus size={28} />
                <span className="absolute -left-1 -top-1 grid h-6 min-w-6 place-items-center rounded-full bg-ink px-1.5 text-xs font-semibold tabular-nums">{items.length}</span>
              </button>
              <button onClick={() => sortBy("name")} aria-pressed={sort?.key === "name"} aria-label={t("Сортировать по имени", "Sort by name")} title={t("Сортировать по имени", "Sort by name")} className={icon}><ArrowDownAZ size={20} /></button>
              <button onClick={() => sortBy("size")} aria-pressed={sort?.key === "size"} aria-label={t("Сортировать по размеру", "Sort by size")} title={t("Сортировать по размеру", "Sort by size")} className={icon}><ArrowDownWideNarrow size={20} /></button>
            </div>
          </div>
        </div>
        {dropHint}
      </section>

      <aside className="flex w-full shrink-0 flex-col border-line bg-white max-lg:border-t lg:w-[360px] lg:border-l">
        <h1 className="border-b border-line px-6 py-5 text-center text-2xl font-bold">{t(title)}</h1>
        <div className="flex-1 space-y-6 px-6 py-6 lg:overflow-y-auto">
          <SettingsPanel slug={slug} items={items} active={active} settings={settings} set={set} edits={edits} editItems={editItems} />
        </div>
        <div className="sticky bottom-0 border-t border-line bg-white p-4">
          <OutputNote slug={slug} items={items} active={active} settings={settings} edits={edits} paused={!!blocker || loading > 0 || progress !== null} />
          {progress !== null && page && (
            <div className="mb-3 h-2 overflow-hidden rounded-full bg-line" role="progressbar" aria-label={t("Сжатие PDF", "Compressing the PDF")} aria-valuemin={0} aria-valuemax={page.of} aria-valuenow={page.n}>
              <div className="h-full rounded-full bg-brand transition-[width]" style={{ width: `${(page.n / page.of) * 100}%` }} />
            </div>
          )}
          {blocker && <p className="mb-2 text-center text-sm text-muted">{blocker}</p>}
          <button
            data-run
            onClick={run}
            disabled={progress !== null || loading > 0 || !!blocker}
            className="flex min-h-16 w-full items-center justify-center gap-2 rounded-xl bg-brand px-4 text-lg font-semibold leading-tight text-white hover:bg-brand-dark disabled:bg-[#d5d9e6] disabled:text-[#5a6178]"
          >
            {progress !== null && page ? (
              <span className="flex items-center gap-2 tabular-nums" data-page-progress>
                <LoaderCircle className="shrink-0 animate-spin" size={22} />
                <span>
                  {t(`Сжатие страницы ${page.n} из ${page.of}...`, `Compressing page ${page.n} of ${page.of}...`)}
                  {items.length > 1 && <span className="block text-sm font-medium">{t(`Файл ${progress + 1} из ${items.length}`, `File ${progress + 1} of ${items.length}`)}</span>}
                </span>
              </span>
            ) : progress !== null ? (
              <><LoaderCircle className="animate-spin" size={22} />{slug === "remove-background" && settings.bgMethod === "ai" ? t("Удаляем фон с помощью ИИ...", "Removing the background with AI...") : t("Обработка", "Processing")} {Math.min(progress + 1, items.length)}/{items.length}</>
            ) : (
              t(items.length > 1 ? tool.action.many : tool.action.one)
            )}
          </button>
        </div>
      </aside>
      {fileInput}
    </div>
  );
}
