"use client";

import { X } from "lucide-react";
import type { Placement } from "@/lib/pdf/pages";
import { useApp } from "../Providers";

const clamp = (v: number, a: number, b: number) => Math.min(Math.max(v, a), Math.max(a, b));

/** Подписи поверх страницы: перетаскивание, размер за уголок, стрелки на клавиатуре. */
export function SignLayer({ signs, page, onChange }: { signs: Placement[]; page: number; onChange: (list: Placement[]) => void }) {
  const { t } = useApp();
  const put = (id: string, p: Partial<Placement>) => onChange(signs.map((s) => (s.id === id ? { ...s, ...p } : s)));

  const start = (e: React.PointerEvent, s: Placement, resize: boolean) => {
    if (e.button) return;
    e.preventDefault();
    e.stopPropagation();
    const target = e.currentTarget as HTMLElement;
    const box = target.closest("[data-page-box]")!.getBoundingClientRect();
    const aspect = box.width / box.height;
    const h = (w: number) => (w / s.sig.ratio) * aspect;
    const [x0, y0] = [e.clientX, e.clientY];
    target.setPointerCapture(e.pointerId);
    const move = (ev: PointerEvent) => {
      const dx = (ev.clientX - x0) / box.width;
      const dy = (ev.clientY - y0) / box.height;
      if (resize) {
        const limit = Math.min(1 - s.x, ((1 - s.y) * s.sig.ratio) / aspect);
        put(s.id, { w: clamp(s.w + dx, 0.04, limit) });
      } else put(s.id, { x: clamp(s.x + dx, 0, 1 - s.w), y: clamp(s.y + dy, 0, 1 - h(s.w)) });
    };
    const stop = () => {
      target.removeEventListener("pointermove", move);
      target.removeEventListener("pointerup", stop);
      target.removeEventListener("pointercancel", stop);
    };
    target.addEventListener("pointermove", move);
    target.addEventListener("pointerup", stop);
    target.addEventListener("pointercancel", stop);
  };

  return signs.filter((s) => s.page === page).map((s) => (
    <div
      key={s.id}
      data-sign
      role="group"
      tabIndex={0}
      aria-label={t("Подпись. Двигайте мышкой или стрелками", "Signature. Move with the mouse or arrow keys")}
      onPointerDown={(e) => start(e, s, false)}
      onKeyDown={(e) => {
        const d = { ArrowLeft: [-0.01, 0], ArrowRight: [0.01, 0], ArrowUp: [0, -0.01], ArrowDown: [0, 0.01] }[e.key];
        if (d) { e.preventDefault(); put(s.id, { x: clamp(s.x + d[0], 0, 1 - s.w), y: clamp(s.y + d[1], 0, 0.98) }); }
        if (e.key === "Delete") onChange(signs.filter((x) => x.id !== s.id));
      }}
      className="absolute cursor-move touch-none outline-2 outline-dashed outline-brand"
      style={{ left: `${s.x * 100}%`, top: `${s.y * 100}%`, width: `${s.w * 100}%` }}
    >
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src={s.sig.url} alt="" draggable={false} className="block w-full select-none" />
      <button
        type="button"
        aria-label={t("Убрать подпись", "Remove signature")}
        onPointerDown={(e) => e.stopPropagation()}
        onClick={() => onChange(signs.filter((x) => x.id !== s.id))}
        className="absolute -right-4 -top-4 grid size-8 place-items-center rounded-full bg-white shadow-md ring-1 ring-line hover:text-[#c62a56]"
      >
        <X size={16} />
      </button>
      <span
        data-sign-resize
        aria-hidden
        onPointerDown={(e) => start(e, s, true)}
        className="absolute -bottom-3 -right-3 size-6 cursor-nwse-resize touch-none rounded-full border-2 border-white bg-brand shadow"
      />
    </div>
  ));
}
