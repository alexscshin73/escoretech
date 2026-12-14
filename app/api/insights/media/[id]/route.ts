import { promises as fs } from 'node:fs';
import path from 'node:path';
import { authenticated } from '@/lib/insights/auth';
import { failure, json } from '@/lib/insights/http';
import { dataDirectory, isPublished, mediaInPost, readDatabase } from '@/lib/insights/store';
export const runtime = 'nodejs';
export async function GET(request: Request, context: { params: Promise<{ id: string }> }) {
  try {
    const { id } = await context.params;
    if (!/^[a-f0-9-]{36}$/.test(id)) return json({ error: '파일을 찾을 수 없습니다.' }, 404);
    const admin = await authenticated(request);
    const db = await readDatabase();
    const media = (() => {
      const m = db.media.find(item => item.id === id);
      if (!m || (!admin && !db.posts.some(post => isPublished(post) && mediaInPost(post).some(item => item.id === id)))) return null;
      return m;
    })();
    if (!media) return json({ error: '파일을 찾을 수 없습니다.' }, 404);
    const bytes = await fs.readFile(path.join(dataDirectory(), 'uploads', media.filename));
    const download = new URL(request.url).searchParams.get('download') === '1';
    return new Response(bytes, { headers: { 'Content-Type': media.mime, 'Content-Length': String(bytes.length), 'Content-Disposition': `${download ? 'attachment' : 'inline'}; filename="download.${media.filename.split('.').pop()}"; filename*=UTF-8''${encodeURIComponent(media.name).replace(/'/g, '%27')}`, 'Cache-Control': 'private, no-store', 'X-Content-Type-Options': 'nosniff', 'Content-Security-Policy': "default-src 'none'; sandbox", 'Cross-Origin-Resource-Policy': 'same-origin' } });
  } catch (error) { return failure(error); }
}
