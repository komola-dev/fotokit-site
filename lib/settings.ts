import type { Layer } from "./layers";

export interface Rect { x: number; y: number; w: number; h: number }
export interface Point { x: number; y: number }
export interface Stroke { mode: "erase" | "restore"; size: number; points: Point[] }

/** Правки конкретного файла. Все координаты нормированы: 0..1 от размеров картинки. */
export interface Edit {
  crop?: Rect;
  regions?: Rect[];
  picks?: Point[];
  strokes?: Stroke[];
  angle?: number;
  flipH?: boolean;
  flipV?: boolean;
  /** Текст, фигуры и таблицы в редакторе фотографий. */
  layers?: Layer[];
}

export type Preset = "none" | "bw" | "sepia" | "vintage" | "warm" | "cold" | "vivid" | "invert";
export type WmPosition = "tl" | "tc" | "tr" | "ml" | "mc" | "mr" | "bl" | "bc" | "br" | "tile";

/** Параметры инструментов, общие для всех загруженных файлов. */
export interface Settings {
  quality: number;

  upscale: number;
  sharpen: boolean;

  bgMethod: "ai" | "color";
  bgAuto: boolean;
  bgGlobal: boolean;
  bgTolerance: number;
  bgSoft: number;
  bgMode: "pick" | "erase" | "restore";
  bgBrush: number;
  bgFormat: "png" | "jpeg" | "webp";
  /** Цвет фона для JPG. */
  bgFill: string;

  /** Формат мема и редактора: auto — как у исходника (JPG для JPG и HEIC, иначе PNG). */
  saveAs: "auto" | "png" | "jpeg" | "webp" | "pdf";
  saveQuality: number;

  memeTop: string;
  memeBottom: string;
  memeSize: number;
  memeColor: string;
  memeStroke: string;
  memeUpper: boolean;

  editorTab: "adjust" | "frame" | "layers";
  preset: Preset;
  brightness: number;
  contrast: number;
  saturation: number;
  warmth: number;
  softBlur: number;

  resizeMode: "px" | "percent";
  resizeW: number;
  resizeH: number;
  /** Какая сторона задаёт размер, когда пропорции сохраняются. */
  resizeBy: "w" | "h";
  resizeLock: boolean;
  /** Что делать, если пропорции другие: обрезать края, добавить поля или растянуть. */
  resizeFit: "cover" | "contain" | "stretch";
  resizeBg: string;
  resizePercent: number;
  noEnlarge: boolean;

  /** Ширина / высота; null — свободная обрезка. */
  cropRatio: number | null;

  jpgQuality: number;
  jpgBg: string;

  target: "png" | "webp" | "gif" | "pdf";
  webpQuality: number;
  gifAnimated: boolean;
  gifDelay: number;

  pdfPage: "a4" | "letter" | "fit";
  pdfOrient: "auto" | "portrait" | "landscape";
  pdfMargin: number;
  pdfMerge: boolean;

  pdfLevel: "strong" | "medium" | "light";
  pdfStrip: boolean;

  /** PDF в картинки и извлечение изображений. */
  pdfRaster: "jpeg" | "png";
  pdfDpi: number;
  extractFrom: "images" | "pages";
  textFormat: "md" | "txt";

  wmKind: "text" | "logo";
  wmText: string;
  wmLogo: HTMLCanvasElement | null;
  wmLogoName: string;
  wmFont: string;
  wmColor: string;
  wmOpacity: number;
  wmSize: number;
  wmRotate: number;
  wmPos: WmPosition;

  blurMode: "blur" | "pixel";
  blurShape: "rect" | "ellipse";
  blurStrength: number;
}

export const DEFAULTS: Settings = {
  quality: 75,
  upscale: 2,
  sharpen: true,
  bgMethod: "ai",
  bgAuto: true,
  bgGlobal: false,
  bgTolerance: 12,
  bgSoft: 6,
  bgMode: "pick",
  bgBrush: 5,
  bgFormat: "png",
  bgFill: "#ffffff",
  saveAs: "auto",
  saveQuality: 92,
  memeTop: "",
  memeBottom: "",
  memeSize: 11,
  memeColor: "#ffffff",
  memeStroke: "#000000",
  memeUpper: true,
  editorTab: "adjust",
  preset: "none",
  brightness: 0,
  contrast: 0,
  saturation: 0,
  warmth: 0,
  softBlur: 0,
  resizeMode: "px",
  resizeW: 0,
  resizeH: 0,
  resizeBy: "w",
  resizeLock: true,
  resizeFit: "cover",
  resizeBg: "#ffffff",
  resizePercent: 100,
  noEnlarge: false,
  cropRatio: null,
  jpgQuality: 92,
  jpgBg: "#ffffff",
  target: "png",
  webpQuality: 85,
  gifAnimated: false,
  gifDelay: 0.5,
  pdfPage: "a4",
  pdfOrient: "auto",
  pdfMargin: 20,
  pdfMerge: true,
  pdfLevel: "medium",
  pdfStrip: false,
  pdfRaster: "jpeg",
  pdfDpi: 150,
  extractFrom: "images",
  textFormat: "md",
  wmKind: "text",
  wmText: "",
  wmLogo: null,
  wmLogoName: "",
  wmFont: "Arial",
  wmColor: "#ffffff",
  wmOpacity: 60,
  wmSize: 10,
  wmRotate: 0,
  wmPos: "br",
  blurMode: "blur",
  blurShape: "rect",
  blurStrength: 60,
};
