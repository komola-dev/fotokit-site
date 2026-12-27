"use client";

import { ArrowDownAZ, ArrowDownWideNarrow, ArrowDownZA, ArrowUpNarrowWide, Plus } from "lucide-react";
import { useApp } from "../Providers";

export type Sort = "az" | "za" | "small" | "large";

/** Кнопки над файлами: добавить ещё и отсортировать. Сортировка нужна, только когда файлов два и больше. */
export function FileBar({ count, sort, onAdd, onSort, disabled }: { count: number; sort: Sort | null; onAdd: () => void; onSort: (s: Sort) => void; disabled: boolean }) {
  const { t } = useApp();
  const options = [
    ["az", ArrowDownAZ, t("По имени А–Я", "Name A–Z")],
    ["za", ArrowDownZA, t("По имени Я–А", "Name Z–A")],
    ["small", ArrowUpNarrowWide, t("Сначала лёгкие", "Lightest first")],
    ["large", ArrowDownWideNarrow, t("Сначала тяжёлые", "Heaviest first")],
  ] as const;
  return (
    <>
      <button type="button" data-add-files onClick={onAdd} disabled={disabled} className="inline-flex min-h-11 items-center gap-2 rounded-lg bg-brand px-4 py-2 text-base font-semibold text-white shadow-sm hover:bg-brand-dark disabled:opacity-60">
        <Plus size={20} aria-hidden />{t("Добавить ещё файлы", "Add more files")}
      </button>
      {count > 1 && (
        <div role="group" aria-label={t("Сортировка файлов", "Sort files")} className="flex flex-wrap items-center gap-2" data-sort>
          <span className="text-sm text-muted">{t(`Файлов: ${count}. Порядок:`, `${count} files. Order:`)}</span>
          {options.map(([value, Icon, name]) => (
            <button key={value} type="button" disabled={disabled} aria-pressed={sort === value} onClick={() => onSort(value)} className="inline-flex min-h-11 items-center gap-1.5 rounded-lg border border-line bg-white px-3 text-sm font-medium hover:border-brand hover:text-brand-dark disabled:opacity-60 aria-pressed:border-brand aria-pressed:bg-brand-tint aria-pressed:text-brand-dark">
              <Icon size={18} aria-hidden />{name}
            </button>
          ))}
        </div>
      )}
    </>
  );
}
