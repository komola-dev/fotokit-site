"use client";

import { Crop, FlipHorizontal2, FlipVertical2, Layers, RotateCcw, RotateCw, SlidersHorizontal, Undo2 } from "lucide-react";
import { useCallback, useMemo } from "react";
import { rotate, FULL, photoSize, turnRect } from "@/lib/image/transforms";
import { adjust } from "@/lib/image/pixels";
import { editPhoto, type Item } from "@/lib/image/process";
import { cropPixels, defaultCrop } from "@/lib/image/transforms";
import type { Cv } from "@/lib/image/core";
import { flipLayers, recropLayers, REF, turnLayers } from "@/lib/layers";
import { DEFAULTS, type Edit, type Preset, type Rect, type Settings } from "@/lib/settings";
import { LayerBoard } from "../layers/LayerBoard";
import { LayerPanel } from "../layers/LayerPanel";
import { useHistory, useLayers } from "../layers/useLayers";
import { useApp } from "../Providers";
import { ColorField, Field, PanelButton, Segmented, Slider } from "../ui";
import { CropStage, Painted } from "./Stage";

const NO_LAYERS: never[] = [];

/** Правки одной фотографии с отменой: кадр и слои хранятся в Edit, цветокоррекция — в общих настройках. */
export function usePhotoEditor(item: Item | undefined, edit: Edit, save: (e: Edit) => void) {
  const full = useMemo<Edit>(() => ({ crop: undefined, angle: 0, flipH: false, flipV: false, layers: NO_LAYERS, ...edit }), [edit]);
  const history = useHistory(full, save, item?.id ?? "");
  const layers = full.layers ?? NO_LAYERS;
  const ctl = useLayers(layers, "", { ...history, change: (next, tag) => history.change({ ...full, layers: next }, tag) }, true);
  const size = item ? photoSize(item.width, item.height, full) : { w: 1, h: 1, rw: 1, rh: 1 };
  const height = (size.h / size.w) * REF;

  return {
    ctl, size, edit: full,
    setCrop: (to: Rect | undefined) =>
      history.change({ ...full, crop: to, layers: recropLayers(layers, full.crop ?? FULL, to ?? FULL, size.rh / size.rw) }, "crop"),
    /** Поворот на 90° по часовой, times раз: рамка и слои поворачиваются вместе с фотографией. */
    turn: (times: number) => {
      let { crop } = full, list = layers, h = height;
      for (let i = 0; i < times; i++) {
        list = turnLayers(list, h);
        crop = crop && turnRect(crop);
        h = (REF * REF) / h;
      }
      history.change({ ...full, angle: ((full.angle ?? 0) + times * 90) % 360, crop, layers: list });
    },
    flip: (axis: "h" | "v") => {
      const c = full.crop;
      history.change({
        ...full,
        angle: -(full.angle ?? 0),
        ...(axis === "h" ? { flipH: !full.flipH } : { flipV: !full.flipV }),
        crop: c && (axis === "h" ? { ...c, x: 1 - c.x - c.w } : { ...c, y: 1 - c.y - c.h }),
        layers: flipLayers(layers, height, axis),
      });
    },
    reset: () => history.change({ ...full, crop: undefined, angle: 0, flipH: false, flipV: false, layers: recropLayers(layers, full.crop ?? FULL, FULL, size.rh / size.rw) }),
  };
}
export type PhotoCtl = ReturnType<typeof usePhotoEditor>;

export function PhotoStage({ src, item, settings, photo }: { src: Cv; item: Item; settings: Settings; photo: PhotoCtl }) {
  const { edit } = photo;
  const framing = settings.editorTab === "frame";
  // Слои рисует LayerBoard, поэтому на картинку влияют только кадр и цвет
  const { crop, angle, flipH, flipV } = edit;
  const turned = useMemo(() => rotate(src, { angle, flipH, flipV }), [src, angle, flipH, flipV]);
  const color = useMemo(() => (framing ? adjust(turned, settings) : null), [framing, turned, settings]);
  const draw = useCallback(() => editPhoto(src, settings, { crop, angle, flipH, flipV }), [src, settings, crop, angle, flipH, flipV]);
  if (color) {
    return (
      <CropStage
        src={color}
        item={{ ...item, width: photo.size.rw, height: photo.size.rh }}
        settings={settings}
        edit={{ crop: crop ?? FULL }}
        onEdit={(e) => photo.setCrop(e.crop)}
      />
    );
  }
  return (
    <div className="checker relative shadow-md" data-photo>
      <Painted draw={draw} label={item.file.name} />
      <LayerBoard key={item.id} ctl={photo.ctl} />
    </div>
  );
}

export function PhotoPanel({ settings: s, set, photo, many, copyToAll }: {
  settings: Settings; set: (p: Partial<Settings>) => void; photo: PhotoCtl; many: boolean; copyToAll: () => void;
}) {
  const { t } = useApp();
  const presets: [Preset, string][] = [
    ["none", t("Без фильтра", "None")], ["bw", t("Ч/Б", "B&W")], ["sepia", t("Сепия", "Sepia")], ["vintage", t("Винтаж", "Vintage")],
    ["warm", t("Тёплый", "Warm")], ["cold", t("Холодный", "Cold")], ["vivid", t("Яркий", "Vivid")], ["invert", t("Негатив", "Invert")],
  ];
  const { preset, brightness, contrast, saturation, warmth, softBlur } = DEFAULTS;
  const { size, edit } = photo;
  const tab = (Icon: typeof Crop, name: string) => <span className="grid place-items-center gap-1 py-0.5"><Icon size={20} />{name}</span>;

  return (
    <>
      <Segmented value={s.editorTab} onChange={(editorTab) => set({ editorTab })} options={[
        { value: "adjust", label: tab(SlidersHorizontal, t("Цвет", "Color")) },
        { value: "frame", label: tab(Crop, t("Кадр", "Frame")) },
        { value: "layers", label: tab(Layers, t("Текст и фигуры", "Text, shapes")) },
      ]} />

      {s.editorTab === "adjust" && (
        <>
          <Field label={t("Фильтр", "Filter")}>
            <Segmented value={s.preset} cols={2} onChange={(v) => set({ preset: v })} options={presets.map(([value, label]) => ({ value, label }))} />
          </Field>
          <Slider label={t("Яркость", "Brightness")} value={s.brightness} min={-100} max={100} onChange={(v) => set({ brightness: v })} />
          <Slider label={t("Контраст", "Contrast")} value={s.contrast} min={-100} max={100} onChange={(v) => set({ contrast: v })} />
          <Slider label={t("Насыщенность", "Saturation")} value={s.saturation} min={-100} max={100} onChange={(v) => set({ saturation: v })} />
          <Slider label={t("Теплота", "Warmth")} value={s.warmth} min={-100} max={100} onChange={(v) => set({ warmth: v })} />
          <Slider label={t("Размытие", "Blur")} value={s.softBlur} min={0} max={100} onChange={(v) => set({ softBlur: v })} />
          <PanelButton onClick={() => set({ preset, brightness, contrast, saturation, warmth, softBlur })}><Undo2 size={16} />{t("Сбросить", "Reset")}</PanelButton>
          {many && <p className="text-sm leading-snug text-muted">{t("Фильтр и цвет применяются ко всем фотографиям, кадр и надписи — только к выбранной.", "Filter and color apply to every photo; frame and captions only to the selected one.")}</p>}
        </>
      )}

      {s.editorTab === "frame" && (
        <>
          <Field label={t("Обрезка", "Crop")} hint={t("Потяните за углы рамки на фотографии.", "Drag the corners of the frame on the photo.")}>
            <Segmented<number | null>
              value={s.cropRatio}
              cols={3}
              onChange={(cropRatio) => { set({ cropRatio }); photo.setCrop(cropRatio ? defaultCrop(size.rw, size.rh, cropRatio) : edit.crop); }}
              options={[
                { value: null, label: t("Свободно", "Free") }, { value: 1, label: "1:1" }, { value: 4 / 5, label: "4:5" },
                { value: 4 / 3, label: "4:3" }, { value: 16 / 9, label: "16:9" }, { value: 9 / 16, label: "9:16" },
              ]}
            />
          </Field>
          <p className="rounded-lg bg-surface p-3 text-center text-sm font-semibold tabular-nums" data-photo-size>{size.w} × {size.h} px</p>
          <Field label={t("Поворот", "Rotate")}>
            <div className="grid grid-cols-2 gap-1.5">
              <PanelButton onClick={() => { set({ cropRatio: null }); photo.turn(3); }}><RotateCcw size={16} />{t("Влево", "Left")}</PanelButton>
              <PanelButton onClick={() => { set({ cropRatio: null }); photo.turn(1); }}><RotateCw size={16} />{t("Вправо", "Right")}</PanelButton>
            </div>
          </Field>
          <Field label={t("Отражение", "Flip")}>
            <div className="grid grid-cols-2 gap-1.5">
              <PanelButton onClick={() => photo.flip("h")}><FlipHorizontal2 size={16} />{t("Влево-вправо", "Sideways")}</PanelButton>
              <PanelButton onClick={() => photo.flip("v")}><FlipVertical2 size={16} />{t("Вверх-вниз", "Upside down")}</PanelButton>
            </div>
          </Field>
          <PanelButton onClick={() => { set({ cropRatio: null }); photo.reset(); }}><Undo2 size={16} />{t("Вернуть исходный кадр", "Restore the original frame")}</PanelButton>
        </>
      )}

      {s.editorTab === "layers" && (
        <>
          <LayerPanel ctl={photo.ctl} unit={{ width: size.w, name: "px" }} />
          {many && photo.ctl.layers.length > 0 && <PanelButton onClick={copyToAll}>{t("Повторить надписи на всех фото", "Copy these layers to every photo")}</PanelButton>}
        </>
      )}
    </>
  );
}

/** Формат сохранения редактора: PNG, JPG, WebP или PDF. */
export function PhotoFormat({ value, settings: s, set }: { value: Settings["saveAs"]; settings: Settings; set: (p: Partial<Settings>) => void }) {
  const { t } = useApp();
  const hint = {
    auto: "",
    png: t("PNG сохраняет каждый пиксель и прозрачность, поэтому качество не настраивается.", "PNG keeps every pixel and transparency, so there is no quality setting."),
    jpeg: t("JPG легче PNG. Прозрачные места станут белыми.", "JPG is lighter than PNG. Transparent areas turn white."),
    webp: t("WebP — лёгкий формат с прозрачностью. Старые программы его не открывают.", "WebP is light and keeps transparency. Older programs cannot open it."),
    pdf: t("Фотография станет страницей PDF без полей.", "The photo becomes a PDF page without margins."),
  }[value];
  return (
    <>
      <Field label={t("Формат сохранения", "Save as")} hint={hint}>
        <Segmented value={value} cols={4} onChange={(saveAs) => set({ saveAs })} options={[{ value: "png", label: "PNG" }, { value: "jpeg", label: "JPG" }, { value: "webp", label: "WebP" }, { value: "pdf", label: "PDF" }]} />
      </Field>
      {value !== "png" && <Slider label={t("Качество", "Quality")} value={s.saveQuality} min={10} max={100} unit="%" onChange={(saveQuality) => set({ saveQuality })} />}
    </>
  );
}

/** Формат для «Удалить фон»: прозрачный PNG или WebP либо JPG на цветном фоне. */
export function CutoutFormat({ settings: s, set }: { settings: Settings; set: (p: Partial<Settings>) => void }) {
  const { t } = useApp();
  const fill = s.bgFill === "#ffffff" ? "white" : s.bgFill === "#000000" ? "black" : "own";
  const hint = {
    png: t("Прозрачный фон без потерь качества.", "Transparent background, no quality loss."),
    jpeg: t("У JPG нет прозрачности, поэтому фон заполняется цветом.", "JPG has no transparency, so the background is filled with a color."),
    webp: t("Лёгкий файл с прозрачным фоном.", "A light file with a transparent background."),
  }[s.bgFormat];
  const dot = (c: string) => <span className="size-4 shrink-0 rounded-full border border-[#9aa0b5]" style={{ background: c }} />;
  return (
    <>
      <Field label={t("Формат сохранения", "Save as")} hint={hint}>
        <Segmented value={s.bgFormat} onChange={(bgFormat) => set({ bgFormat })} options={[{ value: "png", label: "PNG" }, { value: "jpeg", label: "JPG" }, { value: "webp", label: "WebP" }]} />
      </Field>
      {s.bgFormat === "jpeg" && (
        <Field label={t("Цвет фона", "Background color")}>
          <Segmented value={fill} onChange={(v) => set({ bgFill: { white: "#ffffff", black: "#000000", own: "#8fb8ff" }[v] })} options={[
            { value: "white", label: <>{dot("#fff")}{t("Белый", "White")}</> }, { value: "black", label: <>{dot("#000")}{t("Чёрный", "Black")}</> }, { value: "own", label: t("Свой", "Custom") },
          ]} />
          {fill === "own" && <div className="mt-3"><ColorField label={t("Выберите цвет", "Pick a color")} value={s.bgFill} onChange={(bgFill) => set({ bgFill })} /></div>}
        </Field>
      )}
    </>
  );
}
