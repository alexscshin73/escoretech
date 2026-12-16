"use client";

import Link from "next/link";
import HeroText from "./HeroText";
import { heroContent } from "../data/hero";
import { ArrowRight, Tablet, Monitor, Bike, Network, Users, Fingerprint, ChartNoAxesCombined } from "lucide-react";
import { useLanguage } from "../i18n/LanguageContext";

function KdsIcon({ size = 32, strokeWidth = 1.75 }: { size?: number; strokeWidth?: number }) {
  return <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="#000" strokeWidth={strokeWidth} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" data-solution-icon="kds">
    <rect x="2" y="3" width="20" height="15" rx="2" />
    <path d="M8 22h8M12 18v4M2 7h20M12 7v11M5 10h4M5 13h3M15 10h4M15 13l1.5 1.5L19 12" />
  </svg>;
}

function TaxIcon({ size = 32, strokeWidth = 1.75 }: { size?: number; strokeWidth?: number }) {
  return <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={strokeWidth} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" data-solution-icon="tax">
    <path d="M4 3l2 1 2-1 2 1 2-1 2 1 2-1 2 1 2-1v18l-2-1-2 1-2-1-2 1-2-1-2 1-2-1-2 1Z" />
    <text x="12" y="12.5" textAnchor="middle" fill="currentColor" stroke="none" fontFamily="Arial, sans-serif" fontSize="6.5" fontWeight="700">TAX</text>
    <path d="M8 16h8" />
  </svg>;
}

const solutionIcons = [Tablet, Monitor, KdsIcon, Bike, TaxIcon, Fingerprint, Network, Users, ChartNoAxesCombined];

export default function Hero() {
  const { locale } = useLanguage();
  const h = heroContent[locale];
  const ko = heroContent.ko;
  const tagline = (text: string) => !text.includes("SaaS") ? text : <>{text.split("SaaS")[0]}<span className="font-bold text-white">SaaS</span>{text.split("SaaS")[1]}</>;
  const description = (text: string) => <><span className="font-bold text-white">S.CoreTech</span>{text.slice("S.CoreTech".length)}</>;

  return (
    <section
      id="inicio"
      className="relative min-h-[calc(100svh-76px)] flex items-start overflow-hidden bg-[#4A6FA5]"
    >
      <div className="absolute inset-0 bg-gradient-to-br from-[#2D4070] via-[#4A6FA5] to-[#5B7FA8]" />
      <div className="absolute top-20 right-0 w-96 h-96 rounded-full bg-[#C0556A]/10 blur-3xl" />
      <div className="absolute bottom-10 left-10 w-72 h-72 rounded-full bg-white/5 blur-2xl" />

      <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-[var(--company-top)] pb-8 lg:pb-[clamp(48px,12svh,144px)] w-full flex flex-col gap-12 lg:gap-[clamp(40px,8svh,96px)] lg:min-h-[calc(100svh-76px)] lg:justify-between">
        <div className="grid lg:grid-cols-[minmax(0,1.2fr)_minmax(0,0.8fr)] gap-8 items-center">
          <div className="text-white">
            <h1 className="text-[length:var(--type-hero)] font-bold leading-tight tracking-tight mb-4 lg:mb-[clamp(16px,2.7svh,32px)]">
              {locale !== "ko" && <span className="block lg:hidden">
                <span className="block text-[#A4D936]">{heroContent[locale].mobileHeadline1}</span>
                <span className="block">{heroContent[locale].mobileHeadline2}</span>
              </span>}
              <span className={locale !== "ko" ? "hidden lg:block" : "block"}>
                <HeroText reference={ko.headline1} className="text-[#A4D936]">{h.headline1}</HeroText>
                <HeroText reference={ko.headline2}>{h.headline2}</HeroText>
              </span>
            </h1>
            <p className="mb-8 lg:mb-[clamp(24px,4.5svh,48px)] text-[length:var(--type-subtitle)] leading-relaxed text-blue-100">
              {locale === "en" && <span className="block lg:hidden">{heroContent.en.mobileTagline}</span>}
              <span className={locale === "en" ? "hidden lg:block" : "block"}>
                <HeroText reference={tagline(ko.tagline)}>{tagline(h.tagline)}</HeroText>
              </span>
            </p>
            <p className="text-[length:var(--type-body)] text-blue-100/80 mb-10 lg:mb-[clamp(24px,5.3svh,56px)] leading-relaxed">
              <span className="block leading-relaxed lg:hidden">{description(h.mobileSub)}</span>
              <span className="hidden lg:block"><HeroText reference={description(ko.sub)}>{description(h.sub)}</HeroText></span>
            </p>
            <div className="flex flex-wrap items-start gap-4">
              <Link
                href="/contact/"
                data-no-tooltip
                className="inline-flex shrink-0 items-center justify-center gap-2 px-7 py-3.5 rounded-full bg-[#C0556A] text-white font-bold hover:bg-[#A8445A] transition-colors"
              >
                <span className="inline-grid whitespace-nowrap text-base">
                  {Object.entries(heroContent).map(([language, content]) => (
                    <span key={language} lang={language} aria-hidden="true" className="invisible col-start-1 row-start-1">{content.demoCta}</span>
                  ))}
                  <span className="col-start-1 row-start-1 text-center">{h.demoCta}</span>
                </span>
                <ArrowRight size={18} className="shrink-0" />
              </Link>
            </div>
          </div>

          <div className="flex justify-center">
            <Link
              href="/solutions/#kiwi"
              aria-label={h.kiwiTooltip}
              data-link-tooltip={h.kiwiTooltip}
              className="relative flex items-center justify-center w-[70%] max-w-[224px] aspect-square sm:max-w-[268.8px] lg:max-w-[clamp(182px,30.8svh,308px)] rounded-full focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-white">
              <div className="absolute inset-0 rounded-full bg-white/[0.03] border border-white/15" />
              <div className="absolute inset-[16.8px] sm:inset-[22.4px] rounded-full border border-white/20 bg-[radial-gradient(circle_at_35%_25%,#304D78_0%,#192E50_75%)] shadow-[0_20px_60px_rgba(15,30,55,0.3)]" />
              <div
                role="img"
                aria-label="KIWI"
                className="relative z-10 aspect-[3/1] w-3/4 bg-[#A4D936]"
                style={{
                  maskImage: "url(/solutions/kiwi/logo.png)",
                  maskSize: "contain",
                  maskPosition: "center",
                  maskRepeat: "no-repeat",
                  WebkitMaskImage: "url(/solutions/kiwi/logo.png)",
                  WebkitMaskSize: "contain",
                  WebkitMaskPosition: "center",
                  WebkitMaskRepeat: "no-repeat",
                }}
              />
            </Link>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-x-3 gap-y-5">
          {h.stats.map((item, index) => {
            const Icon = solutionIcons[index];
            return (
            <div
              key={index}
              className="flex items-center gap-3 text-left px-3 py-1.5 lg:[@media(max-height:700px)]:py-1 rounded-2xl bg-white/20 border border-white/20"
            >
              <span className="flex size-12 shrink-0 items-center justify-center rounded-xl bg-white text-[#192E50]" aria-hidden="true">
                <Icon size={32} strokeWidth={1.75} />
              </span>
              <div className="min-w-0 flex-1">
              <HeroText reference={ko.stats[index].value} className="w-full text-white font-bold text-[length:var(--type-item)] sm:leading-5">{item.value}</HeroText>
              <HeroText reference={ko.stats[index].label} className="w-full text-white text-[length:var(--type-detail)] leading-4 mt-2">{item.label}</HeroText>
              </div>
            </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
