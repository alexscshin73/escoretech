import { createHash, randomUUID } from 'node:crypto';
import { promises as fs } from 'node:fs';
import path from 'node:path';
import { dataDirectory } from './store';
import type { Locale, Translation } from './types';

import { createTranslationDocument } from './translation-document';

export const translationChunks = (content: Translation) => createTranslationDocument(content).chunks;
export function translationRevision(source: Locale, chunks: string[]) {
  return createHash('sha256').update(JSON.stringify([source, chunks])).digest('hex');
}
type TranslationState = { cache: Map<string, string>; pending: Map<string, Promise<string>>; busy: boolean; cooldown: number; loaded?: Promise<void> };
const state = globalThis as typeof globalThis & { insightTranslations?: TranslationState };
const cacheFile = () => path.join(dataDirectory(), 'translation-cache-v1.json');
const validTranslation = (value: unknown): value is string => typeof value === 'string' && !!value.trim() && value.length <= 10000;
async function sharedState() {
  const shared: TranslationState = state.insightTranslations ||= {cache: new Map(), pending: new Map(), busy: false, cooldown: 0};
  shared.loaded ||= (async () => {
    try {
      const file = cacheFile();
      if ((await fs.stat(file)).size > 24000000) return;
      const entries: unknown = JSON.parse(await fs.readFile(file, 'utf8'));
      if (!Array.isArray(entries)) return;
      for (const entry of entries.slice(-1000)) {
        if (Array.isArray(entry) && /^[a-f0-9]{64}$/.test(entry[0]) && validTranslation(entry[1])) shared.cache.set(entry[0], entry[1]);
      }
    } catch { /* A missing/corrupt cache never prevents translation. */ }
  })();
  await shared.loaded;
  return shared;
}
async function persistCache(cache: Map<string, string>) {
  const file = cacheFile();
  const temp = `${file}.${randomUUID()}.tmp`;
  try {
    await fs.mkdir(path.dirname(file), {recursive: true, mode: 0o700});
    await fs.writeFile(temp, JSON.stringify([...cache]), {mode: 0o600});
    await fs.rename(temp, file);
  } catch { await fs.rm(temp, {force: true}).catch(() => {}); }
}
export async function readCachedTranslations(texts: string[], source: Locale, target: Locale): Promise<(string | null)[]> {
  const shared = await sharedState();
  return texts.map(text => source === target || !/\p{L}/u.test(text) ? text : shared.cache.get(translationRevision(source, [target, text])) ?? null);
}
export class TranslationBusy extends Error {}
export async function translateText(text: string, source: Locale, target: Locale): Promise<string> {
  if (source === target || !/\p{L}/u.test(text)) return text;
  const shared = await sharedState();
  const key = translationRevision(source, [target, text]);
  const cached = shared.cache.get(key);
  if (cached) return cached;
  const pending = shared.pending.get(key);
  if (pending) return pending;
  // One inference at a time; public readers cannot fill an unbounded local-engine queue.
  if (shared.busy || Date.now() < shared.cooldown) throw new TranslationBusy('Translation is busy');
  shared.busy = true;
  const task = (async () => {
    try {
      const response = await fetch('http://127.0.0.1:8000/translate', {
        method: 'POST', headers: {'Content-Type': 'application/json'},
        body: JSON.stringify({text, source_lang: source, target_lang: target}),
        signal: AbortSignal.timeout(60000), cache: 'no-store', redirect: 'error',
      });
      if (!response.ok) throw new Error('Local translation unavailable');
      const result = await response.json();
      if (!validTranslation(result.translation)) throw new Error('Empty translation');
      const translated = result.translation.trim();
      shared.cache.set(key, translated);
      if (shared.cache.size > 1000) shared.cache.delete(shared.cache.keys().next().value!);
      await persistCache(shared.cache);
      return translated;
    } catch {
      shared.cooldown = Date.now() + 30000;
      throw new Error('Local translation unavailable');
    } finally { shared.busy = false; shared.pending.delete(key); }
  })();
  shared.pending.set(key, task);
  return task;
}
