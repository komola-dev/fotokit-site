"use client";

import {
  FlipHorizontal2, FlipVertical2, Link2, Pipette, Eraser, RotateCcw, RotateCw, Sparkles, Undo2, Upload, Brush,
} from "lucide-react";
import { decode, fitInto } from "@/lib/image/core";
import { pickedFormat, type Item } from "@/lib/image/process";
import { cropPixels, defaultCrop, targetSize } from "@/lib/image/transforms";
import { DEFAULTS, type Edit, type Preset, type Settings, type WmPosition } from "@/lib/settings";
import type { L, ToolSlug } from "@/lib/tools";
import { useApp } from "../Providers";
import { brushMode } from "./Stage";
import { ColorField, Field, NumberField, PanelButton, Segmented, SelectField, Slider, TextField, Toggle } from "../ui";

export interface PanelProps {
  slug: ToolSlug;
  items: Item[];
  active: Item;
  settings: Settings;
  set: (p: Partial<Settings>) => void;
  edits: Record<string, Edit>;
  /** Меняет правки одного файла (id) или всех сразу ("all"). */
  editItems: (id: string, fn: (e: Edit, item: Item) => Partial<Edit>) => void;
}

/** Отражение «по экрану»: у повёрнутой картинки меняется и знак угла. */
export const flip = (axis: "h" | "v") => (e: Edit): Partial<Edit> =>
  axis === "h" ? { flipH: !e.flipH, angle: -(e.angle ?? 0) } : { flipV: !e.flipV, angle: -(e.angle ?? 0) };
export const turn = (deg: number) => (e: Edit): Partial<Edit> => ({ angle: (e.angle ?? 0) + deg });

const SIZES: { name: L; w: number; h: number }[] = [
  { name: { ru: "Пост Instagram", en: "Instagram post" }, w: 1080, h: 1080 },
  { name: { ru: "История / Reels / TikTok", en: "Story / Reels / TikTok" }, w: 1080, h: 1920 },
  { name: { ru: "Обложка YouTube", en: "YouTube thumbnail" }, w: 1280, h: 720 },
  { name: { ru: "Аватар / Профиль", en: "Avatar / Profile" }, w: 500, h: 500 },
  { name: { ru: "Документ A4", en: "A4 document" }, w: 2480, h: 3508 },
  { name: { ru: "Фото 3×4", en: "Photo 3×4 cm" }, w: 354, h: 472 },
];

function SaveFormat({ settings: s, set, active }: PanelProps) {
  const { t } = useApp();
  const value = pickedFormat(active, s);
  return (
    <Field
      label={t("Формат сохранения", "Save as")}
      hint={value === "png"
        ? t("Картинка скачается в формате PNG: без потерь, с прозрачностью, но тяжелее.", "The picture downloads as PNG: lossless, keeps transparency, but heavier.")
        : t("Картинка скачается в формате JPG: файл легче, прозрачные места станут белыми.", "The picture downloads as JPG: a lighter file, transparent areas turn white.")}
    >
      <Segmented value={value} onChange={(saveAs) => set({ saveAs })} options={[{ value: "png", label: "PNG" }, { value: "jpeg", label: "JPG" }]} />
    </Field>
  );
}

export function SettingsPanel(p: PanelProps) {
  const { t } = useApp();
  const { settings: s, set, active, items } = p;
  const edit = p.edits[active.id] ?? {};
  const many = items.length > 1;

  switch (p.slug) {
    case "compress-image":
      return (
        <>
          <Field label={t("Уровень сжатия", "Compression level")}>
            <Segmented
              value={s.quality}
              onChange={(quality) => set({ quality })}
              options={[
                { value: 50, label: t("Сильное", "Strong") },
                { value: 75, label: t("Среднее", "Medium") },
                { value: 90, label: t("Слабое", "Light") },
              ]}
            />
          </Field>
          <Slider
            label={t("Качество", "Quality")} value={s.quality} min={10} max={100} unit="%" onChange={(quality) => set({ quality })}
            hint={t("Чем ниже качество, тем легче файл. Размер в пикселях не меняется.", "Lower quality means a lighter file. Pixel size stays the same.")}
          />
        </>
      );

    case "compress-pdf":
      return (
        <>
          <Field label={t("Уровень сжатия", "Compression level")}>
            <Segmented
              cols={1}
              value={s.pdfLevel}
              onChange={(pdfLevel) => set({ pdfLevel })}
              options={([
                ["light", t("Слабое сжатие", "Light compression"), t("Высокое качество, 150 DPI", "High quality, 150 DPI")],
                ["medium", t("Рекомендуемое сжатие", "Recommended compression"), t("Баланс веса и качества, 120 DPI", "Balance of size and quality, 120 DPI")],
                ["strong", t("Максимальное сжатие", "Maximum compression"), t("Минимальный вес, 96 DPI", "Smallest size, 96 DPI")],
              ] as const).map(([value, name, note]) => ({
                value,
                label: <span className="py-0.5"><span className="block text-[15px] font-semibold">{name}</span><span className="mt-0.5 block font-normal text-muted">{note}</span></span>,
              }))}
            />
          </Field>
          {s.pdfLevel === "strong" && (
            <p data-strong-hint className="rounded-lg border border-[#ecd08a] bg-[#fff8e6] p-3 text-sm leading-snug">
              {t("Подходит для больших сканов и фото-документов. Мелкий шрифт может стать менее чётким.", "Best for large scans and photo documents. Small print may become less sharp.")}
            </p>
          )}
          <Toggle label={t("Удалить метаданные (автор, программа, даты)", "Remove metadata (author, software, dates)")} checked={s.pdfStrip} onChange={(pdfStrip) => set({ pdfStrip })} />
          <p className="text-sm leading-snug text-muted">
            {t(
              s.pdfLevel === "light"
                ? "Сжимаются только картинки внутри документа. Текст останется чётким, его можно выделять и искать. Электронная подпись станет недействительной."
                : "Страницы могут стать картинками, если так файл легче. Тогда текст нельзя выделить, а ссылки и поля форм не работают. Электронная подпись станет недействительной.",
              s.pdfLevel === "light"
                ? "Only the images inside the document are compressed. Text stays sharp, selectable and searchable. A digital signature becomes invalid."
                : "Pages may become pictures if that makes the file lighter. Text then cannot be selected, and links and form fields stop working. A digital signature becomes invalid.",
            )}
          </p>
        </>
      );

    case "upscale-image":
      return (
        <>
          <Field label={t("Увеличить в", "Enlarge by")}>
            <Segmented value={s.upscale} onChange={(upscale) => set({ upscale })} options={[2, 3, 4].map((v) => ({ value: v, label: `${v}×` }))} />
          </Field>
          <SizeNote from={[active.width, active.height]} to={[active.width * s.upscale, active.height * s.upscale]} />
          <Toggle label={t("Добавить резкость", "Sharpen")} checked={s.sharpen} onChange={(sharpen) => set({ sharpen })} />
          <p className="text-sm leading-snug text-muted">
            {t(
              "Картинка увеличивается сглаживанием. Новых деталей, как у нейросетей, это не добавит.",
              "The picture is enlarged by smooth scaling. It does not invent new detail like AI upscalers do.",
            )}
          </p>
        </>
      );

    case "remove-background": {
      const ai = s.bgMethod === "ai";
      const mode = brushMode(s);
      const edited = !!edit.strokes?.length || (!ai && !!edit.picks?.length);
      return (
        <>
          <Field
            label={t("Способ", "Method")}
            hint={
              ai
                ? t("Нейросеть сама находит человека, животное или предмет. Подходит для любых фотографий.", "The AI finds the person, animal or object by itself. Works for any photo.")
                : t("Мгновенно убирает однотонный фон. Подходит для логотипов, подписей и печатей.", "Instantly removes a solid background. Good for logos, signatures and stamps.")
            }
          >
            <Segmented value={s.bgMethod} onChange={(bgMethod) => set({ bgMethod })} options={[{ value: "ai", label: <><Sparkles size={16} />{t("ИИ", "AI")}</> }, { value: "color", label: t("По цвету", "By color") }]} />
          </Field>
          {!ai && <Toggle label={t("Убрать фон по краям автоматически", "Remove background from the edges automatically")} checked={s.bgAuto} onChange={(bgAuto) => set({ bgAuto })} />}
          <Field
            label={ai ? t("Поправить края", "Refine edges") : t("Инструмент", "Tool")}
            hint={
              mode === "pick"
                ? t("Нажмите на картинке на цвет, который нужно убрать.", "Click a color on the picture to remove it.")
                : mode === "erase"
                  ? t("Ведите по картинке, чтобы стереть лишнее.", "Drag over the picture to erase.")
                  : t("Ведите по картинке, чтобы вернуть стёртое.", "Drag over the picture to bring pixels back.")
            }
          >
            <Segmented
              value={mode}
              onChange={(bgMode) => set({ bgMode })}
              options={[
                ...(ai ? [] : [{ value: "pick" as const, label: <><Pipette size={16} />{t("Цвет", "Color")}</> }]),
                { value: "erase", label: <><Eraser size={16} />{t("Ластик", "Erase")}</> },
                { value: "restore", label: <><Brush size={16} />{t("Вернуть", "Restore")}</> },
              ]}
            />
          </Field>
          {mode !== "pick" && <Slider label={t("Размер кисти", "Brush size")} value={s.bgBrush} min={1} max={25} onChange={(bgBrush) => set({ bgBrush })} />}
          {!ai && <>
          <Slider label={t("Допуск цвета", "Color tolerance")} value={s.bgTolerance} min={0} max={60} unit="%" onChange={(bgTolerance) => set({ bgTolerance })} hint={t("Увеличьте, если остаются пятна фона.", "Increase if spots of background remain.")} />
          <Slider label={t("Мягкость края", "Edge softness")} value={s.bgSoft} min={0} max={30} unit="%" onChange={(bgSoft) => set({ bgSoft })} />
          <Toggle label={t("Удалять цвет по всей картинке, а не только связную область", "Remove the color everywhere, not just the connected area")} checked={s.bgGlobal} onChange={(bgGlobal) => set({ bgGlobal })} />
          </>}
          <div className="grid grid-cols-2 gap-2">
            <PanelButton
              disabled={!edited}
              onClick={() => p.editItems(active.id, (e) => (e.strokes?.length ? { strokes: e.strokes.slice(0, -1) } : { picks: e.picks?.slice(0, -1) }))}
            >
              <Undo2 size={16} />{t("Отменить", "Undo")}
            </PanelButton>
            <PanelButton disabled={!edited} onClick={() => p.editItems(active.id, () => ({ strokes: [], picks: [] }))}>
              {t("Сбросить", "Reset")}
            </PanelButton>
          </div>
          <p className="text-sm leading-snug text-muted">{t("Результат сохраняется в PNG с прозрачным фоном.", "The result is saved as a PNG with a transparent background.")}</p>
        </>
      );
    }

    case "meme-generator":
      return (
        <>
          <TextField label={t("Текст сверху", "Top text")} value={s.memeTop} onChange={(memeTop) => set({ memeTop })} />
          <TextField label={t("Текст снизу", "Bottom text")} value={s.memeBottom} onChange={(memeBottom) => set({ memeBottom })} />
          <SaveFormat {...p} />
          <Slider label={t("Размер текста", "Text size")} value={s.memeSize} min={4} max={25} onChange={(memeSize) => set({ memeSize })} />
          <ColorField label={t("Цвет текста", "Text color")} value={s.memeColor} onChange={(memeColor) => set({ memeColor })} />
          <ColorField label={t("Цвет обводки", "Outline color")} value={s.memeStroke} onChange={(memeStroke) => set({ memeStroke })} />
          <Toggle label={t("Заглавными буквами", "Uppercase")} checked={s.memeUpper} onChange={(memeUpper) => set({ memeUpper })} />
          {many && <p className="text-sm text-muted">{t("Подписи добавятся на все картинки.", "Captions are added to every picture.")}</p>}
        </>
      );

    case "photo-editor": {
      const presets: [Preset, string][] = [
        ["none", t("Без фильтра", "None")], ["bw", t("Ч/Б", "B&W")], ["sepia", t("Сепия", "Sepia")], ["vintage", t("Винтаж", "Vintage")],
        ["warm", t("Тёплый", "Warm")], ["cold", t("Холодный", "Cold")], ["vivid", t("Яркий", "Vivid")], ["invert", t("Негатив", "Invert")],
      ];
      const { preset, brightness, contrast, saturation, warmth, softBlur } = DEFAULTS;
      return (
        <>
          <SaveFormat {...p} />
          <Field label={t("Фильтр", "Filter")}>
            <Segmented value={s.preset} cols={2} onChange={(v) => set({ preset: v })} options={presets.map(([value, label]) => ({ value, label }))} />
          </Field>
          <Slider label={t("Яркость", "Brightness")} value={s.brightness} min={-100} max={100} onChange={(v) => set({ brightness: v })} />
          <Slider label={t("Контраст", "Contrast")} value={s.contrast} min={-100} max={100} onChange={(v) => set({ contrast: v })} />
          <Slider label={t("Насыщенность", "Saturation")} value={s.saturation} min={-100} max={100} onChange={(v) => set({ saturation: v })} />
          <Slider label={t("Теплота", "Warmth")} value={s.warmth} min={-100} max={100} onChange={(v) => set({ warmth: v })} />
          <Slider label={t("Размытие", "Blur")} value={s.softBlur} min={0} max={100} onChange={(v) => set({ softBlur: v })} />
          <PanelButton onClick={() => set({ preset, brightness, contrast, saturation, warmth, softBlur })}><Undo2 size={16} />{t("Сбросить", "Reset")}</PanelButton>
        </>
      );
    }

    case "resize-image": {
      const to = targetSize(active.width, active.height, s);
      const free = targetSize(active.width, active.height, { ...s, noEnlarge: false });
      const other = (by: "w" | "h", v: number) =>
        !s.resizeLock ? {} : by === "w" ? { resizeH: Math.max(1, Math.round((v * active.height) / active.width)) } : { resizeW: Math.max(1, Math.round((v * active.width) / active.height)) };
      return (
        <>
          <Segmented
            value={s.resizeMode}
            onChange={(resizeMode) => set({ resizeMode })}
            options={[{ value: "px", label: t("В пикселях", "Pixels") }, { value: "percent", label: t("В процентах", "Percent") }]}
          />
          {s.resizeMode === "px" ? (
            <>
              <div className="grid grid-cols-2 gap-3">
                <NumberField label={t("Ширина, px", "Width, px")} value={free.w} onChange={(v) => set({ resizeW: v, resizeBy: "w", ...other("w", v) })} />
                <NumberField label={t("Высота, px", "Height, px")} value={free.h} onChange={(v) => set({ resizeH: v, resizeBy: "h", ...other("h", v) })} />
              </div>
              <Toggle label={t("Сохранять пропорции", "Keep aspect ratio")} checked={s.resizeLock} onChange={(resizeLock) => set({ resizeLock, resizeW: free.w, resizeH: free.h })} />
              {!s.resizeLock && (
                <Field label={t("Если пропорции другие", "If the ratio differs")}>
                  <Segmented value={s.resizeFit} onChange={(resizeFit) => set({ resizeFit })} options={[{ value: "cover", label: t("Обрезать края", "Crop edges") }, { value: "contain", label: t("Добавить поля", "Add margins") }, { value: "stretch", label: t("Растянуть", "Stretch") }]} />
                </Field>
              )}
              {!s.resizeLock && s.resizeFit === "contain" && <ColorField label={t("Цвет полей", "Margin color")} value={s.resizeBg} onChange={(resizeBg) => set({ resizeBg })} />}
              <Field label={t("Готовые размеры", "Ready sizes")}>
                <div className="grid gap-1.5" data-sizes>
                  {SIZES.map((z) => (
                    <button
                      key={z.name.en}
                      type="button"
                      aria-pressed={!s.resizeLock && s.resizeW === z.w && s.resizeH === z.h}
                      onClick={() => set({ resizeW: z.w, resizeH: z.h, resizeLock: false, noEnlarge: false })}
                      className="flex min-h-11 items-center justify-between gap-2 rounded-lg border border-line px-3 py-2 text-left text-sm font-medium hover:border-brand aria-pressed:border-brand aria-pressed:bg-brand-tint aria-pressed:text-brand-dark"
                    >
                      {t(z.name)}<span className="shrink-0 tabular-nums text-muted">{z.w} × {z.h}</span>
                    </button>
                  ))}
                </div>
              </Field>
            </>
          ) : (
            <>
              <Segmented value={s.resizePercent} onChange={(resizePercent) => set({ resizePercent })} options={[25, 50, 75, 100].map((v) => ({ value: v, label: `${v}%` }))} />
              <Slider label={t("Процент от оригинала", "Percent of original")} value={s.resizePercent} min={1} max={300} unit="%" onChange={(resizePercent) => set({ resizePercent })} />
            </>
          )}
          <Toggle label={t("Не увеличивать, если картинка меньше", "Do not enlarge smaller pictures")} checked={s.noEnlarge} onChange={(noEnlarge) => set({ noEnlarge })} />
          <SizeNote from={[active.width, active.height]} to={[to.w, to.h]} />
          <PanelButton
            disabled={to.w === active.width && to.h === active.height}
            onClick={() => set({ resizeW: 0, resizeH: 0, resizeLock: true, resizePercent: 100 })}
          >
            <Undo2 size={16} />{t("Вернуть исходный размер", "Restore original size")}
          </PanelButton>
        </>
      );
    }

    case "crop-image": {
      const rect = edit.crop ?? defaultCrop(active.width, active.height, s.cropRatio);
      const px = cropPixels(rect, active.width, active.height);
      const norm = s.cropRatio ? (s.cropRatio * active.height) / active.width : null;
      const put = (k: "x" | "y" | "w" | "h", v: number) =>
        p.editItems(active.id, () => {
          const r = { ...rect };
          if (k === "x") r.x = Math.min(v / active.width, 1 - r.w);
          if (k === "y") r.y = Math.min(v / active.height, 1 - r.h);
          if (k === "w") { r.w = Math.min(v / active.width, 1); if (norm) r.h = r.w / norm; }
          if (k === "h") { r.h = Math.min(v / active.height, 1); if (norm) r.w = r.h * norm; }
          const over = Math.max(r.w, r.h, 1);
          r.w /= over; r.h /= over;
          r.x = Math.min(r.x, 1 - r.w);
          r.y = Math.min(r.y, 1 - r.h);
          return { crop: r };
        });
      return (
        <>
          <Field label={t("Пропорции", "Aspect ratio")}>
            <Segmented<number | null>
              value={s.cropRatio}
              cols={3}
              onChange={(cropRatio) => { set({ cropRatio }); p.editItems("all", () => ({ crop: undefined })); }}
              options={[
                { value: null, label: t("Свободно", "Free") }, { value: 1, label: "1:1" }, { value: 4 / 3, label: "4:3" },
                { value: 3 / 4, label: "3:4" }, { value: 3 / 2, label: "3:2" }, { value: 2 / 3, label: "2:3" },
                { value: 16 / 9, label: "16:9" }, { value: 9 / 16, label: "9:16" }, { value: 4 / 5, label: "4:5" },
              ]}
            />
          </Field>
          <div className="grid grid-cols-2 gap-3">
            <NumberField label={t("Ширина, px", "Width, px")} value={px.w} max={active.width} onChange={(v) => put("w", v)} />
            <NumberField label={t("Высота, px", "Height, px")} value={px.h} max={active.height} onChange={(v) => put("h", v)} />
            <NumberField label={t("Слева, px", "Left, px")} value={px.x} min={0} max={active.width} onChange={(v) => put("x", v)} />
            <NumberField label={t("Сверху, px", "Top, px")} value={px.y} min={0} max={active.height} onChange={(v) => put("y", v)} />
          </div>
          <PanelButton onClick={() => p.editItems(active.id, () => ({ crop: undefined }))}><Undo2 size={16} />{t("Сбросить рамку", "Reset frame")}</PanelButton>
          {many && (
            <>
              {!s.cropRatio && <PanelButton onClick={() => p.editItems("all", () => ({ crop: rect }))}>{t("Применить рамку ко всем", "Apply frame to all")}</PanelButton>}
              <p className="text-sm leading-snug text-muted">{t("У каждой картинки своя рамка. Выберите картинку в списке ниже, чтобы настроить её.", "Each picture has its own frame. Select a picture in the list to adjust it.")}</p>
            </>
          )}
        </>
      );
    }

    case "rotate-image":
      return (
        <>
          <Field label={many ? t("Повернуть все", "Rotate all") : t("Повернуть", "Rotate")}>
            <div className="grid grid-cols-3 gap-2">
              <PanelButton onClick={() => p.editItems("all", turn(-90))}><RotateCcw size={16} />90°</PanelButton>
              <PanelButton onClick={() => p.editItems("all", turn(90))}><RotateCw size={16} />90°</PanelButton>
              <PanelButton onClick={() => p.editItems("all", turn(180))}><RotateCw size={16} />180°</PanelButton>
            </div>
          </Field>
          <Field label={many ? t("Отразить все", "Flip all") : t("Отразить", "Flip")}>
            <div className="space-y-2">
              <PanelButton onClick={() => p.editItems("all", flip("h"))}><FlipHorizontal2 size={16} />{t("По горизонтали", "Horizontally")}</PanelButton>
              <PanelButton onClick={() => p.editItems("all", flip("v"))}><FlipVertical2 size={16} />{t("По вертикали", "Vertically")}</PanelButton>
            </div>
          </Field>
          <PanelButton onClick={() => p.editItems("all", () => ({ angle: 0, flipH: false, flipV: false }))}><Undo2 size={16} />{t("Сбросить", "Reset")}</PanelButton>
          {many && <p className="text-sm leading-snug text-muted">{t("Чтобы повернуть одну картинку, используйте кнопку на её карточке.", "To rotate a single picture, use the button on its card.")}</p>}
        </>
      );

    case "convert-to-png":
      return (
        <p className="text-sm leading-relaxed text-muted">
          {t(
            "Настраивать ничего не нужно: PNG сохраняет каждый пиксель и прозрачность. Файл может стать тяжелее исходного. У анимированных GIF берётся первый кадр.",
            "Nothing to set up: PNG keeps every pixel and transparency. The file may get larger than the source. For animated GIFs the first frame is used.",
          )}
        </p>
      );

    case "convert-to-jpg":
      return (
        <>
          <Slider label={t("Качество JPG", "JPG quality")} value={s.jpgQuality} min={10} max={100} unit="%" onChange={(jpgQuality) => set({ jpgQuality })} />
          <ColorField label={t("Цвет вместо прозрачности", "Color behind transparency")} value={s.jpgBg} onChange={(jpgBg) => set({ jpgBg })} />
          <p className="text-sm leading-snug text-muted">{t("JPG не поддерживает прозрачность. У анимированных GIF берётся первый кадр.", "JPG has no transparency. For animated GIFs the first frame is used.")}</p>
        </>
      );

    case "convert-from-jpg":
      return (
        <>
          <Field label={t("Целевой формат", "Target format")}>
            <Segmented value={s.target} cols={4} onChange={(target) => set({ target })} options={[{ value: "png", label: "PNG" }, { value: "webp", label: "WebP" }, { value: "gif", label: "GIF" }, { value: "pdf", label: "PDF" }]} />
          </Field>
          {s.target === "png" && <p className="text-sm leading-snug text-muted">{t("PNG сохраняет картинку без новых потерь, но файл станет тяжелее.", "PNG adds no further loss, but the file gets larger.")}</p>}
          {s.target === "webp" && <Slider label={t("Качество WebP", "WebP quality")} value={s.webpQuality} min={10} max={100} unit="%" onChange={(webpQuality) => set({ webpQuality })} />}
          {s.target === "gif" && (
            <>
              <Segmented value={s.gifAnimated} onChange={(gifAnimated) => set({ gifAnimated })} options={[{ value: false, label: t("Отдельные GIF", "Separate GIFs") }, { value: true, label: t("Одна анимация", "One animation") }]} />
              {s.gifAnimated && (
                <Slider
                  label={t("Показ кадра", "Frame duration")} value={s.gifDelay} min={0.1} max={5} step={0.1} unit={t(" с", " s")} onChange={(gifDelay) => set({ gifDelay })}
                  hint={many ? t("Кадры идут в порядке карточек, до 1000 px по стороне.", "Frames follow the card order, up to 1000 px per side.") : t("Добавьте ещё хотя бы одну картинку.", "Add at least one more picture.")}
                />
              )}
            </>
          )}
          {s.target === "pdf" && <PdfSettings {...p} />}
        </>
      );

    case "images-to-pdf":
      return <PdfSettings {...p} />;

    case "merge-pdf":
      return (
        <p className="leading-relaxed text-muted">
          {t(
            "Документы склеятся в том порядке, в котором стоят карточки. Перетащите их или нажимайте стрелки под карточкой.",
            "Documents are joined in the order of the cards. Drag them or use the arrows below each card.",
          )}
        </p>
      );

    case "pdf-to-jpg":
      return <RasterSettings {...p} />;

    case "extract-images":
      return (
        <>
          <Field
            label={t("Что сохранить", "What to save")}
            hint={s.extractFrom === "images"
              ? t("Фото и рисунки, вставленные в документ, в их собственном размере. Схемы из линий и текст картинками не считаются.", "Photos and pictures embedded in the document, at their own size. Line drawings and text do not count as images.")
              : t("Каждая страница станет отдельной картинкой.", "Every page becomes a separate picture.")}
          >
            <Segmented value={s.extractFrom} onChange={(extractFrom) => set({ extractFrom })} options={[{ value: "images", label: t("Картинки из документа", "Embedded images") }, { value: "pages", label: t("Страницы целиком", "Whole pages") }]} />
          </Field>
          <RasterSettings {...p} noDpi={s.extractFrom === "images"} />
        </>
      );

    case "pdf-to-markdown":
      return (
        <>
          <Field
            label={t("Формат файла", "File format")}
            hint={s.textFormat === "md"
              ? t("Заголовки и списки получат разметку Markdown. Удобно для заметок, сайтов и нейросетей.", "Headings and lists get Markdown markup. Handy for notes, websites and AI tools.")
              : t("Простой текст строка в строку, без разметки.", "Plain text line by line, with no markup.")}
          >
            <Segmented value={s.textFormat} onChange={(textFormat) => set({ textFormat })} options={[{ value: "md", label: "Markdown (.md)" }, { value: "txt", label: t("Текст (.txt)", "Text (.txt)") }]} />
          </Field>
          <p className="text-sm leading-snug text-muted">
            {t("Сканы без текстового слоя не распознаются. Таблицы и колонки могут перемешаться.", "Scans without a text layer are not recognized. Tables and columns may get mixed up.")}
          </p>
        </>
      );

    case "watermark-image": {
      const spots: WmPosition[] = ["tl", "tc", "tr", "ml", "mc", "mr", "bl", "bc", "br"];
      const names: Record<string, string> = {
        tl: t("Сверху слева", "Top left"), tc: t("Сверху по центру", "Top center"), tr: t("Сверху справа", "Top right"),
        ml: t("Слева", "Left"), mc: t("По центру", "Center"), mr: t("Справа", "Right"),
        bl: t("Снизу слева", "Bottom left"), bc: t("Снизу по центру", "Bottom center"), br: t("Снизу справа", "Bottom right"),
      };
      return (
        <>
          <Segmented value={s.wmKind} onChange={(wmKind) => set({ wmKind })} options={[{ value: "text", label: t("Текст", "Text") }, { value: "logo", label: t("Логотип", "Logo") }]} />
          {s.wmKind === "text" ? (
            <>
              <TextField label={t("Текст знака", "Watermark text")} value={s.wmText} placeholder="© 2026" onChange={(wmText) => set({ wmText })} />
              <SelectField label={t("Шрифт", "Font")} value={s.wmFont} options={["Arial", "Georgia", "Verdana", "Times New Roman", "Courier New", "Impact"]} onChange={(wmFont) => set({ wmFont })} />
              <ColorField label={t("Цвет", "Color")} value={s.wmColor} onChange={(wmColor) => set({ wmColor })} />
            </>
          ) : (
            <label className="flex min-h-12 cursor-pointer items-center justify-center gap-2 rounded-lg border-2 border-dashed border-line px-3 py-3 text-sm font-medium focus-within:border-brand hover:border-brand">
              <Upload size={18} className="shrink-0" />
              <span className="truncate">{s.wmLogoName || t("Выбрать логотип", "Choose a logo")}</span>
              <input
                type="file"
                accept="image/*"
                className="sr-only"
                data-logo-input
                onChange={async (e) => {
                  const f = e.target.files?.[0];
                  if (!f) return;
                  try {
                    set({ wmLogo: fitInto(await decode(f), 1500), wmLogoName: f.name });
                  } catch {
                    set({ wmLogo: null, wmLogoName: t("Не удалось открыть, выберите другой", "Could not open, choose another") });
                  }
                }}
              />
            </label>
          )}
          <Field label={t("Положение", "Position")}>
            <div className="flex items-stretch gap-3">
              <div className="grid grid-cols-3 gap-1">
                {spots.map((v) => (
                  <button key={v} type="button" aria-label={names[v]} title={names[v]} aria-pressed={s.wmPos === v} onClick={() => set({ wmPos: v })}
                    className="group grid size-10 place-items-center rounded-md border border-line hover:border-brand aria-pressed:border-brand aria-pressed:bg-brand">
                    <span className="size-2 rounded-full bg-[#9aa0b5] group-aria-pressed:bg-white" />
                  </button>
                ))}
              </div>
              <button type="button" aria-pressed={s.wmPos === "tile"} onClick={() => set({ wmPos: "tile" })}
                className="flex-1 rounded-lg border border-line px-2 text-sm font-medium hover:border-brand aria-pressed:border-brand aria-pressed:bg-brand-tint aria-pressed:text-brand-dark">
                {t("Мозаика на всю картинку", "Tile over the picture")}
              </button>
            </div>
          </Field>
          <Slider label={t("Размер", "Size")} value={s.wmSize} min={2} max={50} onChange={(wmSize) => set({ wmSize })} />
          <Slider label={t("Непрозрачность", "Opacity")} value={s.wmOpacity} min={5} max={100} unit="%" onChange={(wmOpacity) => set({ wmOpacity })} />
          <Slider label={t("Наклон", "Rotation")} value={s.wmRotate} min={-90} max={90} unit="°" onChange={(wmRotate) => set({ wmRotate })} />
        </>
      );
    }

    case "blur-image":
      return (
        <>
          <p className="rounded-lg bg-brand-tint p-3 text-sm leading-snug">
            {t("Обведите на картинке лицо или область, которую нужно скрыть. Областей может быть сколько угодно.", "Drag over a face or area on the picture to hide it. Add as many areas as you need.")}
          </p>
          <Field label={t("Эффект", "Effect")}>
            <Segmented value={s.blurMode} onChange={(blurMode) => set({ blurMode })} options={[{ value: "blur", label: t("Размытие", "Blur") }, { value: "pixel", label: t("Пиксели", "Pixelate") }]} />
          </Field>
          <Field label={t("Форма", "Shape")}>
            <Segmented value={s.blurShape} onChange={(blurShape) => set({ blurShape })} options={[{ value: "rect", label: t("Прямоугольник", "Rectangle") }, { value: "ellipse", label: t("Овал", "Oval") }]} />
          </Field>
          <Slider label={t("Сила", "Strength")} value={s.blurStrength} min={10} max={100} unit="%" onChange={(blurStrength) => set({ blurStrength })} />
          <PanelButton disabled={!edit.regions?.length} onClick={() => p.editItems(active.id, () => ({ regions: [] }))}>{t("Убрать все области", "Remove all areas")}</PanelButton>
        </>
      );

    default:
      return null;
  }
}

function SizeNote({ from, to }: { from: [number, number]; to: [number, number] }) {
  return (
    <p className="flex items-center gap-2 rounded-lg bg-surface p-3 text-sm tabular-nums">
      <span className="text-muted">{from[0]} × {from[1]}</span>
      <Link2 size={14} className="text-muted" aria-hidden />
      <strong data-target-size>{to[0]} × {to[1]} px</strong>
    </p>
  );
}

function RasterSettings({ settings: s, set, noDpi }: PanelProps & { noDpi?: boolean }) {
  const { t } = useApp();
  return (
    <>
      <Field
        label={t("Формат картинок", "Picture format")}
        hint={s.pdfRaster === "jpeg" ? t("JPG легче и подходит для сканов и фото.", "JPG is lighter and suits scans and photos.") : t("PNG чётче показывает текст и схемы, но весит больше.", "PNG keeps text and diagrams crisper but weighs more.")}
      >
        <Segmented value={s.pdfRaster} onChange={(pdfRaster) => set({ pdfRaster })} options={[{ value: "jpeg", label: "JPG" }, { value: "png", label: "PNG" }]} />
      </Field>
      {!noDpi && (
        <Field label={t("Чёткость", "Resolution")} hint={t("Для экрана хватает 150 dpi, для печати выберите 300.", "150 dpi is enough for screens; choose 300 for printing.")}>
          <Segmented value={s.pdfDpi} onChange={(pdfDpi) => set({ pdfDpi })} options={[72, 150, 300].map((v) => ({ value: v, label: `${v} dpi` }))} />
        </Field>
      )}
    </>
  );
}

function PdfSettings({ settings: s, set, items }: PanelProps) {
  const { t } = useApp();
  return (
    <>
      <Field label={t("Размер страницы", "Page size")}>
        <Segmented value={s.pdfPage} onChange={(pdfPage) => set({ pdfPage })} options={[{ value: "a4", label: "A4" }, { value: "letter", label: "Letter" }, { value: "fit", label: t("По картинке", "Fit image") }]} />
      </Field>
      {s.pdfPage !== "fit" && (
        <Field label={t("Ориентация", "Orientation")}>
          <Segmented value={s.pdfOrient} onChange={(pdfOrient) => set({ pdfOrient })} options={[{ value: "auto", label: t("Авто", "Auto") }, { value: "portrait", label: t("Книжная", "Portrait") }, { value: "landscape", label: t("Альбомная", "Landscape") }]} />
        </Field>
      )}
      <Field label={t("Поля", "Margins")}>
        <Segmented value={s.pdfMargin} onChange={(pdfMargin) => set({ pdfMargin })} options={[{ value: 0, label: t("Нет", "None") }, { value: 20, label: t("Узкие", "Small") }, { value: 50, label: t("Широкие", "Big") }]} />
      </Field>
      {items.length > 1 && <Toggle label={t("Собрать все картинки в один PDF", "Merge all images into one PDF")} checked={s.pdfMerge} onChange={(pdfMerge) => set({ pdfMerge })} />}
    </>
  );
}
