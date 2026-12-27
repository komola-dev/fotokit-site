import { ctxOf, ImageError, loadImg, makeCanvas, type Cv } from "./core";

const CSP =
  "default-src 'none'; img-src data:; font-src data:; style-src 'unsafe-inline'";

/** Измеряет высоту вёрстки в изолированном iframe: скрипты и загрузка из сети запрещены. */
function measure(html: string, width: number): Promise<{ height: number; background: string }> {
  return new Promise((resolve) => {
    const frame = document.createElement("iframe");
    frame.setAttribute("sandbox", "allow-same-origin");
    frame.style.cssText = `position:fixed;left:-99999px;top:0;width:${width}px;height:1px;border:0;visibility:hidden`;
    frame.onload = () => {
      const doc = frame.contentDocument!;
      const root = doc.documentElement;
      const view = frame.contentWindow!;
      const height = Math.max(1, Math.ceil(Math.max(root.scrollHeight, root.getBoundingClientRect().height)));
      const bodyStyle = view.getComputedStyle(doc.body);
      const rootStyle = view.getComputedStyle(root);
      const empty = (s: CSSStyleDeclaration) =>
        s.backgroundImage === "none" && /^(transparent|rgba\(0, 0, 0, 0\))$/.test(s.backgroundColor);
      // В браузере фон body заливает всю страницу. Внутри SVG этого нет, поэтому переносим его на html.
      const background = empty(rootStyle) && !empty(bodyStyle)
        ? `background-color:${bodyStyle.backgroundColor};background-image:${bodyStyle.backgroundImage}`
        : "";
      frame.remove();
      resolve({ height, background });
    };
    frame.srcdoc = html;
    document.body.appendChild(frame);
  });
}

/** Готовит разметку один раз, чтобы потом рисовать её целиком или по частям. */
export async function prepareHtml(html: string, width: number) {
  const doc = new DOMParser().parseFromString(html, "text/html");
  doc.querySelectorAll("script,iframe,object,embed,link,meta,base,noscript").forEach((n) => n.remove());
  doc.querySelectorAll("*").forEach((el) => {
    for (const a of [...el.attributes]) {
      if (/^on/i.test(a.name) || !/^[A-Za-z_][\w.:-]*$/.test(a.name)) el.removeAttribute(a.name);
    }
  });
  const meta = doc.createElement("meta");
  meta.httpEquiv = "Content-Security-Policy";
  meta.content = CSP;
  doc.head.prepend(meta);

  const box = await measure(`<!doctype html>${doc.documentElement.outerHTML}`, width);
  meta.remove();
  const root = doc.documentElement;
  root.setAttribute(
    "style",
    `${box.background};${root.getAttribute("style") ?? ""};display:block;min-height:${box.height}px`,
  );

  const xhtml = new XMLSerializer()
    .serializeToString(root)
    // управляющие символы недопустимы в XML
    // eslint-disable-next-line no-control-regex
    .replace(/[\x00-\x08\x0b\x0c\x0e-\x1f]/g, "");

  return {
    height: box.height,
    /** Рисует полосу высотой height, начиная с y. */
    async draw({ y, height, scale, background }: { y: number; height: number; scale: number; background: string | null }): Promise<Cv> {
      const out = makeCanvas(width * scale, height * scale);
      const svg =
        `<svg xmlns="http://www.w3.org/2000/svg" width="${out.width}" height="${out.height}" ` +
        `viewBox="0 ${y} ${width} ${height}"><foreignObject width="${width}" height="${box.height}">${xhtml}</foreignObject></svg>`;
      const ctx = ctxOf(out);
      if (background) {
        ctx.fillStyle = background;
        ctx.fillRect(0, 0, out.width, out.height);
      }
      try {
        // Именно data:, а не blob: — иначе браузер запретит читать canvas.
        ctx.drawImage(await loadImg(`data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}`), 0, 0);
      } catch {
        throw new ImageError("html");
      }
      return out;
    },
  };
}

export async function renderHtml(
  html: string,
  { width, scale, background }: { width: number; scale: number; background: string | null },
): Promise<Cv> {
  const view = await prepareHtml(html, width);
  return view.draw({ y: 0, height: view.height, scale, background });
}

const esc = (s: string) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");

export function textToHtml(text: string, o: { size: number; color: string; font: string; align: string; padding?: number }) {
  return (
    `<body style="margin:0"><div style="box-sizing:border-box;padding:${o.padding ?? 40}px;white-space:pre-wrap;` +
    `overflow-wrap:anywhere;font:${o.size}px/1.5 '${o.font}',sans-serif;color:${o.color};text-align:${o.align}">${esc(text)}</div></body>`
  );
}
