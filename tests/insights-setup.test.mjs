import { test } from 'node:test';
import assert from 'node:assert/strict';
import { mkdtempSync, rmSync, statSync, readFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import path from 'node:path';
import { execFileSync } from 'node:child_process';
const setup=path.resolve('scripts/insights-setup.mjs');
const check=path.resolve('scripts/operations/check-data.cjs');
test('fresh checkout setup creates uploads without optional brochure and preserves existing data on rerun',()=>{
 const root=mkdtempSync(path.join(tmpdir(),'insights-setup-'));
 const data=path.join(root,'data');const env={...process.env,INSIGHTS_DATA_DIR:data};
 try {
  execFileSync(process.execPath,[setup],{cwd:root,env,stdio:'pipe'});
  assert.ok(statSync(path.join(data,'uploads')).isDirectory());
  execFileSync(process.execPath,[check],{cwd:root,env,stdio:'pipe'});
  const auth=readFileSync(path.join(data,'auth.json'));const posts=readFileSync(path.join(data,'content.json'));
  execFileSync(process.execPath,[setup],{cwd:root,env,stdio:'pipe'});
  assert.deepEqual(readFileSync(path.join(data,'auth.json')),auth);
  assert.deepEqual(readFileSync(path.join(data,'content.json')),posts);
 }finally{rmSync(root,{recursive:true,force:true});}
});
