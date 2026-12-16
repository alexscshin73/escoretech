"use client";

import { type ReactNode } from "react";
import { useLanguage } from "../i18n/LanguageContext";
import styles from "./TypographyScope.module.css";

export default function TypographyScope({ children, company = false }: { children: ReactNode; company?: boolean }) {
  const { locale } = useLanguage();
  return <div className={`${styles.scope} ${company ? styles.company : ""}`} lang={locale}>{children}</div>;
}
