import Link from 'next/link';
import type { Locale, Translation } from '@/lib/insights/types';
import { copy, formatDate } from './content';
import { richPhotoIndices } from '@/lib/insights/rich-text';
import RichBody from './RichBody';
import HtmlDocument from './HtmlDocument';
import InsightGallery from './InsightGallery';
import styles from './Insights.module.css';

// Shared by the public detail page and the live admin preview.
export default function InsightArticleContent({content, locale, publishedAt, translationNote}: {content: Translation; locale: Locale; publishedAt: string; translationNote?: string}) {
  const t = copy[locale];
  const inline = new Set(content.bodyRich ? richPhotoIndices(content.bodyRich).map(index => content.images[index]?.id) : []);
  if (content.bodyHtml) content.images.filter(image => content.bodyHtml!.includes(image.url)).forEach(image => inline.add(image.id));
  const gallery=[...(content.cover && !inline.has(content.cover.id) ? [content.cover] : []),...content.images.filter(image=>image.id!==content.cover?.id && !inline.has(image.id))];
  return <>
    <header className={styles.articleHeader}><div className={styles.meta}><time className={styles.date} dateTime={publishedAt}>{formatDate(publishedAt,locale)}</time></div><h1 className={styles.title}>{content.title}</h1>{content.summary && <p className={styles.intro}>{content.summary}</p>}</header>
    <>{content.bodyHtml ? <HtmlDocument source={content.bodyHtml} images={content.images} locale={locale}/> : <RichBody body={content.body} bodyRich={content.bodyRich} images={content.images} locale={locale} includeGallery={false}/>}</>
    <InsightGallery images={gallery} locale={locale}/>
    {translationNote && <p data-translation-note lang={locale} className="mt-6 text-sm leading-relaxed text-[#92400e]">{translationNote}</p>}
    {!!content.attachments.length && <section className={styles.attachments}><h2>{t.attachments}</h2>{content.attachments.map(file=><div className={styles.file} key={file.id}><span>{file.name}</span><a href={file.url} target="_blank" rel="noopener noreferrer">{t.view}</a><a href={`${file.url}?download=1`} download={file.name}>{t.download}</a></div>)}</section>}
    <div className={styles.cta}>{content.relatedSolution && <Link href={`/solutions/${content.relatedSolution.replace(/^\/+|\/+$/g,'').replace(/^solutions\//,'')}/`}>{t.related} →</Link>}<Link href="/contact/">{t.contact}</Link><a href="https://wa.me/528118285399" target="_blank" rel="noopener noreferrer">WhatsApp</a></div>
  </>;
}
