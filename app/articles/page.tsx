import type { Metadata } from "next";
import { ArticlesIndex } from "@/components/ArticlesIndex";
import { ARTICLES, toCard } from "@/lib/articles";

export const metadata: Metadata = {
  title: "Статьи о работе с изображениями и PDF",
  description: "Как выбрать формат, подготовить фото для печати и сайта, собрать и уменьшить PDF, скрыть личные данные на снимках.",
};

export default function Page() {
  return <ArticlesIndex items={ARTICLES.map(toCard)} />;
}
