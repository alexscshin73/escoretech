'use client';
import { useRouter } from 'next/navigation';
import { useEffect, useState } from 'react';
import Link from 'next/link';
import type { Post, Locale, Category } from '@/lib/insights/types';
import PostCard from './PostCard';
import { categories, copy } from './content';
import styles from './Insights.module.css';

export default function InsightsList({ posts, locale, initialCategory = 'all' }: { posts: Post[]; locale: Locale; initialCategory?: Category | 'all' }) {
  const [category,setCategory] = useState<Category | 'all'>(initialCategory);
  const router = useRouter();
  const [limit,setLimit] = useState(9);
  const t = copy[locale];
  const [authenticated, setAuthenticated] = useState(false);
  useEffect(() => {
    let active = true;
    fetch('/api/insights/admin/session', { cache: 'no-store' }).then(response => response.json()).then(data => { if (active) setAuthenticated(data.authenticated === true); }).catch(() => {});
    return () => { active = false; };
  }, []);
  const writeLabel = { ko: '글쓰기', es: 'Escribir', en: 'Write a post' }[locale];
  const filtered = posts.filter(post => category === 'all' || post.category === category);
  return <section className={styles.page} lang={locale}>
    <header className={styles.header}><h1 className={styles.title}>{t.title}</h1><p className={styles.intro}>{t.intro}</p></header>
    <div className={styles.listToolbar}>
      <label className={styles.categorySelect}>{t.title}<select aria-label={t.all + ' · ' + t.title} value={category} onChange={event => { const item = event.target.value as Category | 'all'; setCategory(item); setLimit(9); router.replace(`/insights/${locale}/${item === 'all' ? '' : `?category=${item}`}`, {scroll:false}); }}>{(['all',...categories] as const).map(item => <option key={item} value={item}>{item === 'all' ? t.all : t.categories[item]}</option>)}</select></label>
      {authenticated && <Link className={styles.writeLink} href="/admin/?write=1">{writeLabel}</Link>}
    </div>
    {filtered.length ? <div className={styles.grid}>{filtered.slice(0,limit).map(post => <PostCard key={post.id} post={post} locale={locale}/>)}</div> : <p className={styles.empty}>{t.empty}</p>}
    {filtered.length>limit && <button type="button" className={styles.more} onClick={() => setLimit(limit+9)}>{t.more}</button>}
  </section>;
}
