import type { Metadata } from "next";
import { InfoPage } from "@/components/InfoPage";

export const metadata: Metadata = { title: "Помощь" };

export default function Page() {
  return (
    <InfoPage
      title={{ ru: "Помощь", en: "Help" }}
      sections={[
        {
          q: { ru: "Как обработать изображение или PDF?", en: "How do I process an image or PDF?" },
          a: {
            ru: "Выберите инструмент, добавьте файлы кнопкой, перетаскиванием или из буфера обмена (Ctrl+V), настройте параметры справа и нажмите синюю кнопку. Один файл скачается сразу, несколько — одним ZIP-архивом.",
            en: "Pick a tool, add files with the button, by dragging or from the clipboard (Ctrl+V), set the options on the right and press the blue button. One file downloads directly, several come as a single ZIP.",
          },
        },
        {
          q: { ru: "Почему не открывается PDF?", en: "Why does my PDF not open?" },
          a: {
            ru: "Чаще всего документ защищён паролем. Снимите защиту в программе, где он создан, и загрузите файл снова. Повреждённые PDF сервис тоже не открывает.",
            en: "Most often the document is password protected. Remove the protection in the program that created it and upload the file again. Damaged PDFs do not open either.",
          },
        },
        {
          q: { ru: "Есть ли ограничения по размеру?", en: "Are there size limits?" },
          a: {
            ru: "Сервис их не устанавливает, но они есть у браузера: до 16 384 пикселей по стороне и до 150 мегапикселей на картинку. На телефонах предел ниже.",
            en: "We set none, but browsers do: up to 16,384 pixels per side and 150 megapixels per image. Phones allow less.",
          },
        },
        {
          q: { ru: "Что происходит с анимированными GIF?", en: "What happens to animated GIFs?" },
          a: {
            ru: "Инструменты берут первый кадр и сохраняют его как обычную картинку. Собрать новую анимацию можно из нескольких JPG в инструменте «Преобразовать из JPG».",
            en: "Tools take the first frame and save it as a still image. You can build a new animation from several JPGs in “Convert from JPG”.",
          },
        },
        {
          q: { ru: "Почему не открывается HEIC?", en: "Why does my HEIC not open?" },
          a: {
            ru: "Некоторые новые варианты HEIC браузер прочитать не может. Попробуйте открыть сайт в Safari или экспортировать фото с iPhone как JPG.",
            en: "Browsers cannot read some newer HEIC variants. Try Safari, or export the photo from your iPhone as JPG.",
          },
        },
      ]}
    />
  );
}
