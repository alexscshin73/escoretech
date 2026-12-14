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
        <header className="mb-6 lg:mb-8">
          <div className="flex items-center gap-6 sm:gap-10">
            <Image src="/solutions/kiwi/logo.png" alt="KIWI" width={327} height={109} className="h-auto w-44 sm:w-64 lg:w-80" priority />
            <Image src="/solutions/kiwi/bird-fruit.png" alt="" width={308} height={205} className="h-auto w-24 sm:w-32 lg:w-36" priority />
          </div>
          <h1 data-type="hero" className="mt-4 text-2xl sm:text-3xl lg:text-4xl font-bold tracking-tight text-[#233672]">Solutions for Smart Store Operations</h1>
        </header>
        <div className="grid lg:grid-cols-[0.8fr_1.2fr] gap-6 lg:gap-12 items-center">
          <div>
            <h2 data-type="section" data-ko={kiwiContent.ko.title} className="max-w-xl text-2xl sm:text-3xl font-bold leading-tight tracking-tight text-[#233672]">{k.title}</h2>
            <p data-type="body" data-ko={kiwiContent.ko.intro} className="mt-5 max-w-xl text-base sm:text-lg leading-relaxed text-slate-600">{k.intro}</p>
            <div className="mt-7 flex flex-wrap items-center gap-4">
              <Link data-type="body" data-ko={kiwiContent.ko.contact} href="/contact/" className="inline-flex items-center gap-2 rounded-full bg-[#233672] px-6 py-3 font-semibold text-white hover:bg-[#17264F]">{k.contact}<ArrowRight size={18} aria-hidden="true" /></Link>
            </div>
          </div>
          <figure className="min-w-0">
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
          <p className={styles.amount}><s className={styles.savings}>11,988 MXN</s>{" "}<strong>10,989</strong> MXN <span className={styles.period}>{k.annualPeriod}</span></p>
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
