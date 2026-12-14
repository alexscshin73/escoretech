import { requireAdmin } from '@/lib/insights/auth';
import { failure, json, limitedBytes } from '@/lib/insights/http';
import { saveUpload, uploadLimit } from '@/lib/insights/uploads';
import { InputError } from '@/lib/insights/validation';
export const runtime = 'nodejs';
export async function POST(request: Request) {
  try {
    await requireAdmin(request, true);
    const contentType = request.headers.get('content-type') || '';
    if (!contentType.startsWith('multipart/form-data;')) throw new InputError('파일 업로드 형식이 올바르지 않습니다.', 415);
    const bytes = await limitedBytes(request, uploadLimit + 65536);
    let form: FormData;
    try { form = await new Response(bytes as BodyInit, { headers: { 'Content-Type': contentType } }).formData(); } catch { throw new InputError('파일 업로드 형식이 올바르지 않습니다.'); }
    const file = form.get('file');
    if (!(file instanceof File)) throw new InputError('파일을 선택해 주세요.');
    return json({ media: await saveUpload(new Uint8Array(await file.arrayBuffer()), file.name) }, 201);
  } catch (error) { return failure(error); }
}
