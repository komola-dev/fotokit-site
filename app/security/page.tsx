import type { Metadata } from "next";
import { InfoPage } from "@/components/InfoPage";

export const metadata: Metadata = { title: "Безопасность" };

export default function Page() {
  return (
    <InfoPage
      title={{ ru: "Безопасность файлов", en: "File security" }}
      sections={[
        {
          q: { ru: "Файлы не покидают устройство", en: "Files stay on your device" },
          a: {
            ru: "Вся обработка идёт в вашем браузере. У сервиса нет сервера, который принимал бы изображения, поэтому хранить или просматривать их негде.",
            en: "All processing runs in your browser. There is no server that receives images, so there is nowhere to store or view them.",
          },
        },
        {
          q: { ru: "Удаление фона с помощью ИИ", en: "AI background removal" },
          a: {
            ru: "Нейросеть тоже работает на вашем устройстве. С сервера IMG.LY скачивается только сама модель, фотография туда не отправляется.",
            en: "The AI also runs on your device. Only the model is downloaded from the IMG.LY server; your photo is not sent there.",
          },
        },
        {
          q: { ru: "Когда файлы удаляются", en: "When files are removed" },
          a: {
            ru: "Изображения находятся в памяти вкладки. Они исчезают, когда вы нажимаете «Удалить», переходите к другому инструменту из меню или закрываете вкладку.",
            en: "Images live in the memory of the tab. They disappear when you press Delete, open another tool from the menu or close the tab.",
          },
        },
        {
          q: { ru: "Метаданные снимков", en: "Photo metadata" },
          a: {
            ru: "При обработке картинка перерисовывается, поэтому EXIF с координатами съёмки и моделью камеры в результат не попадает. Исключение — сжатие: если файл уже оптимален, вы получите его без изменений, вместе с метаданными.",
            en: "Images are redrawn during processing, so EXIF data such as location and camera model is not kept. The exception is compression: if a file is already optimal, you get it back unchanged, metadata included.",
          },
        },
        {
          q: { ru: "Размытие областей", en: "Blurred areas" },
          a: {
            ru: "Размытие меняет сами пиксели, вернуть их из готового файла нельзя. Для паролей и номеров документов выбирайте высокую силу: слабое размытие иногда можно прочитать.",
            en: "Blur changes the pixels themselves and cannot be undone in the saved file. Use high strength for passwords and document numbers: weak blur can sometimes be read.",
          },
        },
      ]}
    />
  );
}
