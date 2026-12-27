import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { HtmlPdfWorkspace } from "@/components/pdf/HtmlPdfWorkspace";
import { PdfWorkspace } from "@/components/pdf/PdfWorkspace";
import { HtmlWorkspace } from "@/components/tool/HtmlWorkspace";
import { ToolInfo } from "@/components/tool/ToolInfo";
import { ToolWorkspace } from "@/components/tool/ToolWorkspace";
import { articlesFor } from "@/lib/articles";
import { getPage, LANDINGS } from "@/lib/landings";
import { TOOLS, type ToolSlug } from "@/lib/tools";

/** Инструменты, которые показывают страницы одного PDF. Остальные работают со списком файлов. */
const PAGE_TOOLS: ToolSlug[] = ["split-pdf", "remove-pages", "organize-pdf", "rotate-pdf", "page-numbers", "watermark-pdf", "sign-pdf"];

type Props = { params: Promise<{ tool: string }> };

export const dynamicParams = false;
export const generateStaticParams = () => [...TOOLS, ...LANDINGS].map((t) => ({ tool: t.slug }));

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const page = getPage((await params).tool);
  return page ? { title: `${page.title.ru} онлайн бесплатно`, description: page.desc.ru } : {};
}

export default async function Page({ params }: Props) {
  const page = getPage((await params).tool);
  if (!page) notFound();
  return (
    <>
      {page.tool === "html-to-image" ? (
        <HtmlWorkspace />
      ) : page.tool === "html-to-pdf" ? (
        <HtmlPdfWorkspace />
      ) : PAGE_TOOLS.includes(page.tool) ? (
        <PdfWorkspace key={page.slug} slug={page.tool} title={page.title} desc={page.desc} />
      ) : (
        <ToolWorkspace key={page.slug} slug={page.tool} title={page.title} desc={page.desc} />
      )}
      <ToolInfo content={page.content} related={page.related} articles={articlesFor(page.tool)} />
    </>
  );
}
