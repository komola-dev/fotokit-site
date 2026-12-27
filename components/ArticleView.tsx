"use client";

import Link from "next/link";
import type { Article, ArticleCard, Block } from "@/lib/articles";
import { getTool } from "@/lib/tools";
import { AdBanner } from "./AdBanner";
import { ArticleCards } from "./ArticleCards";
import { useApp } from "./Providers";
import { ToolIcon } from "./ToolIcon";

/** **жирный** и [ссылка](/адрес) внутри строки */
function Inline({ text }: { text: string }) {
  return text.split(/(\*\*[^*]+\*\*|\[[^\]]+\]\([^)]+\))/).map((part, i) => {
    if (part.startsWith("**")) return <strong key={i} className="font-semibold text-ink">{part.slice(2, -2)}</strong>;
    const link = /^\[([^\]]+)\]\(([^)]+)\)$/.exec(part);
    if (link) return <Link key={i} href={link[2]} className="text-brand underline underline-offset-2">{link[1]}</Link>;
    return part;
  });
}

function BlockView({ b }: { b: Block }) {
  switch (b.type) {
    case "h2":
      return <h2 className="mt-10 text-2xl font-bold">{b.text}</h2>;
    case "p":
      return <p className="mt-4"><Inline text={b.text} /></p>;
    case "ul":
      return <ul className="mt-4 list-disc space-y-2 pl-6">{b.items.map((x) => <li key={x}><Inline text={x} /></li>)}</ul>;
    case "ol":
      return <ol className="mt-4 list-decimal space-y-2 pl-6 marker:font-semibold marker:text-brand">{b.items.map((x) => <li key={x} className="pl-1"><Inline text={x} /></li>)}</ol>;
    case "table":
      return (
        <div className="mt-5 overflow-x-auto rounded-xl border border-line" tabIndex={0}>
          <table className="w-full min-w-[480px] text-left text-base tabular-nums">
            <thead className="bg-surface">
              <tr>{b.rows[0].map((c) => <th key={c} scope="col" className="px-4 py-3 font-semibold">{c}</th>)}</tr>
            </thead>
            <tbody>
              {b.rows.slice(1).map((r) => (
                <tr key={r[0]} className="border-t border-line">{r.map((c, i) => <td key={i} className="px-4 py-3"><Inline text={c} /></td>)}</tr>
              ))}
            </tbody>
          </table>
        </div>
      );
  }
}

export function ArticleView({ article: a, more }: { article: Article; more: ArticleCard[] }) {
  const { t, lang } = useApp();
  return (
    <>
      <article className="mx-auto w-full max-w-[720px] px-4 py-10">
        <Link href="/articles" className="text-sm font-medium text-brand hover:underline">← {t("Все статьи", "All articles")}</Link>
        <h1 className="mt-4 break-words text-3xl font-bold leading-tight sm:text-4xl">{t(a.title)}</h1>
        <p className="mt-3 text-sm text-muted">{t(`Чтение: ${a.minutes.ru} мин`, `${a.minutes.en} min read`)}</p>
        <div data-article-body className="mt-6 text-[17px] leading-relaxed text-[#343b54]">
          {a.body[lang].map((b, i) => <BlockView key={i} b={b} />)}
        </div>
        <AdBanner position="bottom" className="mt-10" />
        <section className="mt-12">
          <h2 className="mb-4 text-xl font-bold">{t("Инструменты из статьи", "Tools from this article")}</h2>
          <div className="grid gap-2 sm:grid-cols-2">
            {a.tools.map((x) => (
              <Link key={x} href={`/${x}`} className="flex items-center gap-3 rounded-lg border border-line p-2.5 font-medium hover:border-brand">
                <ToolIcon slug={x} size={34} />{t(getTool(x)!.title)}
              </Link>
            ))}
          </div>
        </section>
      </article>
      <section className="border-t border-line bg-surface">
        <div className="mx-auto max-w-[1000px] px-4 py-12">
          <h2 className="mb-5 text-2xl font-bold">{t("Читайте также", "Read next")}</h2>
          <ArticleCards items={more} />
        </div>
      </section>
    </>
  );
}
