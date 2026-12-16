import { mkdtempSync, rmSync } from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { execFileSync } from 'node:child_process';

// Reuse the existing Insights runner; contact tests use mocked mail delivery.
execFileSync(process.execPath, ['scripts/insights-test.mjs'], { stdio: 'inherit' });
const build = mkdtempSync(path.join(os.tmpdir(), 'contact-test-build-'));
try {
  execFileSync(process.execPath, ['node_modules/typescript/bin/tsc', 'lib/contact/send.ts', 'lib/contact/origin.ts', '--outDir', build, '--target', 'es2022', '--module', 'commonjs', '--esModuleInterop', '--skipLibCheck'], { stdio: 'inherit' });
  execFileSync(process.execPath, ['--test', 'tests/contact.test.mjs', 'tests/insights-setup.test.mjs', 'scripts/backup/snapshot.test.mjs', 'scripts/operations/cloudflare/worker.test.mjs'], {
    stdio: 'inherit', env: { ...process.env, CONTACT_TEST_BUILD: build },
  });
} finally { rmSync(build, { recursive: true, force: true }); }
