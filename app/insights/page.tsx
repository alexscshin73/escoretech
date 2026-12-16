'use client';
import { useEffect } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useLanguage } from '@/app/i18n/LanguageContext';
import { copy } from '@/app/components/insights/content';
export default function InsightsRedirect() {
  const {locale,ready}=useLanguage();
  const router=useRouter();
  useEffect(() => {if (ready) router.replace(`/insights/${locale}/`);},[locale,ready,router]);
  return <div className="mx-auto max-w-7xl px-6 py-16"><Link href={`/insights/${locale}/`}>{copy[locale].title} →</Link></div>;
}
