"use client";

import Link from "next/link";
import { useState } from "react";
import { CATEGORIES, getSection, sectionOf, type CategoryId, type SectionId } from "@/lib/tools";
import type { ArticleCard } from "@/lib/articles";
import { AdBanner } from "./AdBanner";
import { ArticleCards } from "./ArticleCards";
import { useApp } from "./Providers";
import { HomeHero } from "./HomeHero";
import { ToolIcon } from "./ToolIcon";

export function HomePage({ articles, section }: { articles: ArticleCard[]; section: SectionId }) {
  const { t } = useApp();
  const [cat, setCat] = useState<CategoryId | "all">("all");
  const list = getSection(section).tools.filter((x) => cat === "all" || x.category === cat);

  return (
    <div className="flex-1 bg-surface pb-12">
      <HomeHero section={section} />
      <div className="mx-auto max-w-[1240px] px-4 pt-10">
        <AdBanner position="top-horizontal" className="mb-8" />

        <h2 className="mb-6 text-center text-3xl font-bold">{section === "pdf" ? t("Инструменты PDF", "PDF tools") : t("Инструменты для изображений", "Image tools")}</h2>
        <div role="group" aria-label={t("Категории", "Categories")} className="mb-8 flex flex-wrap justify-center gap-2">
          {[{ id: "all" as const, name: { ru: "Все", en: "All" } }, ...CATEGORIES.filter((c) => sectionOf(c.id) === section)].map((c) => (
            <button
              key={c.id}
              aria-pressed={cat === c.id}
              onClick={() => setCat(c.id)}
              className="rounded-full border border-line bg-white px-5 py-2.5 text-base font-medium hover:border-ink aria-pressed:border-ink aria-pressed:bg-ink aria-pressed:text-white"
            >
              {t(c.name)}
            </button>
          ))}
        </div>

        <ul data-tools className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {list.map((x) => (
            <li key={x.slug}>
              <Link
                href={`/${x.slug}`}
                className="flex h-full flex-col rounded-xl border border-line bg-white p-7 transition-[border-color,box-shadow] hover:border-brand hover:shadow-[0_6px_20px_rgb(31_94_255/0.12)]"
              >
                <ToolIcon slug={x.slug} size={64} />
                <h3 className="mt-5 text-2xl font-bold leading-snug">{t(x.title)}</h3>
                <p className="mt-2 text-lg leading-relaxed text-muted">{t(x.desc)}</p>
              </Link>
            </li>
          ))}
        </ul>

        <AdBanner position="bottom" className="mt-10" />

        <section className="mt-14">
          <div className="mb-5 flex flex-wrap items-baseline justify-between gap-3">
            <h2 className="text-2xl font-bold">{t("Полезные статьи", "Helpful articles")}</h2>
            <Link href="/articles" className="font-medium text-brand hover:underline">{t("Все статьи", "All articles")}</Link>
          </div>
          <ArticleCards items={articles} />
        </section>
      </div>
    </div>
  );
}
