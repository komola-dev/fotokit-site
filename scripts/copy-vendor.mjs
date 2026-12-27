// Кладёт в public/vendor файлы, которые библиотеки подгружают сами во время работы.
// Иначе они обращались бы к CDN, а сервис не должен зависеть от сторонних серверов.
import { copyFileSync, cpSync, mkdirSync } from "node:fs";

mkdirSync("public/vendor/pdfjs", { recursive: true });

// Web Worker для сжатия изображений
copyFileSync(
  "node_modules/browser-image-compression/dist/browser-image-compression.js",
  "public/vendor/browser-image-compression.js",
);

// Миниатюры PDF: воркер, таблицы символов, стандартные шрифты, декодеры JPEG 2000 и JBIG2
copyFileSync("node_modules/pdfjs-dist/legacy/build/pdf.worker.min.mjs", "public/vendor/pdfjs/pdf.worker.min.mjs");
for (const dir of ["cmaps", "standard_fonts", "wasm", "iccs"]) {
  cpSync(`node_modules/pdfjs-dist/${dir}`, `public/vendor/pdfjs/${dir}`, { recursive: true });
}
