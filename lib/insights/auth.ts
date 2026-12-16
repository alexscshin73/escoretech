import { promises as fs } from 'node:fs';
import path from 'node:path';
import { createHash, randomBytes, randomUUID, scryptSync, timingSafeEqual } from 'node:crypto';
import { dataDirectory, readDatabase, transaction } from './store';
import { InputError } from './validation';
export const cookieName = 'insights_admin';
export const sessionSeconds = 60 * 60 * 8;
export type Credential = { salt: string; hash: string };
export type AuthConfig = Credential & {
  sessionVersion?: string;
  resetCredential?: Credential;
  recovery?: { hash: string; expires: number };
};
export async function readAuthConfig(): Promise<AuthConfig | null> {
  try { return JSON.parse(await fs.readFile(path.join(dataDirectory(), 'auth.json'), 'utf8')); }
  catch (error) { if ((error as NodeJS.ErrnoException).code === 'ENOENT') return null; throw error; }
}
// Call inside the shared storage transaction so login and recovery cannot race.
export async function writeAuthConfig(auth: AuthConfig) {
  const temporary = path.join(dataDirectory(), `auth-${randomUUID()}.tmp`);
  try {
    await fs.writeFile(temporary, JSON.stringify(auth), { mode: 0o600, flag: 'wx' });
    await fs.rename(temporary, path.join(dataDirectory(), 'auth.json'));
  } finally { await fs.rm(temporary, { force: true }); }
}
export async function configured() { return Boolean(await readAuthConfig()); }
export const hashToken = (value: string) => createHash('sha256').update(value).digest('hex');
export const credentialVersion = (auth: AuthConfig) => auth.sessionVersion || hashToken(`${auth.salt}:${auth.hash}`);
function token(request: Request) { return request.headers.get('cookie')?.split(';').map(v => v.trim()).find(v => v.startsWith(`${cookieName}=`))?.slice(cookieName.length + 1) || ''; }
export async function authenticated(request: Request) {
  const value = token(request);
  if (!/^[a-f0-9]{64}$/.test(value)) return false;
  const db = await readDatabase();
  const auth = await readAuthConfig();
  if (!auth) return false;
  return db.sessions.some(s => s.expires > Date.now() && s.hash === hashToken(value) && s.version === credentialVersion(auth));
}
export function checkOrigin(request: Request) {
  const origin = request.headers.get('origin');
  const allowed = new Set<string>();
  for (const source of [process.env.INSIGHTS_ADMIN_ORIGIN, process.env.NEXT_PUBLIC_SITE_URL]) {
    if (!source) continue;
    try {
      const url = new URL(source);
      if (!['http:', 'https:'].includes(url.protocol) || url.username || url.password) continue;
      allowed.add(url.origin);
      // Both public hostnames are served by this deployment; never trust forwarded Host headers.
      if (url.hostname === 'escoretech.com.mx' || url.hostname === 'www.escoretech.com.mx') {
        url.hostname = url.hostname.startsWith('www.') ? 'escoretech.com.mx' : 'www.escoretech.com.mx';
        allowed.add(url.origin);
      }
    } catch { /* Invalid configured origins grant no access. */ }
  }
  if (!process.env.INSIGHTS_ADMIN_ORIGIN && !process.env.NEXT_PUBLIC_SITE_URL) allowed.add(new URL(request.url).origin);
  if (!origin || !allowed.has(origin) || request.headers.get('sec-fetch-site') === 'cross-site') throw new InputError('동일한 홈페이지에서 요청해 주세요.', 403);
}
export async function requireAdmin(request: Request, mutation = false) {
  if (mutation) checkOrigin(request);
  if (!await authenticated(request)) throw new InputError('관리자 로그인이 필요합니다.', 401);
}
export async function login(request: Request, password: unknown) {
  checkOrigin(request);
  if (typeof password !== 'string' || password.length > 256) throw new InputError('비밀번호를 확인해 주세요.', 401);
  const value = await transaction(async db => {
    const auth = await readAuthConfig();
    if (!auth) throw new InputError('관리자 설정이 필요합니다. 서버에서 scripts/insights-setup.mjs를 실행하세요.', 503);
    db.attempts = db.attempts.filter(a => a.at > Date.now() - 15 * 60 * 1000);
    if (db.attempts.length >= 10) throw new InputError('로그인 시도가 많습니다. 15분 후 다시 시도하세요.', 429);
    db.attempts.push({ at: Date.now() });
    const supplied = scryptSync(password, auth.salt, 64);
    const expected = Buffer.from(auth.hash, 'hex');
    // Return failure so the failed attempt is committed before an error is raised.
    if (supplied.length !== expected.length || !timingSafeEqual(supplied, expected)) return null;
    const value = randomBytes(32).toString('hex');
    db.sessions = db.sessions.filter(s => s.expires > Date.now() && s.version === credentialVersion(auth));
    db.sessions.push({ hash: hashToken(value), expires: Date.now() + sessionSeconds * 1000, version: credentialVersion(auth) });
    db.sessions = db.sessions.slice(-20);
    return value;
  });
  if (!value) throw new InputError('비밀번호를 확인해 주세요.', 401);
  return value;
}
export async function logout(request: Request) { checkOrigin(request); await transaction(db => { db.sessions = db.sessions.filter(s => s.hash !== hashToken(token(request))); }); }
export function sessionCookie(value: string) {
  return `${cookieName}=${value}; Path=/; HttpOnly; SameSite=Strict; Max-Age=${value ? sessionSeconds : 0}${process.env.NODE_ENV === 'production' ? '; Secure' : ''}`;
}
