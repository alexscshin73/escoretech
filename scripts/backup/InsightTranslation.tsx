import type { Locale, Translation } from '@/lib/insights/types';
import InsightArticleContent from '@/app/components/insights/InsightArticleContent';

// Copied into the staged app; the public fallback has no runtime translation API.
export default function InsightTranslation({source,locale,content,publishedAt}: {
  slug:string; source:Locale; locale:Locale; content:Translation; publishedAt:string; revision:string;
}) {
  return <div lang={source}><InsightArticleContent content={content} locale={locale} publishedAt={publishedAt}/></div>;
}
