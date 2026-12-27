"use client";

import Link from "next/link";
import { SECTIONS, type SectionId } from "@/lib/tools";
import { useApp } from "./Providers";

/** Переключатель «Изображения / PDF». С onPick меняет раздел на месте, без него ведёт на страницу раздела. */
export function SectionSwitch({ current, onPick, large, className = "" }: {
  current: SectionId; onPick?: (s: SectionId) => void; large?: boolean; className?: string;
}) {
  const { t } = useApp();
  const item = (on: boolean) =>
    `rounded-full font-semibold transition-colors ${large ? "px-7 py-3 text-lg" : "px-4 py-1.5 text-sm"} ${on ? "bg-white text-brand-dark shadow-sm ring-1 ring-line" : "text-muted hover:text-ink"}`;
  return (
    <div role="group" aria-label={t("Раздел", "Section")} data-sections className={`flex shrink-0 gap-1 rounded-full bg-[#e9ecf6] p-1 ${className}`}>
      {SECTIONS.map((s) =>
        onPick ? (
          <button key={s.id} type="button" aria-pressed={current === s.id} onClick={() => onPick(s.id)} className={item(current === s.id)}>{t(s.name)}</button>
        ) : (
          <Link key={s.id} href={s.href} scroll={false} aria-current={current === s.id ? "true" : undefined} className={item(current === s.id)}>{t(s.name)}</Link>
        ),
      )}
    </div>
  );
}
