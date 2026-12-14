import { randomUUID } from 'node:crypto';
import { requireAdmin } from '@/lib/insights/auth';
import { failure, json, readJson } from '@/lib/insights/http';
import { listPosts, transaction } from '@/lib/insights/store';
import { validatePost } from '@/lib/insights/validation';
export const runtime = 'nodejs';
export async function GET(request: Request) { try { await requireAdmin(request); return json({ posts: await listPosts() }); } catch (error) { return failure(error); } }
export async function POST(request: Request) { try { await requireAdmin(request, true); const input = await readJson(request); const post = await transaction(db => { const p = validatePost(input, db, randomUUID()); db.posts.push(p); return p; }); return json({ post }, 201); } catch (error) { return failure(error); } }
