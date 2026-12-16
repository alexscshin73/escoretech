import { confirmRecovery, requestRecovery } from '@/lib/insights/recovery';
import { sessionCookie } from '@/lib/insights/auth';
import { failure, json, readJson } from '@/lib/insights/http';
import { InputError } from '@/lib/insights/validation';
export const runtime = 'nodejs';
export async function POST(request: Request) {
  try {
    const input = await readJson(request);
    if (input?.action === 'request') return json(await requestRecovery(request));
    if (input?.action === 'confirm') return json(await confirmRecovery(request, input.token), 200, { 'Set-Cookie': sessionCookie('') });
    throw new InputError('잘못된 초기화 요청입니다.');
  } catch (error) { return failure(error); }
}
