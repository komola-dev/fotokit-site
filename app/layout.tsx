import type { Metadata, Viewport } from "next";
import { Caveat, Golos_Text, Oswald } from "next/font/google";
import { CookieBanner } from "@/components/CookieBanner";
import { Footer } from "@/components/Footer";
import { Header } from "@/components/Header";
import { Providers } from "@/components/Providers";
import { SITE_NAME, SITE_URL } from "@/lib/site";
import "./globals.css";

const body = Golos_Text({ subsets: ["latin", "cyrillic"], variable: "--font-body" });
const signature = Caveat({ subsets: ["latin", "cyrillic"], weight: "600", variable: "--font-sign", preload: false });
const memeWeb = Oswald({ subsets: ["latin", "cyrillic"], weight: "700", variable: "--font-meme", preload: false });

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  // "./" означает адрес текущей страницы: у каждой страницы получается своя ссылка.
  alternates: { canonical: "./" },
  openGraph: { type: "website", siteName: SITE_NAME, locale: "ru_RU", url: "./" },
  // Подтверждение прав в Яндекс Вебмастере. Не удаляйте: без него права на сайт пропадут.
  verification: { yandex: "0df58262fd8b7c8d" },
  title: {
    default: `${SITE_NAME} — бесплатный онлайн-конвертер и редактор изображений и PDF`,
    template: `%s — ${SITE_NAME}`,
  },
  description:
    "Сжать и конвертировать изображения, удалить фон, объединить, разделить и подписать PDF прямо в браузере. Бесплатно, без регистрации и без отправки файлов на сервер.",
};

export const viewport: Viewport = { themeColor: "#ffffff" };

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="ru" className={`${body.variable} ${memeWeb.variable} ${signature.variable}`}>
      {/*
        Общий скрипт рекламной сети (Google AdSense или Яндекс РСЯ) подключается один раз здесь —
        через <Script> из "next/script". Готовые примеры: components/AdBanner.tsx и README.md.
      */}
      <body className="flex min-h-dvh flex-col bg-white font-sans antialiased">
        <Providers>
          <Header />
          <main className="flex flex-1 flex-col">{children}</main>
          <Footer />
          <CookieBanner />
        </Providers>
      </body>
    </html>
  );
}
