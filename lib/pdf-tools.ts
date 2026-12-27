import type { Tool } from "./tools";

const act = (ru: string, en: string) => ({ one: { ru, en }, many: { ru, en } });
const PDF = { ru: "PDF", en: "PDF" };
const SHEETS = { ru: "PDF, PNG или JPG на выбор", en: "PDF, PNG or JPG, your choice" };

/** Раздел «PDF». Карточки стоят в этом же порядке: популярные первыми. */
export const PDF_TOOLS: Tool[] = [
  {
    slug: "merge-pdf", category: "pdf-organize", accepts: ["pdf"], saves: PDF, ordered: true,
    title: { ru: "Объединить PDF", en: "Merge PDF" },
    heading: { ru: "Объединить несколько PDF в один", en: "Merge several PDFs into one" },
    desc: { ru: "Склейте несколько документов в один файл в нужном порядке.", en: "Join several documents into one file in the order you need." },
    action: act("Объединить PDF", "Merge PDF"),
  },
  {
    slug: "split-pdf", category: "pdf-organize", accepts: ["pdf"], saves: { ru: "PDF, несколько файлов в ZIP", en: "PDF, several files in a ZIP" },
    title: { ru: "Разделить PDF", en: "Split PDF" },
    desc: { ru: "Извлеките нужные страницы или разбейте документ на отдельные файлы.", en: "Extract the pages you need or break the document into separate files." },
    action: act("Разделить PDF", "Split PDF"),
  },
  {
    slug: "compress-pdf", category: "pdf-optimize", accepts: ["pdf"], saves: PDF,
    title: { ru: "Сжать PDF", en: "Compress PDF" },
    desc: { ru: "Уменьшите вес PDF для почты и мессенджеров: три уровня сжатия на выбор.", en: "Make PDF files lighter for email and chat, with three compression levels." },
    action: act("Сжать PDF", "Compress PDF"),
  },
  {
    slug: "pdf-to-jpg", category: "pdf-from", accepts: ["pdf"], saves: { ru: "JPG или PNG на выбор", en: "JPG or PNG, your choice" },
    title: { ru: "PDF в JPG", en: "PDF to JPG" },
    heading: { ru: "Преобразовать PDF в JPG или PNG", en: "Convert PDF to JPG or PNG" },
    desc: { ru: "Сохраните каждую страницу PDF как картинку JPG или PNG.", en: "Save every PDF page as a JPG or PNG picture." },
    action: act("Конвертировать PDF", "Convert PDF"),
  },
  {
    slug: "jpg-to-pdf", runs: "images-to-pdf", category: "pdf-to", accepts: ["jpeg", "png", "webp", "gif", "bmp", "avif", "heic"], saves: PDF,
    title: { ru: "JPG в PDF", en: "JPG to PDF" },
    heading: { ru: "Преобразовать JPG в PDF", en: "Convert JPG to PDF" },
    desc: { ru: "Соберите JPG, PNG, WebP и HEIC в один PDF с нужной ориентацией.", en: "Put JPG, PNG, WebP and HEIC into one PDF with the orientation you need." },
    action: act("Создать PDF", "Create PDF"),
  },
  {
    slug: "sign-pdf", category: "pdf-edit", accepts: ["pdf"], saves: SHEETS,
    title: { ru: "Подписать PDF", en: "Sign PDF" },
    desc: { ru: "Поставьте подпись, добавьте текст, дату или таблицу прямо на странице.", en: "Place a signature and add text, a date or a table right on the page." },
    action: act("Подписать ДОКУМЕНТ", "Sign DOCUMENT"),
  },
  {
    slug: "organize-pdf", category: "pdf-organize", accepts: ["pdf"], saves: SHEETS,
    title: { ru: "Организовать PDF", en: "Organize PDF" },
    desc: { ru: "Переставляйте, копируйте и убирайте страницы, добавляйте на них текст и таблицы.", en: "Rearrange, copy and drop pages, and add text and tables to them." },
    action: act("Применить ИЗМЕНЕНИЯ", "Apply CHANGES"),
  },
  {
    slug: "remove-pages", category: "pdf-organize", accepts: ["pdf"], saves: PDF,
    title: { ru: "Удалить страницы", en: "Remove pages" },
    heading: { ru: "Удалить страницы из PDF", en: "Remove pages from PDF" },
    desc: { ru: "Отметьте лишние страницы на миниатюрах и сохраните документ без них.", en: "Mark unwanted pages on the thumbnails and save the document without them." },
    action: act("Удалить СТРАНИЦЫ", "Remove PAGES"),
  },
  {
    slug: "rotate-pdf", category: "pdf-edit", accepts: ["pdf"], saves: PDF,
    title: { ru: "Повернуть PDF", en: "Rotate PDF" },
    desc: { ru: "Поверните все или отдельные страницы на 90° или 180°.", en: "Turn all or single pages by 90° or 180°." },
    action: act("Повернуть PDF", "Rotate PDF"),
  },
  {
    slug: "page-numbers", category: "pdf-edit", accepts: ["pdf"], saves: SHEETS,
    title: { ru: "Номера страниц", en: "Page numbers" },
    heading: { ru: "Добавить номера страниц в PDF", en: "Add page numbers to PDF" },
    desc: { ru: "Пронумеруйте PDF: выберите место, вид и первую страницу.", en: "Number a PDF: choose the position, style and first page." },
    action: act("Добавить НОМЕРА", "Add NUMBERS"),
  },
  {
    slug: "watermark-pdf", category: "pdf-edit", accepts: ["pdf"], saves: SHEETS,
    title: { ru: "Водяной знак в PDF", en: "Watermark PDF" },
    heading: { ru: "Добавить водяной знак в PDF", en: "Add a watermark to PDF" },
    desc: { ru: "Наложите текст с нужным цветом, прозрачностью и углом.", en: "Stamp text with the color, opacity and angle you want." },
    action: act("Добавить ВОДЯНОЙ ЗНАК", "Add WATERMARK"),
  },
  {
    slug: "extract-images", category: "pdf-from", accepts: ["pdf"], saves: { ru: "PNG или JPG, несколько файлов в ZIP", en: "PNG or JPG, several files in a ZIP" },
    title: { ru: "Извлечь изображения", en: "Extract images" },
    heading: { ru: "Извлечь изображения из PDF", en: "Extract images from PDF" },
    desc: { ru: "Достаньте из PDF вставленные фото и рисунки в PNG или JPG.", en: "Pull embedded photos and pictures out of a PDF as PNG or JPG." },
    action: act("Извлечь ИЗОБРАЖЕНИЯ", "Extract IMAGES"),
  },
  {
    slug: "pdf-to-markdown", category: "pdf-from", accepts: ["pdf"], saves: { ru: "Markdown (.md) или TXT", en: "Markdown (.md) or TXT" },
    title: { ru: "PDF в Markdown", en: "PDF to Markdown" },
    heading: { ru: "Преобразовать PDF в Markdown или текст", en: "Convert PDF to Markdown or text" },
    desc: { ru: "Извлеките текст из PDF в файл .md или .txt.", en: "Extract text from a PDF into an .md or .txt file." },
    action: act("Извлечь ТЕКСТ", "Extract TEXT"),
  },
  {
    slug: "html-to-pdf", category: "pdf-to", accepts: [], saves: SHEETS,
    title: { ru: "HTML и текст в PDF", en: "HTML and text to PDF" },
    desc: { ru: "Вставьте текст или HTML, добавьте таблицы и надписи, скачайте PDF, PNG или JPG.", en: "Paste text or HTML, add tables and captions, download PDF, PNG or JPG." },
    action: act("Создать ДОКУМЕНТ", "Create DOCUMENT"),
  },
];
