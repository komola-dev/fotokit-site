import { ctxOf, makeCanvas, type Cv } from "./image/core";
import type { Rect } from "./settings";
import { wrapLine } from "./wrap";

/*
 * Слои: текст, фигуры и таблицы поверх фотографии или страницы PDF.
 * Все размеры заданы в тысячных долях ширины листа, поэтому один и тот же код рисует превью и готовый файл.
 */
export const REF = 1000;

export type Align = "left" | "center" | "right";
interface Base { id: string; /** Ключ страницы; у фотографии пустой. */ page: string; x: number; y: number; w: number; angle: number; opacity: number }
export interface TextStyle { font: string; size: number; color: string; bold: boolean; italic: boolean; align: Align }
export interface TextLayer extends Base, TextStyle {
  kind: "text"; text: string;
  /** Толщина обводки в процентах от размера шрифта. */
  outline: number; outlineColor: string;
  /** Цвет подложки; пустая строка — без неё. */
  bg: string;
}
export type ShapeKind = "rect" | "ellipse" | "line" | "arrow";
export interface ShapeLayer extends Base { kind: "shape"; shape: ShapeKind; h: number; fill: string; color: string; stroke: number }
export interface TableLayer extends Base, TextStyle {
  kind: "table"; cells: string[][];
  /** Доли ширины столбцов, в сумме 1. */
  cols: number[];
  header: boolean; headerBg: string; bg: string; line: number; lineColor: string;
}
export type Layer = TextLayer | ShapeLayer | TableLayer;
export type LayerKind = "text" | "table" | ShapeKind;
export type Cell = [row: number, col: number];

const css = (name: string, fallback: string) => {
  const v = getComputedStyle(document.documentElement).getPropertyValue(name).trim();
  return v ? `${v}, ${fallback}` : fallback;
};
/** Последние три шрифта загружаются с сайта и есть на любом устройстве, остальные берутся из системы. */
const FAMILIES: Record<string, () => string> = {
  Arial: () => `Arial, "Liberation Sans", sans-serif`,
  "Times New Roman": () => `"Times New Roman", "Liberation Serif", serif`,
  Georgia: () => "Georgia, serif",
  Verdana: () => "Verdana, sans-serif",
  "Trebuchet MS": () => `"Trebuchet MS", sans-serif`,
  "Courier New": () => `"Courier New", "Liberation Mono", monospace`,
  Impact: () => `Impact, ${css("--font-meme", "sans-serif")}`,
  "Golos Text": () => css("--font-body", "sans-serif"),
  Oswald: () => css("--font-meme", "sans-serif"),
  Caveat: () => css("--font-sign", "cursive"),
};
export const FONTS = Object.keys(FAMILIES);
export const familyOf = (font: string) => (FAMILIES[font] ?? FAMILIES.Arial)();
const fontOf = (s: TextStyle, bold = s.bold) => `${s.italic ? "italic " : ""}${bold ? 700 : 400} ${s.size}px ${familyOf(s.font)}`;

export const LINE = 1.25;
export const textPad = (l: TextLayer) => l.size * 0.2;
export const cellPad = (l: TableLayer) => l.size * 0.45;

export interface Measured { h: number; lines: string[]; rows: { y: number; h: number; cells: string[][] }[]; cols: number[] }
let cache = new WeakMap<Layer, Measured>();
let probe: CanvasRenderingContext2D | null = null;

export function measure(l: Layer): Measured {
  const ready = cache.get(l);
  if (ready) return ready;
  const m: Measured = { h: 0, lines: [], rows: [], cols: [] };
  const ctx = (probe ??= ctxOf(makeCanvas(1, 1)));
  const width = (s: string) => ctx.measureText(s).width;
  if (l.kind === "shape") m.h = isLine(l) ? Math.max(24, l.stroke * 5) : l.h;
  if (l.kind === "text") {
    ctx.font = fontOf(l);
    m.lines = l.text.split("\n").flatMap((s) => wrapLine(s, l.w - textPad(l) * 2, width));
    m.h = m.lines.length * l.size * LINE + textPad(l) * 2;
  }
  if (l.kind === "table") {
    const pad = cellPad(l);
    let x = 0;
    for (const c of l.cols) { m.cols.push(x); x += c * l.w; }
    l.cells.forEach((row, r) => {
      ctx.font = fontOf(l, l.bold || (l.header && !r));
      const cells = row.map((text, c) => text.split("\n").flatMap((s) => wrapLine(s, l.cols[c] * l.w - pad * 2, width)));
      const h = Math.max(...cells.map((c) => c.length)) * l.size * LINE + pad * 2;
      m.rows.push({ y: m.h, h, cells });
      m.h += h;
    });
  }
  cache.set(l, m);
  return m;
}

export const isLine = (l: Layer): l is ShapeLayer & { shape: "line" | "arrow" } => l.kind === "shape" && (l.shape === "line" || l.shape === "arrow");

/** Загружает нужные шрифты. true — появились новые, слои надо перерисовать. */
export async function loadFonts(layers: Layer[]): Promise<boolean> {
  const jobs: Promise<FontFace[]>[] = [];
  for (const l of layers) {
    if (l.kind === "shape") continue;
    const text = l.kind === "text" ? l.text : l.cells.flat().join("");
    for (const font of [fontOf(l), ...(l.kind === "table" && l.header ? [fontOf(l, true)] : [])]) {
      if (text && !document.fonts.check(font, text)) jobs.push(document.fonts.load(font, text).catch(() => []));
    }
  }
  if (!jobs.length) return false;
  const faces = await Promise.all(jobs);
  if (!faces.some((f) => f.length)) return false; // не загрузились: остаётся запасной шрифт
  cache = new WeakMap();
  return true;
}

function putLines(ctx: CanvasRenderingContext2D, lines: string[], l: TextStyle, x: number, y: number, w: number, outline?: { width: number; color: string }) {
  ctx.textAlign = l.align;
  ctx.textBaseline = "alphabetic";
  const at = x + (l.align === "left" ? 0 : l.align === "center" ? w / 2 : w);
  const base = (i: number) => y + (i + 0.5) * l.size * LINE + l.size * 0.3465; // так же ставит строку браузер
  if (outline?.width) {
    ctx.lineJoin = "round";
    ctx.lineWidth = outline.width * 2;
    ctx.strokeStyle = outline.color;
    lines.forEach((s, i) => ctx.strokeText(s, at, base(i)));
  }
  ctx.fillStyle = l.color;
  lines.forEach((s, i) => ctx.fillText(s, at, base(i)));
}

function paint(ctx: CanvasRenderingContext2D, l: Layer, skip?: Cell) {
  const m = measure(l);
  if (l.kind === "text") {
    if (l.bg) { ctx.fillStyle = l.bg; ctx.fillRect(0, 0, l.w, m.h); }
    ctx.font = fontOf(l);
    const pad = textPad(l);
    putLines(ctx, m.lines, l, pad, pad, l.w - pad * 2, { width: (l.outline / 100) * l.size, color: l.outlineColor });
  } else if (l.kind === "table") {
    const pad = cellPad(l);
    if (l.bg) { ctx.fillStyle = l.bg; ctx.fillRect(0, 0, l.w, m.h); }
    if (l.header && l.headerBg) { ctx.fillStyle = l.headerBg; ctx.fillRect(0, 0, l.w, m.rows[0].h); }
    m.rows.forEach((row, r) => {
      ctx.font = fontOf(l, l.bold || (l.header && !r));
      row.cells.forEach((lines, c) => {
        if (skip && skip[0] === r && skip[1] === c) return;
        // Короткий текст в высокой строке стоит посередине
        const free = row.h - pad * 2 - lines.length * l.size * LINE;
        putLines(ctx, lines, l, m.cols[c] + pad, row.y + pad + free / 2, l.cols[c] * l.w - pad * 2);
      });
    });
    if (l.line) {
      ctx.strokeStyle = l.lineColor;
      ctx.lineWidth = l.line;
      ctx.beginPath();
      for (const y of [...m.rows.map((r) => r.y), m.h]) { ctx.moveTo(-l.line / 2, y); ctx.lineTo(l.w + l.line / 2, y); }
      for (const x of [...m.cols, l.w]) { ctx.moveTo(x, 0); ctx.lineTo(x, m.h); }
      ctx.stroke();
    }
  } else {
    ctx.lineWidth = l.stroke;
    ctx.strokeStyle = ctx.fillStyle = l.color;
    ctx.beginPath();
    if (isLine(l)) {
      const y = m.h / 2;
      const head = l.shape === "arrow" ? Math.min(l.w, Math.max(18, l.stroke * 4)) : 0;
      ctx.moveTo(0, y);
      ctx.lineTo(l.w - head * 0.8, y);
      ctx.stroke();
      if (head) {
        ctx.beginPath();
        ctx.moveTo(l.w, y);
        ctx.lineTo(l.w - head, y - head * 0.5);
        ctx.lineTo(l.w - head, y + head * 0.5);
        ctx.fill();
      }
      return;
    }
    if (l.shape === "ellipse") ctx.ellipse(l.w / 2, l.h / 2, l.w / 2, l.h / 2, 0, 0, Math.PI * 2);
    else ctx.rect(0, 0, l.w, l.h);
    if (l.fill) { ctx.fillStyle = l.fill; ctx.fill(); }
    if (l.stroke) ctx.stroke();
  }
}

/** Рисует один слой без поворота; pad — запас по краям для обводки. scale — пикселей в одной тысячной листа. */
export function renderLayer(l: Layer, scale: number, skip?: Cell): { canvas: Cv; pad: number } {
  const pad = l.kind === "shape" ? l.stroke * 2.5 + 2 : l.size * 0.6 + 2;
  const canvas = makeCanvas((l.w + pad * 2) * scale, (measure(l).h + pad * 2) * scale);
  const ctx = ctxOf(canvas);
  ctx.scale(scale, scale);
  ctx.translate(pad, pad);
  paint(ctx, l, skip);
  return { canvas, pad };
}

/** Наносит слои на картинку. */
export function paintLayers(out: Cv, layers: Layer[]): Cv {
  const ctx = ctxOf(out);
  const k = out.width / REF;
  for (const l of layers) {
    const { canvas, pad } = renderLayer(l, k);
    const h = measure(l).h;
    ctx.save();
    ctx.globalAlpha = l.opacity / 100;
    ctx.translate((l.x + l.w / 2) * k, (l.y + h / 2) * k);
    ctx.rotate((l.angle * Math.PI) / 180);
    ctx.drawImage(canvas, -(l.w / 2 + pad) * k, -(h / 2 + pad) * k);
    ctx.restore();
  }
  return out;
}

/* ---------- Слои вместе с кадром: поворот, отражение, обрезка ---------- */

function moved(l: Layer, cx: number, cy: number, f: number, angle: number): Layer {
  const next = { ...l, w: l.w * f, angle: ((((angle + 180) % 360) + 360) % 360) - 180 } as Layer;
  if (next.kind === "shape") { next.h *= f; next.stroke *= f; } else next.size *= f;
  if (next.kind === "table") next.line *= f;
  next.x = cx - next.w / 2;
  next.y = cy - measure(next).h / 2;
  return next;
}
const center = (l: Layer) => [l.x + l.w / 2, l.y + measure(l).h / 2];

/** Поворот кадра на 90° по часовой; height — высота кадра в тысячных долях ширины. */
export const turnLayers = (list: Layer[], height: number) =>
  list.map((l) => { const [x, y] = center(l), f = REF / height; return moved(l, (height - y) * f, x * f, f, l.angle + 90); });
export const flipLayers = (list: Layer[], height: number, axis: "h" | "v") =>
  list.map((l) => {
    const [x, y] = center(l);
    return axis === "h" ? moved(l, REF - x, y, 1, isLine(l) ? 180 - l.angle : -l.angle) : moved(l, x, height - y, 1, -l.angle);
  });
/** Обрезка сменилась с from на to; слои остаются на тех же местах фотографии. aspect — высота / ширина до обрезки. */
export const recropLayers = (list: Layer[], from: Rect, to: Rect, aspect: number) =>
  list.map((l) => {
    const [x, y] = center(l), f = from.w / to.w;
    return moved(l, x * f + ((from.x - to.x) / to.w) * REF, y * f + (((from.y - to.y) * aspect) / to.w) * REF, f, l.angle);
  });

/* ---------- Новые слои ---------- */

let uid = 0;
export const newId = () => `l${++uid}`;

export function createLayer(kind: LayerKind, page: string, height: number, photo: boolean, words: { text: string; column: string }): Layer {
  const base = { id: newId(), page, x: 0, y: 0, angle: 0, opacity: 100 };
  const style = { font: "Arial", color: "#1b2138", bold: false, italic: false, align: "left" as Align };
  let l: Layer;
  if (kind === "text") {
    l = { ...base, ...style, kind, w: 500, text: words.text, size: photo ? 60 : 30, bold: photo, align: photo ? "center" : "left", color: photo ? "#ffffff" : style.color, outline: photo ? 6 : 0, outlineColor: "#000000", bg: "" };
  } else if (kind === "table") {
    l = {
      ...base, ...style, kind, w: 760, size: photo ? 28 : 22, cols: [1 / 3, 1 / 3, 1 / 3],
      cells: [[1, 2, 3].map((n) => `${words.column} ${n}`), ["", "", ""], ["", "", ""]],
      header: true, headerBg: "#e8eeff", bg: "#ffffff", line: 1.5, lineColor: "#8a91a8",
    };
  } else {
    l = { ...base, kind: "shape", shape: kind, w: 320, h: 200, fill: "", color: "#e02b4b", stroke: 6 };
  }
  // На широком и низком листе слой уменьшаем, чтобы он поместился
  const h = measure(l).h;
  return moved(l, REF / 2, height / 2, Math.min(1, (height * 0.8) / h), 0);
}
