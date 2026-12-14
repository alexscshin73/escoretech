"use client";

import { useEffect, useState } from "react";
import { useLanguage } from "../i18n/LanguageContext";

const copy = {
  ko: { home: "첫 화면으로 이동", visit: "바로가기", phone: "전화 걸기", email: "이메일 보내기", map: "지도에서 위치 보기", whatsapp: "WhatsApp으로 문의", website: "홈페이지 열기", link: "링크 열기" },
  es: { home: "Ir al inicio", visit: "Ver", phone: "Llamar", email: "Enviar correo", map: "Ver ubicación en el mapa", whatsapp: "Contactar por WhatsApp", website: "Abrir sitio web", link: "Abrir enlace" },
  en: { home: "Go to home", visit: "View", phone: "Call", email: "Send email", map: "View location on map", whatsapp: "Contact via WhatsApp", website: "Open website", link: "Open link" },
};

export default function LinkTooltip() {
  const { locale } = useLanguage();
  const [tip, setTip] = useState<{ text: string; x: number; y: number } | null>(null);

  useEffect(() => {
    const c = copy[locale];
    let dismissed: Element | null = null;
    let active: Element | null = null;
    const hide = () => setTip(null);
    const move = (event: PointerEvent) => {
      if (event.pointerType !== "mouse") return;
      const target = event.target instanceof Element ? event.target.closest<HTMLElement>("a[href], [data-link-tooltip]") : null;
      active = target;
      if (!target || target.closest("header nav, #mobile-navigation, [data-no-tooltip]")) { dismissed = null; hide(); return; }
      if (target === dismissed) return;
      dismissed = null;
      const href = target.getAttribute("href") || "";
      const clone = target.cloneNode(true) as HTMLElement;
      clone.querySelectorAll('[aria-hidden="true"], .invisible').forEach(node => node.remove());
      const label = (target.dataset.linkTooltip || target.getAttribute("aria-label") || clone.textContent || "").replace(/\s+/g, " ").trim();
      let text = label ? (locale === "ko" ? `${label} ${c.visit}` : `${c.visit} ${label}`) : c.link;
      if (target.dataset.linkTooltip) text = target.dataset.linkTooltip;
      else if (href === "/" || href === "/#inicio") text = c.home;
      else if (href.startsWith("tel:")) text = c.phone;
      else if (href.startsWith("mailto:")) text = c.email;
      else if (href.includes("google.com/maps") || href.includes("maps.google.com")) text = c.map;
      else if (href.includes("wa.me/")) text = c.whatsapp;
      else if (/^https?:/.test(href)) {
        const brand = target.querySelector("img")?.alt;
        text = brand ? `${brand} · ${c.website}` : c.website;
      }
      setTip({ text, x: Math.max(148, Math.min(event.clientX, window.innerWidth - 148)), y: Math.min(event.clientY + 16, window.innerHeight - 64) });
    };
    const dismiss = () => { dismissed = active; hide(); };
    const key = (event: KeyboardEvent) => { if (event.key === "Escape") dismiss(); };
    document.addEventListener("pointermove", move);
    document.addEventListener("pointerdown", dismiss);
    document.addEventListener("pointerleave", hide);
    document.addEventListener("keydown", key);
    window.addEventListener("scroll", dismiss, true);
    window.addEventListener("blur", hide);
    return () => {
      document.removeEventListener("pointermove", move);
      document.removeEventListener("pointerdown", dismiss);
      document.removeEventListener("pointerleave", hide);
      document.removeEventListener("keydown", key);
      window.removeEventListener("scroll", dismiss, true);
      window.removeEventListener("blur", hide);
    };
  }, [locale]);

  return tip && <span role="tooltip" className="pointer-events-none fixed z-[100] w-max max-w-[280px] -translate-x-1/2 rounded-lg bg-[#EAF5D5] px-3 py-2 text-sm font-medium text-[#253B23] shadow-md" style={{ left: tip.x, top: tip.y }}>{tip.text}</span>;
}
