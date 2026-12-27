"use client";

import { Mail } from "lucide-react";
import { useState } from "react";
import { CONTACT_EMAIL, SITE_NAME } from "@/lib/site";
import { useApp } from "./Providers";

/**
 * У сайта нет сервера, поэтому форма открывает готовое письмо в почтовой программе посетителя.
 * Чтобы получать сообщения без неё, отправляйте данные формы в сервис вроде Formspree в функции submit.
 */
export function ContactForm() {
  const { t } = useApp();
  const [link, setLink] = useState("");
  const input = "mt-1.5 w-full rounded-lg border border-line px-3 py-2.5 text-base font-normal";

  const submit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const data = new FormData(e.currentTarget);
    const get = (k: string) => String(data.get(k) ?? "").trim();
    const body = `${get("message")}\n\n${get("name")}\n${get("email")}`;
    const href = `mailto:${CONTACT_EMAIL}?subject=${encodeURIComponent(`${SITE_NAME}: ${t("сообщение с сайта", "message from the site")}`)}&body=${encodeURIComponent(body)}`;
    setLink(href);
    window.location.href = href;
  };

  return (
    <>
      <a href={`mailto:${CONTACT_EMAIL}`} className="mt-6 inline-flex items-center gap-2 text-lg font-semibold text-brand hover:underline">
        <Mail size={20} />{CONTACT_EMAIL}
      </a>
      <h2 className="mt-10 text-xl font-semibold">{t("Форма обратной связи", "Contact form")}</h2>
      <form onSubmit={submit} className="mt-4 space-y-4">
        <div className="grid gap-4 sm:grid-cols-2">
          <label className="block text-sm font-semibold">
            {t("Имя", "Name")}
            <input name="name" required maxLength={100} autoComplete="name" className={input} />
          </label>
          <label className="block text-sm font-semibold">
            {t("Ваша почта", "Your email")}
            <input name="email" type="email" required maxLength={200} autoComplete="email" className={input} />
          </label>
        </div>
        <label className="block text-sm font-semibold">
          {t("Сообщение", "Message")}
          <textarea name="message" required rows={6} maxLength={1500} className={`${input} resize-y`} />
        </label>
        <button className="rounded-lg bg-brand px-6 py-3 font-semibold text-white hover:bg-brand-dark">
          {t("Написать письмо", "Compose email")}
        </button>
        <p className="text-sm text-muted">
          {t("Откроется ваша почтовая программа с готовым письмом, останется его отправить.", "Your email app will open with the message ready to send.")}
        </p>
      </form>
      {link && (
        <p role="status" className="mt-4 rounded-lg bg-brand-tint p-4 text-sm">
          {t("Почта не открылась?", "Email app did not open?")}{" "}
          <a href={link} className="font-medium text-brand-dark underline">{t("Попробуйте ещё раз", "Try again")}</a>{" "}
          {t("или напишите нам на", "or write to us at")} {CONTACT_EMAIL}.
        </p>
      )}
    </>
  );
}
