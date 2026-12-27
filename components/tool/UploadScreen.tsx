"use client";

import { FilePlus2, ImagePlus, LoaderCircle, X } from "lucide-react";
import { useRef, useState } from "react";
import { acceptAttr, typeNames, type L, type Tool } from "@/lib/tools";
import { AdBanner } from "../AdBanner";
import { useApp } from "../Providers";
import { BackButton } from "./BackButton";

export function ErrorBox({ errors, onClose }: { errors: string[]; onClose: () => void }) {
  const { t } = useApp();
  if (!errors.length) return null;
  return (
    <div role="alert" className="relative mx-auto mb-5 w-full max-w-[728px] rounded-xl border border-[#f0b4c3] bg-[#fdeef2] p-4 pr-12 text-left text-sm">
      {errors.map((e, i) => <p key={i} className="break-words">{e}</p>)}
      <button onClick={onClose} aria-label={t("Закрыть", "Close")} className="absolute right-2 top-2 rounded-lg p-2"><X size={18} /></button>
    </div>
  );
}

export function DropHint() {
  const { t } = useApp();
  return (
    <div className="pointer-events-none absolute inset-3 z-20 grid place-items-center rounded-2xl border-4 border-dashed border-brand bg-brand-tint/90 text-2xl font-bold text-brand-dark">
      {t("Отпустите файлы здесь", "Drop files here")}
    </div>
  );
}

/** Первый экран любого инструмента: заголовок, большая кнопка и зона перетаскивания. */
export function UploadScreen({ tool, title, desc, loading, single, onFiles, errors, onCloseErrors }: {
  tool: Tool; title: L; desc: L; loading: boolean; single?: boolean; onFiles: (files: File[]) => void; errors: string[]; onCloseErrors: () => void;
}) {
  const { t } = useApp();
  const [over, setOver] = useState(false);
  const input = useRef<HTMLInputElement>(null);
  const pdf = tool.accepts.includes("pdf");
  return (
    <div
      onDragOver={(e) => { e.preventDefault(); if (e.dataTransfer.types.includes("Files")) setOver(true); }}
      onDragLeave={(e) => !e.currentTarget.contains(e.relatedTarget as Node) && setOver(false)}
      onDrop={(e) => { e.preventDefault(); setOver(false); onFiles([...e.dataTransfer.files]); }}
      className="relative flex min-h-[82dvh] flex-1 flex-col items-center bg-surface px-4 pb-12 pt-6 text-center"
    >
      <BackButton className="mb-4 self-start" />
      <AdBanner position="top-horizontal" />
      <div className="flex w-full flex-1 flex-col items-center justify-center py-12">
        <ErrorBox errors={errors} onClose={onCloseErrors} />
        <h1 className="text-4xl font-bold tracking-tight sm:text-5xl">{t(title)}</h1>
        <p className="mt-3 max-w-xl text-lg leading-relaxed text-muted">{t(desc)}</p>
        <button
          onClick={() => input.current?.click()}
          disabled={loading}
          className="mt-9 flex min-h-20 items-center gap-3 rounded-xl bg-brand px-10 text-xl font-semibold text-white shadow-[0_8px_24px_rgb(31_94_255/0.3)] hover:bg-brand-dark disabled:opacity-80 sm:px-14 sm:text-2xl"
        >
          {loading ? <LoaderCircle className="animate-spin" size={28} /> : pdf ? <FilePlus2 size={28} /> : <ImagePlus size={28} />}
          {loading ? t("Открываем…", "Opening…") : !pdf ? t("Выбрать изображения", "Select images") : single ? t("Выбрать PDF-файл", "Select PDF file") : t("Выбрать PDF-файлы", "Select PDF files")}
        </button>
        <p className="mt-4 text-muted">{single ? t("или перетащите файл сюда", "or drop a file here") : t("или перетащите файлы сюда", "or drop files here")}</p>
        <dl className="mt-4 grid grid-cols-[auto_minmax(0,1fr)] gap-x-2 gap-y-1 text-left">
          <dt className="font-semibold">{t("Загружаете:", "Upload:")}</dt>
          <dd className="text-muted">{typeNames(tool.accepts)}</dd>
          <dt className="font-semibold">{t("Скачиваете:", "Download:")}</dt>
          <dd className="text-muted">{tool.saves ? t(tool.saves) : t("в исходном формате", "in the original format")}</dd>
        </dl>
      </div>
      <input
        ref={input}
        type="file"
        multiple={!single}
        hidden
        data-file-input
        accept={acceptAttr(tool.accepts)}
        onChange={(e) => { onFiles([...(e.target.files ?? [])]); e.target.value = ""; }}
      />
      {over && <DropHint />}
    </div>
  );
}
