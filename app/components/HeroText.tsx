import { type ReactNode } from "react";

/** Keep translated copy in normal flow, using the same responsive type sizes. */
export default function HeroText({ children, inline = false, className = "" }: {
  reference: ReactNode;
  children: ReactNode;
  inline?: boolean;
  className?: string;
}) {
  return <span className={`${inline ? "inline-block" : "block"} ${className}`}>
    <span data-hero-text className="block">{children}</span>
  </span>;
}
