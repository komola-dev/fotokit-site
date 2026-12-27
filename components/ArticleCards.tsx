"use client";

import Link from "next/link";
import type { ArticleCard } from "@/lib/articles";
import { useApp } from "./Providers";

export function ArticleCards({ items }: { items: ArticleCard[] }) {
  const { t } = useApp();
  return (
    <ul className="grid gap-4 md:grid-cols-2" data-articles>
      {items.map((a) => (
        <li key={a.slug}>
          <Link href={`/articles/${a.slug}`} className="block h-full rounded-xl border border-line bg-white p-5 transition-colors hover:border-brand">
            <h3 className="text-lg font-semibold leading-snug">{t(a.title)}</h3>
            <p className="mt-1.5 text-[15px] leading-relaxed text-muted">{t(a.desc)}</p>
          </Link>
        </li>
      ))}
    </ul>
  );
}
