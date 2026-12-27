import type { Metadata } from "next";
import { InfoPage } from "@/components/InfoPage";
import { CONTACT_EMAIL, LEGAL_UPDATED, OWNER_NAME, SITE_NAME } from "@/lib/site";

export const metadata: Metadata = {
  title: "Условия использования",
  description: `Правила использования бесплатных инструментов ${SITE_NAME}.`,
};

export default function Page() {
  return (
    <InfoPage
      title={{ ru: "Условия использования", en: "Terms of Use" }}
      updated={LEGAL_UPDATED}
      sections={[
        {
          q: { ru: "Согласие с условиями", en: "Acceptance" },
          a: {
            ru: `Пользуясь сайтом ${SITE_NAME}, вы соглашаетесь с этими условиями и политикой конфиденциальности. Если вы не согласны, не используйте сайт.`,
            en: `By using ${SITE_NAME} you agree to these terms and to the Privacy Policy. If you do not agree, please do not use the site.`,
          },
          links: [{ href: "/privacy", label: { ru: "Политика конфиденциальности", en: "Privacy Policy" } }],
        },
        {
          q: { ru: "Владелец сайта", en: "Site owner" },
          a: {
            ru: `Владелец сайта — ${OWNER_NAME.ru}. Почта для связи: ${CONTACT_EMAIL}.`,
            en: `The site owner is ${OWNER_NAME.en}. Contact email: ${CONTACT_EMAIL}.`,
          },
        },
        {
          q: { ru: "Что делает сервис", en: "What the service does" },
          a: {
            ru: "Сайт даёт бесплатные инструменты для обработки изображений и PDF. Они работают в вашем браузере, без регистрации. Набор инструментов и их возможности могут меняться.",
            en: "The site offers free tools for processing images and PDFs. They run in your browser and need no account. The set of tools and their features may change.",
          },
        },
        {
          q: { ru: "Права на файлы", en: "Rights to your files" },
          a: {
            ru: "Файлы и результаты их обработки принадлежат вам или их правообладателям. Мы не получаем на них никаких прав. Обрабатывайте только те материалы, которые вы вправе использовать.",
            en: "Files and the results belong to you or to their rights holders. We gain no rights to them. Process only material you are entitled to use.",
          },
        },
        {
          q: { ru: "Что запрещено", en: "What is not allowed" },
          a: {
            ru: "Нельзя использовать сайт, чтобы нарушать закон или права других людей: например, подделывать документы, удалять чужие знаки авторства или создавать оскорбительные материалы. Нельзя мешать работе сайта, взламывать его и искусственно накручивать показы и клики по рекламе.",
            en: "Do not use the site to break the law or violate the rights of others, for example to forge documents, remove someone else's authorship marks or create abusive material. Do not disrupt or attack the site or artificially inflate ad views and clicks.",
          },
        },
        {
          q: { ru: "Без гарантий", en: "No warranty" },
          a: {
            ru: "Сервис предоставляется «как есть». Мы стараемся, чтобы он работал без ошибок, но не можем этого гарантировать. Результат зависит от файла, браузера и устройства. Сохраняйте оригиналы и проверяйте результат перед использованием.",
            en: "The service is provided “as is”. We try to keep it free of errors but cannot guarantee that. Results depend on the file, browser and device. Keep your originals and check the result before using it.",
          },
        },
        {
          q: { ru: "Ответственность", en: "Liability" },
          a: {
            ru: "В пределах, допустимых законом, владелец сайта не отвечает за потерю данных, упущенную выгоду и другие убытки, связанные с использованием сайта. Это не ограничивает права, которые закон даёт потребителям.",
            en: "To the extent permitted by law, the site owner is not liable for loss of data, lost profits or other damages related to the use of the site. This does not limit rights that the law grants to consumers.",
          },
        },
        {
          q: { ru: "Реклама и чужие сайты", en: "Ads and third-party sites" },
          a: {
            ru: "На сайте могут быть реклама и ссылки на сторонние ресурсы. За их содержание, товары и услуги отвечают их владельцы.",
            en: "The site may contain ads and links to third-party resources. Their owners are responsible for the content, goods and services.",
          },
        },
        {
          q: { ru: "Изменения и связь", en: "Changes and contact" },
          a: {
            ru: `Мы можем обновлять условия. Новая версия действует с даты публикации на этой странице. Вопросы присылайте на ${CONTACT_EMAIL}.`,
            en: `We may update these terms. A new version applies from the date it is published on this page. Send questions to ${CONTACT_EMAIL}.`,
          },
        },
      ]}
    />
  );
}
