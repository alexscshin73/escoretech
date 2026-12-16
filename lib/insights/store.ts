import { promises as fs } from 'node:fs';
import path from 'node:path';
import { randomUUID } from 'node:crypto';
import type { Locale, Media, Post } from './types';
export const dataDirectory = () => {
  const configured = process.env.INSIGHTS_DATA_DIR;
  if (configured && !path.isAbsolute(configured)) throw new Error('INSIGHTS_DATA_DIR must be an absolute path.');
  return configured || path.join(/* turbopackIgnore: true */ process.cwd(), '.data/insights');
};
export type StoredMedia = Media & { filename: string };
export type Database = { posts: Post[]; media: StoredMedia[]; sessions: { hash: string; expires: number; version?: string }[]; attempts: { at: number }[]; recoveryAttempts?: number[] };
const initial = (): Database => ({ posts: ['이제 Caja에서 나오셔도 됩니다.', '2027년 전자근태관리 준비', '주문받았다는데, 주방은 모른다고?', 'KIWI 솔루션 소개서'].map((title, i) => ({ id: randomUUID(), slug: i === 3 ? 'kiwi-brochure' : `kiwi-story-0${i + 1}`, category: i === 3 ? 'resources' : 'product-info', status: 'draft', pinned: false, publishedAt: new Date().toISOString().slice(0, 10), translations: { ko: { title, summary: '', body: '', images: [], attachments: [], relatedSolution: '/solutions/kiwi/' } } })), media: [], sessions: [], attempts: [] });
// Preserve existing post URLs and content while merging the former categories.
function normalizeCategories(db: Database): Database {
  for (const post of db.posts) {
    if (['kiwi-stories', 'product-news'].includes(post.category as string)) post.category = 'product-info';
  }
  return db;
}
async function lockDirectory(dir: string): Promise<() => Promise<void>> {
  const lock = path.join(dir, '.write-lock');
  const deadline = Date.now() + 10000;
  while (true) {
    try {
      await fs.mkdir(lock);
      await fs.writeFile(path.join(lock, 'pid'), String(process.pid), { mode: 0o600 });
      return () => fs.rm(lock, { recursive: true, force: true });
    } catch (error) {
      if ((error as NodeJS.ErrnoException).code !== 'EEXIST') throw error;
      if (Date.now() > deadline) throw new Error('Insights storage is busy; retry later.');
      await new Promise(resolve => setTimeout(resolve, 25));
    }
  }
}
const globalStore = globalThis as typeof globalThis & { insightsWriteQueue?: Promise<unknown> };
export function transaction<T>(operation: (db: Database) => Promise<T> | T): Promise<T> {
  const run = (globalStore.insightsWriteQueue || Promise.resolve()).catch(() => {}).then(async () => {
    const dir = dataDirectory();
    await fs.mkdir(dir, { recursive: true, mode: 0o700 });
    const unlock = await lockDirectory(dir);
    try {
    let db: Database;
    try { db = normalizeCategories(JSON.parse(await fs.readFile(path.join(dir, 'content.json'), 'utf8'))); }
    catch (error) { if ((error as NodeJS.ErrnoException).code !== 'ENOENT') throw error; db = initial(); }
    const result = await operation(db);
    const temp = path.join(dir, `${randomUUID()}.tmp`);
    await fs.writeFile(temp, JSON.stringify(db, null, 2), { mode: 0o600 });
    await fs.rename(temp, path.join(dir, 'content.json'));
    return result;
    } finally { await unlock(); }
  });
  globalStore.insightsWriteQueue = run;
  return run;
}
export const isPublished = (post: Post) => post.status === 'published' && Date.parse(post.publishedAt) <= Date.now();
// Posts are appended on creation; reverse first so equal publication dates show newer entries first.
export const orderPosts = (posts: Post[]) => [...posts].reverse().sort((a, b) => Date.parse(b.publishedAt) - Date.parse(a.publishedAt));
export async function readDatabase(): Promise<Database> {
  try { return normalizeCategories(JSON.parse(await fs.readFile(path.join(dataDirectory(), 'content.json'), 'utf8'))); }
  catch (error) { if ((error as NodeJS.ErrnoException).code !== 'ENOENT') throw error; await transaction(() => {}); return readDatabase(); }
}
export const listAllPublished = async () => orderPosts((await readDatabase()).posts.filter(isPublished));
// Prefer authored content in the reader's language, then a deterministic available original.
export const resolvePublishedLocale = (post: Post, locale: Locale): Locale | undefined =>
  [locale, 'ko', 'es', 'en'].find(lang => post.translations[lang as Locale]) as Locale | undefined;
export const resolvePublishedTranslation = (post: Post, locale: Locale) => {
  const source = resolvePublishedLocale(post, locale);
  return source ? post.translations[source] : undefined;
};
export const listPublished = async (locale: Locale) => orderPosts((await readDatabase()).posts.filter(p => isPublished(p) && resolvePublishedTranslation(p, locale)).map(p => ({ ...p, translations: { [locale]: resolvePublishedTranslation(p, locale)! } })));
export async function getPublished(locale: Locale, slug: string) { return (await listPublished(locale)).find(p => p.slug === slug) || null; }
export const listPosts = async () => orderPosts((await readDatabase()).posts);
export function mediaInPost(post: Post): Media[] { return Object.values(post.translations).flatMap(t => [...(t.cover ? [t.cover] : []), ...t.images, ...t.attachments]); }
