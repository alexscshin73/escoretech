"use client";

import { useLanguage } from "../i18n/LanguageContext";
import { privacyContent } from "../data/privacy";

function PolicyText({ text }: { text: string }) {
  return text.split(/(cs@escoretech\.com\.mx|https:\/\/escoretech\.com\.mx)/g).map((part, index) => {
    const href = part === "cs@escoretech.com.mx" ? `mailto:${part}` : part === "https://escoretech.com.mx" ? part : null;
    return href ? <a key={index} href={href} className="break-words text-[#4A6FA5] underline underline-offset-4 hover:text-[#233672]">{part}</a> : part;
  });
}

export default function PrivacyNotice() {
  const { locale } = useLanguage();
  const content = privacyContent[locale];

  return (
    <div lang={locale} className="bg-white text-gray-600">
      <div className="bg-[#F5F7F9] py-12 sm:py-16">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <p className="mb-3 text-sm font-semibold tracking-widest text-[#C0556A]">{content.subtitle}</p>
          <h1 className="text-3xl font-bold leading-tight text-[#233672] sm:text-4xl">{content.title}</h1>
          <p className="mt-6 max-w-4xl text-base leading-8 sm:text-lg">{content.intro}</p>
        </div>
      </div>
      <div className="mx-auto grid max-w-7xl gap-10 px-4 py-10 sm:px-6 sm:py-14 lg:grid-cols-[260px_minmax(0,1fr)] lg:gap-16 lg:px-8">
        <aside>
          <nav aria-label={content.contentsLabel} className="rounded-2xl bg-[#F5F7F9] p-5 lg:sticky lg:top-24">
            <p className="mb-4 font-semibold text-[#233672]">{content.contentsLabel}</p>
            <ol className="space-y-3 text-sm leading-6">
              {content.sections.map((section, index) => (
                <li key={index}><a href={`#privacy-${index + 1}`} className="flex gap-3 hover:text-[#4A6FA5] focus-visible:underline"><span className="shrink-0 tabular-nums text-[#4A6FA5]">{String(index + 1).padStart(2, "0")}</span><span>{section.title}</span></a></li>
              ))}
            </ol>
          </nav>
        </aside>
        <article className="min-w-0 space-y-10 sm:space-y-12">
          {content.sections.map((section, index) => (
            <section key={index} id={`privacy-${index + 1}`} aria-labelledby={`privacy-title-${index + 1}`} style={{ scrollMarginTop: 112 }}>
              <h2 id={`privacy-title-${index + 1}`} className="mb-5 text-xl font-bold leading-snug text-[#233672] sm:text-2xl">{index + 1}. {section.title}</h2>
              <div className="space-y-4 text-base leading-8 sm:text-lg">
                {section.blocks.map((block, blockIndex) => block.type === "list" ? (
                  <ul key={blockIndex} className="list-disc space-y-2 pl-6 marker:text-[#4A6FA5]">
                    {block.items?.map((item, itemIndex) => <li key={itemIndex}><PolicyText text={item} /></li>)}
                  </ul>
                 ) : block.type === "table" ? (
                  <table key={blockIndex} className="w-full table-fixed border-collapse text-left text-sm leading-6 sm:text-base">
                    <thead className="bg-[#F5F7F9] text-[#233672]">
                      <tr>{block.headers.map((header, cellIndex) => <th key={cellIndex} scope="col" className="border-b border-gray-200 px-3 py-3 font-semibold sm:px-4">{header}</th>)}</tr>
                    </thead>
                    <tbody>{block.rows.map((row, rowIndex) => <tr key={rowIndex} className="border-b border-gray-200">{row.map((cell, cellIndex) => <td key={cellIndex} className="break-words px-3 py-4 align-top sm:px-4"><PolicyText text={cell} /></td>)}</tr>)}</tbody>
                  </table>
                ) : <p key={blockIndex}><PolicyText text={block.text} /></p>)}
              </div>
            </section>
          ))}
          <div className="pt-2 text-sm leading-7">
            <p className="font-semibold text-[#233672]">ESCORETECH</p>
            <a href="https://escoretech.com.mx" className="text-[#4A6FA5] hover:underline">www.escoretech.com.mx</a>
          </div>
        </article>
      </div>
    </div>
  );
}
