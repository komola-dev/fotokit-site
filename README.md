# Fotokit — инструменты для изображений и PDF в браузере

29 инструментов для изображений и PDF на Next.js (App Router), TypeScript и Tailwind CSS. Файлы обрабатываются на устройстве пользователя и не отправляются на сервер, поэтому сайту хватает бесплатного хостинга.

## Запуск

Нужен Node.js 22.13 или новее.

```bash
npm install
npm run dev        # разработка: http://localhost:3000
```

Рабочая сборка:

```bash
npm run build      # готовый сайт появится в папке out
npm start          # посмотреть его на своём компьютере
```

`npm run typecheck` проверяет только типы. При первой сборке нужен интернет: Next.js скачивает шрифты Google и дальше отдаёт их с вашего домена.

## Инструменты

| Категория | Инструмент | Адрес |
| --- | --- | --- |
| Оптимизировать | Сжать изображение | `/compress-image` |
| | Увеличить изображение | `/upscale-image` |
| | Удалить фон | `/remove-background` |
| Создать | Генератор мемов | `/meme-generator` |
| | Редактор фотографий | `/photo-editor` |
| Изменить | Изменить размер | `/resize-image` |
| | Обрезать изображение | `/crop-image` |
| | Повернуть изображение | `/rotate-image` |
| Преобразовать | В PNG | `/convert-to-png`, `/jpg-to-png` |
| | В JPG | `/convert-to-jpg`, `/png-to-jpg` |
| | Из JPG (PNG, WebP, GIF, PDF) | `/convert-from-jpg` |
| | HTML и текст в изображение | `/html-to-image` |
| | Изображения в PDF | `/images-to-pdf` |
| Безопасность | Водяной знак | `/watermark-image` |
| | Размыть лица и области | `/blur-image` |

### PDF (раздел `/pdf`)

| Категория | Инструмент | Адрес |
| --- | --- | --- |
| Организовать | Объединить PDF | `/merge-pdf` |
| | Разделить PDF | `/split-pdf` |
| | Организовать PDF | `/organize-pdf` |
| | Удалить страницы | `/remove-pages` |
| Оптимизировать | Сжать PDF | `/compress-pdf` |
| Преобразовать в PDF | JPG в PDF (экран общий с `/images-to-pdf`) | `/jpg-to-pdf` |
| | HTML и текст в PDF | `/html-to-pdf` |
| Преобразовать из PDF | PDF в JPG | `/pdf-to-jpg` |
| | Извлечь изображения | `/extract-images` |
| | PDF в Markdown | `/pdf-to-markdown` |
| Изменить PDF | Повернуть PDF | `/rotate-pdf` |
| | Номера страниц | `/page-numbers` |
| | Водяной знак | `/watermark-pdf` |
| | Подписать PDF | `/sign-pdf` |

`/jpg-to-png` и `/png-to-jpg` — страницы под поисковые запросы: рабочий экран общий, а заголовок и текст свои. Новые добавляются в [lib/landings.ts](lib/landings.ts) и сами попадают в `sitemap.xml`.

Порядок карточек: `POPULAR` в [lib/tools.ts](lib/tools.ts) для изображений и порядок списка в [lib/pdf-tools.ts](lib/pdf-tools.ts) для PDF.

## Удаление фона с помощью ИИ

Работает на библиотеке [`@imgly/background-removal`](https://github.com/imgly/background-removal-js), в отдельном потоке браузера. Код — [lib/image/ai.ts](lib/image/ai.ts) и [lib/image/ai-worker.ts](lib/image/ai-worker.ts).

- **Лицензия.** Библиотека распространяется по AGPL-3.0. Поэтому и этот проект открыт под AGPL-3.0 (файл [LICENSE](LICENSE)), а в подвале сайта есть ссылка на исходный код. Если захотите закрыть код, сначала уберите библиотеку или купите коммерческую лицензию у IMG.LY.
- **Модель** (около 56 МБ) браузер скачивает с `staticimgly.com`. Чтобы раздавать её со своего хостинга, выложите файлы пакета и укажите их адрес в `publicPath` в `ai-worker.ts`. Учтите расход трафика и поправьте текст в `/privacy` и `/security`.

## Как подключить рекламу

Все рекламные места выводит один компонент — [components/AdBanner.tsx](components/AdBanner.tsx). Пока `ADS_ENABLED = false` в [lib/site.ts](lib/site.ts), рекламные места скрыты. Вставьте код и поставьте `true`.

| `position` | Где показывается | Размер |
| --- | --- | --- |
| `top-horizontal` | над сеткой инструментов и над файлами | 728×90, на телефоне 320×100 |
| `side-vertical` | по бокам экрана результата | 160×600, от 1500 px — 300×600, на телефоне скрыт |
| `bottom` | под сеткой инструментов и внизу результата | 728×90, на телефоне 300×250 |

### Google AdSense

1. Добавьте сайт в AdSense, дождитесь одобрения и создайте три блока, по одному на позицию.
2. Подключите скрипт в `app/layout.tsx`, внутри `<body>`:

   ```tsx
   import Script from "next/script";

   <Script
     async
     strategy="afterInteractive"
     crossOrigin="anonymous"
     src="https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=ca-pub-ВАШ_ID"
   />
   ```

3. В `AdBanner.tsx` впишите номера блоков в `slotId` объекта `SLOTS`.
4. Там же замените `<div>` между метками «КОД РЕКЛАМЫ» и добавьте вызов показа:

   ```tsx
   import { useEffect } from "react";

   useEffect(() => {
     try {
       ((window as any).adsbygoogle ||= []).push({});
     } catch {}
   }, []);

   <ins
     className="adsbygoogle"
     style={{ display: "block", width: "100%", height: "100%" }}
     data-ad-client="ca-pub-ВАШ_ID"
     data-ad-slot={slot.slotId}
   />
   ```

5. Вставьте строку из кабинета AdSense в [public/ads.txt](public/ads.txt). Файл лежит в `public/`, потому что только оттуда Next.js отдаёт его по адресу `https://ваш-домен/ads.txt`.

### Яндекс РСЯ

1. Создайте три RTB-блока в кабинете РСЯ. Их ID выглядят как `R-A-1234567-1`.
2. Подключите скрипт в `app/layout.tsx`:

   ```tsx
   import Script from "next/script";

   <Script id="yandex-rtb" strategy="afterInteractive">{`window.yaContextCb=window.yaContextCb||[]`}</Script>
   <Script async strategy="afterInteractive" src="https://yandex.ru/ads/system/context.js" />
   ```

3. Впишите ID блоков в `slotId` и замените заглушку в `AdBanner.tsx`:

   ```tsx
   import { useEffect, useId } from "react";

   const id = `ya-${useId().replace(/\W/g, "")}`;
   useEffect(() => {
     const w = window as any;
     (w.yaContextCb ||= []).push(() =>
       w.Ya.Context.AdvManager.render({ blockId: slot.slotId, renderTo: id }),
     );
   }, [id, slot.slotId]);

   <div id={id} />
   ```

### Перед отправкой на модерацию

1. Проверьте почту и имя владельца: `CONTACT_EMAIL` и `OWNER_NAME` в [lib/site.ts](lib/site.ts).
2. Прочитайте `/privacy` и `/terms` и дополните их под себя: например, укажите страну и хостинг. Это шаблон, а не юридическая консультация. После правок обновите `LEGAL_UPDATED`.
3. Домен `https://myfotokit.com` задан в `DOMAIN` в [lib/site.ts](lib/site.ts): из него строятся `sitemap.xml`, `robots.txt` и мета-теги. После публикации добавьте `https://myfotokit.com/sitemap.xml` в Google Search Console и Яндекс Вебмастер.
4. Заполните `public/ads.txt`.

### Согласие на cookie

Уведомление с кнопкой «Принять» — [components/CookieBanner.tsx](components/CookieBanner.tsx). Само по себе оно не задерживает рекламу. Чтобы скрипты загружались только после согласия, вынесите их в клиентский компонент и подключите его в `app/layout.tsx`:

```tsx
"use client";
import Script from "next/script";
import { useCookieConsent } from "@/lib/consent";

export function AdScripts() {
  if (!useCookieConsent()) return null;
  return <Script async src="…" />;
}
```

Для посетителей из ЕЭЗ, Великобритании и Швейцарии Google требует сертифицированную платформу согласия (CMP). Это уведомление её не заменяет. Бесплатное окно от Google включается в AdSense: **Конфиденциальность и сообщения**.

## Деплой на Cloudflare Pages

Сайт статический: сервер, база данных и переменные окружения не нужны.

1. В панели Cloudflare откройте **Workers & Pages → Create → Pages → Connect to Git** и выберите репозиторий.
2. Укажите настройки сборки:

   | Поле | Значение |
   | --- | --- |
   | Production branch | `main` |
   | Framework preset | `None` |
   | Build command | `npm run build` |
   | Build output directory | `out` |

   Команда должна быть именно `npm run build`. С `npx next build` не скопируются файлы в `public/vendor`, и инструменты PDF не заработают.
3. Нажмите **Save and Deploy**. Версия Node.js берётся из файла `.node-version`.
4. Свой домен подключается во вкладке **Custom domains**. Он должен совпадать с `DOMAIN` в `lib/site.ts` (сейчас `https://myfotokit.com`).

Каждый `git push` в `main` обновляет сайт автоматически.

Собирайте через Git, а не загружайте папку `out` с Windows вручную: Next.js под Windows неверно называет файлы предзагрузки. Сайт работает и так, но браузер получает лишние ошибки 404.

## Деплой на Vercel

Переменные окружения и база данных не нужны.

**Через GitHub**

1. Загрузите проект в репозиторий:

   ```bash
   git init
   git add .
   git commit -m "Initial commit"
   git branch -M main
   git remote add origin https://github.com/ВАШ_ЛОГИН/ВАШ_РЕПОЗИТОРИЙ.git
   git push -u origin main
   ```

2. На [vercel.com/new](https://vercel.com/new) выберите репозиторий и нажмите **Deploy**. Next.js определится сам.
3. Свой домен подключается в **Settings → Domains**.

**Через терминал:** `npx vercel`, затем `npx vercel --prod`.

Бесплатный тариф Hobby рассчитан на некоммерческие проекты, а сайт с рекламой Vercel относит к коммерческим. Перед включением рекламы проверьте [условия](https://vercel.com/docs/limits/fair-use-guidelines): может понадобиться тариф Pro или другой хостинг.

## Что поменять под себя

- **Название** — `lib/site.ts`; логотип — `components/Logo.tsx` и `app/icon.svg`.
- **Цвета** — блок `@theme` в `app/globals.css`.
- **Инструменты, тексты и категории** — `lib/tools.ts`.
- **Готовые размеры** в «Изменить размер» — список `SIZES` в `components/tool/SettingsPanel.tsx`.
- **Перевод** — тексты лежат рядом с местом показа: `t("Русский", "English")`.
- **Почта и дата документов** — `lib/site.ts`; тексты — `app/privacy`, `app/terms`, `app/contact`.
- **Тексты под инструментами** — `lib/tool-content.ts`.

## Как добавить статью

Положите в `content/articles` два файла: `adres-stati.ru.md` и `adres-stati.en.md`. Статья появится по адресу `/articles/adres-stati` после сборки.

```md
---
title: Заголовок
description: Одно предложение для карточки и поисковиков.
tools: compress-image, crop-image
order: 11
---
Первый абзац.

## Подзаголовок

- пункт списка
```

`tools` и `order` нужны только в русском файле. Поддерживаются подзаголовки `##`, абзацы, списки, таблицы, `**жирный**` и `[ссылки](/адрес)`. Блоки разделяйте пустой строкой.

## Структура

```
app/                  страницы; app/[tool] — общий маршрут инструментов
components/           шапка, главная, реклама, модальные окна
components/tool/      рабочий экран, настройки, превью, результат
components/layers/    текст, фигуры и таблицы поверх фото или страницы
components/pdf/       экраны PDF: миниатюры страниц, подпись, HTML в PDF
lib/image/            обработка изображений
lib/tools.ts          список инструментов для изображений
lib/pdf-tools.ts      список инструментов PDF
lib/pdf/              операции с PDF: страницы, текст, номера, знак, подпись
content/articles/     статьи в Markdown
scripts/              копирует воркеры и данные pdf.js в public/vendor
```

## Ограничения

- **Удаление фона** нейросетью занимает 5–20 секунд на фото, на слабых устройствах дольше. Волосы, мех и стекло иногда нужно поправить кистью. Для логотипов и подписей есть мгновенный способ «По цвету».
- **Увеличение** сглаживает и добавляет резкость, но не дорисовывает детали, как нейросети.
- **Лица** нужно выделять вручную, автоматического поиска нет.
- **Сжатие PDF.** Слабый уровень пережимает картинки внутри документа и сохраняет текст; CMYK, JPEG 2000 и факсовые форматы он не трогает. Рекомендуемый и максимальный ещё и рисуют страницы в JPEG и отдают более лёгкий вариант: текст тогда нельзя выделить, ссылки и формы не работают. Качество и DPI задаются в `PDF_LEVELS` в `lib/image/compress-pdf.ts`. Файлы под паролем не открываются.
- **PDF в Markdown** не распознаёт сканы. Таблицы и колонки превращаются в простой текст.
- **HTML в PDF** сохраняет страницы картинками. В режиме «Текст» текст настоящий, но символы, которых нет в шрифте Liberation Sans (эмодзи, иероглифы, ₽, узбекские қ, ғ, ҳ), переводят весь документ в картинки.
- **Текст и таблицы на страницах PDF** ложатся поверх документа картинками около 300 dpi: их нельзя выделить, а прежний текст документа не редактируется. Код — `lib/layers.ts` и `components/layers/`.
- **Шрифты слоёв** Arial, Georgia и другие системные берутся с устройства. Golos Text, Oswald и Caveat загружаются с сайта и одинаковы везде.
- **Подпись в PDF** — изображение, а не электронная подпись с сертификатом.
- **Объединить, разделить, удалить, организовать**: закладки, внутренние ссылки и заполняемые поля в новый файл не переходят.
- **Анимированные GIF** открываются как первый кадр.
- **GIF, BMP и AVIF** после редактирования сохраняются в PNG, HEIC — в JPG. В генераторе мемов (PNG, JPG), удалении фона (PNG, JPG, WebP) и редакторе фото (PNG, JPG, WebP, PDF) формат выбирает пользователь.
- **Размер файла до обработки** считается настоящей обработкой в фоне. Для картинок больше 30 Мп и PDF тяжелее 15 МБ он показывается только после неё.
- **HEIC** читает библиотека heic2any. Некоторые новые варианты файлов с iPhone она может не открыть.
- **WebP** умеют сохранять не все версии Safari. Тогда сервис предложит PNG.
- **Размер картинки** — до 16 384 px по стороне и 150 Мп, на телефонах меньше.

## Лицензия

© 2026 Komola. Код распространяется по лицензии [GNU AGPL-3.0](LICENSE). Исходный код: https://github.com/komola-dev/fotokit-site

Если меняете сайт, загружайте изменения в этот репозиторий: код по ссылке в подвале должен соответствовать опубликованной версии. У сторонних библиотек свои лицензии, они указаны в их пакетах.
