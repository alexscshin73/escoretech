import { createRequire } from 'node:module';
import { mkdtemp, writeFile, rm } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import path from 'node:path';
import { randomBytes, scryptSync } from 'node:crypto';
import { createServer } from 'node:http';
import { spawn } from 'node:child_process';
import assert from 'node:assert/strict';
const require = createRequire(import.meta.url);
const { firefox } = require(process.env.PLAYWRIGHT_MODULE || 'playwright');
const directory = await mkdtemp(path.join(tmpdir(), 'admin-recovery-browser-'));
const password = randomBytes(20).toString('hex');
const resetPassword = randomBytes(20).toString('hex');
const credential = value => { const salt = randomBytes(24).toString('hex'); return { salt, hash: scryptSync(value, salt, 64).toString('hex') }; };
await writeFile(path.join(directory, 'auth.json'), JSON.stringify({ ...credential(password), resetCredential: credential(resetPassword), sessionVersion: randomBytes(32).toString('hex') }), { mode: 0o600 });
const messages = [];
const mail = createServer(async (req, res) => { let body = ''; for await (const chunk of req) body += chunk; const message = JSON.parse(body); messages.push(message); res.setHeader('Content-Type', 'application/json'); res.end(JSON.stringify({ sent: true, to: message.to })); });
await new Promise(resolve => mail.listen(0, '127.0.0.1', resolve));
const base = 'http://127.0.0.1:3201';
const server = spawn(process.execPath, ['node_modules/next/dist/bin/next', 'start', '-H', '127.0.0.1', '-p', '3201'], {
  cwd: process.argv[2] || process.cwd(), stdio: 'ignore', env: { ...process.env, INSIGHTS_DATA_DIR: directory, INSIGHTS_ADMIN_ORIGIN: base, NEXT_PUBLIC_SITE_URL: 'https://escoretech.com.mx', CONTACT_MAIL_API_URL: `http://127.0.0.1:${mail.address().port}`, CONTACT_MAIL_API_KEY: 'isolated-test-key' }
});
let browser;
try {
  for (let i = 0; i < 50; i++) { try { if ((await fetch(base + '/admin/')).ok) break; } catch {} await new Promise(r => setTimeout(r, 200)); }
  browser = await firefox.launch({ headless: true, ...(process.env.FIREFOX_EXECUTABLE ? { executablePath: process.env.FIREFOX_EXECUTABLE } : {}) });
  const page = await browser.newPage();
  const errors = []; page.on('pageerror', e => errors.push(e.message));
  await page.goto(base + '/admin/');
  const input = page.locator('#admin-password');
  await input.fill(password);
  await page.getByRole('button', { name: '비밀번호 보기', exact: true }).click();
  assert.equal(await input.getAttribute('type'), 'text');
  await page.getByRole('button', { name: '비밀번호 숨기기', exact: true }).click();
  assert.equal(await input.getAttribute('type'), 'password');
  await page.getByRole('button', { name: '로그인', exact: true }).click();
  await page.getByRole('button', { name: '로그아웃', exact: true }).waitFor();
  const oldCookie = (await page.context().cookies()).find(c => c.name === 'insights_admin');
  assert(oldCookie);
  await page.context().clearCookies();
  await page.reload();
  await page.getByRole('button', { name: '비밀번호 초기화 요청', exact: true }).click();
  await page.getByRole('status').filter({ hasText: '승인 링크' }).waitFor();
  assert.equal(messages.length, 1);
  assert.equal(messages[0].to, 'alex.shin@escoretech.com.mx');
  assert(!messages[0].body.includes(resetPassword));
  const token = messages[0].body.match(/#token=([a-f0-9]{64})/)[1];
  const session = () => fetch(base + '/api/insights/admin/session/', { headers: { Cookie: `insights_admin=${oldCookie.value}` } }).then(r => r.json());
  assert.equal((await session()).authenticated, true);
  await page.goto(base + '/admin/reset/#token=' + token);
  await page.getByRole('button', { name: '비밀번호 초기화 승인', exact: true }).waitFor();
  assert.equal((await session()).authenticated, true); // opening/scanning link cannot reset
  assert(!page.url().includes(token));
  await page.getByRole('button', { name: '비밀번호 초기화 승인', exact: true }).click();
  await page.getByRole('status').filter({ hasText: '변경되었습니다' }).waitFor();
  assert.equal((await session()).authenticated, false);
  const replay = await fetch(base + '/api/insights/admin/recovery/', { method: 'POST', headers: { Origin: base, 'Content-Type': 'application/json' }, body: JSON.stringify({ action: 'confirm', token }) });
  assert.equal(replay.status, 400);
  await page.getByRole('link', { name: '관리자 로그인으로 이동' }).click();
  await page.locator('#admin-password').fill(resetPassword);
  await page.getByRole('button', { name: '로그인', exact: true }).click();
  await page.getByRole('button', { name: '로그아웃', exact: true }).waitFor();
  assert.deepEqual(errors, []);
  console.log('PASS isolated browser: visibility toggle, login, owner email, explicit approval, session revocation, replay rejection, reset-password login');
} finally {
  await browser?.close();
  server.kill('SIGTERM');
  await new Promise(resolve => { if (server.exitCode !== null) resolve(); else server.once('exit', resolve); });
  await new Promise(resolve => mail.close(resolve));
  await rm(directory, { recursive: true, force: true });
}
