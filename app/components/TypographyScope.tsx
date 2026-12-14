"use client";

import { useLayoutEffect, useRef, type ReactNode } from "react";
import { useLanguage } from "../i18n/LanguageContext";
import styles from "./TypographyScope.module.css";

// Count visual text lines, ignoring duplicate rectangles from nested emphasis.
function lineCount(element: HTMLElement) {
  const walker = document.createTreeWalker(element, NodeFilter.SHOW_TEXT);
  const centers: number[] = [];
  while (walker.nextNode()) {
    const node = walker.currentNode;
    if (!node.textContent?.trim()) continue;
    const range = document.createRange();
    range.selectNodeContents(node);
    for (const rect of range.getClientRects()) {
      if (!rect.width || !rect.height) continue;
      const center = rect.top + rect.height / 2;
      if (!centers.some(value => Math.abs(value - center) < 3)) centers.push(center);
    }
  }
  return Math.max(1, centers.length);
}

export default function TypographyScope({ children }: { children: ReactNode }) {
  const root = useRef<HTMLDivElement>(null);
  const { locale } = useLanguage();

  useLayoutEffect(() => {
    const scope = root.current;
    if (!scope) return;
    let frame = 0;
    let disposed = false;
    const elements = Array.from(scope.querySelectorAll<HTMLElement>("[data-type][data-ko]"));

    function fit() {
      for (const element of elements) {
        element.style.removeProperty("--type-fit");
        delete element.dataset.typeFit;
        if (locale === "ko" || !element.getClientRects().length) continue;

        const computed = getComputedStyle(element);
        const baseSize = parseFloat(computed.fontSize);
        const reference = element.cloneNode(false) as HTMLElement;
        reference.removeAttribute("id");
        reference.removeAttribute("data-ko");
        reference.setAttribute("aria-hidden", "true");
        reference.lang = "ko";
        reference.textContent = element.dataset.ko ?? "";
        if (element.dataset.type === "hero" && window.innerWidth < 640) {
          reference.textContent = reference.textContent.replaceAll("\n", " ");
        }
        Object.assign(reference.style, {
          position: "fixed", visibility: "hidden", pointerEvents: "none",
          width: `${element.getBoundingClientRect().width}px`, height: "auto",
          minHeight: "0", maxHeight: "none", top: "0", left: "0",
          margin: "0", transform: "none", fontSize: `${baseSize}px`,
          wordBreak: "keep-all", overflowWrap: "anywhere",
          whiteSpace: computed.whiteSpace === "nowrap" ? "nowrap" : "pre-line",
        });
        element.parentElement?.append(reference);
        const targetLines = element.dataset.typeLines ? Number(element.dataset.typeLines) : lineCount(reference);
        reference.remove();
        element.dataset.koLines = String(targetLines);

        const fits = () => lineCount(element) <= targetLines && element.scrollWidth <= element.clientWidth + 1;
        if (fits()) continue;

        // Never enlarge translations or clip content. Only this text block shrinks.
        let low = Math.min(baseSize, Number(element.dataset.typeMin ?? 12));
        let high = baseSize;
        element.style.setProperty("--type-fit", `${low}px`);
        if (fits()) {
          for (let step = 0; step < 8; step++) {
            const middle = (low + high) / 2;
            element.style.setProperty("--type-fit", `${middle}px`);
            if (fits()) low = middle;
            else high = middle;
          }
        }
        element.style.setProperty("--type-fit", `${Math.floor(low * 10) / 10}px`);
        element.dataset.typeFit = "adjusted";
      }
    }

    function schedule() {
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(fit);
    }

    fit();
    // Font changes affect heights; only viewport changes require another fit.
    let width = window.innerWidth;
    let height = window.innerHeight;
    const onResize = () => {
      if (width !== window.innerWidth || height !== window.innerHeight) {
        width = window.innerWidth;
        height = window.innerHeight;
        schedule();
      }
    };
    window.addEventListener("resize", onResize);
    void document.fonts.ready.then(() => { if (!disposed) schedule(); });
    return () => {
      disposed = true;
      cancelAnimationFrame(frame);
      window.removeEventListener("resize", onResize);
    };
  }, [locale]);

  return <div ref={root} className={styles.scope} lang={locale}>{children}</div>;
}
