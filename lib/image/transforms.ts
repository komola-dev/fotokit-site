import type { Edit, Rect, Settings, Stroke } from "@/lib/settings";
import { cloneCanvas, ctxOf, flatten, makeCanvas, resizeCanvas, type Cv } from "./core";
import { blurPixels, sharpen } from "./pixels";

/* Все размеры здесь относительные, поэтому одна и та же функция рисует и превью, и финальный файл. */

export function upscale(src: Cv, factor: number, crisp: boolean): Cv {
  // makeCanvas внутри resizeCanvas проверит лимиты браузера
  const out = resizeCanvas(src, src.width * factor, src.height * factor);
  if (crisp) sharpen(out, 0.6);
  return out;
}

/** Наибольший прямоугольник с нужной пропорцией по центру картинки. */
export function defaultCrop(width: number, height: number, ratio: number | null): Rect {
  if (!ratio) return { x: 0, y: 0, w: 1, h: 1 };
  const n = (ratio * height) / width;
  const w = n >= 1 ? 1 : n;
  const h = n >= 1 ? 1 / n : 1;
  return { x: (1 - w) / 2, y: (1 - h) / 2, w, h };
}

export function cropPixels(r: Rect, width: number, height: number) {
  const x = Math.min(width - 1, Math.max(0, Math.round(r.x * width)));
  const y = Math.min(height - 1, Math.max(0, Math.round(r.y * height)));
  const w = Math.max(1, Math.min(width - x, Math.round(r.w * width)));
  const h = Math.max(1, Math.min(height - y, Math.round(r.h * height)));
  return { x, y, w, h };
}

export function crop(src: Cv, rect: Rect): Cv {
  const { x, y, w, h } = cropPixels(rect, src.width, src.height);
  const out = makeCanvas(w, h);
  ctxOf(out).drawImage(src, x, y, w, h, 0, 0, w, h);
  return out;
}

export function rotate(src: Cv, e: Edit): Cv {
  const angle = (((e.angle ?? 0) % 360) + 360) % 360;
  const side = angle % 180 !== 0;
  const out = makeCanvas(side ? src.height : src.width, side ? src.width : src.height);
  const ctx = ctxOf(out);
  ctx.translate(out.width / 2, out.height / 2);
  ctx.rotate((angle * Math.PI) / 180);
  ctx.scale(e.flipH ? -1 : 1, e.flipV ? -1 : 1);
  ctx.drawImage(src, -src.width / 2, -src.height / 2);
  return out;
}

export const FULL: Rect = { x: 0, y: 0, w: 1, h: 1 };
/** Рамка обрезки после поворота кадра на 90° по часовой. */
export const turnRect = (r: Rect): Rect => ({ x: 1 - r.y - r.h, y: r.x, w: r.h, h: r.w });

/** Размер фотографии в редакторе: rw × rh после поворота, w × h ещё и после обрезки. */
export function photoSize(width: number, height: number, e: Edit) {
  const side = (e.angle ?? 0) % 180 !== 0;
  const [rw, rh] = side ? [height, width] : [width, height];
  const { w, h } = cropPixels(e.crop ?? FULL, rw, rh);
  return { rw, rh, w, h };
}

export function targetSize(w: number, h: number, s: Settings): { w: number; h: number } {
  let tw: number, th: number;
  if (s.resizeMode === "percent") {
    tw = (w * s.resizePercent) / 100;
    th = (h * s.resizePercent) / 100;
  } else if (s.resizeLock) {
    const k = s.resizeBy === "w" ? (s.resizeW || w) / w : (s.resizeH || h) / h;
    tw = w * k;
    th = h * k;
  } else {
    tw = s.resizeW || w;
    th = s.resizeH || h;
  }
  if (s.noEnlarge && (tw > w || th > h)) return { w, h };
  return { w: Math.max(1, Math.round(tw)), h: Math.max(1, Math.round(th)) };
}

/** Меняет размер; при других пропорциях обрезает края, добавляет поля или растягивает. */
export function resizeTo(src: Cv, w: number, h: number, s: Settings): Cv {
  if (s.resizeMode === "percent" || s.resizeLock || s.resizeFit === "stretch") return resizeCanvas(src, w, h);
  const { width: sw, height: sh } = src;
  if (s.resizeFit === "cover") {
    const k = Math.max(w / sw, h / sh);
    const cut = makeCanvas(Math.min(sw, w / k), Math.min(sh, h / k));
    ctxOf(cut).drawImage(src, -Math.round((sw - cut.width) / 2), -Math.round((sh - cut.height) / 2));
    return resizeCanvas(cut, w, h);
  }
  const k = Math.min(w / sw, h / sh);
  const fit = resizeCanvas(src, sw * k, sh * k);
  const out = flatten(makeCanvas(w, h), s.resizeBg);
  ctxOf(out).drawImage(fit, Math.round((w - fit.width) / 2), Math.round((h - fit.height) / 2));
  return out;
}

/* ---------- Ластик ---------- */

function drawStroke(ctx: CanvasRenderingContext2D, st: Stroke, w: number, h: number) {
  ctx.lineCap = ctx.lineJoin = "round";
  ctx.lineWidth = Math.max(1, st.size * Math.min(w, h));
  ctx.beginPath();
  st.points.forEach((p, i) => (i ? ctx.lineTo(p.x * w, p.y * h) : ctx.moveTo(p.x * w, p.y * h)));
  if (st.points.length === 1) ctx.lineTo(st.points[0].x * w + 0.01, st.points[0].y * h);
  ctx.stroke();
}

export function applyStrokes(base: Cv, original: Cv, strokes: Stroke[]): Cv {
  if (!strokes.length) return base;
  const out = cloneCanvas(base);
  const ctx = ctxOf(out);
  for (const st of strokes) {
    if (st.mode === "erase") {
      ctx.globalCompositeOperation = "destination-out";
      drawStroke(ctx, st, out.width, out.height);
      ctx.globalCompositeOperation = "source-over";
    } else {
      const patch = makeCanvas(out.width, out.height);
      const pc = ctxOf(patch);
      drawStroke(pc, st, out.width, out.height);
      pc.globalCompositeOperation = "source-in";
      pc.drawImage(original, 0, 0);
      ctx.drawImage(patch, 0, 0);
    }
  }
  return out;
}

/* ---------- Размытие областей ---------- */

export function blurRegions(src: Cv, regions: Rect[], s: Settings): Cv {
  const out = cloneCanvas(src);
  const ctx = ctxOf(out);
  for (const r of regions) {
    const { x, y, w, h } = cropPixels(r, src.width, src.height);
    const part = makeCanvas(w, h);
    const pc = ctxOf(part);
    pc.drawImage(out, x, y, w, h, 0, 0, w, h);
    const k = s.blurStrength / 100;
    if (s.blurMode === "blur") {
      const img = pc.getImageData(0, 0, w, h);
      blurPixels(img, Math.max(2, k * 0.5 * Math.min(w, h)));
      pc.putImageData(img, 0, 0);
    } else {
      const block = Math.max(2, (0.05 + k * 0.3) * Math.min(w, h));
      const small = resizeCanvas(part, w / block, h / block);
      pc.clearRect(0, 0, w, h);
      pc.imageSmoothingEnabled = false;
      pc.drawImage(small, 0, 0, w, h);
    }
    ctx.save();
    ctx.beginPath();
    if (s.blurShape === "ellipse") ctx.ellipse(x + w / 2, y + h / 2, w / 2, h / 2, 0, 0, Math.PI * 2);
    else ctx.rect(x, y, w, h);
    ctx.clip();
    ctx.clearRect(x, y, w, h);
    ctx.drawImage(part, x, y);
    ctx.restore();
  }
  return out;
}

/* ---------- Мем ---------- */

function wrap(ctx: CanvasRenderingContext2D, text: string, max: number): string[] {
  const lines: string[] = [];
  for (const para of text.split("\n")) {
    let line = "";
    for (let word of para.split(/\s+/).filter(Boolean)) {
      const next = line ? `${line} ${word}` : word;
      if (ctx.measureText(next).width <= max) { line = next; continue; }
      if (line) lines.push(line);
      while (word.length > 1 && ctx.measureText(word).width > max) {
        let n = word.length - 1;
        while (n > 1 && ctx.measureText(word.slice(0, n)).width > max) n--;
        lines.push(word.slice(0, n));
        word = word.slice(n);
      }
      line = word;
    }
    if (line) lines.push(line);
  }
  return lines;
}

/** Impact есть не везде (например, на Android), поэтому запасной вариант — веб-шрифт Oswald. */
export function memeFont(): string {
  const web = getComputedStyle(document.documentElement).getPropertyValue("--font-meme").trim();
  return `Impact, ${web ? `${web}, ` : ""}"Arial Black", sans-serif`;
}

export function meme(src: Cv, s: Settings): Cv {
  const out = cloneCanvas(src);
  const ctx = ctxOf(out);
  const { width: w, height: h } = out;
  const fs = Math.max(6, (s.memeSize / 100) * Math.min(w, h));
  const pad = fs * 0.35;
  // 400: у Impact нет жирного начертания, браузер «дорисовал» бы его и склеил буквы
  ctx.font = `400 ${fs}px ${memeFont()}`;
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.lineJoin = "round";
  ctx.lineWidth = fs * 0.14;
  ctx.fillStyle = s.memeColor;
  ctx.strokeStyle = s.memeStroke;
  const lh = fs * 1.12;
  const put = (text: string, bottom: boolean) => {
    const lines = wrap(ctx, s.memeUpper ? text.toUpperCase() : text, w - pad * 2);
    lines.forEach((line, i) => {
      const y = bottom ? h - pad - lh * (lines.length - i - 0.5) : pad + lh * (i + 0.5);
      ctx.strokeText(line, w / 2, y);
      ctx.fillText(line, w / 2, y);
    });
  };
  put(s.memeTop, false);
  put(s.memeBottom, true);
  return out;
}

/* ---------- Водяной знак ---------- */

export function watermark(src: Cv, s: Settings): Cv {
  const out = cloneCanvas(src);
  const ctx = ctxOf(out);
  const { width: w, height: h } = out;

  let mw: number, mh: number;
  let paint: () => void;
  if (s.wmKind === "logo") {
    const logo = s.wmLogo;
    if (!logo) return out;
    mw = (s.wmSize / 100) * w * 1.5;
    mh = (mw * logo.height) / logo.width;
    paint = () => ctx.drawImage(logo, -mw / 2, -mh / 2, mw, mh);
  } else {
    const lines = s.wmText.split("\n").filter((l) => l.trim());
    if (!lines.length) return out;
    const fs = Math.max(4, (s.wmSize / 100) * Math.min(w, h));
    ctx.font = `${s.wmFont === "Impact" ? 400 : 700} ${fs}px "${s.wmFont}", sans-serif`;
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillStyle = s.wmColor;
    const lh = fs * 1.15;
    mw = Math.max(...lines.map((l) => ctx.measureText(l).width));
    mh = lh * lines.length;
    paint = () => lines.forEach((l, i) => ctx.fillText(l, 0, (i - (lines.length - 1) / 2) * lh));
  }

  const a = (s.wmRotate * Math.PI) / 180;
  const bw = Math.abs(mw * Math.cos(a)) + Math.abs(mh * Math.sin(a));
  const bh = Math.abs(mw * Math.sin(a)) + Math.abs(mh * Math.cos(a));
  ctx.globalAlpha = s.wmOpacity / 100;
  const at = (x: number, y: number) => {
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(a);
    paint();
    ctx.restore();
  };

  if (s.wmPos === "tile") {
    const gap = Math.min(w, h) * 0.08;
    const dx = Math.max(bw + gap, 8);
    const dy = Math.max(bh + gap, 8);
    let row = 0;
    for (let y = bh / 2; y - bh / 2 < h; y += dy, row++)
      for (let x = row % 2 ? 0 : bw / 2; x - bw / 2 < w; x += dx) at(x, y);
  } else {
    const m = Math.min(w, h) * 0.03;
    const col = { l: m + bw / 2, c: w / 2, r: w - m - bw / 2 }[s.wmPos[1] as "l" | "c" | "r"];
    const row = { t: m + bh / 2, m: h / 2, b: h - m - bh / 2 }[s.wmPos[0] as "t" | "m" | "b"];
    at(col, row);
  }
  return out;
}
