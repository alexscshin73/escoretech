"use client";

import Image from "next/image";
import Link from "next/link";
import { useLanguage } from "../i18n/LanguageContext";

export default function Footer() {
  const { t, locale } = useLanguage();
  const labels = {
    ko: { sales: "영업 문의", support: "고객지원", privacy: "개인정보처리 안내", hours: "고객지원 시간", timezone: "멕시코시티 시간 기준", mexicoTeam: "México팀", koreaTeam: "Korea팀" },
    en: { sales: "Sales", support: "Customer support", privacy: "Privacy Notice", hours: "Support hours", timezone: "Mexico City time", mexicoTeam: "México Team", koreaTeam: "Korea Team" },
    es: { sales: "Ventas", support: "Soporte", privacy: "Aviso de privacidad", hours: "Horario de soporte", timezone: "Hora de Ciudad de México", mexicoTeam: "Equipo México", koreaTeam: "Equipo Corea" },
  }[locale];

  return (
    <footer className="bg-[#233672] text-white">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-3">
        <div className="grid gap-4 text-sm leading-6 text-white/80 md:grid-cols-2 lg:grid-cols-[minmax(0,1.8fr)_minmax(0,1fr)_minmax(0,1fr)] lg:gap-6">
          <div className="min-w-0 md:col-span-2 lg:col-span-1">
            <div className="flex items-center gap-4">
              <Image src="/logos/logo-full.png" alt="S.CoreTech" width={260} height={78} className="h-12 w-auto brightness-0 invert" />
              <p className="font-semibold tracking-wide text-white">ESCORETECH</p>
            </div>
            <a href={`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(`${t.footer.location}, Mexico`)}`} target="_blank" rel="noopener noreferrer" className="mt-2 block text-xs leading-5 text-white/80 hover:text-white sm:whitespace-nowrap xl:text-sm">{t.footer.location.replace("Nuevo León", "N.L.")}</a>
            <p className="mt-1 text-left text-xs text-white/60">© 2026 S.CoreTech. {t.footer.copyright}</p>
          </div>
          <div className="min-w-0">
            <a href="tel:+528118285399" className="block hover:text-white">+52-81-1828-5399</a>
            <dl className="mt-2 space-y-1">
              <div>
                <dt className="inline text-xs text-white/60">{labels.sales} </dt>
                <dd className="inline"><a href="mailto:sales@escoretech.com.mx" className="hover:text-white">sales@escoretech.com.mx</a></dd>
              </div>
              <div>
                <dt className="inline text-xs text-white/60">{labels.support} </dt>
                <dd className="inline"><a href="mailto:cs@escoretech.com.mx" className="hover:text-white">cs@escoretech.com.mx</a></dd>
              </div>
            </dl>
          </div>
          <div className="min-w-0">
            <p className="mb-1 font-semibold text-white">{labels.hours} <span className="text-xs font-normal text-white/60">({labels.timezone})</span></p>
            <div className="grid grid-cols-[max-content_1fr] gap-x-4 gap-y-1">
              <span className="tabular-nums">09:00–18:00</span><span>{labels.mexicoTeam}</span>
              <span className="tabular-nums">18:00–22:00</span><span>{labels.koreaTeam} (Web)</span>
            </div>
            <div className="mt-2 flex items-center gap-4 text-xs text-white/70">
              <Link href="/privacy/" className="hover:text-white">{labels.privacy}</Link>
              <Link href="/admin/" className="hover:text-white">Admin</Link>
            </div>
          </div>
        </div>

      </div>
    </footer>
  );
}
