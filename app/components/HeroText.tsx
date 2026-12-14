"use client";

import { type ReactNode, useLayoutEffect, useRef } from "react";

/** Fit desktop translations to Korean geometry; allow natural wrapping on mobile. */
export default function HeroText({ reference, children, inline = false, className = "" }: {
  reference: ReactNode;
  children: ReactNode;
  inline?: boolean;
  className?: string;
}) {
  const root = useRef<HTMLSpanElement>(null);
  const baseline = useRef<HTMLSpanElement>(null);
  const content = useRef<HTMLSpanElement>(null);

  useLayoutEffect(() => {
    const box = root.current;
    const korean = baseline.current;
    const text = content.current;
    if (!box || !korean || !text) return;
    let active = true;
    const desktop = window.matchMedia("(min-width: 1024px)");
    const fit = () => {
      if (!active) return;
      if (!desktop.matches) {
        text.style.removeProperty("font-size");
        text.style.removeProperty("line-height");
        return;
      }
      const style = getComputedStyle(korean);
      const max = parseFloat(style.fontSize);
      const height = korean.getBoundingClientRect().height;
      text.style.lineHeight = style.lineHeight;
      const fits = (size: number) => {
        text.style.fontSize = `${size}px`;
        return text.getBoundingClientRect().height <= height + 0.5 && text.scrollWidth <= box.clientWidth + 1;
      };
      if (fits(max)) return;
      let low = 1;
      let high = max;
      for (let i = 0; i < 12; i++) {
        const mid = (low + high) / 2;
        if (fits(mid)) low = mid;
        else high = mid;
      }
      text.style.fontSize = `${low}px`;
    };
    const observer = new ResizeObserver(fit);
    observer.observe(box);
    desktop.addEventListener("change", fit);
    fit();
    document.fonts.ready.then(fit);
    return () => { active = false; observer.disconnect(); desktop.removeEventListener("change", fit); };
  }, [children, reference]);

  return <span ref={root} className={`relative ${inline ? "inline-block shrink-0" : "block"} ${className}`}>
    <span ref={baseline} lang="ko" aria-hidden="true" className="invisible hidden lg:block select-none [word-break:keep-all]">{reference}</span>
    <span ref={content} data-hero-text className="block lg:absolute lg:inset-x-0 lg:top-0">{children}</span>
  </span>;
}
