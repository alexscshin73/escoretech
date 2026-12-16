"use client";

import Image from "next/image";
import { useLanguage } from "../i18n/LanguageContext";
import { aboutContent } from "../data/about";

const icons = ["saas", "store", "growth", "latam"];
const headingHighlights = {
  ko: /(기술혁신|고객)/g,
  es: /(innovación tecnológica|clientes)/g,
  en: /(technological innovation|customers)/g,
};
const categories = ['01 · TECHNOLOGY', '02 · REAL PROBLEMS', '03 · PARTNERSHIP', '04 · INNOVATION'];

export default function About({ standalone = false }: { standalone?: boolean }) {
  const Heading = standalone ? "h1" : "h2";
  const { locale } = useLanguage();
  const a = aboutContent[locale];

  return (
    <section id="nosotros" data-company-section className="bg-white">
      <div className="mx-auto w-full max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="space-y-10 lg:space-y-[clamp(40px,7svh,72px)]">
          <div className="min-w-0">
            <Heading data-type="hero" data-ko={aboutContent.ko.heading.join("\n")} className="font-bold tracking-tight text-[#233672]">
              {a.heading.map((line, lineIndex) => (
                <span key={line} className="block">
                  {line.split(headingHighlights[locale]).map((part, index) => index % 2 === 1
                    ? <span key={index} className="text-[#527D18]">{part}</span>
                    : part)}
                  {lineIndex < a.heading.length - 1 && " "}
                </span>
              ))}
            </Heading>
            <p data-type="body" data-ko={[aboutContent.ko.lead, aboutContent.ko.body].join("\n")} className="mt-4 text-slate-600"><strong className="block font-bold text-gray-900">{a.lead}</strong>{a.body}</p>
            <p data-type="body" data-ko={aboutContent.ko.partnership} className="mt-4 text-slate-600">{a.partnership.split("\n").map((line, index) => index === 0 ? <strong key={line} className="block font-bold text-gray-900">{line}</strong> : <span key={line} className="block">{line}</span>)}</p>
          </div>
          <ul className="grid gap-4 sm:grid-cols-2">
            {a.cards.map((card, index) => {
              const icon = icons[index];
              return (
                <li key={categories[index]} className="min-w-0 rounded-2xl border border-[#CFDCEC] bg-gradient-to-br from-[#EDF2F8] to-[#DCE7F4] p-4 lg:px-5 lg:py-4">
                  <div className="flex items-center gap-3">
                    <div className="min-w-0 flex-1">
                      <p data-type="caption" data-ko={categories[index]} className="font-semibold tracking-[0.12em] text-[#718CB8]">{categories[index]}</p>
                      <h2 data-type="about-card-title" data-ko={aboutContent.ko.cards[index].title} className="mt-1 font-bold text-gray-900">{card.title}</h2>
                    </div>
                    <Image src={`/about/icons/${icon}.svg`} alt="" width={56} height={56} className="h-10 w-10 lg:h-12 lg:w-12 shrink-0 object-contain" />
                  </div>
                  <p data-type="about-card-description" data-ko={aboutContent.ko.cards[index].text} className="mt-2 text-slate-600">{card.text.replace(/\n/g, " ")}</p>
                </li>
              );
            })}
          </ul>
        </div>
      </div>
    </section>
  );
}
