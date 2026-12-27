"use client";

import { Upload } from "lucide-react";
import { useCallback, useEffect, useRef, useState } from "react";
import { decode, encode, fitInto, makeCanvas, ctxOf, type Cv } from "@/lib/image/core";
import type { Signature } from "@/lib/pdf/pages";
import { useApp } from "../Providers";
import { ColorField, Field, PanelButton, Segmented } from "../ui";

const W = 960;
const H = 420;

/** Обрезает пустые края, чтобы рамка подписи совпадала с самой подписью. */
async function toSignature(c: Cv): Promise<Signature | null> {
  const { data } = ctxOf(c).getImageData(0, 0, c.width, c.height);
  let [l, t, r, b] = [c.width, c.height, -1, -1];
  for (let y = 0; y < c.height; y++) {
    for (let x = 0; x < c.width; x++) {
      if (data[(y * c.width + x) * 4 + 3] > 8) {
        if (x < l) l = x;
        if (x > r) r = x;
        if (y < t) t = y;
        if (y > b) b = y;
      }
    }
  }
  if (r < 0) return null;
  const out = makeCanvas(r - l + 1, b - t + 1);
  ctxOf(out).drawImage(c, -l, -t);
  const png = await encode(out, "image/png");
  return { png, url: URL.createObjectURL(png), ratio: out.width / out.height };
}

/** Подпись: нарисовать, напечатать или взять готовую картинку. */
export function SignaturePad({ onChange }: { onChange: (s: Signature | null) => void }) {
  const { t } = useApp();
  const [mode, setMode] = useState<"draw" | "type" | "image">("draw");
  const [color, setColor] = useState("#16308f");
  const [name, setName] = useState("");
  const [picture, setPicture] = useState<{ name: string; cv: Cv } | null>(null);
  const [error, setError] = useState("");
  const [strokes, setStrokes] = useState<[number, number][][]>([]);
  const pad = useRef<HTMLCanvasElement>(null);
  const drawing = useRef(false);

  const paint = useCallback((ctx: CanvasRenderingContext2D) => {
    ctx.clearRect(0, 0, W, H);
    ctx.strokeStyle = ctx.fillStyle = color;
    ctx.lineWidth = 7;
    ctx.lineCap = ctx.lineJoin = "round";
    for (const s of strokes) {
      ctx.beginPath();
      ctx.moveTo(...s[0]);
      // Линия проходит через середины отрезков, поэтому выглядит плавной
      for (let i = 1; i < s.length - 1; i++) ctx.quadraticCurveTo(...s[i], (s[i][0] + s[i + 1][0]) / 2, (s[i][1] + s[i + 1][1]) / 2);
      const end = s[s.length - 1];
      ctx.lineTo(end[0] + (s.length === 1 ? 0.1 : 0), end[1]);
      ctx.stroke();
    }
  }, [strokes, color]);

  useEffect(() => {
    if (mode === "draw") paint(pad.current!.getContext("2d")!);
  }, [mode, paint]);

  useEffect(() => {
    let live = true;
    const id = setTimeout(async () => {
      let c: Cv | null = null;
      if (mode === "draw" && strokes.length) {
        c = makeCanvas(W, H);
        paint(ctxOf(c));
      } else if (mode === "type" && name.trim()) {
        const family = getComputedStyle(document.documentElement).getPropertyValue("--font-sign").trim() || "cursive";
        const font = `600 200px ${family}, cursive`;
        await document.fonts.load(font, name).catch(() => []);
        const probe = ctxOf(makeCanvas(1, 1));
        probe.font = font;
        c = makeCanvas(Math.min(6000, probe.measureText(name).width + 160), 400);
        const ctx = ctxOf(c);
        ctx.font = font;
        ctx.fillStyle = color;
        ctx.textBaseline = "middle";
        ctx.fillText(name, 80, 200, c.width - 160);
      } else if (mode === "image" && picture) c = picture.cv;
      const sig = c && (await toSignature(c));
      if (live) onChange(sig);
    }, 200);
    return () => { live = false; clearTimeout(id); };
  }, [mode, strokes, color, name, picture, paint, onChange]);

  const at = (e: React.PointerEvent): [number, number] => {
    const r = pad.current!.getBoundingClientRect();
    return [((e.clientX - r.left) / r.width) * W, ((e.clientY - r.top) / r.height) * H];
  };

  return (
    <>
      <Field label={t("Подпись", "Signature")}>
        <Segmented
          value={mode}
          onChange={setMode}
          options={[{ value: "draw", label: t("Нарисовать", "Draw") }, { value: "type", label: t("Напечатать", "Type") }, { value: "image", label: t("Картинка", "Image") }]}
        />
      </Field>
      {mode === "draw" && (
        <div>
          <canvas
            ref={pad}
            width={W}
            height={H}
            data-sign-pad
            role="img"
            aria-label={t("Поле для подписи", "Signature area")}
            className="w-full cursor-crosshair touch-none rounded-lg border-2 border-dashed border-line bg-white"
            onPointerDown={(e) => {
              if (e.button) return;
              e.currentTarget.setPointerCapture(e.pointerId);
              drawing.current = true;
              const p = at(e);
              setStrokes((s) => [...s, [p]]);
            }}
            onPointerMove={(e) => {
              if (!drawing.current) return;
              const p = at(e);
              setStrokes((s) => [...s.slice(0, -1), [...s[s.length - 1], p]]);
            }}
            onPointerUp={() => { drawing.current = false; }}
            onPointerCancel={() => { drawing.current = false; }}
          />
          <p className="mb-2 mt-1 text-sm text-muted">{t("Распишитесь мышкой или пальцем.", "Sign with your mouse or finger.")}</p>
          <PanelButton disabled={!strokes.length} onClick={() => setStrokes([])}>{t("Очистить", "Clear")}</PanelButton>
        </div>
      )}
      {mode === "type" && (
        <label className="block text-sm font-semibold">
          {t("Имя и фамилия", "Full name")}
          <input
            value={name}
            maxLength={60}
            autoComplete="off"
            onChange={(e) => setName(e.target.value)}
            style={{ fontFamily: "var(--font-sign), cursive", color }}
            className="mt-1.5 w-full rounded-lg border border-line px-3 py-2 text-3xl"
          />
        </label>
      )}
      {mode === "image" && (
        <div>
          <label className="flex min-h-11 w-full cursor-pointer items-center justify-center gap-2 rounded-lg border border-line px-3 py-2 text-sm font-medium focus-within:border-brand hover:border-brand hover:text-brand-dark">
            <Upload size={16} />
            <span className="truncate">{picture?.name ?? t("Выбрать картинку", "Choose a picture")}</span>
            <input
              type="file"
              accept="image/png,image/jpeg,image/webp"
              className="sr-only"
              data-sign-image
              onChange={async (e) => {
                const f = e.target.files?.[0];
                e.target.value = "";
                if (!f) return;
                try {
                  setPicture({ name: f.name, cv: fitInto(await decode(f), 1600) });
                  setError("");
                } catch {
                  setError(t("Не удалось открыть картинку.", "Could not open the picture."));
                }
              }}
            />
          </label>
          {error && <p role="alert" className="mt-2 text-sm text-[#c62a56]">{error}</p>}
          <p className="mt-2 text-sm leading-snug text-muted">
            {t("Лучше всего подходит PNG с прозрачным фоном. Белый фон с фото подписи уберёт инструмент «Удалить фон», способ «По цвету».", "A PNG with a transparent background works best. Remove background, method By color, clears the white paper from a photo of a signature.")}
          </p>
        </div>
      )}
      {mode !== "image" && <ColorField label={t("Цвет подписи", "Signature color")} value={color} onChange={setColor} />}
    </>
  );
}
