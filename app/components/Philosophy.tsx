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
    <section data-company-section id="philosophy" className="bg-[#4A6FA5] bg-gradient-to-br from-[#2D4070] via-[#4A6FA5] to-[#5B7FA8]" aria-labelledby="philosophy-title">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <header>
          <h2 id="philosophy-title" data-type="section" data-ko={philosophyContent.ko.title} className="font-bold text-white">{copy.title}</h2>
          <p data-type="subtitle" data-ko={philosophyContent.ko.subtitle} className="mt-4 text-blue-100">{copy.subtitle}</p>
        </header>
        <div className="relative mt-10 grid gap-4 lg:grid-cols-2 lg:gap-0">
          <article className="min-w-0 lg:min-h-[220px] rounded-2xl bg-[#DDF2F6] p-5 sm:p-6 lg:p-10 lg:rounded-r-none lg:pr-24">
            <h2 data-type="philosophy-heading" data-ko={philosophyContent.ko.sectionLabels[0]} className="font-bold tracking-[0.18em] text-[#866329]">{copy.sectionLabels[0]}</h2>
            <p data-type="philosophy-body" data-ko={philosophyContent.ko.mission} className="mt-3 lg:mt-5 font-semibold text-[#233672]">{copy.mission}</p>
          </article>
          <div aria-hidden="true" className="pointer-events-none absolute left-1/2 top-1/2 hidden h-36 w-36 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full lg:flex">
            <BrandCompass />
          </div>
          <article className="min-w-0 lg:min-h-[220px] rounded-2xl bg-[#233672] p-5 sm:p-6 lg:p-10 lg:rounded-l-none lg:pl-24">
            <h2 data-type="philosophy-heading" data-ko={philosophyContent.ko.sectionLabels[1]} className="font-bold tracking-[0.18em] text-[#E8CE94]">{copy.sectionLabels[1]}</h2>
            <p data-type="philosophy-body" data-ko={philosophyContent.ko.vision} className="mt-3 lg:mt-5 font-semibold text-white">{copy.vision}</p>
          </article>
        </div>
        <div className="mt-12">
          <h2 data-type="philosophy-heading" data-ko={philosophyContent.ko.sectionLabels[2]} className="text-center font-bold tracking-[0.18em] text-[#E8CE94]">{copy.sectionLabels[2]}</h2>
          <ul className="mt-6 grid gap-4 xl:grid-cols-3">
            {valueNames.map((name, index) => (
              <li key={name} className="min-w-0 rounded-2xl border border-[#233672]/10 bg-white p-6 sm:p-7 [overflow-wrap:anywhere]">
                <div className="flex items-center gap-2">
                  <Image src={`/philosophy/icons/${icons[index]}.svg`} alt="" width={44} height={48} className="h-9 w-8 shrink-0 object-contain" />
                  <h3 lang="en" data-type="philosophy-card-title" data-ko={name} className="min-w-0 [word-break:normal] font-bold text-[#233672]">{name}</h3>
                </div>
                <p data-type="philosophy-body" data-ko={philosophyContent.ko.values[index]} className="mt-3 ml-10 font-bold text-slate-600">{copy.values[index]}</p>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </section>
  );
}
