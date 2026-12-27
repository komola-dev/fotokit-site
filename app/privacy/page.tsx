import type { Metadata } from "next";
import { InfoPage } from "@/components/InfoPage";
import { CONTACT_EMAIL, LEGAL_UPDATED, OWNER_NAME, SITE_NAME } from "@/lib/site";

export const metadata: Metadata = {
  title: "Политика конфиденциальности",
  description: `Какие данные использует ${SITE_NAME}, как обрабатываются файлы и как работают cookie рекламных сетей.`,
};

export default function Page() {
  return (
    <InfoPage
      title={{ ru: "Политика конфиденциальности", en: "Privacy Policy" }}
      updated={LEGAL_UPDATED}
      sections={[
        {
          q: { ru: "Коротко", en: "In short" },
          a: {
            ru: `Эта политика объясняет, какие данные обрабатываются, когда вы пользуетесь сайтом ${SITE_NAME}. Ваши изображения и документы остаются на вашем устройстве. Регистрация не нужна.`,
            en: `This policy explains what data is processed when you use ${SITE_NAME}. Your images and documents stay on your device. No account is required.`,
          },
        },
        {
          q: { ru: "Кто отвечает за сайт", en: "Who runs this site" },
          a: {
            ru: `Владелец сайта — ${OWNER_NAME.ru}. По вопросам о данных и конфиденциальности пишите на ${CONTACT_EMAIL}.`,
            en: `The site owner is ${OWNER_NAME.en}. For questions about data and privacy, write to ${CONTACT_EMAIL}.`,
          },
        },
        {
          q: { ru: "Ваши файлы", en: "Your files" },
          a: {
            ru: "Все файлы обрабатываются локально, в вашем браузере. Они не отправляются на наш сервер и не сохраняются на нём. Мы не видим ни сами файлы, ни их названия, ни результат обработки.\nФайлы находятся в памяти вкладки, пока вы с ними работаете, и исчезают, когда вы удаляете их или закрываете страницу.",
            en: "All files are processed locally in your browser. They are not sent to our server and are not stored on it. We cannot see the files, their names or the results.\nFiles stay in the memory of the tab while you work and disappear when you delete them or close the page.",
          },
        },
        {
          q: { ru: "Настройки в браузере", en: "Settings in your browser" },
          a: {
            ru: "Сайт сохраняет в локальном хранилище браузера две записи: выбранный язык и согласие на использование cookie. Они нужны, чтобы не спрашивать вас повторно. Удалить их можно в настройках браузера, очистив данные сайта.",
            en: "The site keeps two entries in your browser's local storage: the selected language and your cookie consent. They let us avoid asking you again. You can remove them by clearing site data in your browser settings.",
          },
        },
        {
          q: { ru: "Технические данные", en: "Technical data" },
          a: {
            ru: "Когда вы открываете страницу, хостинг-провайдер получает стандартные сведения о запросе: IP-адрес, тип браузера, адрес страницы и время. Они нужны для работы сайта и защиты от атак. Срок их хранения определяет провайдер.",
            en: "When you open a page, the hosting provider receives standard request data: IP address, browser type, page address and time. It is needed to run the site and protect it from attacks. The provider determines how long it is kept.",
          },
        },
        {
          q: { ru: "Нейросеть для удаления фона", en: "AI model for background removal" },
          a: {
            ru: "Инструмент «Удалить фон» скачивает модель нейросети с сервера компании IMG.LY (staticimgly.com). При этом IMG.LY, как и любой сайт, получает ваш IP-адрес и сведения о браузере. Сами фотографии туда не отправляются: модель работает на вашем устройстве. Остальные инструменты к этому серверу не обращаются.",
            en: "The Remove background tool downloads an AI model from a server run by IMG.LY (staticimgly.com). Like any website, IMG.LY then receives your IP address and browser details. Your photos are not sent there: the model runs on your device. The other tools do not contact this server.",
          },
          links: [{ href: "https://img.ly/privacy-policy", label: { ru: "Политика конфиденциальности IMG.LY", en: "IMG.LY Privacy Policy" } }],
        },
        {
          q: { ru: "Cookie и реклама", en: "Cookies and advertising" },
          a: {
            ru: "Сайт бесплатный и может показывать рекламу сторонних сетей: Google AdSense и Рекламной сети Яндекса (РСЯ).\nСторонние поставщики, в том числе Google и Яндекс, используют cookie, чтобы показывать объявления с учётом ваших прошлых посещений этого и других сайтов. Рекламные cookie позволяют Google и его партнёрам подбирать объявления на основе посещений этого и других сайтов в интернете.\nРекламные сети могут получать IP-адрес, сведения о браузере и устройстве, идентификаторы cookie и данные о показах и кликах. Они обрабатывают их по своим правилам. Доступа к вашим файлам у нас нет, поэтому рекламным сетям мы их не передаём.",
            en: "The site is free and may show ads from third-party networks: Google AdSense and the Yandex Advertising Network.\nThird-party vendors, including Google and Yandex, use cookies to serve ads based on your prior visits to this website or other websites. Google's use of advertising cookies enables it and its partners to serve ads to you based on your visits to this site and/or other sites on the Internet.\nAdvertising networks may receive your IP address, browser and device details, cookie identifiers and data on ad views and clicks. They process it under their own policies. We have no access to your files, so we do not pass them to advertising networks.",
          },
          links: [
            { href: "https://policies.google.com/technologies/partner-sites", label: { ru: "Как Google использует данные сайтов-партнёров", en: "How Google uses data from partner sites" } },
            { href: "https://yandex.ru/legal/confidential/", label: { ru: "Политика конфиденциальности Яндекса", en: "Yandex Privacy Policy" } },
          ],
        },
        {
          q: { ru: "Как отказаться от персональной рекламы", en: "How to opt out of personalized ads" },
          a: {
            ru: "Персонализацию можно отключить в настройках рекламных сетей. Cookie можно запретить или удалить в настройках браузера: инструменты сайта продолжат работать, а реклама станет менее подходящей для вас.",
            en: "You can turn off personalization in the settings of the advertising networks. You can also block or delete cookies in your browser: the tools will keep working, and ads will become less relevant to you.",
          },
          links: [
            { href: "https://adssettings.google.com", label: { ru: "Настройки рекламы Google", en: "Google Ads Settings" } },
            { href: "https://yandex.ru/tune/adv", label: { ru: "Настройки рекламы Яндекса", en: "Yandex ad settings" } },
            { href: "https://www.aboutads.info/choices/", label: { ru: "Отказ от рекламы других поставщиков (aboutads.info)", en: "Opt out of other vendors (aboutads.info)" } },
          ],
        },
        {
          q: { ru: "Обращения через форму", en: "Messages from the contact form" },
          a: {
            ru: "Форма на странице «Контакты» открывает письмо в вашей почтовой программе. Мы получаем только то, что вы отправили сами: адрес, имя и текст письма. Эти данные используются, чтобы ответить вам.",
            en: "The form on the Contact page opens a message in your email app. We receive only what you send yourself: your address, name and message. We use this data to reply to you.",
          },
        },
        {
          q: { ru: "Ваши права", en: "Your rights" },
          a: {
            ru: `Вы можете узнать, какие ваши данные у нас есть, попросить исправить или удалить их и отозвать согласие. Напишите на ${CONTACT_EMAIL}.`,
            en: `You can ask what data we hold about you, have it corrected or deleted, and withdraw your consent. Write to ${CONTACT_EMAIL}.`,
          },
        },
        {
          q: { ru: "Изменения политики", en: "Changes to this policy" },
          a: {
            ru: "Если правила изменятся, мы опубликуем новую версию на этой странице и обновим дату в начале.",
            en: "If the rules change, we will publish the new version on this page and update the date at the top.",
          },
        },
      ]}
    />
  );
}
