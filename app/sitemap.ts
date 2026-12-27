import type { MetadataRoute } from "next";
import { ARTICLES } from "@/lib/articles";
import { LEGAL_UPDATED, SITE_URL } from "@/lib/site";
import { LANDINGS } from "@/lib/landings";
import { TOOLS } from "@/lib/tools";

export const dynamic = "force-static"; // нужно для статической сборки

/** Новые инструменты и статьи попадают в карту сайта сами. */
export default function sitemap(): MetadataRoute.Sitemap {
  if (SITE_URL.includes("localhost")) {
    console.warn("sitemap.xml: домен не задан, впишите DOMAIN в lib/site.ts");
  }
  const page = (path: string, lastModified?: string) => ({ url: `${SITE_URL}${path}`, ...(lastModified && { lastModified }) });
  return [
    page("/"),
    page("/pdf"),
    ...[...TOOLS, ...LANDINGS].map((t) => page(`/${t.slug}`)),
    page("/articles"),
    ...ARTICLES.map((a) => page(`/articles/${a.slug}`)),
    page("/security"),
    page("/help"),
    page("/contact"),
    page("/privacy", LEGAL_UPDATED),
    page("/terms", LEGAL_UPDATED),
  ];
}
