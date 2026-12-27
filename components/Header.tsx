"use client";

import { ChevronDown, CircleHelp, FileText, Globe, Image as ImageIcon, Grip, ShieldCheck } from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { CATEGORIES, getSection, getTool, sectionOf, SECTIONS, type SectionId } from "@/lib/tools";
import { Logo } from "./Logo";
import { useApp, type Lang } from "./Providers";
import { SectionSwitch } from "./SectionSwitch";
import { ToolIcon } from "./ToolIcon";

export function Header() {
  const { t, lang, setLang } = useApp();
  const [open, setOpen] = useState<"tools" | "apps" | null>(null);
  const ref = useRef<HTMLElement>(null);
  const pathname = usePathname();

  // Раздел определяет открытая страница; в меню можно заглянуть и в соседний
  const tool = getTool(pathname.slice(1));
  const here: SectionId = pathname === "/pdf" || (tool && sectionOf(tool.category) === "pdf") ? "pdf" : "image";
  const [section, setSection] = useState<SectionId>(here);
  useEffect(() => { setOpen(null); setSection(here); }, [pathname, here]);
  useEffect(() => {
    if (!open) return;
    const away = (e: PointerEvent) => !ref.current?.contains(e.target as Node) && setOpen(null);
    const esc = (e: KeyboardEvent) => e.key === "Escape" && setOpen(null);
    document.addEventListener("pointerdown", away);
    document.addEventListener("keydown", esc);
    return () => {
      document.removeEventListener("pointerdown", away);
      document.removeEventListener("keydown", esc);
    };
  }, [open]);

  const toggle = (m: "tools" | "apps") => setOpen((o) => (o === m ? null : m));
  const row = "flex w-full items-center gap-3 rounded-lg px-3 py-2.5 text-left hover:bg-surface";

  return (
    <header ref={ref} className="sticky top-0 z-40 border-b border-line bg-white">
      <div className="flex h-16 items-center gap-2 px-4 sm:gap-4 lg:px-6">
        <Logo />
        <button
          onClick={() => toggle("tools")}
          aria-expanded={open === "tools"}
          aria-controls="mega-menu"
          className="flex items-center gap-1 rounded-lg px-2 py-2 text-sm font-semibold hover:text-brand sm:px-3"
        >
          <span className="hidden sm:inline">{t("ВСЕ ИНСТРУМЕНТЫ", "ALL TOOLS")}</span>
          <span className="sm:hidden">{t("ИНСТРУМЕНТЫ", "TOOLS")}</span>
          <ChevronDown size={18} className={`transition-transform ${open === "tools" ? "rotate-180" : ""}`} />
        </button>
        <SectionSwitch current={here} className="hidden md:flex" />
        <div className="ml-auto flex items-center gap-1">
          <button
            onClick={() => toggle("apps")}
            aria-expanded={open === "apps"}
            aria-label={t("Меню", "Menu")}
            className="rounded-lg p-2 hover:bg-surface"
          >
            <Grip size={24} />
          </button>
        </div>
      </div>

      {open === "tools" && (
        <nav
          id="mega-menu"
          aria-label={t("Все инструменты", "All tools")}
          className="absolute inset-x-0 top-full max-h-[calc(100dvh-4rem)] overflow-y-auto border-b border-line bg-white shadow-xl"
        >
          <div className="flex justify-center px-6 pt-5"><SectionSwitch current={section} onPick={setSection} /></div>
          <div className="mx-auto grid max-w-[1400px] gap-x-4 gap-y-6 p-6 sm:grid-cols-2 lg:grid-cols-5">
            {CATEGORIES.filter((c) => sectionOf(c.id) === section).map((c) => (
              <div key={c.id}>
                <p className="mb-2 px-2 text-sm font-bold uppercase" style={{ color: c.color }}>{t(c.name)}</p>
                <ul>
                  {getSection(section).tools.filter((x) => x.category === c.id).map((x) => (
                    <li key={x.slug}>
                      <Link
                        href={`/${x.slug}`}
                        onClick={() => setOpen(null)}
                        aria-current={pathname === `/${x.slug}` ? "page" : undefined}
                        className="flex items-center gap-3 rounded-lg p-2 text-[15px] leading-snug hover:bg-surface aria-[current]:bg-surface"
                      >
                        <ToolIcon slug={x.slug} size={32} />{t(x.title)}
                      </Link>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </nav>
      )}

      {open === "apps" && (
        <div className="absolute right-2 top-full mt-2 max-h-[calc(100dvh-5rem)] w-[min(20rem,calc(100vw-1rem))] overflow-y-auto rounded-xl border border-line bg-white p-3 shadow-xl">
          <p className="flex items-center gap-2 px-3 pb-2 pt-1 text-sm font-semibold text-muted"><Globe size={16} />{t("Язык", "Language")}</p>
          <div className="mb-3 grid grid-cols-2 gap-1 rounded-lg bg-surface p-1">
            {([["ru", "Русский"], ["en", "English"]] as [Lang, string][]).map(([id, name]) => (
              <button
                key={id}
                lang={id}
                aria-pressed={lang === id}
                onClick={() => setLang(id)}
                className="rounded-md py-2 text-sm font-medium aria-pressed:bg-white aria-pressed:text-brand aria-pressed:shadow-sm"
              >
                {name}
              </button>
            ))}
          </div>
          <p className="px-3 pb-1 text-sm font-semibold text-muted">{t("Разделы", "Sections")}</p>
          {SECTIONS.map((x) => (
            <Link key={x.id} href={x.href} onClick={() => setOpen(null)} className={row}>
              {x.id === "pdf" ? <FileText size={20} className="text-[#c62a56]" /> : <ImageIcon size={20} className="text-brand" />}
              {x.id === "pdf" ? t("Инструменты PDF", "PDF tools") : t("Инструменты для изображений", "Image tools")}
            </Link>
          ))}
          <hr className="my-2 border-line" />
          <Link href="/security" onClick={() => setOpen(null)} className={row}><ShieldCheck size={20} />{t("Безопасность", "Security")}</Link>
          <Link href="/help" onClick={() => setOpen(null)} className={row}><CircleHelp size={20} />{t("Помощь", "Help")}</Link>
        </div>
      )}
    </header>
  );
}
