import { randomBytes, timingSafeEqual } from 'node:crypto';
import { checkOrigin, hashToken, readAuthConfig, writeAuthConfig, type Credential } from './auth';
import { transaction } from './store';
import { InputError } from './validation';

const recipient = 'alex.shin@escoretech.com.mx';
const expiryMilliseconds = 30 * 60 * 1000;
const validCredential = (value: Credential | undefined): value is Credential => Boolean(value && /^[a-f0-9]{32,128}$/.test(value.salt) && /^[a-f0-9]{128}$/.test(value.hash));

function recoveryUrl(token: string) {
  const site = process.env.NEXT_PUBLIC_SITE_URL;
  if (!site) throw new InputError('비밀번호 초기화 메일 설정을 확인해 주세요.', 503);
  const url = new URL('/admin/reset/', site);
  if (url.protocol !== 'https:' || url.username || url.password) throw new InputError('비밀번호 초기화 메일 설정을 확인해 주세요.', 503);
  url.hash = `token=${token}`;
  return url.href;
}

export async function requestRecovery(request: Request, transport: typeof fetch = fetch) {
  checkOrigin(request);
  const mailBase = process.env.CONTACT_MAIL_API_URL;
  const mailKey = process.env.CONTACT_MAIL_API_KEY;
  if (!mailBase || !mailKey) throw new InputError('비밀번호 초기화 메일 설정을 확인해 주세요.', 503);
  const token = randomBytes(32).toString('hex');
  const url = recoveryUrl(token);
  const digest = hashToken(token);
  await transaction(async db => {
    const auth = await readAuthConfig();
    if (!auth || !validCredential(auth.resetCredential)) throw new InputError('비밀번호 초기화 설정을 확인해 주세요.', 503);
    const now = Date.now();
    const attempts = (db.recoveryAttempts || []).filter(at => at > now - 60 * 60 * 1000);
    if (attempts.length >= 3 || attempts.some(at => at > now - 60 * 1000)) throw new InputError('초기화 요청이 많습니다. 잠시 후 다시 시도하세요.', 429);
    db.recoveryAttempts = [...attempts, now];
    await writeAuthConfig({ ...auth, recovery: { hash: digest, expires: now + expiryMilliseconds } });
  });
  try {
    const response = await transport(new URL('/api/v1/notifications', mailBase), {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'X-API-Key': mailKey },
      body: JSON.stringify({
        to: recipient,
        subject: '[S.CoreTech] 관리자 비밀번호 초기화 승인 요청',
        body: `관리자 비밀번호 초기화가 요청되었습니다.\n\n본인이 승인하려는 요청이라면 아래 링크를 열고 초기화 버튼을 눌러주세요. 링크를 여는 것만으로 비밀번호가 변경되지는 않습니다.\n\n${url}\n\n이 링크는 30분 동안 한 번만 사용할 수 있습니다. 승인하면 사전에 지정한 초기화 비밀번호로 변경되고 기존 로그인은 해제됩니다. 요청하지 않았다면 이 메일을 무시하세요.`,
      }),
      signal: AbortSignal.timeout(30000), redirect: 'error', cache: 'no-store',
    });
    if (!response.ok) throw new Error('mail_failed');
    const result = await response.json();
    if (result.sent !== true || result.to !== recipient) throw new Error('mail_failed');
  } catch {
    await transaction(async () => {
      const auth = await readAuthConfig();
      if (auth?.recovery?.hash === digest) {
        delete auth.recovery;
        await writeAuthConfig(auth);
      }
    });
    throw new InputError('초기화 메일을 보내지 못했습니다. 잠시 후 다시 시도하세요.', 503);
  }
  return { requested: true };
}

export async function confirmRecovery(request: Request, token: unknown) {
  checkOrigin(request);
  if (typeof token !== 'string' || !/^[a-f0-9]{64}$/.test(token)) throw new InputError('초기화 링크가 만료되었거나 유효하지 않습니다.', 400);
  const digest = hashToken(token);
  await transaction(async db => {
    const auth = await readAuthConfig();
    if (!auth || !validCredential(auth.resetCredential) || !auth.recovery || auth.recovery.expires <= Date.now() || auth.recovery.hash.length !== digest.length || !timingSafeEqual(Buffer.from(auth.recovery.hash), Buffer.from(digest))) {
      throw new InputError('초기화 링크가 만료되었거나 유효하지 않습니다.', 400);
    }
    const next = { ...auth, ...auth.resetCredential, sessionVersion: randomBytes(32).toString('hex') };
    delete next.recovery;
    // Consume the link and rotate the version in one atomic file replacement. Even
    // if the following database write fails, old sessions and link replays fail closed.
    await writeAuthConfig(next);
    db.sessions = [];
    db.attempts = [];
  });
  return { reset: true };
}
