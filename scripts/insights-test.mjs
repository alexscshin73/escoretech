import { mkdtempSync, rmSync } from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { execFileSync } from 'node:child_process';
const build = mkdtempSync(path.join(os.tmpdir(), 'insights-test-build-'));
try {
  execFileSync(process.execPath, ['node_modules/typescript/bin/tsc', 'lib/insights/store.ts', 'lib/insights/translation.ts', 'lib/insights/auth.ts', 'lib/insights/recovery.ts', 'lib/insights/http.ts', 'lib/insights/uploads.ts', 'lib/insights/validation.ts', '--outDir', build, '--target', 'es2022', '--module', 'commonjs', '--esModuleInterop', '--skipLibCheck'], { stdio: 'inherit' });
  execFileSync(process.execPath, ['--test', 'tests/insights.test.mjs', 'tests/insights-translation.test.mjs', 'tests/insights-recovery.test.mjs'], { stdio: 'inherit', env: { ...process.env, INSIGHTS_TEST_BUILD: build } });
} finally { rmSync(build, { recursive: true, force: true }); }
