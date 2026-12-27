"use client";

import { useSyncExternalStore } from "react";
import type { AiReply, AiRequest } from "./ai-worker";
import { ctxOf, decode, encode, ImageError, makeCanvas, type Cv } from "./core";

/*
 * Удаление фона нейросетью ISNet (@imgly/background-removal).
 * Картинка обрабатывается на устройстве. С сервера IMG.LY скачивается только сама модель (около 56 МБ),
 * дальше она берётся из кэша браузера.
 */

const SIDE = 1024; // модель всегда работает с квадратом 1024 × 1024

export type AiStatus = { phase: "download" | "compute"; percent: number } | null;
let status: AiStatus = null;
const listeners = new Set<() => void>();
const setStatus = (s: AiStatus) => {
  status = s;
  listeners.forEach((fn) => fn());
};
const subscribe = (fn: () => void) => {
  listeners.add(fn);
  return () => void listeners.delete(fn);
};
export const useAiStatus = () => useSyncExternalStore<AiStatus>(subscribe, () => status, () => null);

let worker: Worker | null = null;
let nextId = 1;

function ask(image: Blob): Promise<ArrayBuffer> {
  worker ??= new Worker(new URL("./ai-worker.ts", import.meta.url), { type: "module" });
  const w = worker;
  const id = nextId++;
  const files = new Map<string, [number, number]>();
  return new Promise((resolve, reject) => {
    const finish = () => {
      w.removeEventListener("message", onMessage);
      w.removeEventListener("error", onError);
    };
    const fail = (reason: unknown) => {
      console.warn("AI background removal failed", reason);
      finish();
      // Библиотека запоминает и неудачную загрузку, поэтому для повтора нужен новый поток.
      w.terminate();
      worker = null;
      reject(new ImageError("ai"));
    };
    const onError = (e: ErrorEvent) => fail(e.message);
    const onMessage = ({ data }: MessageEvent<AiReply>) => {
      if (data.id !== id) return;
      if (data.type === "error") return fail(data.message);
      if (data.type === "done") {
        finish();
        return resolve(data.rgba);
      }
      if (data.key.startsWith("fetch:")) {
        files.set(data.key, [data.done, data.total]);
        const sum = [...files.values()].reduce((a, b) => [a[0] + b[0], a[1] + b[1]]);
        // Файлы скачиваются по очереди, и общий размер известен не сразу; берём не меньше 56 МБ.
        setStatus({ phase: "download", percent: Math.min(99, Math.round((sum[0] / Math.max(sum[1], 56e6)) * 100)) });
      } else setStatus({ phase: "compute", percent: 100 });
    };
    w.addEventListener("message", onMessage);
    w.addEventListener("error", onError);
    w.postMessage({ id, image } satisfies AiRequest);
  });
}

async function createMask(source: Blob): Promise<Cv> {
  const src = await decode(source);
  const square = makeCanvas(SIDE, SIDE);
  const ctx = ctxOf(square);
  ctx.fillStyle = "#ffffff";
  ctx.fillRect(0, 0, SIDE, SIDE);
  ctx.drawImage(src, 0, 0, SIDE, SIDE);
  const rgba = new Uint8ClampedArray(await ask(await encode(square, "image/png")));
  if (rgba.length !== SIDE * SIDE * 4) throw new ImageError("ai");
  const mask = makeCanvas(SIDE, SIDE);
  ctxOf(mask).putImageData(new ImageData(rgba, SIDE, SIDE), 0, 0);
  return mask;
}

const ready = new WeakSet<Blob>();
/** Маска уже посчитана, и результат виден на экране. */
export const useMaskReady = (source?: Blob) => useSyncExternalStore(subscribe, () => !!source && ready.has(source), () => false);

const cache = new WeakMap<Blob, Promise<Cv>>();
let queue: Promise<unknown> = Promise.resolve();

/** Маска объекта. Для одного файла считается один раз, файлы обрабатываются по очереди. */
export function getMask(source: Blob): Promise<Cv> {
  const known = cache.get(source);
  if (known) return known;
  const job = queue.then(async () => {
    setStatus({ phase: "compute", percent: 0 });
    try {
      return await createMask(source);
    } finally {
      setStatus(null);
    }
  });
  queue = job.catch(() => {});
  cache.set(source, job);
  job.then(
    () => { ready.add(source); listeners.forEach((fn) => fn()); },
    () => cache.delete(source), // после ошибки можно попробовать снова
  );
  return job;
}

/** Накладывает маску на картинку любого размера: и на превью, и на оригинал. */
export function applyMask(src: Cv, mask: Cv): Cv {
  const out = makeCanvas(src.width, src.height);
  const ctx = ctxOf(out);
  ctx.drawImage(src, 0, 0);
  ctx.globalCompositeOperation = "destination-in";
  ctx.drawImage(mask, 0, 0, out.width, out.height);
  return out;
}
