'use client';
import { useLanguage } from '../../app/i18n/LanguageContext';
export default function Contact({ standalone = false }: { standalone?: boolean }) {
  const { locale } = useLanguage();
  const copy = {
    ko: { sales: '도입 문의', support: 'A/S 문의', note: '현재 안내용 사이트를 제공하고 있습니다. 이메일 또는 전화로 문의해 주세요.', email: '이메일 작성', phone: '전화 문의', hint: '이메일 앱에서 내용을 작성하고 전송해 주세요.' },
    es: { sales: 'Ventas', support: 'Soporte', note: 'Este sitio informativo está disponible. Contáctanos por correo o teléfono.', email: 'Escribir correo', phone: 'Llamar', hint: 'Redacta y envía tu mensaje desde tu aplicación de correo.' },
    en: { sales: 'Sales inquiries', support: 'Support', note: 'This information site is available. Please contact us by email or phone.', email: 'Write an email', phone: 'Call us', hint: 'Compose and send your message in your email app.' },
  }[locale];
  return <section id="contact" className={`max-w-7xl mx-auto px-6 py-16 ${standalone ? 'min-h-[65vh]' : ''}`}>
    <p className="mb-8 text-lg text-[#233672]">{copy.note}</p>
    <div className="grid gap-8 md:grid-cols-2">{[['sales', copy.sales], ['cs', copy.support]].map(([mail, title]) => <article key={mail} className="rounded-3xl bg-[#eef2f8] border border-[#d6deec] p-8">
      <h1 className="text-3xl font-bold text-[#233672] mb-6">{title}</h1>
      <a className="block underline text-xl break-all" href={`mailto:${mail}@escoretech.com.mx`}>{mail}@escoretech.com.mx</a>
      <p className="my-4">{copy.hint}</p>
      <a className="inline-block rounded-full bg-[#233672] text-white px-6 py-3" href="tel:+528118285399">{copy.phone}: +52-81-1828-5399</a>
    </article>)}</div>
  </section>;
}
