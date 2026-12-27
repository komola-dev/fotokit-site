"use client";

import Link from "next/link";
import type { L } from "@/lib/tools";
import { useApp } from "./Providers";

export interface Section { q: L; a: L; links?: { href: string; label: L }[] }

export function InfoPage({ title, updated, sections, children }: {
  title: L; updated?: string; sections: Section[]; children?: React.ReactNode;
}) {
  const { t, lang } = useApp();
  return (
    <article className="mx-auto w-full max-w-2xl px-4 py-12">
      <h1 className="break-words text-3xl font-bold sm:text-4xl">{t(title)}</h1>
      {updated && (
        <p className="mt-3 text-sm text-muted">
          {t("Обновлено:", "Last updated:")}{" "}
          <time dateTime={updated}>
            {new Date(`${updated}T00:00:00Z`).toLocaleDateString(lang === "ru" ? "ru-RU" : "en-US", { dateStyle: "long", timeZone: "UTC" })}
          </time>
        </p>
      )}
      {sections.map((s) => (
        <section key={s.q.en} className="mt-8">
          <h2 className="text-xl font-semibold">{t(s.q)}</h2>
          {t(s.a).split("\n").map((p) => <p key={p} className="mt-2 leading-relaxed text-muted">{p}</p>)}
          {s.links && (
            <ul className="mt-3 list-disc space-y-1.5 pl-5">
              {s.links.map((l) => (
                <li key={l.href}>
                  <a href={l.href} {...(l.href.startsWith("http") ? { target: "_blank", rel: "noopener noreferrer" } : {})} className="text-brand underline underline-offset-2">{t(l.label)}</a>
                </li>
              ))}
            </ul>
          )}
        </section>
      ))}
      {children}
      <Link href="/" className="mt-10 inline-block rounded-lg bg-brand px-5 py-3 font-semibold text-white hover:bg-brand-dark">
        {t("Ко всем инструментам", "All tools")}
      </Link>
    </article>
  );
}
