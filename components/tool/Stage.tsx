"use client";

import { LoaderCircle, X } from "lucide-react";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { applyMask, getMask, useAiStatus } from "@/lib/image/ai";
import { decode, fitInto, flatten, type Cv } from "@/lib/image/core";
import { transform, type Item } from "@/lib/image/process";
import { memeFont, applyStrokes, defaultCrop, resizeTo, targetSize } from "@/lib/image/transforms";
import { removeBackground } from "@/lib/image/pixels";
import type { Edit, Point, Rect, Settings, Stroke } from "@/lib/settings";
import type { ToolSlug } from "@/lib/tools";
import { useApp } from "../Providers";
import { PhotoStage, type PhotoCtl } from "./PhotoEditor";

/** Инструменты, которым нужна большая рабочая картинка, а не только миниатюры. */
export const STAGE_TOOLS: ToolSlug[] = [
  "remove-background", "meme-generator", "photo-editor", "resize-image", "crop-image", "watermark-image", "blur-image",
];

export interface StageProps {
  slug: ToolSlug;
  item: Item;
  settings: Settings;
  edit: Edit;
  onEdit: (e: Partial<Edit>) => void;
  /** Кадр и слои с отменой, только для редактора фотографий. */
  photo: PhotoCtl;
}

const clamp = (v: number, a = 0, b = 1) => Math.min(b, Math.max(a, v));

/** Уменьшенная копия для превью: на полном размере ползунки бы тормозили. */
function usePreview(item: Item): Cv | null {
  const [state, setState] = useState<{ id: string; cv: Cv } | null>(null);
  useEffect(() => {
    let live = true;
    decode(item.source)
      .then((c) => live && setState({ id: item.id, cv: fitInto(c, 1000) }))
      .catch(() => {});
    return () => { live = false; };
  }, [item]);
  return state?.id === item.id ? state.cv : null;
}

/** Показывает результат draw(); частые изменения объединяет в один кадр. */
export function Painted({ draw, label }: { draw: () => Cv; label: string }) {
  const ref = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    const id = requestAnimationFrame(() => {
      const el = ref.current;
      if (!el) return;
      const out = draw();
      if (el.width !== out.width) el.width = out.width;
      if (el.height !== out.height) el.height = out.height;
      // Крупно, но в пределах экрана; совсем маленькие картинки растягиваем не больше чем в 4 раза.
      el.style.width = `min(${Math.min(960, out.width * 4)}px, ${((60 * out.width) / out.height).toFixed(3)}vh)`;
      const ctx = el.getContext("2d")!;
      ctx.clearRect(0, 0, el.width, el.height);
      ctx.drawImage(out, 0, 0);
    });
    return () => cancelAnimationFrame(id);
  }, [draw]);
  return <canvas ref={ref} role="img" aria-label={label} className="block h-auto max-w-full select-none" />;
}

export function Stage(props: StageProps) {
  const { t } = useApp();
  const src = usePreview(props.item);
  return (
    <div className="flex min-h-[240px] items-center justify-center" data-stage>
      {!src ? (
        <p className="text-muted">{t("Готовим превью…", "Preparing preview…")}</p>
      ) : props.slug === "crop-image" ? (
        <CropStage {...props} src={src} />
      ) : props.slug === "blur-image" ? (
        <BlurStage {...props} src={src} />
      ) : props.slug === "remove-background" ? (
        <BackgroundStage {...props} src={src} />
      ) : props.slug === "photo-editor" ? (
        <PhotoStage {...props} src={src} />
      ) : (
        <LiveStage {...props} src={src} />
      )}
    </div>
  );
}

type Inner = StageProps & { src: Cv };

function LiveStage({ slug, src, settings, edit, item }: Inner) {
  const [fontReady, setFontReady] = useState(false);
  useEffect(() => {
    if (slug === "meme-generator") {
      document.fonts.load(`400 40px ${memeFont()}`, "Мем Meme").finally(() => setFontReady(true));
    }
  }, [slug]);
  const draw = useCallback(
    () => {
      if (slug !== "resize-image") return transform(slug, src, settings, edit);
      // Размер считаем от оригинала, а рисуем уменьшенную копию тех же пропорций.
      const to = targetSize(item.width, item.height, settings);
      const k = Math.min(1, 1000 / Math.max(to.w, to.h));
      return resizeTo(src, Math.max(1, to.w * k), Math.max(1, to.h * k), settings);
    },
    // fontReady: перерисовать текст, когда загрузится веб-шрифт
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [slug, src, settings, edit, fontReady, item],
  );
  return <div className="checker shadow-md"><Painted draw={draw} label={item.file.name} /></div>;
}

const at = (e: React.PointerEvent, el: Element): Point => {
  const r = el.getBoundingClientRect();
  return { x: clamp((e.clientX - r.left) / r.width), y: clamp((e.clientY - r.top) / r.height) };
};
const pct = (r: Rect): React.CSSProperties => ({
  left: `${r.x * 100}%`, top: `${r.y * 100}%`, width: `${r.w * 100}%`, height: `${r.h * 100}%`,
});

/* ---------- Обрезка ---------- */

const HANDLES = ["nw", "n", "ne", "e", "se", "s", "sw", "w"] as const;
type Handle = (typeof HANDLES)[number];
const MIN = 0.02;

function dragRect(start: Rect, h: Handle | "move", dx: number, dy: number, ratio: number | null): Rect {
  if (h === "move") {
    return { ...start, x: clamp(start.x + dx, 0, 1 - start.w), y: clamp(start.y + dy, 0, 1 - start.h) };
  }
  let l = start.x, t = start.y, r = start.x + start.w, b = start.y + start.h;
  if (h.includes("w")) l = clamp(l + dx, 0, r - MIN);
  if (h.includes("e")) r = clamp(r + dx, l + MIN, 1);
  if (h.includes("n")) t = clamp(t + dy, 0, b - MIN);
  if (h.includes("s")) b = clamp(b + dy, t + MIN, 1);
  if (ratio) {
    // Высоту считаем от ширины; противоположный угол стоит на месте.
    const maxH = h.includes("n") ? b : 1 - t;
    const height = Math.min((r - l) / ratio, maxH);
    const width = height * ratio;
    if (h.includes("w")) l = r - width; else r = l + width;
    if (h.includes("n")) t = b - height; else b = t + height;
  }
  return { x: l, y: t, w: r - l, h: b - t };
}

export function CropStage({ src, item, settings, edit, onEdit }: Omit<Inner, "slug" | "photo">) {
  const box = useRef<HTMLDivElement>(null);
  const drag = useRef<{ h: Handle | "move"; from: Point; rect: Rect } | null>(null);
  const rect = edit.crop ?? defaultCrop(item.width, item.height, settings.cropRatio);
  const ratio = settings.cropRatio ? (settings.cropRatio * item.height) / item.width : null;
  const draw = useCallback(() => src, [src]);

  const down = (h: Handle | "move") => (e: React.PointerEvent) => {
    e.stopPropagation();
    e.preventDefault();
    drag.current = { h, from: at(e, box.current!), rect };
    box.current!.setPointerCapture(e.pointerId);
  };
  const cursor = (h: Handle) =>
    h.length === 1 ? (h === "n" || h === "s" ? "ns-resize" : "ew-resize") : h === "nw" || h === "se" ? "nwse-resize" : "nesw-resize";

  return (
    <div
      ref={box}
      className="checker relative touch-none"
      onPointerMove={(e) => {
        const d = drag.current;
        if (!d) return;
        const p = at(e, box.current!);
        onEdit({ crop: dragRect(d.rect, d.h, p.x - d.from.x, p.y - d.from.y, ratio) });
      }}
      onPointerUp={() => (drag.current = null)}
      onPointerCancel={() => (drag.current = null)}
    >
      <Painted draw={draw} label={item.file.name} />
      {/* Затемнение обрезаем отдельно, чтобы маркеры у края картинки оставались видны целиком */}
      <div className="pointer-events-none absolute inset-0 overflow-hidden">
        <div className="absolute shadow-[0_0_0_9999px_rgb(20_26_50/0.6)]" style={pct(rect)} />
      </div>
      <div
        data-crop
        onPointerDown={down("move")}
        className="absolute cursor-move outline-2 outline-white"
        style={pct(rect)}
      >
        <div className="pointer-events-none absolute inset-0 grid grid-cols-3 grid-rows-3">
          {Array.from({ length: 9 }, (_, i) => <span key={i} className="border border-white/35" />)}
        </div>
        {HANDLES.filter((h) => !ratio || h.length === 2).map((h) => (
          <span
            key={h}
            data-handle={h}
            onPointerDown={down(h)}
            className="absolute size-6 -translate-x-1/2 -translate-y-1/2 before:absolute before:inset-[6px] before:rounded-full before:border-2 before:border-white before:bg-brand"
            style={{
              cursor: cursor(h),
              left: h.includes("w") ? "0%" : h.includes("e") ? "100%" : "50%",
              top: h.includes("n") ? "0%" : h.includes("s") ? "100%" : "50%",
            }}
          />
        ))}
      </div>
    </div>
  );
}

/* ---------- Размытие областей ---------- */

function BlurStage({ src, item, settings, edit, onEdit, slug }: Inner) {
  const { t } = useApp();
  const box = useRef<HTMLDivElement>(null);
  const [draft, setDraft] = useState<Rect | null>(null);
  const drag = useRef<{ kind: "new" | "move" | "size"; i: number; from: Point; rect: Rect } | null>(null);
  const regions = useMemo(() => edit.regions ?? [], [edit.regions]);
  const draw = useCallback(() => transform(slug, src, settings, edit), [slug, src, settings, edit]);

  const start = (kind: "new" | "move" | "size", i: number) => (e: React.PointerEvent) => {
    e.stopPropagation();
    e.preventDefault();
    const from = at(e, box.current!);
    drag.current = { kind, i, from, rect: regions[i] ?? { ...from, w: 0, h: 0 } };
    box.current!.setPointerCapture(e.pointerId);
  };
  const move = (e: React.PointerEvent) => {
    const d = drag.current;
    if (!d) return;
    const p = at(e, box.current!);
    if (d.kind === "new") {
      setDraft({ x: Math.min(p.x, d.from.x), y: Math.min(p.y, d.from.y), w: Math.abs(p.x - d.from.x), h: Math.abs(p.y - d.from.y) });
      return;
    }
    const next = dragRect(d.rect, d.kind === "move" ? "move" : "se", p.x - d.from.x, p.y - d.from.y, null);
    onEdit({ regions: regions.map((r, i) => (i === d.i ? next : r)) });
  };
  const end = () => {
    if (draft && draft.w > 0.01 && draft.h > 0.01) onEdit({ regions: [...regions, draft] });
    setDraft(null);
    drag.current = null;
  };
  const round = settings.blurShape === "ellipse" ? "rounded-[50%]" : "";

  return (
    <div
      ref={box}
      data-blur
      className="checker relative cursor-crosshair touch-none"
      onPointerDown={start("new", -1)}
      onPointerMove={move}
      onPointerUp={end}
      onPointerCancel={end}
    >
      <Painted draw={draw} label={item.file.name} />
      {regions.map((r, i) => (
        <div key={i} onPointerDown={start("move", i)} className="absolute cursor-move" style={pct(r)}>
          <div className={`absolute inset-0 border-2 border-dashed border-white shadow-[0_0_0_1px_rgb(20_26_50/0.5)] ${round}`} />
          <button
            type="button"
            aria-label={t("Убрать область", "Remove area")}
            onPointerDown={(e) => e.stopPropagation()}
            onClick={() => onEdit({ regions: regions.filter((_, k) => k !== i) })}
            className="absolute right-0 top-0 grid size-7 -translate-y-1/2 translate-x-1/2 place-items-center rounded-full bg-white text-ink shadow-md"
          >
            <X size={16} />
          </button>
          <span onPointerDown={start("size", i)} className="absolute bottom-0 right-0 size-5 translate-x-1/2 translate-y-1/2 cursor-nwse-resize rounded-full border-2 border-white bg-brand" />
        </div>
      ))}
      {draft && <div className={`pointer-events-none absolute border-2 border-brand bg-brand/20 ${round}`} style={pct(draft)} />}
    </div>
  );
}

/* ---------- Удаление фона ---------- */

/** В режиме ИИ пипетки нет: вместо неё работает ластик. */
export const brushMode = (s: Settings) => (s.bgMethod === "ai" && s.bgMode === "pick" ? "erase" : s.bgMode);

function useMask(item: Item, enabled: boolean) {
  const [state, setState] = useState<{ id: string; mask: Cv | null } | null>(null);
  const [attempt, setAttempt] = useState(0);
  useEffect(() => {
    if (!enabled) return;
    let live = true;
    setState(null);
    getMask(item.source).then(
      (mask) => live && setState({ id: item.id, mask }),
      () => live && setState({ id: item.id, mask: null }),
    );
    return () => { live = false; };
  }, [item, enabled, attempt]);
  const mine = state?.id === item.id ? state : null;
  return { mask: mine?.mask ?? null, failed: !!mine && !mine.mask, retry: () => setAttempt((n) => n + 1) };
}

function AiOverlay({ failed, retry }: { failed: boolean; retry: () => void }) {
  const { t } = useApp();
  const status = useAiStatus();
  const download = status?.phase === "download";
  return (
    <div
      data-ai-overlay
      role="status"
      onPointerDown={(e) => e.stopPropagation()}
      className="absolute inset-0 z-10 grid cursor-default place-items-center bg-white/70 p-3"
    >
      <div className="w-full max-w-xs rounded-xl bg-white p-5 text-center shadow-xl ring-1 ring-line">
        {failed ? (
          <>
            <p className="font-semibold">{t("Не удалось загрузить нейросеть", "The AI model could not be loaded")}</p>
            <p className="mt-1 text-sm text-muted">{t("Проверьте интернет или выберите справа способ «По цвету».", "Check your connection or choose By color on the right.")}</p>
            <button type="button" onClick={retry} className="mt-4 rounded-lg bg-brand px-5 py-2.5 text-sm font-semibold text-white hover:bg-brand-dark">{t("Повторить", "Try again")}</button>
          </>
        ) : (
          <>
            <LoaderCircle size={30} className="mx-auto animate-spin text-brand" />
            <p className="mt-3 font-semibold">{t("Удаляем фон с помощью ИИ...", "Removing the background with AI...")}</p>
            <div className="mt-3 h-2 overflow-hidden rounded-full bg-line">
              <div
                className={`h-full rounded-full bg-brand transition-[width] ${download ? "" : "w-full animate-pulse"}`}
                style={download ? { width: `${status.percent}%` } : undefined}
              />
            </div>
            <p className="mt-2 text-sm text-muted">
              {download
                ? t(`Загружаем нейросеть: ${status.percent}%. Это нужно только в первый раз.`, `Loading the AI model: ${status.percent}%. This is needed only the first time.`)
                : t("Обычно это занимает 5–20 секунд.", "This usually takes 5 to 20 seconds.")}
            </p>
          </>
        )}
      </div>
    </div>
  );
}

function BackgroundStage({ src, item, settings, edit, onEdit }: Inner) {
  const box = useRef<HTMLDivElement>(null);
  const [live, setLive] = useState<Stroke | null>(null);
  const [cursor, setCursor] = useState<Point | null>(null);
  const { bgMethod, bgAuto, bgGlobal, bgTolerance, bgSoft, bgBrush, bgFormat, bgFill } = settings;
  const ai = bgMethod === "ai";
  const bgMode = brushMode(settings);
  const { mask, failed, retry } = useMask(item, ai);

  // Заливку пересчитываем только при смене её параметров, а не на каждый мазок.
  const cutout = useMemo(
    () => (ai ? (mask ? applyMask(src, mask) : src) : removeBackground(src, settings, edit.picks ?? [])),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [src, ai, mask, edit.picks, bgAuto, bgGlobal, bgTolerance, bgSoft],
  );
  const draw = useCallback(
    () => {
      const cut = applyStrokes(cutout, src, [...(edit.strokes ?? []), ...(live ? [live] : [])]);
      return bgFormat === "jpeg" && (!ai || mask) ? flatten(cut, bgFill) : cut; // у JPG фон не прозрачный, а цветной
    },
    [cutout, src, edit.strokes, live, bgFormat, bgFill, ai, mask],
  );
  const brush = (bgBrush / 100) * 2 * Math.min(item.width, item.height); // диаметр в пикселях оригинала

  return (
    <div
      ref={box}
      data-bg
      className={`${ai && !mask ? "min-h-[260px] min-w-[280px]" : ""} checker relative grid touch-none place-items-center ${bgMode === "pick" ? "cursor-crosshair" : "cursor-none"}`}
      onPointerDown={(e) => {
        const p = at(e, box.current!);
        if (bgMode === "pick") return onEdit({ picks: [...(edit.picks ?? []), p] });
        box.current!.setPointerCapture(e.pointerId);
        setLive({ mode: bgMode, size: (bgBrush / 100) * 2, points: [p] });
      }}
      onPointerMove={(e) => {
        const p = at(e, box.current!);
        setCursor(p);
        if (live) setLive({ ...live, points: [...live.points, p] });
      }}
      onPointerUp={() => {
        if (live) onEdit({ strokes: [...(edit.strokes ?? []), live] });
        setLive(null);
      }}
      onPointerCancel={() => setLive(null)}
      onPointerLeave={() => setCursor(null)}
    >
      <Painted draw={draw} label={item.file.name} />
      {ai && !mask && <AiOverlay failed={failed} retry={retry} />}
      {cursor && (!ai || mask) && bgMode !== "pick" && (
        <span
          className="pointer-events-none absolute -translate-x-1/2 -translate-y-1/2 rounded-full border-2 border-white shadow-[0_0_0_1.5px_#1b2138]"
          style={{
            left: `${cursor.x * 100}%`, top: `${cursor.y * 100}%`,
            width: `${(brush / item.width) * 100}%`, height: `${(brush / item.height) * 100}%`,
          }}
        />
      )}
    </div>
  );
}
