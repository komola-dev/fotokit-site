"use client";

import type { ArticleCard } from "@/lib/articles";
import { ArticleCards } from "./ArticleCards";
import { useApp } from "./Providers";

export function ArticlesIndex({ items }: { items: ArticleCard[] }) {
  const { t } = useApp();
  return (
    <div className="flex-1 bg-surface">
      <div className="mx-auto max-w-[1000px] px-4 py-12">
        <h1 className="text-3xl font-bold sm:text-4xl">{t("Статьи", "Articles")}</h1>
        <p className="mb-8 mt-3 text-lg leading-relaxed text-muted">
          {t("Как готовить фотографии и документы для сайтов, печати и отправки.", "How to prepare photos and documents for websites, print and sharing.")}
        </p>
        <h2 className="sr-only">{t("Все статьи", "All articles")}</h2>
        <ArticleCards items={items} />
      </div>
    </div>
  );
}
