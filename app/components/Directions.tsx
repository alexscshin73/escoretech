"use client";

import { MapPin, Phone } from "lucide-react";
import { useLanguage } from "../i18n/LanguageContext";

export default function Directions() {
  const { t, locale } = useLanguage();
  const d = t.directions;
  const address = t.contact.location;
  const query = encodeURIComponent(`${address}, Mexico`);

  return (
    <section className="bg-gray-50 py-20 lg:py-24">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <h1 className={`${locale === "ko" ? "text-[30px]" : "text-4xl sm:text-5xl"} font-bold text-[#4A6FA5]`}>{d.heading}</h1>
        <p className="mt-6 text-lg text-gray-600">{d.sub}</p>
        <div className="mt-12 grid lg:grid-cols-[1fr_1.6fr] gap-8">
          <div className="rounded-2xl border border-gray-200 bg-white p-6 sm:p-8">
            <h2 className="text-2xl font-bold text-[#2D4070]">S.CoreTech</h2>
            <address className="mt-6 space-y-5 not-italic text-gray-700">
              <p className="flex items-start gap-3 leading-relaxed"><MapPin size={22} className="shrink-0 mt-1" aria-hidden="true" /><span>{address}</span></p>
              <a href="tel:+528118285399" className="flex items-center gap-3 hover:text-[#4A6FA5]"><Phone size={20} aria-hidden="true" />+52-81-1828-5399</a>
            </address>
            <a href={`https://www.google.com/maps/search/?api=1&query=${query}`} target="_blank" rel="noopener noreferrer" className="inline-flex mt-8 rounded-full bg-[#4A6FA5] px-5 py-3 text-white font-semibold hover:bg-[#2D4070]">{d.cta}</a>
          </div>
          <div className="overflow-hidden rounded-2xl border border-gray-200 bg-white">
            <iframe src={`https://maps.google.com/maps?q=${query}&output=embed`} title={d.mapTitle} width="100%" height="440" className="border-0" allowFullScreen loading="lazy" referrerPolicy="no-referrer-when-downgrade" />
          </div>
        </div>
      </div>
    </section>
  );
}
