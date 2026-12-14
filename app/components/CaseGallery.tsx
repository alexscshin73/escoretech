"use client";

import { useRef, useState } from "react";
import Image from "next/image";
import { X, ZoomIn, ChevronLeft, ChevronRight } from "lucide-react";
import { useLanguage } from "../i18n/LanguageContext";
import type { CasePhoto } from "../data/caseStudies";

export default function CaseGallery({ photos }: { photos: CasePhoto[] }) {
  const { t, locale } = useLanguage();
  const labels = t.references.gallery;
  const [selected, setSelected] = useState(0);
  const dialog = useRef<HTMLDialogElement>(null);
  const photo = photos[selected];
  if (!photo) return null;
  const move = (step: number) => setSelected(current => (current + step + photos.length) % photos.length);

  return (
    <div className="min-w-0">
      <figure>
        <button type="button" onClick={() => dialog.current?.showModal()} aria-label={`${labels.enlarge}: ${photo.caption[locale]}`} className="relative block w-full aspect-[3/2] lg:aspect-auto lg:h-[clamp(180px,28vh,280px)] overflow-hidden rounded-xl bg-gray-100 cursor-zoom-in">
          <Image src={photo.src} alt={photo.caption[locale]} fill sizes="(min-width: 1024px) 600px, 100vw" className={photo.border ? "object-contain rounded-lg border border-gray-300" : "object-contain"} />
          <span className="absolute bottom-3 right-3 rounded-full bg-white/95 p-2 text-gray-700"><ZoomIn size={20} aria-hidden="true" /></span>
        </button>
        <figcaption className="mt-2 text-sm text-gray-600" aria-live="polite">{photo.caption[locale]} · {selected + 1} / {photos.length}</figcaption>
      </figure>
      <div className="mt-2 flex flex-wrap gap-2">
        {photos.map((item, index) => (
          <button key={item.src} type="button" aria-label={item.caption[locale]} aria-pressed={index === selected} onClick={() => setSelected(index)} className={`relative h-12 w-16 overflow-hidden rounded-lg border-2 ${index === selected ? "border-[#4A6FA5]" : item.border ? "border-gray-300 hover:border-gray-400" : "border-transparent hover:border-gray-300"}`}>
            <Image src={item.src} alt="" fill sizes="80px" className="object-cover" />
          </button>
        ))}
      </div>
      <dialog ref={dialog} onKeyDown={(event) => {
        if (event.key === "ArrowLeft" || event.key === "ArrowRight") {
          event.preventDefault();
          move(event.key === "ArrowLeft" ? -1 : 1);
        }
      }} aria-label={labels.label} className="fixed inset-0 m-auto w-[min(1100px,94vw)] max-h-[94dvh] rounded-2xl bg-white p-4 sm:p-6 backdrop:bg-black/75">
        <div className="flex items-center justify-between gap-4 mb-4">
          <p className="font-semibold text-gray-900">{photo.caption[locale]}</p>
          <button type="button" onClick={() => dialog.current?.close()} aria-label={labels.close} className="rounded-lg p-2 hover:bg-gray-100"><X size={24} aria-hidden="true" /></button>
        </div>
        <div className="relative h-[60dvh] bg-gray-50 rounded-lg">
          <Image src={photo.src} alt={photo.caption[locale]} fill sizes="94vw" className={photo.border ? "object-contain rounded-lg border border-gray-300" : "object-contain"} />
          {photos.length > 1 && <>
            <button type="button" onClick={() => move(-1)} aria-label={labels.previous} className="absolute left-2 sm:left-4 top-1/2 -translate-y-1/2 rounded-full bg-white/95 p-3 text-[#233672] shadow-md ring-1 ring-black/10 hover:bg-gray-100"><ChevronLeft size={28} aria-hidden="true" /></button>
            <button type="button" onClick={() => move(1)} aria-label={labels.next} className="absolute right-2 sm:right-4 top-1/2 -translate-y-1/2 rounded-full bg-white/95 p-3 text-[#233672] shadow-md ring-1 ring-black/10 hover:bg-gray-100"><ChevronRight size={28} aria-hidden="true" /></button>
          </>}
        </div>
        <p className="mt-4 text-center text-sm text-gray-600" aria-live="polite">{selected + 1} / {photos.length}</p>
      </dialog>
    </div>
  );
}
