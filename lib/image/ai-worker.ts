/// <reference lib="webworker" />
import { removeBackground, type Config } from "@imgly/background-removal";

/* Модель считает в отдельном потоке: иначе страница замирала бы на время обработки. */

export interface AiRequest { id: number; image: Blob }
export type AiReply =
  | { id: number; type: "progress"; key: string; done: number; total: number }
  | { id: number; type: "done"; rgba: ArrayBuffer }
  | { id: number; type: "error"; message: string };

const send = (m: AiReply, transfer: Transferable[] = []) => (self as DedicatedWorkerGlobalScope).postMessage(m, transfer);

let current = 0;
// Один объект настроек на все запросы: библиотека переиспользует загруженную модель, только если они не меняются.
const config: Config = {
  model: "isnet_quint8", // 44 МБ; isnet_fp16 вдвое тяжелее, а разницы на глаз почти нет
  output: { format: "image/x-alpha8" },
  progress: (key, done, total) => send({ id: current, type: "progress", key, done, total }),
};

self.onmessage = async ({ data }: MessageEvent<AiRequest>) => {
  const { id, image } = data;
  current = id;
  try {
    // Несмотря на название, формат x-alpha8 отдаёт RGBA: прозрачность лежит в каждом четвёртом байте.
    const rgba = await (await removeBackground(image, config)).arrayBuffer();
    send({ id, type: "done", rgba }, [rgba]);
  } catch (e) {
    send({ id, type: "error", message: String(e) });
  }
};
