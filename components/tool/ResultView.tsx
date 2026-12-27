"use client";

import { ArrowLeft, Download, Trash2 } from "lucide-react";
import { useMemo, useState } from "react";
import { formatSize } from "@/lib/format";
import { downloadAll, saveBlob, type Failure, type Output } from "@/lib/image/process";
import { SITE_NAME } from "@/lib/site";
import { getTool, type ToolSlug } from "@/lib/tools";
import { AdBanner } from "../AdBanner";
import { BackButton } from "./BackButton";
import { FormatLine } from "./OutputNote";
import { useApp } from "../Providers";
import { ToolIcon } from "../ToolIcon";
import { useErrorText } from "./errors";

const NEXT_TOOLS: ToolSlug[] = [
  "compress-image", "resize-image", "crop-image", "rotate-image", "watermark-image", "convert-to-jpg", "photo-editor",
];

const PDF_NEXT: ToolSlug[] = ["compress-pdf", "merge-pdf", "organize-pdf", "page-numbers", "watermark-pdf", "sign-pdf", "pdf-to-jpg"];
/** Инструменты, которые принимают сразу несколько PDF. */
const PDF_NEXT_MANY: ToolSlug[] = ["merge-pdf", "compress-pdf", "pdf-to-jpg"];

export function ResultView({ slug, outputs, failures, onBack, onDelete }: {
  slug: ToolSlug; outputs: Output[]; failures: Failure[]; onBack: () => void; onDelete: () => void;
}) {
  const { t, lang, handoff } = useApp();
  const errorText = useErrorText();
  const [busy, setBusy] = useState(false);
  const files = useMemo(() => outputs.map((o) => o.file), [outputs]);
  const images = files.filter((f) => f.type.startsWith("image/"));
  const before = outputs.reduce((n, o) => n + o.originalSize, 0);
  const after = files.reduce((n, f) => n + f.size, 0);
  const saved = before ? Math.round((1 - after / before) * 100) : 0;
  const percent = Math.min(saved, 99) || "<1"; // файл не может исчезнуть целиком, поэтому 100% не пишем
  const isText = files.some((f) => f.type.startsWith("text/"));
  const isPdf = files.length > 0 && !images.length && !isText;
  const [all, setAll] = useState(false);

  const next = isPdf ? (files.length > 1 ? PDF_NEXT_MANY : PDF_NEXT).filter((x) => x !== slug) : NEXT_TOOLS.filter((x) => {
    const accepts = getTool(x)!.accepts;
    return x !== slug && images.length > 0 && images.some((f) => accepts.includes(f.type.slice(6) as (typeof accepts)[number]));
  });
  const round = "grid size-12 shrink-0 place-items-center rounded-full bg-white shadow-sm ring-1 ring-line hover:text-brand";

  return (
    <div className="relative flex min-h-[82dvh] flex-1 justify-center gap-6 bg-surface px-4 pb-10 pt-20" data-result>
      <BackButton onClick={onBack} className="absolute left-4 top-4 z-10 sm:left-6 sm:top-6" />
      <AdBanner position="side-vertical" className="!mx-0" />
      <div className="flex w-full max-w-[720px] flex-col items-center text-center">
        <h1 className="text-3xl font-bold" role="status">
          {isText ? t("Ваш текст готов!", "Your text is ready!") : isPdf
            ? files.length > 1 ? t("Ваши PDF готовы!", "Your PDFs are ready!") : t("Ваш PDF готов!", "Your PDF is ready!")
            : t("Ваши ИЗОБРАЖЕНИЯ были обработаны!", "Your IMAGES have been processed!")}
        </h1>
        <div className="mt-8 flex w-full items-center justify-center gap-3">
          <button onClick={onBack} aria-label={t("Назад к настройкам", "Back to settings")} title={t("Назад к настройкам", "Back to settings")} className={round}><ArrowLeft size={22} /></button>
          <button
            data-download
            disabled={busy}
            onClick={async () => {
              setBusy(true);
              try { await downloadAll(files, `${SITE_NAME.toLowerCase()}-${isText ? "text" : isPdf ? "pdf" : "images"}.zip`); } finally { setBusy(false); }
            }}
            className="flex min-h-[76px] min-w-0 items-center justify-center gap-3 rounded-xl bg-brand px-6 py-4 text-lg font-semibold leading-snug text-white shadow-[0_8px_24px_rgb(31_94_255/0.3)] hover:bg-brand-dark disabled:opacity-70 sm:px-10 sm:text-xl"
          >
            <Download size={28} className="shrink-0" />
            {isText ? t("Загрузить текст", "Download text") : isPdf ? t("Загрузить PDF", "Download PDF") : t("Загрузить преобразованные изображения", "Download converted images")}
          </button>
          <button onClick={onDelete} aria-label={t("Удалить файлы", "Delete files")} title={t("Удалить файлы", "Delete files")} className={round}><Trash2 size={20} /></button>
        </div>

        <div className="mt-5 text-lg"><FormatLine mimes={files.map((f) => f.type)} size={formatSize(after, lang)} /></div>
        <p className="mt-1 max-w-full break-words text-muted">
          {files.length > 1
            ? t(`Файлов: ${files.length}, скачаются одним ZIP-архивом`, `${files.length} files in one ZIP`)
            : files[0]?.name}
        </p>
        {slug === "compress-pdf" && (
          <p className="mt-2 text-lg font-semibold tabular-nums" data-saved>
            {after < before
              ? t(`Было: ${formatSize(before, lang)} → Стало: ${formatSize(after, lang)} (сжато на ${percent}%)`, `Before: ${formatSize(before, lang)} → After: ${formatSize(after, lang)} (${percent}% smaller)`)
              : t("PDF уже был хорошо сжат, оставили его без изменений.", "The PDF was already well compressed, so we left it unchanged.")}
          </p>
        )}
        {slug === "compress-image" && (
          <p className="mt-2 text-lg font-semibold" data-saved>
            {saved > 0
              ? t(`Стало легче на ${saved}%: ${formatSize(before, lang)} → ${formatSize(after, lang)}`, `${saved}% lighter: ${formatSize(before, lang)} → ${formatSize(after, lang)}`)
              : t("Файлы уже были хорошо сжаты, оставили их без изменений.", "The files were already well compressed, so we left them unchanged.")}
          </p>
        )}
        {files.length > 1 && (
          <div className="mt-6 w-full rounded-xl border border-line bg-white p-2 text-left" data-files>
            <ul className="max-h-80 overflow-y-auto">
              {(all ? files : files.slice(0, 5)).map((f, i) => (
                <li key={i}>
                  <button onClick={() => saveBlob(f, f.name)} className="flex w-full items-center gap-3 rounded-lg px-3 py-2.5 text-left hover:bg-surface hover:text-brand" title={t("Скачать этот файл", "Download this file")}>
                    <span className="min-w-0 flex-1 truncate font-medium">{f.name}</span>
                    <span className="shrink-0 text-sm tabular-nums text-muted">{formatSize(f.size, lang)}</span>
                    <Download size={18} className="shrink-0" aria-label={t("Скачать", "Download")} />
                  </button>
                </li>
              ))}
            </ul>
            {!all && files.length > 5 && <button onClick={() => setAll(true)} className="w-full rounded-lg py-2.5 font-medium text-brand hover:bg-surface">{t(`Показать все файлы: ${files.length}`, `Show all ${files.length} files`)}</button>}
          </div>
        )}
        {failures.length > 0 && (
          <div role="alert" className="mt-5 w-full rounded-xl border border-[#f0b4c3] bg-[#fdeef2] p-4 text-left text-sm">
            <p className="font-semibold">{t("Не удалось обработать:", "Could not process:")}</p>
            <ul className="mt-1 list-disc pl-5">
              {failures.map((f, i) => <li key={i} className="break-words">{f.name}: {errorText(f.code)}</li>)}
            </ul>
          </div>
        )}

        {next.length > 0 && (
          <section className="mt-10 w-full rounded-xl border border-line bg-white p-5 text-left">
            <h2 className="mb-3 text-lg font-semibold">{t("Продолжить...", "Continue to...")}</h2>
            <div className="grid gap-2 sm:grid-cols-2">
              {next.map((x) => (
                <button key={x} data-next={x} onClick={() => handoff(x, isPdf ? files : images)} className="flex items-center gap-3 rounded-lg border border-line p-2.5 text-left font-medium hover:border-brand">
                  <ToolIcon slug={x} size={34} />{t(getTool(x)!.title)}
                </button>
              ))}
            </div>
          </section>
        )}
        <AdBanner position="bottom" className="mt-10" />
      </div>
      <AdBanner position="side-vertical" className="!mx-0" />
    </div>
  );
}
