"use client";

import { useLayoutEffect, useRef } from "react";

export default function CaseHeading({ children, level }: { children: string; level: "h2" | "h3" }) {
  const ref = useRef<HTMLHeadingElement>(null);
  const Heading = level;

  useLayoutEffect(() => {
    const heading = ref.current;
    if (!heading) return;
    let active = true;
    const desktop = window.matchMedia("(min-width: 1024px)");
    const fit = () => {
      if (!active) return;
      if (!desktop.matches) {
        heading.style.removeProperty("font-size");
        return;
      }
      const text = heading.firstElementChild as HTMLSpanElement;
      heading.style.fontSize = "24px";
      const width = text.getBoundingClientRect().width;
      if (width > heading.clientWidth) {
        heading.style.fontSize = `${24 * heading.clientWidth / width}px`;
      }
    };
    const observer = new ResizeObserver(fit);
    observer.observe(heading);
    desktop.addEventListener("change", fit);
    fit();
    document.fonts.ready.then(fit);
    return () => { active = false; observer.disconnect(); desktop.removeEventListener("change", fit); };
  }, [children]);

  return <Heading ref={ref} className="mt-5 w-full text-xl lg:text-2xl font-bold leading-snug text-[#2D4070]">
    <span className="inline-block lg:whitespace-nowrap">{children}</span>
  </Heading>;
}
