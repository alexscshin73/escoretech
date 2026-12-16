"use client";

import { useLayoutEffect, useRef, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import NavSubmenu from "./NavSubmenu";
import { Menu, X } from "lucide-react";
import { useLanguage } from "../i18n/LanguageContext";
import { translations, type Locale } from "../i18n/translations";

const locales: Locale[] = ["es", "ko", "en"];

const localeLabels: Record<Locale, string> = {
  es: "Español (México)",
  ko: "한국어",
  en: "English (United States)",
};

const localeFlags: Record<Locale, string> = {
  es: "/flags/mx.png",
  ko: "/flags/kr.png",
  en: "/flags/us.png",
};

export default function Header() {
  const { t, locale, setLocale } = useLanguage();
  const pathname = usePathname();
  const router = useRouter();
  const pendingTop = useRef<string | null>(null);
  useLayoutEffect(() => {
    if (pendingTop.current !== pathname.replace(/\/$/, "")) return;
    pendingTop.current = null;
    const root = document.documentElement;
    const previousSnap = root.style.scrollSnapType;
    root.style.scrollSnapType = "none";
    window.scrollTo({ top: 0, behavior: "instant" });
    // Let the destination's sections finish layout before restoring CSS snapping.
    let frame = requestAnimationFrame(() => {
      frame = requestAnimationFrame(() => {
        window.scrollTo({ top: 0, behavior: "instant" });
        root.style.scrollSnapType = previousSnap;
      });
    });
    return () => { cancelAnimationFrame(frame); root.style.scrollSnapType = previousSnap; };
  }, [pathname]);
  const navigateToTop = (href: string) => {
    setMobileOpen(false);
    const target = new URL(href, window.location.origin);
    if (target.href === window.location.href) {
      window.scrollTo({ top: 0, behavior: "instant" });
      return;
    }
    // Keep the shared language provider mounted across menu navigation.
    // Reset scroll after the destination commits, including pages with scroll snapping.
    const nextPath = target.pathname.replace(/\/$/, "");
    pendingTop.current = nextPath !== pathname.replace(/\/$/, "") ? nextPath : null;
    router.push(`${target.pathname}${target.search}${target.hash}`, { scroll: false });
    if (pendingTop.current === null) window.scrollTo({ top: 0, behavior: "instant" });
  };
  const [mobileOpen, setMobileOpen] = useState(false);

  return (
    <header className="fixed top-0 left-0 right-0 z-50 bg-white border-b border-gray-200 shadow-sm">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-[76px]">
          {/* Offset the PNG’s transparent left inset to align the visible brand with the content. */}
          <Link href="/" onNavigate={(event) => { event.preventDefault(); navigateToTop("/"); }} className="flex items-center shrink-0 -ml-[11.333333px] min-[1024px]:max-[1199px]:-ml-[9px]">
            <Image
              src="/logos/logo-full.png"
              alt="S.CoreTech"
              width={260}
              height={78}
              className="h-[68px] w-auto min-[1024px]:max-[1199px]:h-[54px]"
              priority
            />
          </Link>

          {/* Desktop Nav */}
          <nav className="hidden min-[1024px]:flex items-center -mr-2">
            {t.header.nav.map((label, i) => (i === 0 || i === 3) ? <NavSubmenu key={i} section={i === 0 ? "about" : "insights"} onMainNavigate={navigateToTop} /> : (
              <Link
                key={i}
                href={i === 3 ? `/insights/${locale}/` : t.header.navHrefs[i]}
                  onNavigate={(event) => { event.preventDefault(); navigateToTop(t.header.navHrefs[i]); }}
                aria-current={pathname.startsWith(t.header.navHrefs[i].slice(0, -1)) ? "page" : undefined}
                className={`inline-grid shrink-0 justify-items-center whitespace-nowrap px-2 text-sm min-[1200px]:px-3 min-[1200px]:text-lg leading-7 font-semibold text-gray-900 aria-[current=page]:text-[#4a6fa5] aria-[current=page]:font-bold ${i > 0 ? "border-l border-gray-300" : ""}`}
              >
                {/* All translations share a cell so the longest sets its width. */}
                {locales.map((language) => (
                  <span key={language} lang={language} aria-hidden="true" className="invisible col-start-1 row-start-1 font-bold">
                    {translations[language].header.nav[i]}
                  </span>
                ))}
                <span lang={locale} className="col-start-1 row-start-1">{label}</span>
              </Link>
            ))}

            {/* Language switcher */}
            <div className="ml-2 min-[1200px]:ml-5 flex items-center gap-1 p-1">
              {(["es", "ko", "en"] as Locale[]).map((l) => (
                <button
                  key={l}
                  onClick={() => setLocale(l)}
                  aria-pressed={locale === l}
                  aria-label={localeLabels[l]}
                  title={localeLabels[l]}
                  className={`flex h-10 w-9 shrink-0 items-center justify-center rounded-lg transition-colors ${
                    locale === l
                      ? "bg-[#4a6fa5]/10 ring-1 ring-inset ring-[#4a6fa5]"
                      : "hover:bg-gray-100"
                  }`}
                >
                  <Image
                    src={localeFlags[l]}
                    alt=""
                    width={28}
                    height={20}
                    className="h-5 w-7 rounded-[5px] object-cover ring-1 ring-black/10"
                  />
                </button>
              ))}
            </div>


          </nav>

          {/* Mobile right side */}
          <div className="min-[1024px]:hidden flex items-center gap-2">
            <div className="flex items-center gap-0.5 p-1">
              {(["es", "ko", "en"] as Locale[]).map((l) => (
                <button
                  key={l}
                  onClick={() => setLocale(l)}
                  aria-pressed={locale === l}
                  aria-label={localeLabels[l]}
                  title={localeLabels[l]}
                  className={`flex h-10 w-9 shrink-0 items-center justify-center rounded-lg transition-colors ${
                    locale === l ? "bg-[#4a6fa5]/10 ring-1 ring-inset ring-[#4a6fa5]" : "hover:bg-gray-100"
                  }`}
                >
                  <Image
                    src={localeFlags[l]}
                    alt=""
                    width={28}
                    height={20}
                    className="h-5 w-7 rounded-[5px] object-cover ring-1 ring-black/10"
                  />
                </button>
              ))}
            </div>
            <button
              onClick={() => setMobileOpen(!mobileOpen)}
              className="p-2 rounded-lg text-gray-700 hover:text-[#4a6fa5] hover:bg-gray-100"
              aria-label={t.header.nav.join(", ")}
              aria-expanded={mobileOpen}
              aria-controls="mobile-navigation"
            >
              {mobileOpen ? <X size={22} /> : <Menu size={22} />}
            </button>
          </div>
        </div>
      </div>

      {/* Mobile menu */}
      {mobileOpen && (
        <div id="mobile-navigation" className="min-[1024px]:hidden bg-white border-t border-gray-200 px-4 pt-3 pb-4 space-y-1 max-h-[calc(100dvh-76px)] overflow-y-auto">
          {t.header.nav.map((label, i) => (i === 0 || i === 3) ? <NavSubmenu key={i} section={i === 0 ? "about" : "insights"} onMainNavigate={navigateToTop} mobile onNavigate={() => setMobileOpen(false)} /> : (
            <Link
              key={i}
              href={i === 3 ? `/insights/${locale}/` : t.header.navHrefs[i]}
                  onNavigate={(event) => { event.preventDefault(); navigateToTop(t.header.navHrefs[i]); }}
                aria-current={pathname.startsWith(t.header.navHrefs[i].slice(0, -1)) ? "page" : undefined}
              onClick={() => setMobileOpen(false)}
              className={`block px-3 py-3 text-xl font-semibold text-gray-900 aria-[current=page]:text-[#4a6fa5] aria-[current=page]:font-bold ${i > 0 ? "border-t border-gray-200" : ""}`}
            >
              {label}
            </Link>
          ))}

        </div>
      )}
    </header>
  );
}
