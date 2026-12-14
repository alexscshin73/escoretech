import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { listPublished } from '@/lib/insights/store';
import InsightsList from '@/app/components/insights/InsightsList';
import { categories, copy, isInsightLocale, insightLocales } from '@/app/components/insights/content';
import { absoluteUrl } from '@/app/components/insights/metadata';
export const dynamic='force-dynamic';
type Props={params:Promise<{locale:string}>;searchParams:Promise<{category?:string}>};
export async function generateMetadata({params}:Props):Promise<Metadata> {
  const {locale}=await params;
  if(!isInsightLocale(locale)) return {};
  const t=copy[locale];
  return {title:`${t.title} | S.CoreTech`,description:t.intro,alternates:{canonical:absoluteUrl(`/insights/${locale}/`),languages:Object.fromEntries(insightLocales.map(lang=>[lang,absoluteUrl(`/insights/${lang}/`)]))},openGraph:{title:`${t.title} | S.CoreTech`,description:t.intro,url:absoluteUrl(`/insights/${locale}/`),type:'website',locale:locale==='es'?'es_MX':locale==='ko'?'ko_KR':'en_US'}};
}
export default async function Page({params,searchParams}:Props) {
  const {locale}=await params;
  if(!isInsightLocale(locale)) notFound();
  const {category}=await searchParams;
  const normalizedCategory=['kiwi-stories','product-news'].includes(category ?? '') ? 'product-info' : category;
  const selected=categories.find(item=>item===normalizedCategory) ?? "all";
  return <InsightsList key={`${locale}-${selected}`} posts={await listPublished(locale)} locale={locale} initialCategory={selected}/>;
}
