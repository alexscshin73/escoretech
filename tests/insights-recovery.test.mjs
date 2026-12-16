import { test, beforeEach, afterEach } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs/promises';
import path from 'node:path';
import os from 'node:os';
import { createRequire } from 'node:module';
import { randomBytes, scryptSync } from 'node:crypto';
const require = createRequire(import.meta.url);
const auth = require(path.join(process.env.INSIGHTS_TEST_BUILD, 'auth.js'));
const recovery = require(path.join(process.env.INSIGHTS_TEST_BUILD, 'recovery.js'));
const store = require(path.join(process.env.INSIGHTS_TEST_BUILD, 'store.js'));
let dir, original, target;
const credential = password => { const salt = randomBytes(24).toString('hex'); return { salt, hash: scryptSync(password, salt, 64).toString('hex') }; };
const request = (origin = 'https://escoretech.com.mx', extra = {}) => new Request('http://127.0.0.1:3100/api/insights/admin/recovery', { method: 'POST', headers: { origin, ...extra } });
const capture = messages => async (_url, options) => { const payload = JSON.parse(options.body); messages.push(payload); return Response.json({ sent: true, to: payload.to }); };
const getToken = message => new URL(message.body.match(/https:\/\/\S+/)[0]).hash.slice('#token='.length);
async function nextRequestWindow() { await store.transaction(db => { db.recoveryAttempts = (db.recoveryAttempts || []).map(at => at - 61000); }); }
beforeEach(async () => {
  dir = await fs.mkdtemp(path.join(os.tmpdir(), 'insights-recovery-'));
  process.env.INSIGHTS_DATA_DIR = dir;
  process.env.INSIGHTS_ADMIN_ORIGIN = 'https://escoretech.com.mx';
  process.env.NEXT_PUBLIC_SITE_URL = 'https://escoretech.com.mx';
  process.env.CONTACT_MAIL_API_URL = 'https://mail.example.test';
  process.env.CONTACT_MAIL_API_KEY = 'test-only-key';
  original = randomBytes(24).toString('hex'); target = randomBytes(24).toString('hex');
  await fs.writeFile(path.join(dir, 'auth.json'), JSON.stringify({ ...credential(original), resetCredential: credential(target), extraSetting: 'preserved' }), { mode: 0o600 });
});
afterEach(async () => { await fs.rm(dir, { recursive: true, force: true }); });

test('canonical and www accepted; forged host, cross-site, missing origin fail closed', () => {
  auth.checkOrigin(request()); auth.checkOrigin(request('https://www.escoretech.com.mx'));
  for (const value of ['https://evil.test', 'https://escoretech.com.mx.evil.test', 'http://escoretech.com.mx', 'null']) {
    assert.throws(() => auth.checkOrigin(request(value, { 'x-forwarded-host': 'escoretech.com.mx' })), e => e.status === 403);
  }
  assert.throws(() => auth.checkOrigin(request('https://escoretech.com.mx', { 'sec-fetch-site': 'cross-site' })), e => e.status === 403);
  assert.throws(() => auth.checkOrigin(new Request('https://escoretech.com.mx/admin/')), e => e.status === 403);
});

test('email contains fixed recipient, fragment-only token, no password; confirmation alone changes credentials', async () => {
  const messages = [];
  const before = await fs.readFile(path.join(dir, 'auth.json'), 'utf8');
  assert.deepEqual(await recovery.requestRecovery(request(), capture(messages)), { requested: true });
  assert.equal(messages.length, 1);
  assert.equal(messages[0].to, 'alex.shin@escoretech.com.mx');
  assert(!messages[0].body.includes(original)); assert(!messages[0].body.includes(target));
  const link = new URL(messages[0].body.match(/https:\/\/\S+/)[0]);
  assert.equal(link.pathname, '/admin/reset/'); assert.equal(link.search, '');
  const token = getToken(messages[0]); assert.match(token, /^[a-f0-9]{64}$/);
  const stored = await auth.readAuthConfig();
  assert.equal(stored.hash, JSON.parse(before).hash);
  assert.equal(stored.recovery.hash, auth.hashToken(token)); assert.notEqual(stored.recovery.hash, token);
  const session = await auth.login(request('https://www.escoretech.com.mx'), original);
  const logged = request('https://escoretech.com.mx', { cookie: `${auth.cookieName}=${session}` });
  assert.equal(await auth.authenticated(logged), true);
  // Read-only state checks cannot consume the token or alter the password.
  await auth.configured(); await auth.authenticated(logged);
  assert.equal((await auth.readAuthConfig()).recovery.hash, stored.recovery.hash);
  assert.deepEqual(await recovery.confirmRecovery(request(), token), { reset: true });
  assert.equal(await auth.authenticated(logged), false);
  assert.equal((await auth.readAuthConfig()).extraSetting, 'preserved');
  assert.equal((await fs.stat(path.join(dir, 'auth.json'))).mode & 0o777, 0o600);
  await assert.rejects(auth.login(request(), original), e => e.status === 401);
  assert(await auth.login(request(), target));
  await assert.rejects(recovery.confirmRecovery(request(), token), e => e.status === 400);
});

test('expired, malformed and wrong token cannot reset; CSRF rejected before token check', async () => {
  const messages = []; await recovery.requestRecovery(request(), capture(messages));
  const token = getToken(messages[0]);
  for (const value of [null, '', 'x'.repeat(64), randomBytes(32).toString('hex')]) await assert.rejects(recovery.confirmRecovery(request(), value), e => e.status === 400);
  await assert.rejects(recovery.confirmRecovery(request('https://evil.test'), token), e => e.status === 403);
  await store.transaction(async () => { const config = await auth.readAuthConfig(); config.recovery.expires = Date.now() - 1; await auth.writeAuthConfig(config); });
  await assert.rejects(recovery.confirmRecovery(request(), token), e => e.status === 400);
  assert(await auth.login(request(), original));
});

test('request limits survive disk persistence; failed mail invalidates token without changing password', async () => {
  const messages = [];
  await recovery.requestRecovery(request(), capture(messages));
  await assert.rejects(recovery.requestRecovery(request(), capture(messages)), e => e.status === 429);
  await nextRequestWindow();
  await assert.rejects(recovery.requestRecovery(request(), async (_url, options) => { messages.push(JSON.parse(options.body)); throw new Error('private transport failure'); }), e => e.status === 503 && !e.message.includes('private'));
  assert.equal((await auth.readAuthConfig()).recovery, undefined);
  await assert.rejects(recovery.confirmRecovery(request(), getToken(messages[1])), e => e.status === 400);
  await nextRequestWindow(); await recovery.requestRecovery(request(), capture(messages));
  await nextRequestWindow(); await assert.rejects(recovery.requestRecovery(request(), capture(messages)), e => e.status === 429);
  assert(await auth.login(request(), original));
});

test('concurrent confirmations consume token once and cannot preserve old sessions', async () => {
  const messages = []; await recovery.requestRecovery(request(), capture(messages));
  const token = getToken(messages[0]);
  const oldSession = await auth.login(request(), original);
  const results = await Promise.allSettled([recovery.confirmRecovery(request(), token), recovery.confirmRecovery(request(), token), auth.login(request(), original)]);
  assert.equal(results[0].status, 'fulfilled'); assert.equal(results[1].status, 'rejected'); assert.equal(results[2].status, 'rejected');
  assert.equal(await auth.authenticated(request(undefined, { cookie: `${auth.cookieName}=${oldSession}` })), false);
});

test('repeated reset to same configured password rotates session version; interrupted DB cleanup fails closed', async () => {
  const messages = []; await recovery.requestRecovery(request(), capture(messages));
  await recovery.confirmRecovery(request(), getToken(messages[0]));
  const session = await auth.login(request(), target);
  const oldDb = await store.readDatabase();
  const previousVersion = (await auth.readAuthConfig()).sessionVersion;
  await nextRequestWindow(); await recovery.requestRecovery(request(), capture(messages));
  const token = getToken(messages[1]);
  await recovery.confirmRecovery(request(), token);
  assert.notEqual((await auth.readAuthConfig()).sessionVersion, previousVersion);
  // Simulate pre-reset content.json surviving after auth.json atomic replacement.
  await fs.writeFile(path.join(dir, 'content.json'), JSON.stringify(oldDb));
  assert.equal(await auth.authenticated(request(undefined, { cookie: `${auth.cookieName}=${session}` })), false);
  await assert.rejects(recovery.confirmRecovery(request(), token), e => e.status === 400);
});

test('pending mail and concurrent confirmation remain one-use; newer request invalidates prior link', async () => {
  const messages = []; await recovery.requestRecovery(request(), capture(messages));
  const oldToken = getToken(messages[0]); await nextRequestWindow();
  let release, sent;
  const delivered = new Promise(resolve => { sent = resolve; });
  const waiting = new Promise(resolve => { release = resolve; });
  const inFlight = recovery.requestRecovery(request(), async (_url, options) => {
    const payload = JSON.parse(options.body); messages.push(payload); sent(); await waiting;
    return Response.json({ sent: true, to: payload.to });
  });
  await delivered;
  await assert.rejects(recovery.confirmRecovery(request(), oldToken), e => e.status === 400);
  const newToken = getToken(messages[1]); await recovery.confirmRecovery(request(), newToken);
  release(); await inFlight;
  await assert.rejects(recovery.confirmRecovery(request(), newToken), e => e.status === 400);
  assert(await auth.login(request(), target));
});

test('missing reset credential or mail config fails without issuing a token', async () => {
  delete process.env.CONTACT_MAIL_API_KEY;
  await assert.rejects(recovery.requestRecovery(request()), e => e.status === 503);
  process.env.CONTACT_MAIL_API_KEY = 'test-only-key';
  const config = await auth.readAuthConfig(); delete config.resetCredential; await fs.writeFile(path.join(dir, 'auth.json'), JSON.stringify(config));
  await assert.rejects(recovery.requestRecovery(request()), e => e.status === 503);
  assert.equal((await auth.readAuthConfig()).recovery, undefined);
});

test('operator helper takes stdin, preserves content/settings, revokes sessions and never logs password', async () => {
  const { spawnSync } = await import('node:child_process');
  const session = await auth.login(request(), original);
  await recovery.requestRecovery(request(), capture([]));
  const originalDb = await store.readDatabase();
  await fs.writeFile(path.join(dir, 'admin-password.txt'), original, { mode: 0o600 });
  const result = spawnSync(process.execPath, ['scripts/insights-reset-password.mjs'], { env: process.env, input: target + '\n', encoding: 'utf8' });
  assert.equal(result.status, 0, result.stderr);
  assert(!result.stdout.includes(target)); assert(!result.stderr.includes(target));
  const config = await auth.readAuthConfig();
  assert.equal(config.extraSetting, 'preserved'); assert.equal(config.recovery, undefined);
  assert.equal(config.hash, config.resetCredential.hash);
  const updatedDb = await store.readDatabase();
  assert.deepEqual(updatedDb.posts, originalDb.posts); assert.deepEqual(updatedDb.media, originalDb.media);
  assert.deepEqual(updatedDb.sessions, []); assert.deepEqual(updatedDb.attempts, []);
  await assert.rejects(fs.stat(path.join(dir, 'admin-password.txt')), e => e.code === 'ENOENT');
  assert.equal(await auth.authenticated(request(undefined, { cookie: `${auth.cookieName}=${session}` })), false);
  assert(await auth.login(request(), target));
  await fs.mkdir(path.join(dir, '.write-lock'));
  const busy = spawnSync(process.execPath, ['scripts/insights-reset-password.mjs'], { env: process.env, input: target, encoding: 'utf8' });
  assert.equal(busy.status, 1); assert((await fs.stat(path.join(dir, '.write-lock'))).isDirectory());
  await fs.rm(path.join(dir, '.write-lock'), { recursive: true });
  const invalid = spawnSync(process.execPath, ['scripts/insights-reset-password.mjs'], { env: process.env, input: 'short', encoding: 'utf8' });
  assert.equal(invalid.status, 1);
});
