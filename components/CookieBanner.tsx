"use client";

import Link from "next/link";
import { acceptCookies, useCookieConsent } from "@/lib/consent";
import { useApp } from "./Providers";

export function CookieBanner() {
  const { t } = useApp();
  if (useCookieConsent() !== false) return null;
  return (
    // На широком экране окно слева, чтобы не закрывать кнопку действия в правой панели
    <section
      aria-label={t("Согласие на cookie", "Cookie consent")}
      data-cookie-banner
      className="fixed inset-x-3 bottom-3 z-50 flex flex-col gap-3 rounded-xl border border-line bg-white p-4 shadow-xl sm:flex-row sm:items-center sm:gap-5 lg:left-4 lg:right-auto lg:max-w-2xl"
    >
      <p className="text-sm leading-relaxed">
        {t(
          "Сайт и рекламные сети используют cookie и похожие технологии, чтобы запоминать настройки и показывать рекламу.",
          "This site and its advertising networks use cookies and similar technologies to remember settings and show ads.",
        )}{" "}
        <Link href="/privacy" className="font-medium text-brand underline underline-offset-2">{t("Подробнее", "Learn more")}</Link>
      </p>
      <button onClick={acceptCookies} className="shrink-0 rounded-lg bg-brand px-6 py-2.5 text-sm font-semibold text-white hover:bg-brand-dark">
        {t("Принять", "Accept")}
      </button>
    </section>
  );
}
