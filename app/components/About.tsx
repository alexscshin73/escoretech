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
    <section id="nosotros" className="bg-white py-8 lg:flex lg:min-h-[calc(100svh-76px)] lg:items-center lg:py-6 lg:max-xl:py-5 lg:[@media(max-height:700px)]:py-4">
      <div className="mx-auto w-full max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="space-y-12 lg:[@media(max-height:700px)]:space-y-8">
          <div className="min-w-0">
            <Heading data-type="hero" data-ko={aboutContent.ko.heading.join("\n")} className={`font-bold leading-[1.3] tracking-tight text-[#233672] ${locale === "ko" ? "text-[25.2px] sm:text-[33.6px] lg:text-[42px]" : "text-2xl sm:text-[clamp(18px,2.5vw,32px)]"}`}>
              {a.heading.map((line, lineIndex) => (
                <span key={line} className="sm:block">
                  {line.split(headingHighlights[locale]).map((part, index) => index % 2 === 1
                    ? <span key={index} className="text-[#527D18]">{part}</span>
                    : part)}
                  {lineIndex < a.heading.length - 1 && " "}
                </span>
              ))}
            </Heading>
            <p data-type="body" data-ko={[aboutContent.ko.lead, aboutContent.ko.body].join("\n")} className="mt-6 text-xl leading-[1.6] lg:max-xl:leading-[1.5] lg:[@media(max-height:700px)]:text-lg text-slate-600"><strong className="block font-bold text-gray-900">{a.lead}</strong>{a.body}</p>
            <p data-type="body" data-ko={aboutContent.ko.partnership} className="mt-[1.6em] text-xl leading-[1.6] lg:max-xl:leading-[1.5] lg:[@media(max-height:700px)]:text-lg text-slate-600">{a.partnership.split("\n").map((line, index) => index === 0 ? <strong key={line} className="block font-bold text-gray-900">{line}</strong> : <span key={line} className="block">{line}</span>)}</p>
          </div>
          <ul className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
            {a.cards.map((card, index) => {
              const icon = icons[index];
              return (
                <li key={categories[index]} className="min-w-0 rounded-2xl border border-[#CFDCEC] bg-gradient-to-br from-[#EDF2F8] to-[#DCE7F4] px-5 py-4 lg:[@media(max-height:700px)]:px-4 lg:[@media(max-height:700px)]:py-3">
                  <div className="flex items-center gap-3">
                    <div className="min-w-0 flex-1">
                      <p data-type="caption" data-ko={categories[index]} className="text-xs font-semibold tracking-[0.12em] text-[#718CB8]">{categories[index]}</p>
                      <h2 data-type="body" data-ko={aboutContent.ko.cards[index].title} className="mt-1 whitespace-nowrap text-lg font-bold leading-snug text-gray-900">{card.title}</h2>
                    </div>
                    <Image src={`/about/icons/${icon}.svg`} alt="" width={40} height={40} className="h-10 w-10 shrink-0 object-contain" />
                  </div>
                  <p data-type="body" data-ko={aboutContent.ko.cards[index].text} className="mt-3 text-base leading-[1.5] lg:[@media(max-height:700px)]:text-sm text-slate-600">{card.text.split("\n").map(line => <span key={line} className="block">{line}</span>)}</p>
                </li>
              );
            })}
          </ul>
        </div>
      </div>
    </section>
  );
}
