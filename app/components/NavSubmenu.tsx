"use client";

import { useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { useLanguage } from '../i18n/LanguageContext';
import { translations } from '../i18n/translations';
import { categories as insightCategories, copy as insightCopy } from './insights/content';
import { philosophyContent } from '../data/philosophy';

export default function NavSubmenu({ section, mobile = false, onNavigate }: { section: "about" | "insights"; mobile?: boolean; onNavigate?: () => void }) {
  const { t, locale } = useLanguage();
  const pathname = usePathname();
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const root = useRef<HTMLDivElement>(null);
  const trigger = useRef<HTMLButtonElement>(null);
  const closeTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const cancelClose = () => {
    if (closeTimer.current) clearTimeout(closeTimer.current);
    closeTimer.current = null;
  };
  useEffect(() => () => { if (closeTimer.current) clearTimeout(closeTimer.current); }, []);
  const menuIndex = section === "about" ? 0 : 3;
  const basePath = `/${section}`;
  const isActive = pathname.startsWith(basePath) || (section === "about" && pathname === "/");
  const items = section === "about"
    ? philosophyContent[locale].menu.map((name, index) => ({ name, slug: index === 0 ? "" : "philosophy" }))
    : insightCategories.map(slug => ({ slug, name: insightCopy[locale].categories[slug] }));
  const itemHref = (slug: string) => section === "insights"
    ? `/insights/${locale}/${slug ? `?category=${slug}` : ""}`
    : `${basePath}/#${slug || "nosotros"}`;
  const navigate = (slug: string) => {
    if (section === "insights") {
      router.push(itemHref(slug));
      return;
    }
    const anchor = slug || "nosotros";
    if ((pathname.replace(/\/$/, "") === basePath || (section === "about" && pathname === "/"))) {
      window.location.hash = anchor;
      document.getElementById(anchor)?.scrollIntoView({ behavior: "instant" });
    } else {
      router.push(`${basePath}/#${anchor}`);
    }
  };
  const menuId = section === "about" ? "about-pages" : "insight-categories";
  const id = mobile ? `mobile-${menuId}` : menuId;
  useEffect(() => {
    if (!open) return;
    const outside = (event: PointerEvent) => { if (!root.current?.contains(event.target as Node)) setOpen(false); };
    const escape = (event: KeyboardEvent) => { if (event.key === 'Escape') { setOpen(false); trigger.current?.focus(); } };
    document.addEventListener('pointerdown', outside);
    document.addEventListener('keydown', escape);
    return () => { document.removeEventListener('pointerdown', outside); document.removeEventListener('keydown', escape); };
  }, [open]);
  return <div ref={root} onPointerEnter={(event) => {
    if (mobile || event.pointerType !== "mouse") return;
    cancelClose();
    setOpen(true);
  }} onPointerLeave={(event) => {
    if (mobile || event.pointerType !== "mouse") return;
    cancelClose();
    closeTimer.current = setTimeout(() => setOpen(false), 180);
  }} onBlur={(event) => {
    if (!event.currentTarget.contains(event.relatedTarget)) setOpen(false);
  }} className={mobile ? (section === 'about' ? '' : 'border-t border-gray-200') : (section === 'about' ? 'relative' : 'relative border-l border-gray-300')}>
    <button ref={trigger} type="button" aria-expanded={open} aria-controls={id} onClick={() => {
      cancelClose();
      setOpen(mobile ? !open : true);
      if (mobile) {
        if (section === "insights") { navigate(""); onNavigate?.(); }
        return;
      }
      if (section === "about") {
        if (pathname === "/") {
          window.location.hash = "inicio";
          window.scrollTo({ top: 0, behavior: "instant" });
        } else {
          router.push("/#inicio");
        }
      } else {
        navigate(section === "insights" ? "" : items[0].slug);
      }
    }} className={`${mobile ? 'w-full text-left px-3 py-3 text-xl' : 'inline-grid justify-items-center whitespace-nowrap px-2 text-sm min-[1200px]:px-3 min-[1200px]:text-lg leading-7'} ${isActive ? 'font-bold' : 'font-semibold'} ${isActive || open ? 'text-[#4a6fa5]' : 'text-gray-900'} hover:text-[#4a6fa5]`}>
      {!mobile && (['es', 'ko', 'en'] as const).map(lang => <span key={lang} lang={lang} aria-hidden="true" className="invisible col-start-1 row-start-1 font-bold">{translations[lang].header.nav[menuIndex]}</span>)}
      <span lang={locale} className="col-start-1 row-start-1">{t.header.nav[menuIndex]}</span>
    </button>
    {open && <div id={id} className={mobile ? 'mb-3 rounded-xl border border-gray-200 bg-gray-50 p-2' : 'absolute left-0 top-[calc(100%+24px)] w-max max-w-[calc(100vw-2rem)] whitespace-nowrap rounded-xl border border-gray-200 bg-[#F5F7F9] p-3 shadow-lg before:absolute before:inset-x-0 before:-top-6 before:h-6'}>
      {items.map(category => <Link key={category.slug} href={itemHref(category.slug)} onClick={(event) => {
        if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
        event.preventDefault();
        navigate(category.slug);
        setOpen(false);
        onNavigate?.();
      }} className="block rounded-lg px-4 py-2 text-gray-900 font-normal hover:font-bold hover:text-[#D63443] focus-visible:font-bold focus-visible:text-[#D63443]">
        <span className="block text-lg">{category.name}</span>
      </Link>)}

    </div>}
  </div>;
}
