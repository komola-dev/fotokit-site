"use client";

import { ADS_ENABLED } from "@/lib/site";
import { useApp } from "./Providers";

/**
 * Единый рекламный блок сайта. До вставки кода содержит заглушку «Реклама».
 *
 * КАК ВСТАВИТЬ НАСТОЯЩУЮ РЕКЛАМУ
 * ------------------------------
 * Шаг 1. Подключите скрипт рекламной сети один раз в app/layout.tsx (внутри <body>):
 *
 *   import Script from "next/script";
 *
 *   Google AdSense:
 *     <Script async strategy="afterInteractive" crossOrigin="anonymous"
 *       src="https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=ca-pub-ВАШ_ID" />
 *
 *   Яндекс РСЯ:
 *     <Script id="yandex-rtb" strategy="afterInteractive">{`window.yaContextCb=window.yaContextCb||[]`}</Script>
 *     <Script async strategy="afterInteractive" src="https://yandex.ru/ads/system/context.js" />
 *
 * Шаг 2. Укажите ID рекламных блоков в поле slotId объекта SLOTS ниже (для каждой позиции свой).
 *
 * Шаг 3. Замените содержимое, отмеченное «↓↓↓ КОД РЕКЛАМЫ ↓↓↓», одним из вариантов:
 *
 *   Google AdSense:
 *     useEffect(() => {
 *       try { ((window as any).adsbygoogle ||= []).push({}); } catch {}
 *     }, []);
 *     <ins className="adsbygoogle" style={{ display: "block", width: "100%", height: "100%" }}
 *          data-ad-client="ca-pub-ВАШ_ID" data-ad-slot={slot.slotId} />
 *
 *   Яндекс РСЯ (id контейнера уникален для каждого показа, поэтому берём useId):
 *     const id = `ya-${useId().replace(/\W/g, "")}`;
 *     useEffect(() => {
 *       const w = window as any;
 *       (w.yaContextCb ||= []).push(() =>
 *         w.Ya.Context.AdvManager.render({ blockId: slot.slotId, renderTo: id }));
 *     }, [id, slot.slotId]);
 *     <div id={id} />
 *
 * Шаг 4. Поставьте ADS_ENABLED = true в lib/site.ts: пока там false, рекламные места скрыты.
 *
 * Размер контейнера оставьте фиксированным: тогда страница не «прыгает» при загрузке объявления.
 */

export type AdPosition = "top-horizontal" | "side-vertical" | "bottom";

const SLOTS: Record<AdPosition, { slotId: string; size: string; box: string }> = {
  // Над сеткой инструментов и над загруженными файлами: 728×90, на телефоне 320×100
  "top-horizontal": { slotId: "", size: "728 × 90 / 320 × 100", box: "h-[100px] w-full max-w-[320px] md:h-[90px] md:max-w-[728px]" },
  // По бокам экрана результата: 160×600, на широких экранах 300×600; на телефоне скрыт
  "side-vertical": { slotId: "", size: "160 × 600 / 300 × 600", box: "hidden h-[600px] w-[160px] lg:flex min-[1500px]:w-[300px]" },
  // Под сеткой инструментов и внизу экрана результата: 728×90, на телефоне 300×250
  bottom: { slotId: "", size: "728 × 90 / 300 × 250", box: "h-[250px] w-[300px] md:h-[90px] md:w-full md:max-w-[728px]" },
};

export function AdBanner({ position, className = "" }: { position: AdPosition; className?: string }) {
  const { t } = useApp();
  const slot = SLOTS[position];
  if (!ADS_ENABLED) return null;
  return (
    <aside
      aria-label={t("Реклама", "Advertisement")}
      data-ad-position={position}
      className={`mx-auto flex shrink-0 items-center justify-center overflow-hidden rounded-lg ${slot.box} ${className}`}
    >
      {/* ↓↓↓ КОД РЕКЛАМЫ ↓↓↓ — замените этот <div> кодом AdSense или РСЯ (шаг 3 выше) */}
      <div className="flex h-full w-full flex-col items-center justify-center rounded-lg border border-dashed border-[#c3c8d8] bg-[#eceef5] px-2 text-center text-muted">
        <span className="text-sm font-medium">{t("Реклама", "Advertisement")}</span>
        <span className="text-xs">{slot.size}</span>
      </div>
      {/* ↑↑↑ КОНЕЦ КОДА РЕКЛАМЫ ↑↑↑ */}
    </aside>
  );
}
