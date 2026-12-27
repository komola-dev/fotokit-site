export function formatSize(bytes: number, lang: "ru" | "en"): string {
  const units = lang === "ru" ? ["Б", "КБ", "МБ", "ГБ"] : ["B", "KB", "MB", "GB"];
  let i = 0;
  let v = bytes;
  while (v >= 1024 && i < 3) { v /= 1024; i++; }
  return `${v.toLocaleString(lang, { maximumFractionDigits: i ? (v < 10 ? 2 : 1) : 0 })}\u00a0${units[i]}`;
}

const NAMES: Record<string, string> = {
  "image/jpeg": "JPG", "image/png": "PNG", "image/webp": "WebP", "image/gif": "GIF", "application/pdf": "PDF",
  "text/markdown": "Markdown (.md)", "text/plain": "TXT",
};
/** «PNG» или «JPG, PNG», если форматов несколько. */
export const formatNames = (mimes: string[]) =>
  [...new Set(mimes)].map((m) => NAMES[m] ?? m.replace(/^.*\//, "").toUpperCase()).join(", ");
