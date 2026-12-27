"use client";

import { useCallback } from "react";
import type { ErrorCode } from "@/lib/image/core";
import type { L } from "@/lib/tools";
import { useApp } from "../Providers";

const TEXT: Record<ErrorCode, L> = {
  "too-large": { ru: "картинка слишком большая для браузера, уменьшите размер", en: "the picture is too large for the browser, reduce the size" },
  decode: { ru: "файл повреждён или не является изображением", en: "the file is damaged or is not an image" },
  heic: { ru: "этот вариант HEIC не читается, экспортируйте фото как JPG", en: "this HEIC variant cannot be read, export the photo as JPG" },
  webp: { ru: "ваш браузер не умеет сохранять WebP, выберите PNG", en: "your browser cannot save WebP, choose PNG" },
  html: { ru: "не удалось отрисовать этот HTML, проверьте разметку", en: "this HTML could not be rendered, check the markup" },
  pdf: { ru: "файл повреждён или не является PDF", en: "the file is damaged or is not a PDF" },
  "pdf-locked": { ru: "PDF защищён паролем, сначала снимите защиту", en: "the PDF is password protected, remove the protection first" },
  "pdf-images": { ru: "в документе нет отдельных картинок, выберите «Страницы целиком»", en: "the document has no embedded images, choose Whole pages" },
  "pdf-text": { ru: "в документе нет текста: похоже, это скан, а распознавать сканы сервис не умеет", en: "the document has no text: it looks like a scan, and scans are not recognized" },
  ai: { ru: "нейросеть не загрузилась. Проверьте интернет и повторите или выберите способ «По цвету»", en: "the AI model did not load. Check your connection and retry, or choose By color" },
  encode: { ru: "не удалось сохранить результат, попробуйте размер поменьше", en: "could not save the result, try a smaller size" },
};

export function useErrorText() {
  const { t } = useApp();
  return useCallback((code: ErrorCode) => t(TEXT[code]), [t]);
}
