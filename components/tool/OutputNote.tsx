"use client";

import { useEffect, useState } from "react";
import { formatNames, formatSize } from "@/lib/format";
import { estimate, outputMime, type Item } from "@/lib/image/process";
import type { Edit, Settings } from "@/lib/settings";
import { typeNames, type ToolSlug } from "@/lib/tools";
import { useApp } from "../Providers";

/** «Итоговый формат: PNG • Размер: 245 КБ». */
export function FormatLine({ mimes, size }: { mimes: string[]; size: string }) {
  const { t } = useApp();
  return (
    <p data-output className="font-semibold tabular-nums">
      {t("Итоговый формат", "Output format")}: {formatNames(mimes)} • {t("Размер", "Size")}: {size}
    </p>
  );
}

let queue: Promise<unknown> = Promise.resolve(); // расчёты идут по одному, чтобы не перегружать устройство

/** Строка над кнопкой действия. Размер считается настоящей обработкой, когда настройки перестали меняться. */
export function OutputNote({ slug, items, active, settings, edits, paused }: {
  slug: ToolSlug; items: Item[]; active: Item; settings: Settings; edits: Record<string, Edit>; paused: boolean;
}) {
  const { t, lang } = useApp();
  const [file, setFile] = useState<File | null | undefined>(undefined); // undefined — ещё считаем
  useEffect(() => {
    setFile(undefined);
    if (paused) return;
    let live = true;
    const id = setTimeout(() => {
      queue = queue.then(async () => {
        if (!live) return;
        const f = await estimate(slug, items, active, settings, edits).catch(() => null);
        if (live) setFile(f);
      });
    }, 600);
    return () => { live = false; clearTimeout(id); };
  }, [slug, items, active, settings, edits, paused]);

  const many = items.length > 1;
  const single = file && many && file.name.replace(/\.[^.]+$/, "") === active.file.name.replace(/\.[^.]+$/, "");
  const after = t("узнаете после обработки", "shown after processing");
  return (
    <div className="mb-3 text-center text-sm leading-relaxed">
      <p className="truncate text-muted" title={active.file.name}>
        {many && `${active.file.name}: `}{t("исходный", "source")} {typeNames([active.type])} • {formatSize(active.file.size, lang)}
      </p>
      <FormatLine
        mimes={file && !many ? [file.type] : items.map((i) => outputMime(slug, i, settings))}
        size={file ? formatSize(file.size, lang) : file === null || paused ? after : t("считаем…", "calculating…")}
      />
      {single && <p className="text-muted">{t("Размер указан для выбранного файла.", "Size is for the selected file.")}</p>}
    </div>
  );
}
