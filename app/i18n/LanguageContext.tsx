"use client";

import { createContext, useContext, useSyncExternalStore, useEffect, ReactNode } from "react";
import { usePathname, useRouter } from "next/navigation";
import { translations, Locale } from "./translations";

export type Translations = typeof translations.es;

type LanguageContextType = {
  locale: Locale;
  ready: boolean;
  setLocale: (locale: Locale) => void;
  t: Translations;
};

const LanguageContext = createContext<LanguageContextType | null>(null);

const storageKey = "escoretech.locale";
const changeEvent = "escoretech:locale";
let memoryLocale: Locale = "es";

function readLocale(): Locale {
  try {
    const saved = window.localStorage.getItem(storageKey);
    if (saved === "ko" || saved === "es" || saved === "en") return saved;
  } catch { /* Keep language selection usable when storage is unavailable. */ }
  return memoryLocale;
}

function rememberLocale(locale: Locale) {
  memoryLocale = locale;
  try { window.localStorage.setItem(storageKey, locale); } catch { /* Use in-memory fallback. */ }
  window.dispatchEvent(new Event(changeEvent));
}

function subscribeLocale(onChange: () => void) {
  window.addEventListener(changeEvent, onChange);
  window.addEventListener("storage", onChange);
  return () => {
    window.removeEventListener(changeEvent, onChange);
    window.removeEventListener("storage", onChange);
  };
}

const serverLocale = (): null => null;

export function LanguageProvider({ children }: { children: ReactNode }) {
  const pathname = usePathname();
  const router = useRouter();
  const selectedLocale = useSyncExternalStore(subscribeLocale, readLocale, serverLocale);
  const ready = selectedLocale !== null;
  const segments = pathname.split("/").filter(Boolean);
  const routeLocale = segments[0] === "insights" && ["ko", "es", "en"].includes(segments[1])
    ? segments[1] as Locale : null;
  const locale = routeLocale ?? selectedLocale ?? "es";
  // An explicit Insights URL remains authoritative, including direct article links.
  useEffect(() => {
    if (routeLocale) rememberLocale(routeLocale);
  }, [routeLocale]);
  const setLocale = (nextLocale: Locale) => {
    rememberLocale(nextLocale);
    if (segments[0] === "insights") {
      const available = document.querySelector<HTMLElement>("[data-insight-locales]")?.dataset.insightLocales?.split(",") ?? [];
      const slug = segments[2] && available.includes(nextLocale) ? `${segments[2]}/` : "";
      const category = !segments[2] ? new URLSearchParams(window.location.search).get("category") : null;
      router.push(`/insights/${nextLocale}/${slug}${category ? `?category=${encodeURIComponent(category)}` : ""}`);
    }
  };

  useEffect(() => {
    document.documentElement.lang = locale;
  }, [locale]);

  return (
    <LanguageContext.Provider
      value={{ locale, ready, setLocale, t: translations[locale] as Translations }}
    >
      {children}
    </LanguageContext.Provider>
  );
}

export function useLanguage() {
  const ctx = useContext(LanguageContext);
  if (!ctx) throw new Error("useLanguage must be used within LanguageProvider");
  return ctx;
}
