import LatestInsights from "../components/insights/LatestInsights";
import TypographyScope from "../components/TypographyScope";
import type { Metadata } from "next";
import About from "../components/About";
import Philosophy from "../components/Philosophy";
import BrandStory from "../components/BrandStory";

export const metadata: Metadata = { title: "Nosotros | S.CoreTech", openGraph: { title: "Nosotros | S.CoreTech", url: "https://escoretech.com.mx/about/" } };

export default function Page() {
  return <TypographyScope company><About standalone /><Philosophy /><BrandStory /><LatestInsights /></TypographyScope>;
}

export const dynamic = "force-dynamic";
