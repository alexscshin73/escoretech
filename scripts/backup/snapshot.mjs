import path from 'node:path';

export function snapshot(database, now = Date.now()) {
  const posts = structuredClone(database.posts.filter(post => post.status === 'published' && Date.parse(post.publishedAt) <= now))
    .reverse().sort((a, b) => Date.parse(b.publishedAt) - Date.parse(a.publishedAt));
  const files = new Map();
  function rewrite(value) {
    if (typeof value === 'string') return value.replace(/\/api\/insights\/media\/([a-f0-9-]{36})\/?/g, (_, id) => {
      const media = database.media.find(item => item.id === id);
      if (!media || path.basename(media.filename) !== media.filename || !/^[\w.-]+$/.test(media.filename)) throw new Error(`Missing or unsafe public media: ${id}`);
      const filename = `${id}${path.extname(media.filename)}`;
      files.set(id, { source: media.filename, filename });
      return `/backup-media/${filename}`;
    });
    if (Array.isArray(value)) return value.map(rewrite);
    if (value && typeof value === 'object') return Object.fromEntries(Object.entries(value).map(([key, item]) => [key, rewrite(item)]));
    return value;
  }
  for (const post of posts) {
    if (['kiwi-stories', 'product-news'].includes(post.category)) post.category = 'product-info';
    post.translations = Object.fromEntries(Object.entries(post.translations).filter(([locale]) => ['ko', 'es', 'en'].includes(locale)));
  }
  return { posts: rewrite(posts), files: [...files.values()] };
}
