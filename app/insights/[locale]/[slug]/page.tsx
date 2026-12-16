import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { getPublished, listAllPublished, resolvePublishedTranslation, resolvePublishedLocale } from '@/lib/insights/store';
import { copy, isInsightLocale, insightLocales, postUrl } from '@/app/components/insights/content';
import { absoluteUrl } from '@/app/components/insights/metadata';
import { translationRevision } from '@/lib/insights/translation';
import InsightTranslation from '@/app/components/insights/InsightTranslation';
import InsightShare from '@/app/components/insights/InsightShare';
import styles from '@/app/components/insights/Insights.module.css';
export const dynamic='force-dynamic';
type Props={params:Promise<{locale:string;slug:string}>};
export async function generateMetadata({params}:Props):Promise<Metadata> {
  const {locale,slug}=await params;
  if(!isInsightLocale(locale)) return {};
  const post=await getPublished(locale,slug);
  const content=post?.translations[locale];
  if(!post || !content) return {robots:{index:false,follow:false}};
  const all=(await listAllPublished()).find(item=>item.id===post.id);
  const title=content.seoTitle || content.title;
  const description=content.seoDescription || content.summary || content.body.replace(/\s+/g, ' ').trim().slice(0, 180);
  const images=content.cover ? [{url:absoluteUrl(content.cover.url),alt:content.cover.alt || content.title}] : [{url:absoluteUrl('/logos/logo-full.png'),alt:'S.CoreTech'}];
  return {title:`${title} | S.CoreTech`,description,alternates:{canonical:absoluteUrl(postUrl(all ? resolvePublishedLocale(all, locale) || locale : locale,slug)),languages:Object.fromEntries(insightLocales.filter(lang=>all?.translations[lang]).map(lang=>[lang,absoluteUrl(postUrl(lang,slug))]))},openGraph:{title,description,url:absoluteUrl(postUrl(locale,slug)),type:'article',publishedTime:post.publishedAt,locale:locale==='es'?'es_MX':locale==='ko'?'ko_KR':'en_US',images},twitter:{card:'summary_large_image',title,description,images:images.map(image=>image.url)}};
}
export default async function Page({params}:Props) {
  const {locale,slug}=await params;
  if(!isInsightLocale(locale)) notFound();
  const post=await getPublished(locale,slug);
  const content=post?.translations[locale];
  if(!post || !content) notFound();
  const all=(await listAllPublished()).find(item=>item.id===post.id);
  const t=copy[locale];
  const source = all ? resolvePublishedLocale(all, locale) || locale : locale;
  const revision = translationRevision(source, [JSON.stringify(content)]);
  return <article data-no-tooltip lang={locale} className={`${styles.page} ${styles.article}`} data-insight-locales={insightLocales.filter(lang=>all && resolvePublishedTranslation(all,lang)).join(',')}>
    <Link href={`/insights/${locale}/`} className={styles.back}>← {t.back}</Link>
    <InsightTranslation key={`${slug}-${locale}-${revision}`} slug={slug} source={source} locale={locale} content={content} publishedAt={post.publishedAt} revision={revision}/>
    <InsightShare locale={locale} title={content.title} url={absoluteUrl(postUrl(locale,slug))}/>
  </article>;
}
