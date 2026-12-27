import { readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { getTool, type L, type ToolSlug } from "./tools";

/*
 * Статьи лежат в content/articles: <адрес>.ru.md и <адрес>.en.md.
 * Файлы читаются один раз, при сборке. Поддерживаются заголовки ##, абзацы, списки, таблицы,
 * **жирный** и [ссылки](/адрес).
 */

export type Block =
  | { type: "h2" | "p"; text: string }
  | { type: "ul" | "ol"; items: string[] }
  | { type: "table"; rows: string[][] };

export interface ArticleCard { slug: string; title: L; desc: L }
export interface Article extends ArticleCard {
  tools: ToolSlug[];
  order: number;
  minutes: { ru: number; en: number };
  body: { ru: Block[]; en: Block[] };
}

const DIR = join(process.cwd(), "content", "articles");

function parse(file: string) {
  const text = readFileSync(join(DIR, file), "utf8").replace(/\r\n/g, "\n");
  const m = /^---\n([\s\S]*?)\n---\n([\s\S]*)$/.exec(text);
  if (!m) throw new Error(`${file}: нет шапки между строками ---`);
  const meta: Record<string, string> = {};
  for (const line of m[1].split("\n")) {
    const i = line.indexOf(":");
    if (i > 0) meta[line.slice(0, i).trim()] = line.slice(i + 1).trim();
  }
  if (!meta.title || !meta.description) throw new Error(`${file}: в шапке нужны title и description`);

  const blocks = m[2].trim().split(/\n{2,}/).map((chunk): Block => {
    const lines = chunk.split("\n");
    if (chunk.startsWith("## ")) return { type: "h2", text: chunk.slice(3) };
    if (lines.every((l) => l.startsWith("- "))) return { type: "ul", items: lines.map((l) => l.slice(2)) };
    if (lines.every((l) => /^\d+\. /.test(l))) return { type: "ol", items: lines.map((l) => l.replace(/^\d+\. /, "")) };
    if (lines.every((l) => l.startsWith("|"))) {
      const rows = lines.map((l) => l.split("|").slice(1, -1).map((c) => c.trim()));
      return { type: "table", rows: rows.filter((_, i) => i !== 1) };
    }
    return { type: "p", text: lines.join(" ") };
  });
  return { meta, blocks, minutes: Math.max(1, Math.round(m[2].split(/\s+/).length / 180)) };
}

export const ARTICLES: Article[] = readdirSync(DIR)
  .filter((f) => f.endsWith(".ru.md"))
  .map((f) => {
    const slug = f.slice(0, -".ru.md".length);
    const ru = parse(f);
    const en = parse(`${slug}.en.md`);
    const tools = (ru.meta.tools ?? "").split(",").map((s) => s.trim()).filter(Boolean);
    for (const t of tools) if (!getTool(t)) throw new Error(`${f}: нет инструмента «${t}»`);
    return {
      slug,
      title: { ru: ru.meta.title, en: en.meta.title },
      desc: { ru: ru.meta.description, en: en.meta.description },
      tools: tools as ToolSlug[],
      order: Number(ru.meta.order ?? 999),
      minutes: { ru: ru.minutes, en: en.minutes },
      body: { ru: ru.blocks, en: en.blocks },
    };
  })
  .sort((a, b) => a.order - b.order);

/** Только данные для карточки, чтобы не отправлять в браузер тексты всех статей. */
export const toCard = ({ slug, title, desc }: Article): ArticleCard => ({ slug, title, desc });
export const articlesFor = (tool: ToolSlug) => ARTICLES.filter((a) => a.tools.includes(tool)).slice(0, 3).map(toCard);
