/** Переносит строку по словам; слово длиннее строки, например ссылку, режет по символам. */
export function wrapLine(line: string, width: number, measure: (s: string) => number): string[] {
  if (measure(line) <= width) return [line];
  const out: string[] = [];
  let cur = "";
  for (const word of line.split(/(?<=\s)/)) {
    if (measure(cur + word.trimEnd()) <= width) { cur += word; continue; }
    if (cur.trim()) { out.push(cur.trimEnd()); cur = ""; }
    if (measure(word.trimEnd()) <= width) { cur = word; continue; }
    for (const ch of word) {
      if (cur && measure(cur + ch) > width) { out.push(cur); cur = ""; }
      cur += ch;
    }
  }
  if (cur.trim()) out.push(cur.trimEnd());
  return out;
}
