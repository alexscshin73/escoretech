#!/usr/bin/env node
// Stop the service and back up private authentication data before running.
// Supply the password through stdin, never a command-line argument.
import { promises as fs } from 'node:fs';
import path from 'node:path';
import { randomBytes, randomUUID, scryptSync } from 'node:crypto';

async function main() {
  if (process.stdin.isTTY || process.argv.length > 2) throw new Error('Provide the password through protected stdin, without arguments.');
  let input = '';
  for await (const chunk of process.stdin) {
    input += chunk.toString('utf8');
    if (Buffer.byteLength(input, 'utf8') > 1024) throw new Error('Password input is too long.');
  }
  const password = input.replace(/\r?\n$/, '');
  if (password.length < 8 || password.length > 256 || /[\r\n\0]/.test(password)) throw new Error('Provide one password of 8–256 characters.');
  const configuredDirectory = process.env.INSIGHTS_DATA_DIR;
  if (configuredDirectory && !path.isAbsolute(configuredDirectory)) throw new Error('INSIGHTS_DATA_DIR must be an absolute path.');
  const dir = configuredDirectory || path.resolve('.data/insights');
  const lock = path.join(dir, '.write-lock');
  await fs.mkdir(lock);
  try {
    await fs.writeFile(path.join(lock, 'pid'), String(process.pid), { mode: 0o600 });
    const auth = JSON.parse(await fs.readFile(path.join(dir, 'auth.json'), 'utf8'));
    const db = JSON.parse(await fs.readFile(path.join(dir, 'content.json'), 'utf8'));
    if (!Array.isArray(db.sessions) || !Array.isArray(db.attempts)) throw new Error('Invalid authentication storage.');
    const salt = randomBytes(24).toString('hex');
    const credential = { salt, hash: scryptSync(password, salt, 64).toString('hex') };
    const next = { ...auth, ...credential, resetCredential: credential, sessionVersion: randomBytes(32).toString('hex') };
    delete next.recovery;
    async function write(name, value) {
      const temporary = path.join(dir, `${name}-${randomUUID()}.tmp`);
      try {
        await fs.writeFile(temporary, JSON.stringify(value, null, 2), { mode: 0o600, flag: 'wx' });
        await fs.rename(temporary, path.join(dir, name));
      } finally { await fs.rm(temporary, { force: true }); }
    }
    // Version rotation invalidates old sessions even if the following write fails.
    await write('auth.json', next);
    await write('content.json', { ...db, sessions: [], attempts: [], recoveryAttempts: [] });
    await fs.rm(path.join(dir, 'admin-password.txt'), { force: true });
    console.log('Administrator password and recovery credential updated; existing sessions revoked.');
  } finally { await fs.rm(lock, { recursive: true, force: true }); }
}
main().catch(error => {
  console.error(error?.code === 'EEXIST' ? 'Storage is busy. Stop the service before retrying.' : 'Password update failed. Check private storage and input; no password was logged.');
  process.exitCode = 1;
});
