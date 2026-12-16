import { validateHtmlDocument, HTML_DOCUMENT_TEXT_LIMIT } from './html-document';
import { normalizeRichDocument, richPlainText } from './rich-text';
import type { Database } from './store';
import type { Category, Locale, Media, Post, Translation } from './types';
export class InputError extends Error { constructor(message: string, public status = 400) { super(message); } }
const categories = ['product-info', 'business', 'resources'];
function text(value: unknown, max: number, label: string, required = false) {
  if (typeof value !== 'string' || value.length > max || (required && !value.trim())) throw new InputError(`${label}: 입력을 확인해 주세요 (최대 ${max}자).`);
  return value.trim();
}
export function validatePost(raw: unknown, db: Database, id: string): Post {
  if (!raw || typeof raw !== 'object') throw new InputError('잘못된 게시물입니다.');
  const v = raw as Record<string, unknown>;
  const slug = text(v.slug, 100, 'URL', true);
  if (!/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(slug)) throw new InputError('URL은 영문 소문자, 숫자, 하이픈만 사용하세요.');
  if (db.posts.some(p => p.slug === slug && p.id !== id)) throw new InputError('이미 사용 중인 URL입니다.', 409);
  if (!categories.includes(v.category as string) || !['draft', 'published', 'private'].includes(v.status as string)) throw new InputError('분류 또는 게시 상태가 올바르지 않습니다.');
  const published = v.status === 'published';
  const publishedAt = text(v.publishedAt, 30, '게시일', true);
  if (!/^\d{4}-\d{2}-\d{2}(T.*)?$/.test(publishedAt) || !Number.isFinite(Date.parse(publishedAt))) throw new InputError('게시일을 확인해 주세요.');
  if (!v.translations || typeof v.translations !== 'object') throw new InputError('언어별 콘텐츠가 필요합니다.');
  const translations: Post['translations'] = {};
  function media(rawMedia: unknown, image: boolean): Media {
    if (!rawMedia || typeof rawMedia !== 'object') throw new InputError('잘못된 파일입니다.');
    const m = rawMedia as Record<string, unknown>;
    const stored = db.media.find(item => item.id === m.id);
    if (!stored || (image && !stored.mime.startsWith('image/'))) throw new InputError('업로드한 파일을 선택해 주세요.');
    return { id: stored.id, url: stored.url, name: stored.name, mime: stored.mime, alt: text(m.alt || '', 300, '이미지 설명', published && image) };
  }
  for (const locale of ['ko', 'es', 'en'] as Locale[]) {
    const source = (v.translations as Record<string, unknown>)[locale];
    if (source === undefined) continue;
    if (!source || typeof source !== 'object') throw new InputError('잘못된 번역입니다.');
    const t = source as Record<string, unknown>;
    const array = (key: string, image: boolean) => { if (!Array.isArray(t[key]) || t[key].length > 20) throw new InputError('이미지와 첨부파일은 각각 최대 20개입니다.'); return t[key].map(m => media(m, image)); };
    const translation: Translation = { title: text(t.title, 200, '제목', true), summary: text(t.summary === undefined ? '' : t.summary, 500, '요약'), body: text(t.body, 100000, '본문', published), images: array('images', true), attachments: array('attachments', false) };
    if (t.bodyHtml !== undefined) {
      try { translation.bodyHtml = validateHtmlDocument(t.bodyHtml); }
      catch { throw new InputError('HTML 문서는 200,000자 이내의 전체 HTML 또는 style을 포함한 문서로 입력해 주세요.'); }
      translation.body = text(t.body, HTML_DOCUMENT_TEXT_LIMIT, '본문', published);
    } else if (t.bodyRich !== undefined) {
      try { translation.bodyRich = normalizeRichDocument(t.bodyRich, translation.images.length); }
      catch { throw new InputError('본문 서식 또는 사진 연결을 확인해 주세요.'); }
      translation.body = text(richPlainText(translation.bodyRich), 100000, '본문', published);
    }
    if (t.cover) translation.cover = media(t.cover, true);
    for (const key of ['seoTitle', 'seoDescription'] as const) if (t[key]) translation[key] = text(t[key], key === 'seoTitle' ? 200 : 500, key);
    if (t.relatedSolution) { const link = text(t.relatedSolution, 150, '관련 솔루션'); if (!/^\/solutions\/[a-z0-9-]+\/?$/.test(link)) throw new InputError('관련 솔루션은 /solutions/kiwi/ 형식으로 입력하세요.'); translation.relatedSolution = link; }
    translations[locale] = translation;
  }
  if (!Object.keys(translations).length) throw new InputError('하나 이상의 언어 콘텐츠를 입력하세요.');
  return { id, slug, category: v.category as Category, status: v.status as Post['status'], pinned: v.pinned === true, publishedAt, translations };
}
