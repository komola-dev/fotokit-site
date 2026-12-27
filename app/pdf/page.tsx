import type { Metadata } from "next";
import { HomePage } from "@/components/HomePage";
import { articlesFor, ARTICLES, toCard } from "@/lib/articles";

export const metadata: Metadata = {
  title: "Бесплатные PDF-инструменты онлайн",
  description: "Объединить, разделить, сжать, подписать и конвертировать PDF прямо в браузере. Бесплатно, без регистрации и без отправки файлов на сервер.",
};

export default function Page() {
  const about = [...articlesFor("compress-pdf"), ...articlesFor("images-to-pdf")];
  const first = about.filter((a, i) => about.findIndex((b) => b.slug === a.slug) === i);
  const rest = ARTICLES.map(toCard).filter((a) => !first.some((b) => b.slug === a.slug));
  return <HomePage section="pdf" articles={[...first, ...rest].slice(0, 4)} />;
}
