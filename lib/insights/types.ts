import type { RichNode } from './rich-text';
export type Locale = 'ko' | 'es' | 'en';
export type Category = 'product-info' | 'business' | 'resources';
export type Media = { id: string; url: string; name: string; alt: string; mime: string };
export type Translation = { title: string; summary: string; body: string; bodyRich?: RichNode[]; bodyHtml?: string; cover?: Media; images: Media[]; attachments: Media[]; seoTitle?: string; seoDescription?: string; relatedSolution?: string };
export type Post = { id: string; slug: string; category: Category; status: 'draft' | 'published' | 'private'; pinned: boolean; publishedAt: string; translations: Partial<Record<Locale, Translation>> };
