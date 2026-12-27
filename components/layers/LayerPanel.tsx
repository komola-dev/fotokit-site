"use client";

import {
  AlignCenter, AlignLeft, AlignRight, ArrowDown, ArrowUp, Bold, Circle, Copy, Italic, Minus, MoveUpRight, Redo2, Square, Table2, Trash2, Type, Undo2, type LucideIcon,
} from "lucide-react";
import { FONTS, isLine, REF, type Layer, type LayerKind, type TableLayer, type TextStyle } from "@/lib/layers";
import { useApp } from "../Providers";
import { ColorField, Field, PanelButton, Segmented, SelectField, Slider, TextField, Toggle } from "../ui";
import { changeTable, type LayerCtl } from "./useLayers";

/** Панель слоёв. unit переводит доли листа в понятные единицы: пункты для PDF, пиксели для фото. */
export function LayerPanel({ ctl, unit }: { ctl: LayerCtl; unit: { width: number; name: string } }) {
  const { t } = useApp();
  const { selected: l, layers } = ctl;
  const kinds: [LayerKind, LucideIcon, string][] = [
    ["text", Type, t("Текст", "Text")], ["table", Table2, t("Таблица", "Table")], ["rect", Square, t("Прямоугольник", "Rectangle")],
    ["ellipse", Circle, t("Овал", "Oval")], ["line", Minus, t("Линия", "Line")], ["arrow", MoveUpRight, t("Стрелка", "Arrow")],
  ];
  const meta = (x: Layer) => kinds.find((k) => k[0] === (x.kind === "shape" ? x.shape : x.kind))!;
  const title = (x: Layer) => (x.kind === "text" ? x.text.trim().split("\n")[0] || t("Пустой текст", "Empty text") : meta(x)[2]);
  const k = unit.width / REF;
  /** Ползунок размера: на экране пункты или пиксели, внутри доли листа. */
  const size = (label: string, value: number, max: number, min: number, put: (v: number) => void) => (
    <Slider label={label} value={Math.round(value * k * 10) / 10} min={min} max={Math.max(min + 1, Math.round(max * k))} step={k * max > 30 ? 1 : 0.5} unit={` ${unit.name}`} onChange={(v) => put(v / k)} />
  );
  const small = "grid size-9 shrink-0 place-items-center rounded-lg hover:bg-white hover:text-brand disabled:opacity-30";

  return (
    <div className="space-y-6" data-layer-panel>
      <Field label={t("Добавить на лист", "Add to the sheet")}>
        <div className="grid grid-cols-2 gap-1.5">
          {kinds.map(([kind, Icon, name]) => (
            <PanelButton key={kind} data-add={kind} onClick={() => ctl.add(kind)}><Icon size={17} className="shrink-0" />{name}</PanelButton>
          ))}
        </div>
      </Field>
      <div className="grid grid-cols-2 gap-1.5">
        <PanelButton disabled={!ctl.canUndo} onClick={ctl.undo} data-undo><Undo2 size={16} />{t("Отменить", "Undo")}</PanelButton>
        <PanelButton disabled={!ctl.canRedo} onClick={ctl.redo}><Redo2 size={16} />{t("Повторить", "Redo")}</PanelButton>
      </div>

      {layers.length > 0 && (
        <Field label={t("Слои", "Layers")}>
          <ul className="space-y-1" data-layer-list>
            {[...layers].reverse().map((x) => {
              const Icon = meta(x)[1];
              return (
                <li key={x.id} className={`rounded-lg border ${x.id === l?.id ? "border-brand bg-brand-tint" : "border-line"}`}>
                  <button type="button" aria-pressed={x.id === l?.id} onClick={() => ctl.select(x.id)} className="flex min-h-11 w-full items-center gap-2.5 px-3 py-2 text-left text-sm font-medium">
                    <Icon size={17} className="shrink-0 text-muted" /><span className="truncate">{title(x)}</span>
                  </button>
                </li>
              );
            })}
          </ul>
        </Field>
      )}

      {!l && (
        <p className="text-sm leading-snug text-muted">
          {layers.length
            ? t("Нажмите на объект на листе, чтобы изменить его.", "Click an object on the sheet to change it.")
            : t("Объект появится на листе. Его можно двигать, менять размер и поворачивать.", "The object appears on the sheet. You can move, resize and rotate it.")}
        </p>
      )}

      {l && (
        <div className="space-y-5 rounded-xl bg-surface p-4" data-props>
          <div className="flex items-center gap-1">
            <p className="mr-auto truncate font-semibold">{meta(l)[2]}</p>
            <button type="button" className={small} disabled={layers.at(-1)?.id === l.id} onClick={() => ctl.raise(l.id, 1)} aria-label={t("Слой выше", "Bring forward")} title={t("Слой выше", "Bring forward")}><ArrowUp size={18} /></button>
            <button type="button" className={small} disabled={layers[0]?.id === l.id} onClick={() => ctl.raise(l.id, -1)} aria-label={t("Слой ниже", "Send backward")} title={t("Слой ниже", "Send backward")}><ArrowDown size={18} /></button>
          </div>
          <div className="grid grid-cols-2 gap-1.5 [&>button]:bg-white">
            <PanelButton onClick={() => ctl.duplicate(l)}><Copy size={16} />{t("Копия", "Duplicate")}</PanelButton>
            <PanelButton onClick={() => ctl.remove(l.id)} data-remove-layer><Trash2 size={16} />{t("Удалить", "Delete")}</PanelButton>
          </div>
          {l.kind === "text" && <TextField label={t("Текст", "Text")} value={l.text} onChange={(text) => ctl.patch(l.id, { text })} />}
          {l.kind === "table" && <TableTools l={l} ctl={ctl} />}
          {l.kind !== "shape" && (
            <>
              <SelectField label={t("Шрифт", "Font")} value={l.font} options={FONTS} onChange={(font) => ctl.patch(l.id, { font })} />
              {size(t("Размер шрифта", "Font size"), l.size, 250, 4, (v) => ctl.patch(l.id, { size: v }))}
              <Emphasis l={l} put={(p) => ctl.patch(l.id, p)} />
              <ColorField label={t("Цвет текста", "Text color")} value={l.color} onChange={(color) => ctl.patch(l.id, { color })} />
            </>
          )}
          {l.kind === "text" && (
            <>
              <Slider label={t("Обводка", "Outline")} value={l.outline} min={0} max={20} unit="%" onChange={(outline) => ctl.patch(l.id, { outline })} />
              {l.outline > 0 && <ColorField label={t("Цвет обводки", "Outline color")} value={l.outlineColor} onChange={(outlineColor) => ctl.patch(l.id, { outlineColor })} />}
              <Fill label={t("Фон под текстом", "Text background")} value={l.bg} preset="#ffffff" put={(bg) => ctl.patch(l.id, { bg })} />
            </>
          )}
          {l.kind === "shape" && (
            <>
              {!isLine(l) && <Fill label={t("Заливка", "Fill")} value={l.fill} preset="#ffd84d" put={(fill) => ctl.patch(l.id, { fill })} />}
              {size(isLine(l) ? t("Толщина", "Thickness") : t("Обводка", "Outline"), l.stroke, 40, isLine(l) ? 1 : 0, (v) => ctl.patch(l.id, { stroke: v }))}
              <ColorField label={isLine(l) ? t("Цвет", "Color") : t("Цвет обводки", "Outline color")} value={l.color} onChange={(color) => ctl.patch(l.id, { color })} />
            </>
          )}
          {l.kind === "table" && (
            <>
              <Toggle label={t("Первая строка — заголовок", "First row is a header")} checked={l.header} onChange={(header) => ctl.patch(l.id, { header })} />
              {l.header && <Fill label={t("Фон заголовка", "Header background")} value={l.headerBg} preset="#e8eeff" put={(headerBg) => ctl.patch(l.id, { headerBg })} />}
              <Fill label={t("Фон таблицы", "Table background")} value={l.bg} preset="#ffffff" put={(bg) => ctl.patch(l.id, { bg })} />
              {size(t("Толщина линий", "Line thickness"), l.line, 10, 0, (line) => ctl.patch(l.id, { line }))}
              <ColorField label={t("Цвет линий", "Line color")} value={l.lineColor} onChange={(lineColor) => ctl.patch(l.id, { lineColor })} />
            </>
          )}
          <Slider label={t("Непрозрачность", "Opacity")} value={l.opacity} min={5} max={100} unit="%" onChange={(opacity) => ctl.patch(l.id, { opacity })} />
          <Slider label={t("Поворот", "Rotation")} value={l.angle} min={-180} max={180} unit="°" onChange={(angle) => ctl.patch(l.id, { angle })} />
        </div>
      )}
    </div>
  );
}

function Fill({ label, value, preset, put }: { label: string; value: string; preset: string; put: (v: string) => void }) {
  return (
    <div className="flex items-center justify-between gap-3">
      <Toggle label={label} checked={!!value} onChange={(on) => put(on ? preset : "")} />
      {value && <input type="color" aria-label={label} value={value} onChange={(e) => put(e.target.value)} className="h-9 w-14 shrink-0 cursor-pointer rounded-lg border border-line bg-white p-1" />}
    </div>
  );
}

function Emphasis({ l, put }: { l: TextStyle; put: (p: Partial<TextStyle>) => void }) {
  const { t } = useApp();
  const btn = "flex min-h-11 items-center justify-center gap-1.5 rounded-lg border border-line bg-white px-1.5 text-sm hover:border-brand aria-pressed:border-brand aria-pressed:bg-brand-tint aria-pressed:text-brand-dark";
  return (
    <>
      <div className="grid grid-cols-2 gap-1.5">
        <button type="button" aria-pressed={l.bold} onClick={() => put({ bold: !l.bold })} className={`${btn} font-bold`}><Bold size={16} />{t("Жирный", "Bold")}</button>
        <button type="button" aria-pressed={l.italic} onClick={() => put({ italic: !l.italic })} className={`${btn} italic`}><Italic size={16} />{t("Курсив", "Italic")}</button>
      </div>
      <Field label={t("Выравнивание", "Alignment")}>
        <Segmented value={l.align} onChange={(align) => put({ align })} options={[
          { value: "left", label: <AlignLeft size={18} />, title: t("По левому краю", "Left") }, { value: "center", label: <AlignCenter size={18} />, title: t("По центру", "Center") }, { value: "right", label: <AlignRight size={18} />, title: t("По правому краю", "Right") },
        ]} />
      </Field>
    </>
  );
}

function TableTools({ l, ctl }: { l: TableLayer; ctl: LayerCtl }) {
  const { t } = useApp();
  const cell: [number, number] = [Math.min(ctl.cell[0], l.cells.length - 1), Math.min(ctl.cell[1], l.cols.length - 1)];
  const act = (what: Parameters<typeof changeTable>[2]) => () => ctl.patch(l.id, changeTable(l, cell, what));
  return (
    <Field
      label={t(`Таблица ${l.cells.length} × ${l.cols.length}`, `Table ${l.cells.length} × ${l.cols.length}`)}
      hint={t(
        `Нажмите на ячейку на листе, чтобы заполнить её, Tab ведёт к следующей. Строки и столбцы меняются рядом с ячейкой ${cell[0] + 1}:${cell[1] + 1}. Границы столбцов можно двигать. Можно вставить данные из Excel.`,
        `Click a cell on the sheet to fill it in; Tab goes to the next one. Rows and columns change next to cell ${cell[0] + 1}:${cell[1] + 1}. Drag column borders to resize. You can paste from Excel.`,
      )}
    >
      <div className="grid grid-cols-2 gap-1.5 [&>button]:bg-white">
        <PanelButton disabled={l.cells.length >= 100} onClick={act("row+")}>{t("+ Строка", "+ Row")}</PanelButton>
        <PanelButton disabled={l.cells.length < 2} onClick={act("row-")}>{t("− Строка", "− Row")}</PanelButton>
        <PanelButton disabled={l.cols.length >= 20} onClick={act("col+")}>{t("+ Столбец", "+ Column")}</PanelButton>
        <PanelButton disabled={l.cols.length < 2} onClick={act("col-")}>{t("− Столбец", "− Column")}</PanelButton>
      </div>
    </Field>
  );
}
