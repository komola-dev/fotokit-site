"use client";

import type { SheetFormat } from "@/lib/pdf/pages";
import { useApp } from "../Providers";
import { Field, Segmented } from "../ui";

/** Размер результата. Картинки считаются по первым страницам, поэтому для длинных документов он приблизительный. */
export function sheetSize(files: File[], format: SheetFormat, pages: number) {
  const bytes = files.reduce((n, f) => n + f.size, 0);
  return format === "pdf" || files.length >= pages ? { bytes, approx: false } : { bytes: (bytes / files.length) * pages, approx: true };
}

export function SheetFormatField({ value, onChange }: { value: SheetFormat; onChange: (f: SheetFormat) => void }) {
  const { t } = useApp();
  return (
    <Field
      label={t("Формат сохранения", "Save as")}
      hint={value === "pdf" ? undefined : t("Каждая страница станет картинкой, 200 dpi. Несколько страниц скачаются ZIP-архивом.", "Every page becomes a 200 dpi picture. Several pages download as a ZIP.")}
    >
      <Segmented value={value} onChange={onChange} options={[{ value: "pdf", label: "PDF" }, { value: "png", label: "PNG" }, { value: "jpeg", label: "JPG" }]} />
    </Field>
  );
}
