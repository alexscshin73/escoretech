import { InputError } from './validation';
export function json(value: unknown, status = 200, headers: Record<string, string> = {}) { return Response.json(value, { status, headers: { 'Cache-Control': 'no-store', 'X-Content-Type-Options': 'nosniff', ...headers } }); }
export function failure(error: unknown) { if (error instanceof InputError) return json({ error: error.message }, error.status); console.error('Insights request failed:', error instanceof Error ? error.message : 'unknown'); return json({ error: '요청을 처리하지 못했습니다. 잠시 후 다시 시도하세요.' }, 500); }
export async function limitedBytes(request: Request, max: number): Promise<Uint8Array> {
  if (Number(request.headers.get('content-length') || 0) > max) throw new InputError('파일 또는 요청 크기가 너무 큽니다.', 413);
  const reader = request.body?.getReader();
  if (!reader) return new Uint8Array();
  const chunks: Uint8Array[] = []; let length = 0;
  while (true) { const { value, done } = await reader.read(); if (done) break; length += value.length; if (length > max) { await reader.cancel(); throw new InputError('파일 또는 요청 크기가 너무 큽니다.', 413); } chunks.push(value); }
  const result = new Uint8Array(length); let offset = 0;
  for (const chunk of chunks) { result.set(chunk, offset); offset += chunk.length; }
  return result;
}
export async function readJson(request: Request) {
  if (!request.headers.get('content-type')?.startsWith('application/json')) throw new InputError('JSON 형식이 필요합니다.', 415);
  try { return JSON.parse(new TextDecoder().decode(await limitedBytes(request, 1024 * 1024))); }
  catch (error) { if (error instanceof InputError) throw error; throw new InputError('잘못된 JSON 요청입니다.'); }
}
