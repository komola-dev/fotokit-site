"use client";

import { RotateCcw, RotateCw, Undo2 } from "lucide-react";
import type { Corner, PageRef, PdfOptions } from "@/lib/pdf/pages";
import type { ToolSlug } from "@/lib/tools";
import { useApp } from "../Providers";
import { ColorField, Field, NumberField, PanelButton, Segmented, Slider, TextField } from "../ui";

export function PdfSettings({ slug, count, pages, setPages, reset, options: o, set }: {
  slug: ToolSlug; count: number; pages: PageRef[]; setPages: (fn: (p: PageRef[]) => PageRef[]) => void; reset: () => void;
  options: PdfOptions; set: (p: Partial<PdfOptions>) => void;
}) {
  const { t } = useApp();
  const ranges = (label: string, hint: string) => (
    <label className="block text-sm font-semibold">
      {label}
      <input
        value={o.ranges}
        data-ranges
        placeholder={count > 3 ? "1-3, 5" : "1"}
        onChange={(e) => set({ ranges: e.target.value })}
        className="mt-1.5 w-full rounded-lg border border-line px-3 py-2.5 text-base font-normal tabular-nums placeholder:text-[#7b8197]"
      />
      <span className="mt-2 block font-normal leading-snug text-muted">{hint}</span>
    </label>
  );
  const note = (text: string) => <p className="text-sm leading-snug text-muted">{text}</p>;

  switch (slug) {
    case "split-pdf":
      return (
        <>
          <Segmented value={o.splitMode} onChange={(splitMode) => set({ splitMode })} options={[{ value: "ranges", label: t("Нужные страницы", "Chosen pages") }, { value: "every", label: t("Разбить на части", "Split into parts") }]} />
          {o.splitMode === "ranges" ? (
            <>
              {ranges(t("Страницы", "Pages"), t("Нажимайте на миниатюры или введите номера: 1-3, 5, 8-10.", "Click the thumbnails or type numbers: 1-3, 5, 8-10."))}
              <Field label={t("Как сохранить", "How to save")}>
                <Segmented value={o.splitJoin} onChange={(splitJoin) => set({ splitJoin })} options={[{ value: true, label: t("Одним PDF", "One PDF") }, { value: false, label: t("Каждый диапазон отдельно", "Each range separately") }]} />
              </Field>
              <PanelButton disabled={!o.ranges} onClick={() => set({ ranges: "" })}><Undo2 size={16} />{t("Снять выбор", "Clear selection")}</PanelButton>
            </>
          ) : (
            <>
              <NumberField label={t("Страниц в каждом файле", "Pages per file")} value={o.splitEvery} max={Math.max(1, count - 1)} onChange={(splitEvery) => set({ splitEvery })} />
              {note(t(`Получится файлов: ${Math.ceil(count / o.splitEvery)}. Они скачаются одним ZIP-архивом.`, `You will get ${Math.ceil(count / o.splitEvery)} files in one ZIP.`))}
            </>
          )}
        </>
      );

    case "remove-pages":
      return (
        <>
          {ranges(t("Удалить страницы", "Pages to remove"), t("Нажимайте на миниатюры или введите номера: 2, 4-6.", "Click the thumbnails or type numbers: 2, 4-6."))}
          <PanelButton disabled={!o.ranges} onClick={() => set({ ranges: "" })}><Undo2 size={16} />{t("Снять выбор", "Clear selection")}</PanelButton>
        </>
      );

    case "organize-pdf":
      return (
        <>
          <p className="leading-relaxed text-muted">
            {t("Перетаскивайте страницы или двигайте их стрелками. Кнопки под миниатюрой делают копию и убирают страницу.", "Drag pages or move them with the arrows. The buttons below each thumbnail copy or drop the page.")}
          </p>
          <PanelButton onClick={() => setPages((p) => [...p].reverse())}>{t("В обратном порядке", "Reverse order")}</PanelButton>
          <PanelButton onClick={reset}><Undo2 size={16} />{t("Вернуть как было", "Reset")}</PanelButton>
        </>
      );

    case "rotate-pdf": {
      const all = (deg: number) => setPages((p) => p.map((x) => ({ ...x, rotate: x.rotate + deg })));
      return (
        <>
          <Field label={t("Повернуть все страницы", "Rotate all pages")} hint={t("Чтобы повернуть одну страницу, нажмите на её миниатюру.", "To rotate a single page, click its thumbnail.")}>
            <div className="grid grid-cols-3 gap-1.5">
              <PanelButton onClick={() => all(-90)} aria-label={t("Все влево на 90°", "All left 90°")}><RotateCcw size={16} />{t("Влево", "Left")} 90°</PanelButton>
              <PanelButton onClick={() => all(90)} aria-label={t("Все вправо на 90°", "All right 90°")}><RotateCw size={16} />{t("Вправо", "Right")} 90°</PanelButton>
              <PanelButton onClick={() => all(180)} aria-label={t("Все на 180°", "All 180°")}>180°</PanelButton>
            </div>
          </Field>
          <PanelButton disabled={!pages.some((p) => p.rotate % 360)} onClick={reset}><Undo2 size={16} />{t("Сбросить", "Reset")}</PanelButton>
        </>
      );
    }

    case "page-numbers": {
      const places: [Corner, string, string][] = [
        ["tl", "↖", t("Сверху слева", "Top left")], ["tc", "↑", t("Сверху по центру", "Top center")], ["tr", "↗", t("Сверху справа", "Top right")],
        ["bl", "↙", t("Снизу слева", "Bottom left")], ["bc", "↓", t("Снизу по центру", "Bottom center")], ["br", "↘", t("Снизу справа", "Bottom right")],
      ];
      return (
        <>
          <Field label={t("Место номера", "Position")} hint={places.find((p) => p[0] === o.numPos)![2]}>
            <Segmented value={o.numPos} cols={3} onChange={(numPos) => set({ numPos })} options={places.map(([value, label, title]) => ({ value, label: <span className="text-lg">{label}</span>, title }))} />
          </Field>
          <Field label={t("Вид", "Style")}>
            <Segmented value={o.numFormat} onChange={(numFormat) => set({ numFormat })} options={[{ value: "n", label: "1" }, { value: "of", label: "1 / 10" }, { value: "word", label: t("Страница 1 из 10", "Page 1 of 10") }]} />
          </Field>
          <div className="grid grid-cols-2 items-end gap-3">
            <NumberField label={t("Нумеровать со страницы", "Start on page")} value={o.numFrom} max={count} onChange={(numFrom) => set({ numFrom })} />
            <NumberField label={t("Первый номер", "First number")} value={o.numStart} min={0} max={99999} onChange={(numStart) => set({ numStart })} />
          </div>
          <Slider label={t("Размер шрифта", "Font size")} value={o.numSize} min={6} max={40} unit={t(" пт", " pt")} onChange={(numSize) => set({ numSize })} />
          <Slider label={t("Отступ от края", "Distance from edge")} value={o.numMargin} min={5} max={100} unit={t(" пт", " pt")} onChange={(numMargin) => set({ numMargin })} />
          <ColorField label={t("Цвет", "Color")} value={o.numColor} onChange={(numColor) => set({ numColor })} />
        </>
      );
    }

    case "watermark-pdf":
      return (
        <>
          <TextField label={t("Текст знака", "Watermark text")} value={o.wmText} placeholder={t("Например, ЧЕРНОВИК", "For example, DRAFT")} onChange={(wmText) => set({ wmText })} />
          <Field label={t("Расположение", "Layout")}>
            <Segmented value={o.wmTile} onChange={(wmTile) => set({ wmTile })} options={[{ value: false, label: t("По центру", "Centered") }, { value: true, label: t("По всей странице", "Tiled") }]} />
          </Field>
          <Slider label={t("Размер", "Size")} value={o.wmSize} min={10} max={120} unit="%" onChange={(wmSize) => set({ wmSize })} />
          <Slider label={t("Непрозрачность", "Opacity")} value={o.wmOpacity} min={5} max={100} unit="%" onChange={(wmOpacity) => set({ wmOpacity })} />
          <Slider label={t("Угол", "Angle")} value={o.wmAngle} min={-90} max={90} unit="°" onChange={(wmAngle) => set({ wmAngle })} />
          <ColorField label={t("Цвет", "Color")} value={o.wmColor} onChange={(wmColor) => set({ wmColor })} />
          {ranges(t("На каких страницах", "Which pages"), t("Оставьте поле пустым, чтобы добавить знак на все.", "Leave empty to stamp every page."))}
        </>
      );
  }
  return null;
}

