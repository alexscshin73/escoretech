import { limitedBytes } from '@/lib/insights/http';
import { InputError } from '@/lib/insights/validation';
import { parseInquiry, sendInquiry } from '@/lib/contact/send';

export const runtime = 'nodejs';
const attempts: number[] = [];
const recentSenders = new Map<string, number>();
const WINDOW = 10 * 60 * 1000;
const reply = (status: number, error?: string) => Response.json(error ? { error } : { sent: true }, { status, headers: { 'Cache-Control': 'no-store' } });

export async function POST(request: Request) {
  const origins = new Set([new URL(request.url).origin]);
  if (process.env.NEXT_PUBLIC_SITE_URL) origins.add(new URL(process.env.NEXT_PUBLIC_SITE_URL).origin);
  if (!origins.has(request.headers.get('origin') || '') || request.headers.get('sec-fetch-site') === 'cross-site') return reply(403, 'forbidden');
  if (!request.headers.get('content-type')?.startsWith('application/json')) return reply(415, 'invalid');
  let inquiry;
  try { inquiry = parseInquiry(JSON.parse(new TextDecoder().decode(await limitedBytes(request, 24000)))); }
  catch (error) { return reply(error instanceof InputError ? error.status : 400, 'invalid'); }
  if (!inquiry) return reply(400, 'invalid');
  const now = Date.now();
  while (attempts.length && attempts[0] <= now - WINDOW) attempts.shift();
  for (const [email, time] of recentSenders) if (time <= now - WINDOW) recentSenders.delete(email);
  const sender = inquiry.email.toLowerCase();
  if (attempts.length >= 20 || now - (recentSenders.get(sender) || 0) < 60000) return reply(429, 'rate_limited');
  attempts.push(now);
  recentSenders.set(sender, now);
  try { const result = await sendInquiry(inquiry); return Response.json(result, { headers: { 'Cache-Control': 'no-store' } }); }
  catch { return reply(503, 'mail_unavailable'); }
}
