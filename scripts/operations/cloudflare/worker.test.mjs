import { test } from 'node:test';
import assert from 'node:assert/strict';
import worker, { serve } from './worker.mjs';
const request = (path = '/', method = 'GET') => new Request('https://escoretech.com.mx' + path, { method });
test('normal responses and redirects use the public host', async () => {
  const r = await serve(request(), async () => new Response(null, {status:302,headers:{Location:'https://origin.escoretech.com.mx/about'}}));
  assert.equal(r.headers.get('Location'),'https://escoretech.com.mx/about');
  assert.equal(r.headers.get('X-Escoretech-Source'),'local');
});
test('failed reads use backup without forwarding cookies', async () => {
  let calls=0;
  const r=await serve(request(), async req => { if (++calls===1) throw Error('offline'); assert.equal(req.headers.get('cookie'),null); return new Response('backup'); });
  assert.equal(await r.text(),'backup'); assert.equal(r.headers.get('Cache-Control'),'no-store');
});
test('writes and admin/API reads never fall back', async () => {
  for (const req of [request('/api/contact','POST'),request('/api/insights'),request('/admin')]) {
    let calls=0; const r=await serve(req,async()=>{calls++;return new Response('bad',{status:502});});
    assert.equal(r.status,503);assert.equal(calls,1);
  }
});
test('ordinary not found is preserved',async()=>{const r=await serve(request(),async()=>new Response('missing',{status:404}));assert.equal(r.status,404);});

test('runtime environment is not treated as a fetch function', async () => {
  const original = globalThis.fetch;
  globalThis.fetch = async () => new Response('primary');
  try {
    const response = await worker.fetch(request(), {}, {});
    assert.equal(await response.text(), 'primary');
    assert.equal(response.headers.get('X-Escoretech-Source'), 'local');
  } finally { globalThis.fetch = original; }
});

 test('only contact POST has a translation-aware upstream deadline', async () => {
  const original = AbortSignal.timeout;
  const deadlines = [];
  AbortSignal.timeout = ms => { deadlines.push(ms); return original(ms); };
  try {
    for (const req of [request('/api/contact/','POST'), request('/api/contact','POST'), request('/api/contact/'), request('/api/other','POST'), request('/')]) {
      await serve(req, async()=> new Response('ok'));
    }
    assert.deepEqual(deadlines,[90000,90000,15000,15000,15000]);
  } finally { AbortSignal.timeout = original; }
});
