"use client";

import Image from "next/image";
import { useLanguage } from "../i18n/LanguageContext";

const values = ["Smart", "Simple", "Spark", "Synergy", "Solution"];
const content = {
  ko: {
    title: '브랜드 핵심가치 5S',
    intro: "S.CoreTech는 다음의 원칙에 따라 일을 합니다.",
    descriptions: ["기술(AI)과 데이터에 기반하여 합리적으로 판단한다.", "복잡함을 줄이고 본질에 집중한다.", "창의적으로 사고하고 새로운 가능성에 도전한다.", "모든 이해관계자와 함께 성장한다.", "현장에 기반하여 실질적인 문제를 해결한다."],
  },
  es: {
    title: 'Valores de marca: 5S',
    intro: "En S.CoreTech trabajamos según estos principios.",
    descriptions: ["Decidimos racionalmente con tecnología, IA y datos.", "Simplificamos y priorizamos lo esencial.", "Creamos y exploramos nuevas posibilidades.", "Crecemos con todos los involucrados.", "Resolvemos problemas reales desde el terreno."],
  },
  en: {
    title: 'Brand Core Values: 5S',
    intro: "At S.CoreTech, we work by these principles.",
    descriptions: ["We make rational decisions using technology, AI and data.", "We simplify and focus on what matters.", "We think creatively and pursue new possibilities.", "We grow together with all stakeholders.", "We solve real problems through on-site experience."],
  },
};

export default function BrandStory() {
  const { locale } = useLanguage();
  const copy = content[locale];

  return (
    <section aria-labelledby="brand-story-title" className="bg-white py-10 lg:py-14">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <h2 id="brand-story-title" data-type="section" data-ko={content.ko.title} className="text-3xl sm:text-4xl lg:text-[40px] font-bold tracking-tight text-[#233672]">{copy.title}</h2>
        <p data-type="body" data-ko={content.ko.intro} className="mt-4 text-lg sm:text-xl leading-snug text-slate-600">{copy.intro}</p>
        <div className="mt-8 grid items-center gap-7 lg:grid-cols-[0.8fr_1.6fr] lg:gap-16">
          <div className="relative flex justify-center lg:after:absolute lg:after:left-[calc(50%+128px)] lg:after:right-[-64px] lg:after:top-1/2 lg:after:h-[2px] lg:after:bg-[#233672]/55">
            <div className="relative isolate flex h-36 w-36 sm:h-44 sm:w-44 lg:h-64 lg:w-64 items-center justify-center rounded-full border border-[#233672]/25 bg-[#CCD9EB] p-5 lg:p-9">
              <div aria-hidden="true" className="absolute -z-10 inset-3 sm:inset-4 lg:inset-5 rounded-full border border-[#233672]/20 bg-[radial-gradient(circle_at_center,#FFFFFF_0%,#FFFFFF_35%,#CCD9EB_100%)] shadow-[0_12px_32px_rgba(35,54,114,0.15)]" />
              <Image src="/logos/logo-full.png" alt="S.CoreTech" width={320} height={240} priority className="h-auto w-full" />
            </div>
          </div>
          <ul className="grid gap-3 pl-[18px] sm:pl-[26px]">
            {values.map((value, i) => (
              <li key={value} className="relative grid items-center gap-2 rounded-xl bg-white p-3 sm:grid-cols-[190px_1fr] sm:gap-5 sm:p-4 before:absolute before:top-1/2 before:-left-[18px] before:h-[2px] before:w-4 before:bg-[#233672]/55 sm:before:-left-[26px] sm:before:w-6 after:absolute after:-left-[18px] after:top-0 after:-bottom-3 after:w-[2px] after:bg-[#233672]/55 first:after:top-1/2 last:after:bottom-1/2 sm:after:-left-[26px]">
                <h3 data-type="item" data-ko={value} className="rounded-full bg-[#233672] px-5 py-2 text-center text-[20px] sm:text-[24px] font-bold text-white">{value}</h3>
                <p data-type="body" data-ko={content.ko.descriptions[i]} className="min-w-0 px-1 text-[20px] leading-snug [overflow-wrap:anywhere] text-slate-600">{copy.descriptions[i]}</p>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </section>
  );
}
