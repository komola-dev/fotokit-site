"use client";

import { FilePlus2, LoaderCircle } from "lucide-react";
import { useRef, useState } from "react";
import { acceptAttr, getTool, type L, type SectionId, type ToolSlug } from "@/lib/tools";
import { useApp } from "./Providers";
import { SectionSwitch } from "./SectionSwitch";

const ACTIONS: Record<SectionId, { tool: ToolSlug; label: L }[]> = {
  image: [
    { tool: "convert-to-png", label: { ru: "В PNG", en: "To PNG" } },
    { tool: "convert-to-jpg", label: { ru: "В JPG", en: "To JPG" } },
    { tool: "compress-image", label: { ru: "Сжать", en: "Compress" } },
    { tool: "remove-background", label: { ru: "Удалить фон", en: "Remove background" } },
    { tool: "images-to-pdf", label: { ru: "В PDF", en: "To PDF" } },
  ],
  pdf: [
    { tool: "merge-pdf", label: { ru: "Объединить", en: "Merge" } },
    { tool: "split-pdf", label: { ru: "Разделить", en: "Split" } },
    { tool: "compress-pdf", label: { ru: "Сжать", en: "Compress" } },
    { tool: "pdf-to-jpg", label: { ru: "В JPG", en: "To JPG" } },
    { tool: "sign-pdf", label: { ru: "Подписать", en: "Sign" } },
  ],
};

/** Файл другого типа не отвергаем, а открываем подходящим инструментом. */
function route(tool: ToolSlug, files: File[]): ToolSlug {
  const isPdf = (f: File) => f.type === "application/pdf" || /\.pdf$/i.test(f.name);
  const pdfTool = getTool(tool)!.accepts.includes("pdf");
  if (files.every(isPdf) && !pdfTool) return tool === "compress-image" ? "compress-pdf" : tool === "images-to-pdf" && files.length > 1 ? "merge-pdf" : "pdf-to-jpg";
  if (!files.some(isPdf) && pdfTool) return tool === "compress-pdf" ? "compress-image" : "images-to-pdf";
  return tool;
}

/** Главный блок: действие, затем файлы, и сразу открывается нужный инструмент с уже загруженными картинками. */
export function HomeHero({ section }: { section: SectionId }) {
  const { t, handoff } = useApp();
  const [tool, setTool] = useState<ToolSlug>(ACTIONS[section][0].tool);
  const [over, setOver] = useState(false);
  const [busy, setBusy] = useState(false);
  const input = useRef<HTMLInputElement>(null);

  const open = (files: File[]) => {
    if (!files.length) return;
    setBusy(true);
    handoff(route(tool, files), files);
  };

  return (
    <section
      data-hero
      onDragOver={(e) => { e.preventDefault(); setOver(true); }}
      onDragLeave={(e) => !e.currentTarget.contains(e.relatedTarget as Node) && setOver(false)}
      onDrop={(e) => { e.preventDefault(); setOver(false); open([...e.dataTransfer.files]); }}
      className={`flex min-h-[72dvh] flex-col items-center justify-center border-b border-line px-4 py-14 text-center transition-colors ${over ? "bg-brand-tint" : "bg-white"}`}
    >
      <h1 className="max-w-5xl text-4xl font-bold leading-[1.1] tracking-tight sm:text-6xl">
        {section === "pdf"
          ? t("Бесплатные PDF-инструменты онлайн", "Free online PDF tools")
          : t("Бесплатный онлайн-конвертер и редактор изображений и PDF", "Free online converter and editor for images and PDF")}
      </h1>
      <SectionSwitch current={section} large className="mt-9" />
      <div role="group" aria-label={t("Что сделать", "What to do")} className="mt-6 flex flex-wrap justify-center gap-2.5">
        {ACTIONS[section].map((a) => (
          <button
            key={a.tool}
            type="button"
            aria-pressed={tool === a.tool}
            onClick={() => setTool(a.tool)}
            className="rounded-full border-2 border-line bg-white px-5 py-2.5 text-lg font-semibold hover:border-brand aria-pressed:border-brand aria-pressed:bg-brand-tint aria-pressed:text-brand-dark"
          >
            {t(a.label)}
          </button>
        ))}
      </div>
      <button
        type="button"
        onClick={() => input.current?.click()}
        disabled={busy}
        className="mt-7 flex min-h-24 items-center gap-4 rounded-2xl bg-brand px-7 text-xl font-bold text-white shadow-[0_10px_30px_rgb(31_94_255/0.35)] hover:bg-brand-dark disabled:opacity-80 sm:px-16 sm:text-3xl"
      >
        {busy ? <LoaderCircle size={34} className="shrink-0 animate-spin" /> : <FilePlus2 size={34} className="shrink-0" />}
        {busy ? t("Открываем…", "Opening…") : t("Выбрать файлы", "Select files")}
      </button>
      <p className="mt-5 text-lg text-muted">{t("или перетащите файлы сюда", "or drop files here")}</p>
      <input
        ref={input}
        type="file"
        multiple
        hidden
        data-hero-input
        accept={acceptAttr([...getTool("images-to-pdf")!.accepts, "pdf"])}
        onChange={(e) => { open([...(e.target.files ?? [])]); e.target.value = ""; }}
      />
    </section>
  );
}
