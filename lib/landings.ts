import { TOOL_CONTENT, type ToolContent } from "./tool-content";
import { getTool, type L, type ToolSlug } from "./tools";

/**
 * Страницы под конкретные поисковые запросы. Открывают тот же рабочий экран, что и основной инструмент,
 * но со своим заголовком и текстом. Для каждой новой страницы пишите отдельный текст:
 * одинаковые страницы поисковики и AdSense считают спамом.
 */
export interface Landing { slug: string; tool: ToolSlug; title: L; desc: L; content: ToolContent }

export const LANDINGS: Landing[] = [
  {
    slug: "jpg-to-png",
    tool: "convert-to-png",
    title: { ru: "Преобразовать JPG в PNG", en: "Convert JPG to PNG" },
    desc: { ru: "Переведите фото и картинки из JPG в PNG прямо в браузере.", en: "Turn JPG photos and pictures into PNG right in your browser." },
    content: {
      howTitle: ["Как перевести JPG в PNG", "How to turn JPG into PNG"],
      steps: [
        ["Нажмите «Выбрать изображения» и укажите файлы JPG или JPEG.", "Press Select images and choose JPG or JPEG files."],
        ["Нажмите «Конвертировать».", "Press Convert."],
        ["Скачайте PNG или сразу передайте его в другой инструмент.", "Download the PNG or pass it straight to another tool."],
      ],
      aboutTitle: ["Что изменится, а что нет", "What changes and what does not"],
      about: [
        ["Картинка останется точно такой же, изменится способ хранения. JPG при каждом сохранении теряет немного деталей, а PNG нет. Поэтому перевод полезен перед редактированием: сколько бы раз вы ни сохраняли файл, хуже он не станет.", "The picture stays exactly the same; only the way it is stored changes. JPG loses a little detail with every save, and PNG does not. So converting is useful before editing: no matter how many times you save, the file will not get worse."],
        ["Дефекты, которые уже есть в JPG, никуда не денутся: PNG сохранит и их. Размер файла вырастет, для фотографии иногда в 5–10 раз. Это нормально и не говорит об улучшении качества.", "Flaws already present in the JPG will not go away: PNG keeps them too. The file grows, sometimes 5 to 10 times for a photo. This is normal and does not mean better quality."],
      ],
      faq: [
        { q: ["Станет ли фон прозрачным?", "Will the background become transparent?"], a: ["Нет, белый фон останется белым. Чтобы его убрать, откройте инструмент «Удалить фон»: он сразу сохраняет результат в PNG.", "No, a white background stays white. To remove it, open Remove background, which saves the result as PNG."] },
        { q: ["Чем JPG отличается от JPEG?", "What is the difference between JPG and JPEG?"], a: ["Ничем, это один формат. Короткое расширение осталось со времён, когда система допускала только три буквы.", "Nothing, it is the same format. The short extension dates from the time when systems allowed only three letters."] },
        { q: ["Почему сайт требует именно PNG?", "Why would a site require PNG?"], a: ["Обычно это нужно для логотипов, иконок и изображений с текстом, где важны чёткие края.", "Usually for logos, icons and pictures with text, where crisp edges matter."] },
      ],
    },
  },
  {
    slug: "png-to-jpg",
    tool: "convert-to-jpg",
    title: { ru: "Преобразовать PNG в JPG", en: "Convert PNG to JPG" },
    desc: { ru: "Превратите тяжёлые PNG в лёгкие JPG, которые принимают почти все сайты.", en: "Turn heavy PNGs into light JPGs that almost every site accepts." },
    content: {
      howTitle: ["Как перевести PNG в JPG", "How to turn PNG into JPG"],
      steps: [
        ["Выберите один или несколько файлов PNG.", "Choose one or more PNG files."],
        ["Проверьте качество. Если в картинке есть прозрачность, выберите цвет, который её заменит.", "Check the quality. If the picture has transparency, pick the color to replace it."],
        ["Нажмите «Конвертировать» и скачайте JPG.", "Press Convert and download the JPG."],
      ],
      aboutTitle: ["Сколько места это экономит", "How much space it saves"],
      about: [
        ["Для фотографий выигрыш большой: PNG на 8 МБ часто превращается в JPG меньше 1 МБ, а на экране разница незаметна. Так удобно готовить снимки для почты, анкет и объявлений.", "For photos the gain is large: an 8 MB PNG often becomes a JPG under 1 MB with no visible difference on screen. It is a handy way to prepare pictures for email, forms and listings."],
        ["Со снимками экрана, чертежами и логотипами наоборот: в PNG они и так лёгкие, а в JPG вокруг линий и букв появится рябь. Если такой файл слишком велик, лучше сожмите PNG, не меняя формат.", "Screenshots, drawings and logos are the opposite: they are already light as PNG, and JPG adds noise around lines and letters. If such a file is too large, compress the PNG instead of changing the format."],
      ],
      faq: [
        { q: ["Почему прозрачный фон стал белым?", "Why did the transparent background turn white?"], a: ["JPG не умеет хранить прозрачность. Цвет заливки можно поменять в настройках справа до преобразования.", "JPG cannot store transparency. You can change the fill color in the settings on the right before converting."] },
        { q: ["Какое качество поставить?", "Which quality should I set?"], a: ["Для просмотра на экране хватает 80–85%, для печати лучше 92% и выше.", "80 to 85% is enough for viewing on screen; for print, use 92% or higher."] },
        { q: ["Можно ли вернуть PNG обратно?", "Can I convert it back to PNG?"], a: ["Формат сменить можно, но прозрачность и потерянные детали не вернутся. Сохраните исходный PNG.", "You can change the format, but transparency and lost detail will not return. Keep the original PNG."] },
      ],
    },
  },
];

/** Данные страницы по адресу: основной инструмент или страница под запрос. */
export function getPage(slug: string) {
  const landing = LANDINGS.find((l) => l.slug === slug);
  if (landing) return { ...landing, related: [] as { slug: string; title: L }[] };
  const tool = getTool(slug);
  if (!tool) return null;
  return {
    slug,
    tool: tool.runs ?? tool.slug,
    title: tool.heading ?? tool.title,
    desc: tool.desc,
    content: TOOL_CONTENT[tool.slug],
    related: LANDINGS.filter((l) => l.tool === tool.slug).map(({ slug, title }) => ({ slug, title })),
  };
}
