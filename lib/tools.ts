import { PDF_TOOLS } from "./pdf-tools";

export type L = { ru: string; en: string };

export type SectionId = "image" | "pdf";

export type CategoryId =
  | "optimize" | "create" | "edit" | "convert" | "security"
  | "pdf-organize" | "pdf-optimize" | "pdf-to" | "pdf-from" | "pdf-edit";

export const CATEGORIES: { id: CategoryId; name: L; color: string; tint: string }[] = [
  { id: "optimize", name: { ru: "Оптимизировать", en: "Optimize" }, color: "#168a4a", tint: "#e4f6eb" },
  { id: "create", name: { ru: "Создать", en: "Create" }, color: "#8a3ffc", tint: "#f0e8ff" },
  { id: "edit", name: { ru: "Изменить", en: "Modify" }, color: "#0b7fab", tint: "#e0f3fb" },
  { id: "convert", name: { ru: "Преобразовать", en: "Convert" }, color: "#b86200", tint: "#fff0db" },
  { id: "security", name: { ru: "Безопасность", en: "Security" }, color: "#c62a56", tint: "#fde8ee" },
  { id: "pdf-organize", name: { ru: "Организовать", en: "Organize" }, color: "#c62a56", tint: "#fde8ee" },
  { id: "pdf-optimize", name: { ru: "Оптимизировать", en: "Optimize" }, color: "#168a4a", tint: "#e4f6eb" },
  { id: "pdf-to", name: { ru: "Преобразовать в PDF", en: "Convert to PDF" }, color: "#b86200", tint: "#fff0db" },
  { id: "pdf-from", name: { ru: "Преобразовать из PDF", en: "Convert from PDF" }, color: "#0b7fab", tint: "#e0f3fb" },
  { id: "pdf-edit", name: { ru: "Изменить PDF", en: "Edit PDF" }, color: "#8a3ffc", tint: "#f0e8ff" },
];

export type ToolSlug =
  | "compress-image"
  | "upscale-image"
  | "remove-background"
  | "meme-generator"
  | "photo-editor"
  | "resize-image"
  | "crop-image"
  | "rotate-image"
  | "convert-to-png"
  | "convert-to-jpg"
  | "convert-from-jpg"
  | "html-to-image"
  | "watermark-image"
  | "blur-image"
  | "images-to-pdf"
  | "compress-pdf"
  | "merge-pdf" | "split-pdf" | "remove-pages" | "organize-pdf" | "extract-images" | "jpg-to-pdf" | "html-to-pdf"
  | "pdf-to-jpg" | "pdf-to-markdown" | "rotate-pdf" | "page-numbers" | "watermark-pdf" | "sign-pdf";

/** Формат, определённый по содержимому файла, а не по расширению. */
export type ImageType = "jpeg" | "png" | "webp" | "gif" | "bmp" | "avif" | "heic" | "pdf";

const ALL: ImageType[] = ["jpeg", "png", "webp", "gif", "bmp", "avif", "heic"];

export interface Tool {
  slug: ToolSlug;
  category: CategoryId;
  title: L;
  /** Полный заголовок на странице инструмента: из какого формата в какой. В меню остаётся короткий title. */
  heading?: L;
  desc: L;
  /** Что получится на выходе. Без поля сохраняется формат исходного файла. */
  saves?: L;
  /** Подпись кнопки действия: для одного файла и для нескольких. */
  action: { one: L; many: L };
  accepts: ImageType[];
  /** Порядок файлов важен: на карточках видны номера и стрелки. */
  ordered?: boolean;
  /** Страница открывает рабочий экран другого инструмента, меняются только заголовок и тексты. */
  runs?: ToolSlug;
}

const both = (ru: string, en: string) => ({
  one: { ru: `${ru} ИЗОБРАЖЕНИЕ`, en: `${en} IMAGE` },
  many: { ru: `${ru} ИЗОБРАЖЕНИЯ`, en: `${en} IMAGES` },
});
const same = (ru: string, en: string) => ({ one: { ru, en }, many: { ru, en } });

const PNG_OR_JPG: L = { ru: "PNG или JPG на выбор", en: "PNG or JPG, your choice" };

const IMAGE_TOOLS: Tool[] = [
  {
    slug: "compress-image",
    category: "optimize",
    title: { ru: "Сжать изображение", en: "Compress image" },
    desc: {
      ru: "Уменьшите вес JPG, PNG и WebP, сохранив хорошее качество.",
      en: "Make JPG, PNG and WebP files lighter while keeping good quality.",
    },
    action: both("Сжать", "Compress"),
    accepts: ["jpeg", "png", "webp"],
  },
  {
    slug: "upscale-image",
    category: "optimize",
    title: { ru: "Увеличить изображение", en: "Upscale image" },
    desc: {
      ru: "Увеличьте разрешение в 2, 3 или 4 раза со сглаживанием и резкостью.",
      en: "Enlarge 2, 3 or 4 times with smooth scaling and sharpening.",
    },
    action: both("Увеличить", "Upscale"),
    accepts: ALL,
  },
  {
    slug: "remove-background",
    category: "optimize",
    title: { ru: "Удалить фон", en: "Remove background" },
    desc: {
      ru: "Нейросеть сама вырежет человека или предмет и уберёт фон.",
      en: "AI cuts out the person or object and removes the background.",
    },
    saves: { ru: "PNG, JPG или WebP на выбор", en: "PNG, JPG or WebP, your choice" },
    action: same("Скачать изображение", "Download image"),
    accepts: ALL,
  },
  {
    slug: "meme-generator",
    category: "create",
    title: { ru: "Генератор мемов", en: "Meme generator" },
    desc: {
      ru: "Добавьте подписи сверху и снизу к любой картинке.",
      en: "Put captions at the top and bottom of any picture.",
    },
    saves: PNG_OR_JPG,
    action: same("Создать МЕМ", "Generate MEME"),
    accepts: ALL,
  },
  {
    slug: "photo-editor",
    category: "create",
    title: { ru: "Редактор фотографий", en: "Photo editor" },
    desc: {
      ru: "Цвет и фильтры, обрезка, поворот, надписи, фигуры и таблицы на фото.",
      en: "Color and filters, crop, rotation, captions, shapes and tables on photos.",
    },
    saves: { ru: "PNG, JPG, WebP или PDF на выбор", en: "PNG, JPG, WebP or PDF, your choice" },
    action: same("Скачать изображение", "Download image"),
    accepts: ALL,
  },
  {
    slug: "resize-image",
    category: "edit",
    title: { ru: "Изменить размер", en: "Resize image" },
    desc: {
      ru: "Введите ширину и высоту или выберите готовый размер: Instagram, YouTube, A4, фото 3×4.",
      en: "Enter width and height or pick a ready size: Instagram, YouTube, A4, ID photo.",
    },
    action: { one: { ru: "Изменить размер ИЗОБРАЖЕНИЯ", en: "Resize IMAGE" }, many: { ru: "Изменить размер ИЗОБРАЖЕНИЙ", en: "Resize IMAGES" } },
    accepts: ALL,
  },
  {
    slug: "crop-image",
    category: "edit",
    title: { ru: "Обрезать изображение", en: "Crop image" },
    desc: {
      ru: "Обрежьте свободно или по пропорциям: 1:1, 4:3, 16:9 и другим.",
      en: "Crop freely or to a ratio: 1:1, 4:3, 16:9 and more.",
    },
    action: both("Обрезать", "Crop"),
    accepts: ALL,
  },
  {
    slug: "rotate-image",
    category: "edit",
    title: { ru: "Повернуть изображение", en: "Rotate image" },
    desc: {
      ru: "Поверните на 90° или 180° и отразите по горизонтали и вертикали.",
      en: "Turn by 90° or 180° and flip horizontally or vertically.",
    },
    action: both("Повернуть", "Rotate"),
    accepts: ALL,
  },
  {
    slug: "convert-to-png",
    category: "convert",
    title: { ru: "Преобразовать в PNG", en: "Convert to PNG" },
    heading: { ru: "Преобразовать JPG, WebP, HEIC в PNG", en: "Convert JPG, WebP, HEIC to PNG" },
    desc: {
      ru: "Загрузите JPG, WebP, HEIC, GIF, AVIF или BMP и скачайте PNG без потери качества.",
      en: "Upload JPG, WebP, HEIC, GIF, AVIF or BMP and download a lossless PNG.",
    },
    saves: { ru: "PNG", en: "PNG" },
    action: both("Конвертировать", "Convert"),
    accepts: ALL,
  },
  {
    slug: "convert-to-jpg",
    category: "convert",
    title: { ru: "Преобразовать в JPG", en: "Convert to JPG" },
    heading: { ru: "Преобразовать PNG, WebP, HEIC в JPG", en: "Convert PNG, WebP, HEIC to JPG" },
    desc: {
      ru: "Загрузите PNG, WebP, HEIC, GIF, AVIF или BMP и скачайте обычный JPG.",
      en: "Upload PNG, WebP, HEIC, GIF, AVIF or BMP and download a regular JPG.",
    },
    saves: { ru: "JPG", en: "JPG" },
    action: both("Конвертировать", "Convert"),
    accepts: ALL,
  },
  {
    slug: "convert-from-jpg",
    category: "convert",
    title: { ru: "Преобразовать из JPG", en: "Convert from JPG" },
    heading: { ru: "Преобразовать JPG в PNG, WebP, GIF или PDF", en: "Convert JPG to PNG, WebP, GIF or PDF" },
    desc: {
      ru: "Загрузите JPG и скачайте PNG, WebP, GIF (в том числе анимацию) или PDF.",
      en: "Upload JPG and download PNG, WebP, GIF (animated too) or PDF.",
    },
    saves: { ru: "PNG, WebP, GIF или PDF на выбор", en: "PNG, WebP, GIF or PDF, your choice" },
    action: both("Конвертировать", "Convert"),
    accepts: ["jpeg"],
  },
  {
    slug: "html-to-image",
    category: "convert",
    title: { ru: "HTML и текст в изображение", en: "HTML and text to image" },
    desc: {
      ru: "Вставьте HTML-код или текст и получите готовую картинку.",
      en: "Paste HTML code or plain text and get a picture.",
    },
    action: same("Создать ИЗОБРАЖЕНИЕ", "Create IMAGE"),
    accepts: [],
  },
  {
    slug: "images-to-pdf",
    ordered: true,
    category: "convert",
    title: { ru: "Изображения в PDF", en: "Images to PDF" },
    heading: { ru: "Преобразовать JPG, PNG, WebP, HEIC в PDF", en: "Convert JPG, PNG, WebP, HEIC to PDF" },
    desc: {
      ru: "Загрузите фотографии или сканы и скачайте один PDF-документ.",
      en: "Upload photos or scans and download a single PDF document.",
    },
    saves: { ru: "PDF", en: "PDF" },
    action: same("Создать PDF", "Create PDF"),
    accepts: ALL,
  },
  {
    slug: "watermark-image",
    category: "security",
    title: { ru: "Водяной знак", en: "Watermark image" },
    desc: {
      ru: "Наложите текст или логотип: в углу, по центру или мозаикой.",
      en: "Stamp text or a logo in a corner, in the center or tiled.",
    },
    action: same("Добавить ВОДЯНОЙ ЗНАК", "Add WATERMARK"),
    accepts: ALL,
  },
  {
    slug: "blur-image",
    category: "security",
    title: { ru: "Размыть лица и области", en: "Blur faces and areas" },
    desc: {
      ru: "Выделите лицо, номер или адрес и скройте их размытием.",
      en: "Select a face, plate or address and hide it with blur.",
    },
    action: both("Размыть", "Blur"),
    accepts: ALL,
  },
];

export const TOOLS: Tool[] = [...IMAGE_TOOLS, ...PDF_TOOLS];

/** Порядок карточек: сначала самые востребованные, потом остальные. */
const POPULAR: ToolSlug[] = ["convert-to-png", "convert-to-jpg", "compress-image", "remove-background", "images-to-pdf"];
export const SECTIONS: { id: SectionId; href: string; name: L; tools: Tool[] }[] = [
  {
    id: "image", href: "/", name: { ru: "Изображения", en: "Images" },
    tools: [...POPULAR.map((s) => IMAGE_TOOLS.find((t) => t.slug === s)!), ...IMAGE_TOOLS.filter((t) => !POPULAR.includes(t.slug))],
  },
  { id: "pdf", href: "/pdf", name: { ru: "PDF", en: "PDF" }, tools: PDF_TOOLS },
];
export const sectionOf = (c: CategoryId): SectionId => (c.startsWith("pdf-") ? "pdf" : "image");
export const getSection = (id: SectionId) => SECTIONS.find((s) => s.id === id)!;

export const getTool = (slug: string) => TOOLS.find((t) => t.slug === slug);
export const getCategory = (id: CategoryId) => CATEGORIES.find((c) => c.id === id)!;

const EXT: Record<ImageType, string> = {
  jpeg: ".jpg,.jpeg,image/jpeg",
  png: ".png,image/png",
  webp: ".webp,image/webp",
  gif: ".gif,image/gif",
  bmp: ".bmp,image/bmp",
  avif: ".avif,image/avif",
  pdf: ".pdf,application/pdf",
  heic: ".heic,.heif,image/heic,image/heif",
};
export const acceptAttr = (types: ImageType[]) => types.map((t) => EXT[t]).join(",");
export const typeNames = (types: ImageType[]) =>
  types.map((t) => (t === "jpeg" ? "JPG" : t === "webp" ? "WebP" : t.toUpperCase())).join(", ");
