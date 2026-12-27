/** Страница будущего документа: номер в исходном файле (с 0) и дополнительный поворот. */
/** В чём сохранить готовые страницы. */
export type SheetFormat = "pdf" | "png" | "jpeg";

export interface PageRef { key: string; index: number; rotate: number }

/** «1-3, 5, 8-» → [[0,1,2],[4],[7,…]]. null — ошибка в записи или номер вне документа. */
export function parseRanges(text: string, count: number): number[][] | null {
  const out: number[][] = [];
  for (const part of text.split(/[,;\n]+/).map((p) => p.trim()).filter(Boolean)) {
    const m = /^(\d+)(?:\s*[-–—]\s*(\d*))?$/.exec(part);
    if (!m) return null;
    const from = +m[1];
    const to = m[2] === undefined ? from : m[2] === "" ? count : +m[2];
    if (from < 1 || to < 1 || from > count || to > count) return null;
    const step = from <= to ? 1 : -1; // «5-1» — в обратном порядке
    out.push(Array.from({ length: Math.abs(to - from) + 1 }, (_, i) => from - 1 + i * step));
  }
  return out;
}

export function formatRanges(pages: Iterable<number>): string {
  const list = [...new Set(pages)].sort((a, b) => a - b);
  const out: string[] = [];
  for (let i = 0; i < list.length; i++) {
    const start = list[i];
    while (list[i + 1] === list[i] + 1) i++;
    out.push(start === list[i] ? `${start + 1}` : `${start + 1}-${list[i] + 1}`);
  }
  return out.join(", ");
}

export type Corner = "tl" | "tc" | "tr" | "bl" | "bc" | "br";

/** Настройки инструментов, работающих с одним PDF. */
export interface PdfOptions {
  /** Номера страниц: что извлечь, удалить или где поставить водяной знак. */
  ranges: string;
  splitMode: "ranges" | "every";
  splitJoin: boolean;
  splitEvery: number;

  numPos: Corner;
  numFormat: "n" | "of" | "word";
  numFrom: number;
  numStart: number;
  numSize: number;
  numColor: string;
  numMargin: number;

  wmText: string;
  wmSize: number;
  wmOpacity: number;
  wmColor: string;
  wmAngle: number;
  wmTile: boolean;
}

export const PDF_DEFAULTS: PdfOptions = {
  ranges: "",
  splitMode: "ranges",
  splitJoin: true,
  splitEvery: 1,
  numPos: "bc",
  numFormat: "n",
  numFrom: 1,
  numStart: 1,
  numSize: 12,
  numColor: "#1b2138",
  numMargin: 28,
  wmText: "",
  wmSize: 60,
  wmOpacity: 25,
  wmColor: "#c62a56",
  wmAngle: 45,
  wmTile: false,
};

/** Картинка подписи и её место на странице: доли от видимых размеров, отсчёт от левого верхнего угла. */
export interface Signature { png: Blob; url: string; ratio: number }
export interface Placement { id: string; page: number; x: number; y: number; w: number; sig: Signature }
