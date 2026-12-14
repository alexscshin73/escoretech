"use client";

import Image from "next/image";
import CaseGallery from "./CaseGallery";
import CaseHeading from "./CaseHeading";
import { useLanguage } from "../i18n/LanguageContext";
import { referenceCategories } from "../data/referenceCategories";
import { caseStudies } from "../data/caseStudies";

export default function References({ standalone = false, category }: { standalone?: boolean; category?: string }) {
  const { t, locale } = useLanguage();
  const r = t.references;
  const selectedCategory = referenceCategories.find(item => item.slug === category);
  const studies = caseStudies.filter(study => !category || study.category === category);
  const Heading = standalone ? "h1" : "h2";

  return (
    <section id={category ?? "referencias"} className="py-5 lg:py-6 bg-white">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {studies.length === 0 && selectedCategory && <div className="rounded-2xl bg-[#F5F7F9] p-8 sm:p-12">
          <Heading className="text-3xl font-bold text-[#2D4070]">{selectedCategory.name}</Heading>
          <p className="mt-4 text-lg text-gray-600">{selectedCategory.description[locale]}</p>
          <p className="mt-6 text-gray-500">{{ ko: "공개할 구축사례를 준비 중입니다.", es: "Estamos preparando los casos de este sector.", en: "Case studies for this category are coming soon." }[locale]}</p>
        </div>}
        {studies.length > 0 && <Heading className="mb-6 text-3xl sm:text-4xl font-bold text-[#2D4070]">{selectedCategory?.name ?? "Entertainment"}</Heading>}
        <div className="space-y-6">
          {studies.map((study) => {
            return (
            <article key={study.id} className="rounded-2xl border border-gray-200 bg-white p-5 sm:p-6 grid lg:grid-cols-2 gap-6 lg:gap-8 items-start">
              <div className="min-w-0">
                <div className="flex flex-wrap items-center gap-x-6 gap-y-3">
                  <a href={study.website} target="_blank" rel="noopener noreferrer" className="inline-block rounded shrink-0" aria-label={`${study.client} — ${{ ko: "홈페이지 (새 창)", es: "Sitio web (nueva ventana)", en: "Website (new window)" }[locale]}`}><Image src={study.logo} alt={study.client} width={308} height={84} className="h-auto w-36 max-w-full" /></a>
                  <p className="text-sm sm:text-base font-normal text-gray-600">
                    {study.location}, <time dateTime={study.date}>{study.date.split("-").reverse().join(".")}</time>
                  </p>
                </div>
                <CaseHeading level={standalone ? "h2" : "h3"}>{study.content[locale].headline}</CaseHeading>
                <div className="mt-3 space-y-3 text-base leading-normal text-slate-600">
                  {study.content[locale].description.split("\n\n").map((paragraph) => <p key={paragraph}>{paragraph}</p>)}
                </div>
                <h3 className="mt-5 mb-2 text-base font-semibold text-gray-700">{r.scopeLabel}</h3>
                <ul className={`flex gap-2 ${study.client === "Playtica" ? "flex-wrap lg:flex-nowrap lg:overflow-x-auto" : "flex-wrap"}`}>
                  {study.content[locale].scope.map((item) => <li key={item} className={`rounded-lg bg-gray-100 py-2 text-gray-800 ${study.client === "Playtica" ? "shrink-0 whitespace-nowrap px-3 text-sm" : "px-3 text-sm"}`}>{item}</li>)}
                </ul>

              </div>
              {study.photos.length > 0 ? <CaseGallery photos={study.photos} /> : (
                <div className="flex min-h-64 lg:min-h-80 items-center justify-center self-stretch rounded-xl border border-dashed border-gray-300 bg-gray-50 text-sm text-gray-500">
                  {{ ko: "사진 준비 중", es: "Fotografías próximamente", en: "Photos coming soon" }[locale]}
                </div>
              )}
            </article>
          );})}
        </div>
      </div>
    </section>
  );
}
