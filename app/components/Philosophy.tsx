"use client";

import BrandCompass from "./BrandCompass";
import Image from "next/image";
import { useLanguage } from "../i18n/LanguageContext";
import { philosophyContent } from "../data/philosophy";

const valueNames = ['Obsession with Customers', 'Innovative Execution', 'Trust & Responsibility'];
const icons = ["customer", "innovation", "partnership"];

export default function Philosophy() {
  const { locale } = useLanguage();
  const copy = philosophyContent[locale];
  return (
    <section id="philosophy" className="bg-[#4A6FA5] bg-gradient-to-br from-[#2D4070] via-[#4A6FA5] to-[#5B7FA8] py-12 lg:py-16" aria-labelledby="philosophy-title">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <header className="text-center">
          <h2 id="philosophy-title" data-type="section" data-ko={philosophyContent.ko.title} className="text-3xl sm:text-4xl lg:text-[40px] font-bold text-white">{copy.title}</h2>
          <p data-type="body" data-ko={philosophyContent.ko.subtitle} className="mt-4 text-[20px] leading-snug text-blue-100">{copy.subtitle}</p>
        </header>
        <div className="relative mt-10 grid gap-4 lg:grid-cols-2 lg:gap-0">
          <article className="min-h-[200px] min-w-0 sm:min-h-[220px] rounded-2xl bg-[#DDF2F6] p-7 sm:p-10 lg:rounded-r-none lg:pr-24" style={{ containerType: "inline-size" }}>
            <h2 data-type="item" data-ko={philosophyContent.ko.sectionLabels[0]} className="text-[30px] leading-tight font-bold tracking-[0.18em] text-[#866329]">{copy.sectionLabels[0]}</h2>
            <p data-type="body" data-ko={philosophyContent.ko.mission} className={`mt-5 text-2xl font-semibold leading-relaxed text-[#233672] ${locale !== "ko" ? "lg:text-[min(24px,4.5cqw)] lg:whitespace-nowrap" : ""}`}>{copy.mission}</p>
          </article>
          <div aria-hidden="true" className="pointer-events-none absolute left-1/2 top-1/2 hidden h-36 w-36 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full lg:flex">
            <BrandCompass />
          </div>
          <article className="min-h-[200px] min-w-0 sm:min-h-[220px] rounded-2xl bg-[#233672] p-7 sm:p-10 lg:rounded-l-none lg:pl-24" style={{ containerType: "inline-size" }}>
            <h2 data-type="item" data-ko={philosophyContent.ko.sectionLabels[1]} className="text-[30px] leading-tight font-bold tracking-[0.18em] text-[#E8CE94]">{copy.sectionLabels[1]}</h2>
            <p data-type="body" data-ko={philosophyContent.ko.vision} className={`mt-5 text-2xl font-semibold leading-relaxed text-white ${locale !== "ko" ? "lg:text-[min(24px,4.5cqw)] lg:whitespace-nowrap" : ""}`}>{copy.vision}</p>
          </article>
        </div>
        <div className="mt-12">
          <h2 data-type="item" data-ko={philosophyContent.ko.sectionLabels[2]} className="text-center text-[30px] leading-tight font-bold tracking-[0.18em] text-[#E8CE94]">{copy.sectionLabels[2]}</h2>
          <ul className="mt-6 grid gap-4 xl:grid-cols-3">
            {valueNames.map((name, index) => (
              <li key={name} className="min-w-0 rounded-2xl border border-[#233672]/10 bg-white p-6 sm:p-7 [overflow-wrap:anywhere]" style={{ containerType: "inline-size" }}>
                <div className="flex items-center gap-2">
                  <Image src={`/philosophy/icons/${icons[index]}.svg`} alt="" width={44} height={48} className="h-9 w-8 shrink-0 object-contain" />
                  <h3 lang="en" data-type="body" data-ko={name} className="min-w-0 whitespace-nowrap text-[clamp(14px,6cqw,20px)] leading-tight [word-break:normal] font-bold text-[#233672]">{name}</h3>
                </div>
                <p data-type="body" data-ko={philosophyContent.ko.values[index]} className={`mt-3 ml-10 text-[20px] font-bold leading-snug text-slate-600 ${locale !== "ko" ? "xl:text-[18px]" : ""}`}>{copy.values[index]}</p>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </section>
  );
}
