"use client";

import Link from "next/link";
import type { ArticleCard } from "@/lib/articles";
import type { T2, ToolContent } from "@/lib/tool-content";
import type { L } from "@/lib/tools";
import { useApp } from "../Providers";

/** Инструкция и ответы под инструментом. Попадают в HTML страницы, поэтому их видят поисковики и модераторы. */
export function ToolInfo({ content: c, related, articles }: {
  content: ToolContent; related: { slug: string; title: L }[]; articles: ArticleCard[];
}) {
  const { t } = useApp();
  const tx = (x: T2) => t(x[0], x[1]);
  return (
    <article data-tool-info className="border-t border-line bg-white">
      <div className="mx-auto max-w-3xl px-4 py-12 leading-relaxed">
        <h2 className="text-2xl font-bold">{tx(c.howTitle)}</h2>
        <ol className="mt-4 list-decimal space-y-2 pl-6 marker:font-semibold marker:text-brand">
          {c.steps.map((s) => <li key={s[1]} className="pl-1">{tx(s)}</li>)}
        </ol>
        <h2 className="mt-10 text-2xl font-bold">{tx(c.aboutTitle)}</h2>
        {c.about.map((p) => <p key={p[1]} className="mt-3 text-muted">{tx(p)}</p>)}
        <h2 className="mt-10 text-2xl font-bold">{t("Вопросы и ответы", "Questions and answers")}</h2>
        {c.faq.map(({ q, a }) => (
          <section key={q[1]} className="mt-5">
            <h3 className="font-semibold">{tx(q)}</h3>
            <p className="mt-1 text-muted">{tx(a)}</p>
          </section>
        ))}
        {related.length > 0 && (
          <>
            <h2 className="mt-10 text-2xl font-bold">{t("Частые преобразования", "Common conversions")}</h2>
            <ul className="mt-4 space-y-2">
              {related.map((x) => (
                <li key={x.slug}>
                  <Link href={`/${x.slug}`} className="text-brand underline underline-offset-2">{t(x.title)}</Link>
                </li>
              ))}
            </ul>
          </>
        )}
        {articles.length > 0 && (
          <>
            <h2 className="mt-10 text-2xl font-bold">{t("Статьи по теме", "Related articles")}</h2>
            <ul className="mt-4 space-y-2">
              {articles.map((a) => (
                <li key={a.slug}>
                  <Link href={`/articles/${a.slug}`} className="text-brand underline underline-offset-2">{t(a.title)}</Link>
                </li>
              ))}
            </ul>
          </>
        )}
      </div>
    </article>
  );
}
