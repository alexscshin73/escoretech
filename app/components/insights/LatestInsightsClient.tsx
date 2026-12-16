'use client';
import Link from 'next/link';
import { useLanguage } from '@/app/i18n/LanguageContext';
import type { Post, Locale } from '@/lib/insights/types';
import { copy } from './content';
import PostCard from './PostCard';
import styles from './Insights.module.css';
export default function LatestInsightsClient({ posts }: { posts: Record<Locale,Post[]> }) {
  const {locale} = useLanguage();
  const t = copy[locale];
  return <section data-no-tooltip data-company-section className={styles.latest} id="latest-insights" lang={locale}><div className={styles.latestTop}><div><h2 data-type="section" className={styles.title}>{t.latest}</h2><p data-type="subtitle" className={styles.intro}>{t.latestIntro}</p></div><Link className={styles.more} href={`/insights/${locale}/`}>{t.more} →</Link></div>{posts[locale].length ? <div className={styles.grid}>{posts[locale].map(post => <PostCard key={post.id} post={post} locale={locale}/>)}</div> : <p className={styles.empty}>{t.empty}</p>}</section>;
}
