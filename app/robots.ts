import type { MetadataRoute } from 'next';
import { absoluteUrl } from '@/app/components/insights/metadata';
export default function robots():MetadataRoute.Robots {
  return {rules:{userAgent:'*',allow:'/',disallow:['/admin/','/api/insights/admin/']},sitemap:absoluteUrl('/sitemap.xml')};
}
