"use client";

import { ArrowLeft } from "lucide-react";
import { useRouter } from "next/navigation";
import { useApp } from "../Providers";

/** «← Назад». Без onClick ведёт на предыдущую страницу сайта, а если её не было, на главную. */
export function BackButton({ onClick, disabled, className = "" }: { onClick?: () => void; disabled?: boolean; className?: string }) {
  const { t } = useApp();
  const router = useRouter();
  const leave = () => {
    // canGoBack видит только страницы этого сайта, поэтому не уведёт обратно в поиск.
    const nav = (window as unknown as { navigation?: { canGoBack: boolean } }).navigation;
    if (nav?.canGoBack) router.back();
    else router.push("/");
  };
  return (
    <button
      type="button"
      data-back
      disabled={disabled}
      onClick={onClick ?? leave}
      className={`inline-flex min-h-11 items-center gap-2 rounded-lg border border-line bg-white px-4 py-2 text-base font-semibold shadow-sm hover:border-brand hover:text-brand-dark disabled:opacity-50 ${className}`}
    >
      <ArrowLeft size={20} aria-hidden />
      {t("Назад", "Back")}
    </button>
  );
}
