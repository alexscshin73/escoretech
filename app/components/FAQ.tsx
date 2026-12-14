"use client";

import { useLanguage } from "../i18n/LanguageContext";

export default function FAQ() {
  const { t, locale } = useLanguage();
  const f = t.faq;

  return (
    <section id="preguntas" className="bg-gray-50 py-20 lg:py-24">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 grid lg:grid-cols-[1fr_1.5fr] gap-10 lg:gap-16">
        <div>
          <h2 className="text-3xl sm:text-4xl font-bold text-[#2D4070] leading-tight">{f.heading}</h2>
        </div>
        <div key={locale} className="border-t border-gray-300">
          {f.items.map((item) => (
            <details key={item.question} className="border-b border-gray-300 py-5">
              <summary className="cursor-pointer text-lg font-semibold text-[#2D4070] pr-4">{item.question}</summary>
              <p className="mt-4 whitespace-pre-line text-base leading-relaxed text-gray-600">{item.answer}</p>
            </details>
          ))}
        </div>
      </div>
    </section>
  );
}
