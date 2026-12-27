"use client";

import { getTool, type ToolSlug } from "@/lib/tools";
import { useApp } from "../Providers";
import { ToolIcon } from "../ToolIcon";

const NEXT_TOOLS: ToolSlug[] = [
  "compress-image", "resize-image", "crop-image", "rotate-image", "watermark-image", "convert-to-jpg", "photo-editor",
];
const PDF_NEXT: ToolSlug[] = ["compress-pdf", "merge-pdf", "organize-pdf", "page-numbers", "watermark-pdf", "sign-pdf", "pdf-to-jpg"];
/** Инструменты, которые принимают сразу несколько PDF. */
const PDF_NEXT_MANY: ToolSlug[] = ["merge-pdf", "compress-pdf", "pdf-to-jpg"];

/** Куда можно передать готовые файлы без повторной загрузки. */
export function nextTools(slug: ToolSlug, files: File[]): ToolSlug[] {
  if (files.length && files.every((f) => f.type === "application/pdf")) return (files.length > 1 ? PDF_NEXT_MANY : PDF_NEXT).filter((x) => x !== slug);
  const images = files.filter((f) => f.type.startsWith("image/"));
  return NEXT_TOOLS.filter((x) => {
    const accepts = getTool(x)!.accepts;
    return x !== slug && images.some((f) => accepts.includes(f.type.slice(6) as (typeof accepts)[number]));
  });
}

export function NextTools({ slug, files, className = "" }: { slug: ToolSlug; files: File[]; className?: string }) {
  const { t, handoff } = useApp();
  return (
    <div className={`grid gap-2 ${className}`}>
      {nextTools(slug, files).map((x) => (
        <button key={x} data-next={x} onClick={() => handoff(x, files.filter((f) => !f.type.startsWith("text/")))} className="flex items-center gap-3 rounded-lg border border-line p-2.5 text-left font-medium hover:border-brand">
          <ToolIcon slug={x} size={34} />{t(getTool(x)!.title)}
        </button>
      ))}
    </div>
  );
}
