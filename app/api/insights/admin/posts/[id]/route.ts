import { requireAdmin } from '@/lib/insights/auth';
import { failure, json, readJson } from '@/lib/insights/http';
import { transaction } from '@/lib/insights/store';
import { InputError, validatePost } from '@/lib/insights/validation';
export const runtime = 'nodejs';
type Context = { params: Promise<{ id: string }> };
export async function PUT(request: Request, context: Context) { try { await requireAdmin(request, true); const { id } = await context.params; const input = await readJson(request); const post = await transaction(db => { const index = db.posts.findIndex(p => p.id === id); if (index < 0) throw new InputError('게시물을 찾을 수 없습니다.', 404); const p = validatePost(input, db, id); db.posts[index] = p; return p; }); return json({ post }); } catch (error) { return failure(error); } }
export async function DELETE(request: Request, context: Context) { try { await requireAdmin(request, true); const { id } = await context.params; await transaction(db => { const index = db.posts.findIndex(p => p.id === id); if (index < 0) throw new InputError('게시물을 찾을 수 없습니다.', 404); db.posts.splice(index, 1); }); return json({ deleted: true }); } catch (error) { return failure(error); } }
