"use client";

import { createContext, useContext, useState, useEffect, ReactNode } from "react";
import { usePathname, useRouter } from "next/navigation";
import { translations, Locale } from "./translations";

export type Translations = typeof translations.es;

type LanguageContextType = {
  locale: Locale;
  setLocale: (locale: Locale) => void;
  t: Translations;
};

const LanguageContext = createContext<LanguageContextType | null>(null);

export function LanguageProvider({ children }: { children: ReactNode }) {
  const pathname = usePathname();
  const router = useRouter();
  const [selectedLocale, setSelectedLocale] = useState<Locale>("es");
  const segments = pathname.split("/").filter(Boolean);
  const routeLocale = segments[0] === "insights" && ["ko", "es", "en"].includes(segments[1])
    ? segments[1] as Locale : null;
  const locale = routeLocale ?? selectedLocale;
  // Remember a directly opened article's language when leaving Insights.
  if (routeLocale && selectedLocale !== routeLocale) setSelectedLocale(routeLocale);
  const setLocale = (nextLocale: Locale) => {
    if (segments[0] === "insights") {
      const available = document.querySelector<HTMLElement>("[data-insight-locales]")?.dataset.insightLocales?.split(",") ?? [];
      const slug = segments[2] && available.includes(nextLocale) ? `${segments[2]}/` : "";
      const category = !segments[2] ? new URLSearchParams(window.location.search).get("category") : null;
      router.push(`/insights/${nextLocale}/${slug}${category ? `?category=${encodeURIComponent(category)}` : ""}`);
    } else {
      setSelectedLocale(nextLocale);
    }
  };

  useEffect(() => {
    document.documentElement.lang = locale;
  }, [locale]);

  return (
    <LanguageContext.Provider
      value={{ locale, setLocale, t: translations[locale] as Translations }}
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
