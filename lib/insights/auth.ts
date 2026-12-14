import { promises as fs } from 'node:fs';
import path from 'node:path';
import { createHash, randomBytes, scryptSync, timingSafeEqual } from 'node:crypto';
import { dataDirectory, readDatabase, transaction } from './store';
import { InputError } from './validation';
export const cookieName = 'insights_admin';
export const sessionSeconds = 60 * 60 * 8;
type AuthConfig = { salt: string; hash: string };
async function config(): Promise<AuthConfig | null> {
  try { return JSON.parse(await fs.readFile(path.join(dataDirectory(), 'auth.json'), 'utf8')); }
  catch (error) { if ((error as NodeJS.ErrnoException).code === 'ENOENT') return null; throw error; }
}
export async function configured() { return Boolean(await config()); }
const hashToken = (value: string) => createHash('sha256').update(value).digest('hex');
function token(request: Request) { return request.headers.get('cookie')?.split(';').map(v => v.trim()).find(v => v.startsWith(`${cookieName}=`))?.slice(cookieName.length + 1) || ''; }
export async function authenticated(request: Request) {
  const value = token(request);
  if (!/^[a-f0-9]{64}$/.test(value)) return false;
  return (await readDatabase()).sessions.some(s => s.expires > Date.now() && s.hash === hashToken(value));
}
export function checkOrigin(request: Request) {
  const origin = request.headers.get('origin');
  const expected = process.env.INSIGHTS_ADMIN_ORIGIN || new URL(request.url).origin;
  if (!origin || origin !== expected || request.headers.get('sec-fetch-site') === 'cross-site') throw new InputError('동일한 홈페이지에서 요청해 주세요.', 403);
}
export async function requireAdmin(request: Request, mutation = false) {
  if (mutation) checkOrigin(request);
  if (!await authenticated(request)) throw new InputError('관리자 로그인이 필요합니다.', 401);
}
export async function login(request: Request, password: unknown) {
  checkOrigin(request);
  const auth = await config();
  if (!auth) throw new InputError('관리자 설정이 필요합니다. 서버에서 scripts/insights-setup.mjs를 실행하세요.', 503);
  if (typeof password !== 'string' || password.length > 256) throw new InputError('비밀번호를 확인해 주세요.', 401);
  await transaction(db => { db.attempts = db.attempts.filter(a => a.at > Date.now() - 15 * 60 * 1000); if (db.attempts.length >= 10) throw new InputError('로그인 시도가 많습니다. 15분 후 다시 시도하세요.', 429); db.attempts.push({ at: Date.now() }); });
  const supplied = scryptSync(password, auth.salt, 64);
  const expected = Buffer.from(auth.hash, 'hex');
  if (supplied.length !== expected.length || !timingSafeEqual(supplied, expected)) throw new InputError('비밀번호를 확인해 주세요.', 401);
  const value = randomBytes(32).toString('hex');
  await transaction(db => { db.sessions = db.sessions.filter(s => s.expires > Date.now()); db.sessions.push({ hash: hashToken(value), expires: Date.now() + sessionSeconds * 1000 }); db.sessions = db.sessions.slice(-20); });
  return value;
}
export async function logout(request: Request) { checkOrigin(request); await transaction(db => { db.sessions = db.sessions.filter(s => s.hash !== hashToken(token(request))); }); }
export function sessionCookie(value: string) {
  return `${cookieName}=${value}; Path=/; HttpOnly; SameSite=Strict; Max-Age=${value ? sessionSeconds : 0}${process.env.NODE_ENV === 'production' ? '; Secure' : ''}`;
}
