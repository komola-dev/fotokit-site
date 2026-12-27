import type { Metadata } from "next";
import { ContactForm } from "@/components/ContactForm";
import { InfoPage } from "@/components/InfoPage";
import { SITE_NAME } from "@/lib/site";

export const metadata: Metadata = { title: "Контакты", description: `Как связаться с владельцем сайта ${SITE_NAME}.` };

export default function Page() {
  return (
    <InfoPage
      title={{ ru: "Контакты", en: "Contact" }}
      sections={[
        {
          q: { ru: "Напишите нам", en: "Write to us" },
          a: {
            ru: "Расскажите об ошибке, предложите инструмент или задайте вопрос о рекламе и сотрудничестве. Если что-то не работает, укажите браузер и название инструмента.",
            en: "Report a bug, suggest a tool or ask about advertising and partnership. If something does not work, tell us your browser and the name of the tool.",
          },
        },
      ]}
    >
      <ContactForm />
    </InfoPage>
  );
}
