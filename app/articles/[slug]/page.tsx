import { SITE_NAME } from "@/lib/site";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { ArticleView } from "@/components/ArticleView";
import { ARTICLES, toCard } from "@/lib/articles";

type Props = { params: Promise<{ slug: string }> };

export const dynamicParams = false;
export const generateStaticParams = () => ARTICLES.map((a) => ({ slug: a.slug }));

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const a = ARTICLES.find((x) => x.slug === slug);
  return a ? { title: a.title.ru, description: a.desc.ru, openGraph: { type: "article", siteName: SITE_NAME, locale: "ru_RU", url: "./", title: a.title.ru, description: a.desc.ru } } : {};
}

export default async function Page({ params }: Props) {
  const { slug } = await params;
  const i = ARTICLES.findIndex((x) => x.slug === slug);
  if (i < 0) notFound();
  const others = ARTICLES.length - 1;
  const more = Array.from({ length: Math.min(4, others) }, (_, k) => toCard(ARTICLES[(i + k + 1) % ARTICLES.length]));
  return <ArticleView article={ARTICLES[i]} more={more} />;
}
