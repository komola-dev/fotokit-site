"use client";

import { RotateCw } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { cellPad, familyOf, isLine, LINE, loadFonts, measure, REF, renderLayer, textPad, type Cell, type Layer, type TableLayer } from "@/lib/layers";
import { useApp } from "../Providers";
import { useUndoKeys, type LayerCtl } from "./useLayers";

const clamp = (v: number, a: number, b: number) => Math.min(Math.max(v, a), Math.max(a, b));
const turnBy = (x: number, y: number, deg: number) => {
  const a = (deg * Math.PI) / 180;
  return [x * Math.cos(a) - y * Math.sin(a), x * Math.sin(a) + y * Math.cos(a)];
};
/** Номер последней границы, которая не дальше точки v. */
const last = (edges: number[], v: number) => Math.max(0, edges.filter((e) => e <= v).length - 1);
type Grip = "move" | "side" | "corner" | "turn" | number; // число — граница столбца таблицы

function Picture({ layer: l, scale, skip, hidden, version }: { layer: Layer; scale: number; skip?: Cell; hidden: boolean; version: number }) {
  const ref = useRef<HTMLCanvasElement>(null);
  const [r, c] = skip ?? [-1, -1];
  useEffect(() => {
    const el = ref.current;
    if (!el || !scale) return;
    const { canvas, pad } = renderLayer(l, scale * Math.min(3, window.devicePixelRatio || 1), r < 0 ? undefined : [r, c]);
    el.width = canvas.width;
    el.height = canvas.height;
    el.getContext("2d")!.drawImage(canvas, 0, 0);
    const h = measure(l).h;
    Object.assign(el.style, {
      left: `${(l.x - pad) * scale}px`, top: `${(l.y - pad) * scale}px`, width: `${(l.w + pad * 2) * scale}px`, height: `${(h + pad * 2) * scale}px`,
      transform: `rotate(${l.angle}deg)`, opacity: `${l.opacity / 100}`,
    });
  }, [l, scale, r, c, version]);
  return <canvas ref={ref} aria-hidden className={`absolute max-w-none ${hidden ? "invisible" : ""}`} />;
}

/** Слои поверх картинки или страницы: выбор, перенос, размер, поворот и правка текста прямо на листе. */
export function LayerBoard({ ctl }: { ctl: LayerCtl }) {
  const { t } = useApp();
  const ref = useRef<HTMLDivElement>(null);
  const [box, setBox] = useState({ w: 0, h: 0 });
  const [version, setVersion] = useState(0);
  const scale = box.w / REF;
  const { layers, selected, editing } = ctl;
  useUndoKeys(ctl);

  useEffect(() => {
    const el = ref.current!;
    const ro = new ResizeObserver(() => setBox({ w: el.clientWidth, h: el.clientHeight }));
    ro.observe(el);
    return () => ro.disconnect();
  }, []);
  if (box.w) ctl.height.current = (box.h / box.w) * REF;

  useEffect(() => {
    let live = true;
    void loadFonts(layers).then((fresh) => live && fresh && setVersion((n) => n + 1));
    return () => { live = false; };
  }, [layers]);

  // Нажатие мимо слоёв снимает выделение
  const select = useRef(ctl.select);
  select.current = ctl.select;
  useEffect(() => {
    const sheet = ref.current!.parentElement!;
    const down = (e: PointerEvent) => { if (!(e.target as Element).closest("[data-layer]")) select.current(""); };
    sheet.addEventListener("pointerdown", down);
    return () => sheet.removeEventListener("pointerdown", down);
  }, []);

  const start = (l: Layer, grip: Grip) => (e: React.PointerEvent<HTMLElement>) => {
    if (e.button) return;
    e.preventDefault();
    e.stopPropagation();
    const target = e.currentTarget;
    const frame = target.closest<HTMLElement>("[data-layer]")!;
    const sheet = ref.current!.getBoundingClientRect();
    const again = selected?.id === l.id;
    if (!again) ctl.select(l.id);
    frame.focus({ preventScroll: true });
    const h = measure(l).h;
    const [cx, cy] = [l.x + l.w / 2, l.y + h / 2];
    const at = (ev: { clientX: number; clientY: number }) => [(ev.clientX - sheet.left) / scale, (ev.clientY - sheet.top) / scale];
    const [x0, y0] = at(e);
    let dragged = false;
    target.setPointerCapture(e.pointerId);

    /** Новый размер при неподвижном левом верхнем углу, даже если слой повёрнут. */
    const resize = (p: Partial<Layer>) => {
      const next = { ...l, ...p } as Layer;
      const nh = measure(next).h;
      const [ax, ay] = turnBy(-l.w / 2, -h / 2, l.angle);
      const [bx, by] = turnBy(next.w / 2, nh / 2, l.angle);
      ctl.patch(l.id, { ...p, x: cx + ax + bx - next.w / 2, y: cy + ay + by - nh / 2 });
    };
    const move = (ev: PointerEvent) => {
      const [x, y] = at(ev);
      if (!dragged && Math.hypot(x - x0, y - y0) * scale < 4) return;
      dragged = true;
      const [dx, dy] = turnBy(x - x0, y - y0, -l.angle);
      if (grip === "move") {
        ctl.patch(l.id, { x: clamp(cx + x - x0, 0, REF) - l.w / 2, y: clamp(cy + y - y0, 0, ctl.height.current) - h / 2 });
      } else if (grip === "turn") {
        let a = (Math.atan2(y - cy, x - cx) * 180) / Math.PI + 90;
        if (a > 180) a -= 360;
        const near = Math.round(a / 45) * 45; // у ровных углов слой «прилипает»
        ctl.patch(l.id, { angle: Math.round(Math.abs(a - near) < 4 ? near : a) });
      } else if (grip === "side") {
        resize({ w: clamp(l.w + dx, 30, REF * 1.5) });
      } else if (grip === "corner") {
        if (l.kind === "shape") return resize({ w: clamp(l.w + dx, 10, REF * 1.5), h: clamp(l.h + dy, 10, REF * 3) });
        const k = clamp((l.w + dx) / l.w, 5 / l.size, (REF * 1.5) / l.w);
        resize({ w: l.w * k, size: l.size * k });
      } else if (l.kind === "table") {
        const pair = l.cols[grip] + l.cols[grip + 1];
        const a = clamp(l.cols[grip] + dx / l.w, 0.04, pair - 0.04);
        ctl.patch(l.id, { cols: l.cols.map((v, i) => (i === grip ? a : i === grip + 1 ? pair - a : v)) });
      }
    };
    const stop = (ev: PointerEvent) => {
      target.removeEventListener("pointermove", move);
      target.removeEventListener("pointerup", stop);
      target.removeEventListener("pointercancel", stop);
      // Второе нажатие по выбранному слою начинает правку текста
      if (dragged || !again || grip !== "move" || ev.type !== "pointerup") return;
      if (l.kind === "text") ctl.edit({ id: l.id });
      if (l.kind === "table") {
        const [x, y] = turnBy(x0 - cx, y0 - cy, -l.angle);
        const m = measure(l);
        ctl.edit({ id: l.id, cell: [last(m.rows.map((r) => r.y), y + h / 2), last(m.cols, x + l.w / 2)] });
      }
    };
    target.addEventListener("pointermove", move);
    target.addEventListener("pointerup", stop);
    target.addEventListener("pointercancel", stop);
  };

  const names = { text: t("Текст", "Text"), table: t("Таблица", "Table"), shape: t("Фигура", "Shape") };
  const grip = "absolute touch-none rounded-full border-2 border-white bg-brand shadow";

  return (
    <div ref={ref} data-board className="pointer-events-none absolute inset-0">
      <div className="absolute inset-0 overflow-hidden">
        {layers.map((l) => (
          <Picture key={l.id} layer={l} scale={scale} version={version} skip={editing?.id === l.id ? editing.cell : undefined} hidden={editing?.id === l.id && l.kind === "text"} />
        ))}
      </div>
      {scale > 0 && layers.map((l) => {
        const on = selected?.id === l.id;
        const edit = editing?.id === l.id;
        return (
          <div
            key={l.id}
            data-layer={l.kind}
            role="group"
            tabIndex={0}
            aria-label={`${names[l.kind]}. ${t("Двигайте мышкой или стрелками, Enter — изменить текст", "Move with the mouse or arrow keys, press Enter to edit text")}`}
            onPointerDown={start(l, "move")}
            onFocus={(e) => { if (e.target === e.currentTarget && !on) ctl.select(l.id); }}
            onKeyDown={(e) => {
              if (e.target !== e.currentTarget) return;
              const step = e.shiftKey ? 25 : 5;
              const d = { ArrowLeft: [-step, 0], ArrowRight: [step, 0], ArrowUp: [0, -step], ArrowDown: [0, step] }[e.key];
              if (d) { e.preventDefault(); ctl.patch(l.id, { x: l.x + d[0], y: l.y + d[1] }); }
              if (e.key === "Delete" || e.key === "Backspace") { e.preventDefault(); ctl.remove(l.id); }
              if (e.key === "Escape") ctl.select("");
              if (e.key === "Enter" && l.kind !== "shape") { e.preventDefault(); ctl.edit({ id: l.id, ...(l.kind === "table" && { cell: ctl.cell }) }); }
            }}
            className={`pointer-events-auto absolute touch-none ${edit ? "" : "cursor-move"} ${on ? "outline-2 outline-dashed outline-brand" : "hover:outline-2 hover:outline-brand/50"}`}
            style={{ left: l.x * scale, top: l.y * scale, width: l.w * scale, height: measure(l).h * scale, transform: `rotate(${l.angle}deg)` }}
          >
            {edit && <Editor key={editing.cell?.join() ?? "text"} layer={l} cell={editing.cell} scale={scale} ctl={ctl} />}
            {on && l.kind === "table" && l.cols.slice(1).map((_, i) => (
              <span key={i} data-col={i} onPointerDown={start(l, i)} className="absolute inset-y-0 w-3 -translate-x-1/2 cursor-col-resize touch-none hover:bg-brand/30" style={{ left: measure(l).cols[i + 1] * scale }} />
            ))}
            {on && (
              <>
                <span data-grip="side" aria-hidden onPointerDown={start(l, "side")} className={`${grip} -right-2.5 top-1/2 h-7 w-3.5 -translate-y-1/2 cursor-ew-resize`} />
                {!isLine(l) && <span data-grip="corner" aria-hidden onPointerDown={start(l, "corner")} className={`${grip} -bottom-3 -right-3 size-6 cursor-nwse-resize`} />}
                <span data-grip="turn" aria-hidden onPointerDown={start(l, "turn")} className={`${grip} -top-9 left-1/2 grid size-7 -translate-x-1/2 cursor-grab place-items-center text-white`}><RotateCw size={14} /></span>
              </>
            )}
          </div>
        );
      })}
    </div>
  );
}

/** Поле ввода точно на месте текста или ячейки. */
function Editor({ layer: l, cell, scale, ctl }: { layer: Layer; cell?: Cell; scale: number; ctl: LayerCtl }) {
  const { t } = useApp();
  if (l.kind === "shape") return null;
  const m = measure(l);
  const mine = { id: l.id, cell };
  const table = l.kind === "table" && cell ? l : null;
  const [r, c] = cell ?? [0, 0];
  const pad = l.kind === "text" ? textPad(l) : cellPad(l);
  const setCells = (cells: string[][]) => ctl.patch(l.id, { cells } as Partial<TableLayer>);
  return (
    <textarea
      data-editing
      autoFocus
      aria-label={table ? t(`Ячейка: строка ${r + 1}, столбец ${c + 1}`, `Cell: row ${r + 1}, column ${c + 1}`) : t("Текст", "Text")}
      value={table ? table.cells[r][c] : (l as { text: string }).text}
      onFocus={(e) => e.target.select()}
      onBlur={() => ctl.stopEdit(mine)}
      onPointerDown={(e) => e.stopPropagation()}
      onChange={(e) => (table ? setCells(table.cells.map((row, i) => (i === r ? row.map((v, k) => (k === c ? e.target.value : v)) : row))) : ctl.patch(l.id, { text: e.target.value }))}
      onKeyDown={(e) => {
        e.stopPropagation();
        if (e.key === "Escape") ctl.edit(null);
        if (e.key === "Tab" && table) {
          const n = r * table.cols.length + c + (e.shiftKey ? -1 : 1);
          if (n < 0 || n >= table.cells.length * table.cols.length) return;
          e.preventDefault();
          ctl.edit({ id: l.id, cell: [Math.floor(n / table.cols.length), n % table.cols.length] });
        }
      }}
      onPaste={(e) => {
        // Фрагмент из Excel или Google Таблиц раскладываем по ячейкам
        const raw = e.clipboardData.getData("text/plain").replace(/\r/g, "").replace(/\n$/, "");
        if (!table || !raw.includes("\t")) return;
        e.preventDefault();
        const rows = raw.split("\n").map((x) => x.split("\t"));
        const width = Math.min(20, Math.max(table.cols.length, c + Math.max(...rows.map((x) => x.length))));
        const height = Math.min(100, Math.max(table.cells.length, r + rows.length));
        const cells = Array.from({ length: height }, (_, y) => Array.from({ length: width }, (_, x) => rows[y - r]?.[x - c] ?? table.cells[y]?.[x] ?? ""));
        ctl.patch(l.id, { cells, ...(width !== table.cols.length && { cols: cells[0].map(() => 1 / width) }) } as Partial<TableLayer>);
      }}
      spellCheck={false}
      className="absolute resize-none overflow-hidden border-0 bg-transparent outline-2 outline-brand"
      style={{
        left: table ? m.cols[c] * scale : 0,
        top: table ? m.rows[r].y * scale : 0,
        width: (table ? table.cols[c] * l.w : l.w) * scale,
        height: (table ? m.rows[r].h : m.h) * scale,
        padding: pad * scale,
        fontFamily: familyOf(l.font),
        fontSize: l.size * scale,
        lineHeight: LINE,
        fontWeight: l.bold || (table?.header && !r) ? 700 : 400,
        fontStyle: l.italic ? "italic" : "normal",
        textAlign: l.align,
        color: l.color,
        background: l.kind === "text" ? l.bg || undefined : undefined,
        // Обводка белого текста видна и во время набора
        ...(l.kind === "text" && l.outline > 0 && { WebkitTextStroke: `${(l.outline / 100) * l.size * 2 * scale}px ${l.outlineColor}`, paintOrder: "stroke fill" }),
      }}
    />
  );
}
