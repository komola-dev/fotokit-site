"use client";

import Link from "next/link";
import { SITE_NAME, SOURCE_URL } from "@/lib/site";
import { useApp } from "./Providers";

export function Footer() {
  const { t } = useApp();
  const links: [string, string][] = [
    ["/", t("Изображения", "Images")],
    ["/pdf", t("Инструменты PDF", "PDF tools")],
    ["/articles", t("Статьи", "Articles")],
    ["/security", t("Безопасность", "Security")],
    ["/help", t("Помощь", "Help")],
    ["/privacy", t("Политика конфиденциальности", "Privacy Policy")],
    ["/terms", t("Условия использования", "Terms of Use")],
    ["/contact", t("Контакты", "Contact")],
  ];
  return (
    <footer className="border-t border-line bg-white">
      <div className="mx-auto flex max-w-[1240px] flex-wrap items-center gap-x-6 gap-y-3 px-4 py-6 text-sm text-muted">
        <span className="mr-auto max-sm:w-full">© {SITE_NAME}</span>
        {links.map(([href, name]) => (
          <Link key={href} href={href} className="hover:text-brand">{name}</Link>
        ))}
        <a href={SOURCE_URL} target="_blank" rel="noopener noreferrer" className="hover:text-brand">
          {t("Исходный код (AGPL-3.0)", "Source code (AGPL-3.0)")}
        </a>
      </div>
    </footer>
  );
}
