import { InfoPage } from "@/components/InfoPage";

export default function NotFound() {
  return (
    <InfoPage
      title={{ ru: "Страница не найдена", en: "Page not found" }}
      sections={[
        {
          q: { ru: "Такого инструмента нет", en: "There is no such tool" },
          a: { ru: "Проверьте адрес или выберите инструмент на главной.", en: "Check the address or pick a tool on the home page." },
        },
      ]}
    />
  );
}
