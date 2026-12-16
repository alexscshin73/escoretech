"use client";

import Image from "next/image";
import styles from "./KiwiDetail.module.css";
import KiwiArchitecture from "./KiwiArchitecture";
import KiwiBenefits from "./KiwiBenefits";
import KiwiHardware from "./KiwiHardware";
import Link from "next/link";
import { ArrowRight, CircleCheck } from "lucide-react";
import { useLanguage } from "../i18n/LanguageContext";
import { kiwiContent } from "../data/kiwi";



export default function KiwiDetail() {
  const { locale } = useLanguage();
  const k = kiwiContent[locale];
  return <div className={styles.pages}>
    <section className={`${styles.intro} bg-[#F2F6E9] py-8 lg:py-10`}>
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center gap-4 sm:gap-7">
            <Image src="/solutions/kiwi/logo.png" alt="KIWI" width={327} height={109} className="h-auto w-[123.2px] sm:w-[179.2px] lg:w-56" priority />
            <Image src="/solutions/kiwi/bird-fruit.png" alt="" width={308} height={205} className="h-auto w-[67.2px] sm:w-[89.6px] lg:w-[100.8px]" priority />
          </div>
        <div className="mt-4 grid gap-x-6 gap-y-6 lg:grid-cols-[0.8fr_1.2fr] lg:grid-rows-[auto_1fr] lg:gap-x-12 lg:gap-y-8">
          <header className="lg:col-start-1 lg:row-start-1">
          <h1 className="whitespace-nowrap text-[min(16px,3.8vw)] lg:whitespace-normal lg:text-xl font-semibold leading-relaxed text-[#233672]">
            {['Knowledge', 'Integration', '&', 'Workflow', 'Intelligence'].map((word, index) => <span key={word}>
              {index > 0 && ' '}
              <span className="inline-block whitespace-nowrap">{word === '&' ? word : <><span className="text-[1.3em] font-bold text-[#1446E0]">{word[0]}</span>{word.slice(1)}</>}</span>
            </span>)}
          </h1>
          <p className="mt-1 text-base sm:text-lg italic text-[#233672]">Smart Store Operations Solution</p>
        </header>
          <div className="flex flex-col pt-4 lg:col-start-1 lg:row-start-2 lg:pt-0 lg:pb-6">
            <h2 data-type="section" data-ko={kiwiContent.ko.title} className="max-w-xl text-2xl sm:text-3xl font-bold leading-tight tracking-tight text-[#233672]">{k.title.split("\n").map(line => <span key={line} className="block">{line}</span>)}</h2>
            <p data-type="body" data-ko={kiwiContent.ko.intro} className="mt-5 lg:my-auto lg:py-5 max-w-xl text-base sm:text-lg leading-relaxed text-slate-600">{k.intro.replace(/\n/g, " ")}</p>
            <div className="mt-6 lg:mt-0 flex flex-wrap items-center gap-4">
              <Link data-type="body" data-ko={kiwiContent.ko.contact} href="/contact/" className="inline-flex items-center gap-2 rounded-full bg-[#233672] px-6 py-3 font-semibold text-white hover:bg-[#17264F]">{k.contact}<ArrowRight size={18} aria-hidden="true" /></Link>
            </div>
          </div>
          <figure className="relative -top-3 min-w-0 lg:col-start-2 lg:row-start-1 lg:row-span-2 lg:top-0">
            <Image src="/solutions/kiwi/store.jpg" alt={k.imageAlt} width={740} height={415} sizes="(min-width: 1280px) 701px, (min-width: 1024px) 60vw, 100vw" className="block w-full h-auto rounded-2xl shadow-lg" priority />
            <figcaption data-type="caption" data-ko={kiwiContent.ko.imageNote} className="mt-3 text-xs text-slate-500">{k.imageNote}</figcaption>
          </figure>
        </div>
      </div>
    </section>

    <KiwiArchitecture />
    <KiwiBenefits />

    <section id="kiwi-plans" className={`${styles.pricing} py-12 lg:py-16 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8`}>
      <h2 className={styles.pricingTitle}>{k.planTitle}</h2>
      <div className={styles.plans}>
        <article className={styles.plan}>
          <h3>{k.planLabel}</h3>
          <p className={styles.amount}><strong>999</strong> MXN <span className={styles.period}>{k.monthly}</span></p>
        </article>
        <article className={`${styles.plan} ${styles.annual}`}>
          <div className={styles.planHeading}><h3>{k.annualLabel}</h3><span className={styles.freeMonth}>{k.freeMonth}</span></div>
          <p className={styles.amount}><s className={styles.savings}>11,988 MXN</s>{" "}<strong>10,989</strong>{" "}<span className={styles.period}>MXN {k.annualPeriod}</span></p>
        </article>
      </div>
      <div className={styles.allInOne}>
        <h3>{k.allInOneTitle}</h3>
        <p className={styles.baseText}>{k.baseText}</p>
        <div className={styles.basic}>
          <h4>{k.basicTitle}</h4>
          <ul>{k.included.map(item => <li key={item}><CircleCheck size={20} aria-hidden="true" />{item}</li>)}</ul>
        </div>
        <h4 className={styles.optionsHeading}>{k.optionsTitle}</h4>
        <ul className={styles.options}>
          {k.options.map(([name, detail, price], i) => <li key={name}>
            <div><h5>{name}</h5>{i === 0 && <p>{detail}</p>}</div>
            <div className={styles.includedPrice}><s>{price} MXN</s><span>{k.includedLabel}</span></div>
          </li>)}
        </ul>
        <p className={styles.exampleNote}>{k.exampleNote}</p>
      </div>
      <p className={styles.priceNote}>{k.priceNote}</p>
    </section>

    <KiwiHardware />
  </div>;
}
