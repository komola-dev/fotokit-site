"use client";

import { LoaderCircle } from "lucide-react";
import { useEffect, useMemo, useRef, useState } from "react";
import { encode, ImageError } from "@/lib/image/core";
import { renderHtml, textToHtml } from "@/lib/image/html";
import { toFile, type Output } from "@/lib/image/process";
import { getTool } from "@/lib/tools";
import { formatSize } from "@/lib/format";
import { AdBanner } from "../AdBanner";
import { BackButton } from "./BackButton";
import { FormatLine } from "./OutputNote";
import { useApp } from "../Providers";
import { ColorField, Field, NumberField, Segmented, SelectField, Slider, Toggle } from "../ui";
import { useErrorText } from "./errors";
import { ResultView } from "./ResultView";

const SAMPLE = `<style>
  body { margin: 0; font-family: Georgia, serif; background: #14365c; color: #fff; }
  .card { padding: 56px; }
  h1 { margin: 0 0 12px; font-size: 44px; }
  p { margin: 0; font-size: 22px; line-height: 1.5; color: #cfe0f5; }
</style>
<div class="card">
  <h1>Привет!</h1>
  <p>Измените этот код, и картинка обновится.</p>
</div>`;

export function HtmlWorkspace() {
  const { t, lang } = useApp();
  const [bytes, setBytes] = useState<number | null>(null);
  const errorText = useErrorText();
  const tool = getTool("html-to-image")!;
  const [mode, setMode] = useState<"html" | "text">("html");
  const [html, setHtml] = useState(SAMPLE);
  const [text, setText] = useState("");
  const [width, setWidth] = useState(800);
  const [scale, setScale] = useState(2);
  const [format, setFormat] = useState<"png" | "jpeg">("png");
  const [clear, setClear] = useState(false);
  const [bg, setBg] = useState("#ffffff");
  const [font, setFont] = useState("Arial");
  const [size, setSize] = useState(28);
  const [color, setColor] = useState("#1b2138");
  const [align, setAlign] = useState("left");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const [output, setOutput] = useState<Output | null>(null);
  const preview = useRef<HTMLCanvasElement>(null);

  const value = mode === "html" ? html : text;
  const code = useMemo(
    () => (mode === "html" ? html : textToHtml(text, { size, color, font, align })),
    [mode, html, text, size, color, font, align],
  );
  const background = clear && format === "png" ? null : bg;

  useEffect(() => {
    if (output) return;
    let live = true;
    setBytes(null);
    const id = setTimeout(async () => {
      try {
        const c = await renderHtml(code, { width, scale: 1, background });
        const el = preview.current;
        if (!live || !el) return;
        el.width = c.width;
        el.height = c.height;
        el.getContext("2d")!.drawImage(c, 0, 0);
        setError("");
        const full = scale === 1 ? c : await renderHtml(code, { width, scale, background });
        const { size: total } = await encode(full, `image/${format}`, 0.93);
        if (live) setBytes(total);
      } catch (e) {
        if (live) setError(errorText(e instanceof ImageError ? e.code : "html"));
      }
    }, 250);
    return () => { live = false; clearTimeout(id); };
  }, [code, width, background, errorText, output, scale, format]);

  const run = async () => {
    setBusy(true);
    try {
      const c = await renderHtml(code, { width, scale, background });
      const file = toFile(await encode(c, `image/${format}`, 0.93), "html-image");
      setOutput({ file, originalSize: 0 });
      window.scrollTo({ top: 0 });
    } catch (e) {
      setError(errorText(e instanceof ImageError ? e.code : "html"));
    } finally {
      setBusy(false);
    }
  };

  if (output) {
    return (
      <ResultView
        slug="html-to-image"
        outputs={[output]}
        failures={[]}
        onBack={() => setOutput(null)}
        onDelete={() => { setOutput(null); setHtml(""); setText(""); }}
      />
    );
  }

  return (
    <div className="flex flex-1 flex-col lg:h-[calc(100dvh-4rem-1px)] lg:flex-none lg:flex-row">
      <section className="min-w-0 flex-1 overflow-y-auto bg-surface p-4 sm:p-6">
        <BackButton className="mb-4" />
        <AdBanner position="top-horizontal" className="mb-6" />
        <div className="mx-auto max-w-4xl">
          <label className="block font-semibold">
            {mode === "html" ? t("HTML-код", "HTML code") : t("Текст", "Text")}
            <textarea
              data-source
              value={value}
              spellCheck={mode === "text"}
              rows={11}
              placeholder={mode === "text" ? t("Введите текст, из которого нужно сделать картинку", "Type the text to turn into a picture") : ""}
              onChange={(e) => (mode === "html" ? setHtml : setText)(e.target.value)}
              className={`mt-2 w-full resize-y rounded-xl border border-line bg-white p-4 font-normal leading-relaxed ${mode === "html" ? "font-mono text-sm" : "text-base"}`}
            />
          </label>
          <h2 className="mb-2 mt-6 font-semibold">{t("Как получится", "Preview")}</h2>
          {error && <p role="alert" className="mb-3 rounded-lg border border-[#f0b4c3] bg-[#fdeef2] p-3 text-sm">{error}</p>}
          <div className="checker inline-block max-w-full border border-line">
            <canvas ref={preview} role="img" aria-label={t("Предпросмотр", "Preview")} className="block max-w-full" />
          </div>
        </div>
      </section>

      <aside className="flex w-full shrink-0 flex-col border-line bg-white max-lg:border-t lg:w-[360px] lg:border-l">
        <h1 className="border-b border-line px-6 py-5 text-center text-2xl font-bold">{t(tool.title)}</h1>
        <div className="flex-1 space-y-6 px-6 py-6 lg:overflow-y-auto">
          <Segmented value={mode} onChange={setMode} options={[{ value: "html", label: "HTML" }, { value: "text", label: t("Текст", "Text") }]} />
          <NumberField label={t("Ширина страницы, px", "Page width, px")} value={width} min={50} max={4000} onChange={setWidth} />
          <Field label={t("Чёткость", "Resolution")}>
            <Segmented value={scale} onChange={setScale} options={[1, 2, 3].map((v) => ({ value: v, label: `${v}×` }))} />
          </Field>
          <Field label={t("Формат", "Format")}>
            <Segmented value={format} onChange={setFormat} options={[{ value: "png", label: "PNG" }, { value: "jpeg", label: "JPG" }]} />
          </Field>
          {format === "png" && <Toggle label={t("Прозрачный фон", "Transparent background")} checked={clear} onChange={setClear} />}
          {background !== null && <ColorField label={t("Цвет фона", "Background color")} value={bg} onChange={setBg} />}
          {mode === "text" ? (
            <>
              <SelectField label={t("Шрифт", "Font")} value={font} options={["Arial", "Georgia", "Verdana", "Times New Roman", "Courier New"]} onChange={setFont} />
              <Slider label={t("Размер текста", "Text size")} value={size} min={10} max={120} unit=" px" onChange={setSize} />
              <ColorField label={t("Цвет текста", "Text color")} value={color} onChange={setColor} />
              <Segmented value={align} onChange={setAlign} options={[{ value: "left", label: t("Слева", "Left") }, { value: "center", label: t("По центру", "Center") }, { value: "right", label: t("Справа", "Right") }]} />
            </>
          ) : (
            <p className="text-sm leading-snug text-muted">
              {t(
                "Скрипты и файлы из интернета не загружаются. Картинки вставляйте в код как data:-адреса.",
                "Scripts and files from the internet are not loaded. Embed pictures as data: URLs.",
              )}
            </p>
          )}
        </div>
        <div className="sticky bottom-0 border-t border-line bg-white p-4">
          <div className="mb-3 text-center text-sm"><FormatLine mimes={[`image/${format}`]} size={bytes === null ? t("считаем…", "calculating…") : formatSize(bytes, lang)} /></div>
          <button
            data-run
            onClick={run}
            disabled={busy || !value.trim()}
            className="flex min-h-16 w-full items-center justify-center gap-2 rounded-xl bg-brand px-4 text-lg font-semibold text-white hover:bg-brand-dark disabled:bg-[#d5d9e6] disabled:text-[#5a6178]"
          >
            {busy && <LoaderCircle className="animate-spin" size={22} />}
            {t(tool.action.one)}
          </button>
        </div>
      </aside>
    </div>
  );
}
