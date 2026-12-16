import type { Metadata } from "next";
import TypographyScope from "./components/TypographyScope";
import LatestInsights from "./components/insights/LatestInsights";
import styles from "./Home.module.css";
import Hero from "./components/Hero";
import About from "./components/About";
import Philosophy from "./components/Philosophy";
import BrandStory from "./components/BrandStory";

const shareTitle = "S.CoreTech | escoretech.com.mx";
const shareDescription = "SaaS 기반 AI 자동화 솔루션, 비즈니스를 위한 현명한 선택.";
const shareImage = "https://escoretech.com.mx/logos/logo-full.png";

export const metadata: Metadata = {
  title: shareTitle,
  description: shareDescription,
  alternates: { canonical: "https://escoretech.com.mx/" },
  openGraph: {
    title: shareTitle,
    description: shareDescription,
    url: "https://escoretech.com.mx/",
    siteName: "S.CoreTech",
    type: "website",
    locale: "ko_KR",
    images: [{ url: shareImage, width: 2550, height: 1650, type: "image/png", alt: "S.CoreTech 회사 로고" }],
  },
  twitter: {
    card: "summary_large_image",
    title: shareTitle,
    description: shareDescription,
    images: [shareImage],
  },
};

export default function Home() {
  return <TypographyScope company><div className={`home-sections ${styles.sections}`}><Hero /><About /><Philosophy /><BrandStory /><LatestInsights /></div></TypographyScope>;
}

export const dynamic = "force-dynamic";
