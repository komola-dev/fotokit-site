/** Название сервиса: меняется в одном месте. */
export const SITE_NAME = "Fotokit";

/** Владелец сайта: имя показано в политике конфиденциальности и условиях использования. */
export const OWNER_NAME = { ru: "Комола", en: "Komola" };

/** Почта владельца: она показана на странице «Контакты» и в документах, на неё приходят письма из формы. */
export const CONTACT_EMAIL = "kgafurjanova0315@gmail.com";

/** Исходный код сайта: ссылку в подвале требует лицензия AGPL-3.0, не убирайте её и держите репозиторий открытым. */
export const SOURCE_URL = "https://github.com/komola-dev/fotokit-site";

/** Дата последней правки документов /privacy и /terms, ГГГГ-ММ-ДД. */
export const LEGAL_UPDATED = "2026-12-27";

/**
 * Рекламные места. Пока false, они скрыты полностью.
 * Включите true, когда вставите код рекламы в components/AdBanner.tsx, иначе посетители увидят серые заглушки.
 */
export const ADS_ENABLED: boolean = false;

/** Домен сайта. Из него строятся адреса в sitemap.xml, robots.txt и мета-тегах (canonical, Open Graph). */
const DOMAIN: string = "https://myfotokit.com";

/**
 * Без домена берём адрес, который хостинг сообщает при сборке.
 * Cloudflare Pages даёт адрес сборки вида https://a1b2c3.проект.pages.dev, поэтому первую часть убираем.
 */
const vercel = process.env.VERCEL_PROJECT_PRODUCTION_URL;
const pages = process.env.CF_PAGES_URL?.replace(/^https:\/\/[^.]+\.(?=[^.]+\.pages\.dev)/, "https://");
export const SITE_URL = (DOMAIN || (vercel ? `https://${vercel}` : pages) || "http://localhost:3000").replace(/\/+$/, "");
