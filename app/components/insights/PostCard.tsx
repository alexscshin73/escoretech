import Link from 'next/link';
import Image from 'next/image';
import type { Post, Locale } from '@/lib/insights/types';
import { copy, postUrl } from './content';
import styles from './Insights.module.css';

export default function PostCard({ post, locale }: { post: Post; locale: Locale }) {
  const content = post.translations[locale];
  if (!content) return null;
  const t = copy[locale];
  const month = new Intl.DateTimeFormat(
    { ko: 'ko-KR', es: 'es-MX', en: 'en-US' }[locale],
    { year: 'numeric', month: 'short', timeZone: 'UTC' },
  ).format(new Date(post.publishedAt));
  return <article className={styles.card}><Link className={styles.cardLink} href={postUrl(locale,post.slug)}>
    <div className={styles.cardMedia}>
    {content.cover ? <Image unoptimized width={1200} height={750} className={styles.cover} src={content.cover.url} alt={content.cover.alt || content.title} loading="lazy" /> : <div className={styles.placeholder} aria-hidden="true">{'S.CoreTech'}</div>}
    <div className={styles.cardBadges}><span className={styles.categoryBadge} data-category={post.category}>{t.categories[post.category]}</span>{post.category !== 'product-info' && <time className={styles.monthBadge} dateTime={post.publishedAt}>{month}</time>}</div>
    {post.pinned && <span className={styles.pinnedBadge}>{t.pinned}</span>}
    </div>
    <div className={styles.cardBody}><h2 className={styles.cardTitle}>{content.title}</h2></div>
  </Link></article>;
}
