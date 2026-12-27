"use client";

import { useRouter } from "next/navigation";
import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from "react";
import type { L, ToolSlug } from "@/lib/tools";

export type Lang = "ru" | "en";

interface App {
  lang: Lang;
  setLang: (l: Lang) => void;
  /** Перевод: t("Привет", "Hello") или t({ ru, en }). */
  t: (ru: string | L, en?: string) => string;
  /** Открывает другой инструмент и передаёт ему готовые файлы без повторной загрузки. */
  handoff: (slug: ToolSlug, files: File[]) => void;
  takeHandoff: (slug: ToolSlug) => File[];
}

const Ctx = createContext<App | null>(null);

export function useApp(): App {
  const v = useContext(Ctx);
  if (!v) throw new Error("useApp must be used inside <Providers>");
  return v;
}

export function Providers({ children }: { children: React.ReactNode }) {
  const router = useRouter();
  const [lang, setLangState] = useState<Lang>("ru");
  const pending = useRef<{ slug: ToolSlug; files: File[] } | null>(null);

  // Сервер отдаёт русскую версию; сохранённый выбор применяем после гидратации.
  useEffect(() => {
    try {
      if (localStorage.getItem("lang") === "en") setLangState("en");
    } catch { /* хранилище недоступно */ }
  }, []);
  useEffect(() => {
    document.documentElement.lang = lang;
  }, [lang]);

  const setLang = useCallback((l: Lang) => {
    setLangState(l);
    try {
      localStorage.setItem("lang", l);
    } catch { /* хранилище недоступно */ }
  }, []);

  const value = useMemo<App>(
    () => ({
      lang,
      setLang,
      t: (ru, en) => (typeof ru === "string" ? (lang === "ru" ? ru : (en ?? ru)) : ru[lang]),
      handoff: (slug, files) => {
        pending.current = { slug, files };
        router.push(`/${slug}`);
      },
      takeHandoff: (slug) => {
        const p = pending.current;
        pending.current = null;
        return p?.slug === slug ? p.files : [];
      },
    }),
    [lang, setLang, router],
  );

  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}
