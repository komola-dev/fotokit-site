"use client";

import { useSyncExternalStore } from "react";

const KEY = "cookie-consent";
const listeners = new Set<() => void>();
let memory = false; // если хранилище закрыто, помним выбор до перезагрузки

const read = () => {
  if (memory) return true;
  try {
    return localStorage.getItem(KEY) === "accepted";
  } catch {
    return false;
  }
};
const subscribe = (fn: () => void) => {
  listeners.add(fn);
  window.addEventListener("storage", fn);
  return () => {
    listeners.delete(fn);
    window.removeEventListener("storage", fn);
  };
};

export function acceptCookies() {
  memory = true;
  try {
    localStorage.setItem(KEY, "accepted");
  } catch { /* хранилище недоступно */ }
  listeners.forEach((fn) => fn());
}

/** null — ещё неизвестно (серверный рендер), false — согласия нет, true — пользователь нажал «Принять». */
export const useCookieConsent = () => useSyncExternalStore<boolean | null>(subscribe, read, () => null);
