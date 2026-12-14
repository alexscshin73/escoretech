import type { MetadataRoute } from 'next';
import { listAllPublished } from '@/lib/insights/store';
import { insightLocales, postUrl } from '@/app/components/insights/content';
import { absoluteUrl } from '@/app/components/insights/metadata';
export const dynamic='force-dynamic';
export default async function sitemap():Promise<MetadataRoute.Sitemap> {
  const base:MetadataRoute.Sitemap=['/','/about/','/about/philosophy/','/solutions/','/solutions/kiwi/','/references/','/contact/','/directions/','/privacy/'].map(path=>({url:absoluteUrl(path)}));
  insightLocales.forEach(locale=>base.push({url:absoluteUrl(`/insights/${locale}/`)}));
  for(const post of await listAllPublished()) {
    const locales=insightLocales.filter(locale=>post.translations[locale]);
    for(const locale of locales) base.push({url:absoluteUrl(postUrl(locale,post.slug)),lastModified:post.publishedAt,alternates:{languages:Object.fromEntries(locales.map(lang=>[lang,absoluteUrl(postUrl(lang,post.slug))]))}});
  }
  return base;
}
