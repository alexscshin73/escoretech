import { listAllPublished, resolvePublishedLocale } from '@/lib/insights/store';
import { translationChunks, translationRevision, translateText, readCachedTranslations, TranslationBusy } from '@/lib/insights/translation';
import { isInsightLocale } from '@/app/components/insights/content';
import { json, limitedBytes } from '@/lib/insights/http';
export const runtime = 'nodejs';
export async function POST(request: Request) {
  // No client-provided text, source URL, engine URL or private post can reach the engine.
  if (request.headers.get('sec-fetch-site') === 'cross-site') return json({error:'Forbidden'},403);
  try {
    if (!request.headers.get('content-type')?.startsWith('application/json')) return json({error:'JSON required'},415);
    const input = JSON.parse(new TextDecoder().decode(await limitedBytes(request, 2048)));
    if (!input || typeof input.slug !== 'string' || input.slug.length > 120 || !isInsightLocale(input.source) || !isInsightLocale(input.target) || !Number.isInteger(input.index) || input.index < 0) return json({error:'Invalid request'},400);
    const post = (await listAllPublished()).find(item => item.slug === input.slug);
    if (!post) return json({error:'Not found'},404);
    const source = resolvePublishedLocale(post, input.source);
    if (!source) return json({error:'Not found'},404);
    const chunks = translationChunks(post.translations[source]!);
    const revision = translationRevision(source, [JSON.stringify(post.translations[source])]);
    if (input.revision && input.revision !== revision) return json({error:'Post changed'},409);
    if (input.index >= chunks.length) return json({error:'Invalid index'},400);
    const text = await translateText(chunks[input.index], source, input.target);
    // One inference maximum per request, then include already available consecutive slots.
    const available = await readCachedTranslations(chunks.slice(input.index + 1, input.index + 64), source, input.target);
    const texts = [text];
    for (const cached of available) {
      if (cached === null) break;
      texts.push(cached);
    }
    return json({text, texts, total: chunks.length, revision});
  } catch (error) {
    if (error instanceof TranslationBusy) return json({error:'Busy'},429,{'Retry-After':'3'});
    if (error instanceof SyntaxError) return json({error:'Invalid JSON'},400);
    if (error && typeof error === 'object' && 'status' in error && error.status === 413) return json({error:'Too large'},413);
    return json({error:'Translation unavailable'},503);
  }
}
