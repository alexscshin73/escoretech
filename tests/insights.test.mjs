import { test, before, after } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs/promises';
import path from 'node:path';
import os from 'node:os';
import { randomBytes, scryptSync } from 'node:crypto';
import { spawn } from 'node:child_process';
import { pathToFileURL } from 'node:url';
const base = process.env.INSIGHTS_TEST_BUILD;
const store = (await import(pathToFileURL(path.join(base, 'store.js')).href)).default;
const { validatePost } = (await import(pathToFileURL(path.join(base, 'validation.js')).href)).default;
const { saveUpload, detectMedia } = (await import(pathToFileURL(path.join(base, 'uploads.js')).href)).default;
const auth = (await import(pathToFileURL(path.join(base, 'auth.js')).href)).default;
const http = (await import(pathToFileURL(path.join(base, 'http.js')).href)).default;
let temp;
before(async () => { temp = await fs.mkdtemp(path.join(os.tmpdir(), 'insights-security-')); process.env.INSIGHTS_DATA_DIR = temp; });
after(async () => { await fs.rm(temp, { recursive: true, force: true }); });
const translation = () => ({ title: 'Title', summary: 'Summary', body: 'Body', images: [], attachments: [] });
const post = (slug, extra = {}) => ({ id: slug, slug, category: 'product-info', status: 'published', pinned: false, publishedAt: '2026-01-01', translations: { ko: translation() }, ...extra });
test('seeds only drafts; shows all languages, filters future dates and private posts, orders newest entries first', async () => {
  assert.equal((await store.listPosts()).length, 4);
  assert.equal((await store.listPublished('ko')).length, 0);
  await store.transaction(db => { db.posts.push(post('old'), post('pinned', { pinned: true }), post('private', { status: 'private' }), post('future', { publishedAt: '2099-01-01' }), post('english', { translations: { en: translation() } })); });
  assert.deepEqual((await store.listPublished('ko')).map(p => p.slug), ['english', 'pinned', 'old']);
  assert.deepEqual((await store.listPublished('en')).map(p => p.slug), ['english', 'pinned', 'old']);
  assert.equal(await store.getPublished('ko', 'private'), null);
  assert.deepEqual((await store.listPublished('es')).map(p => p.slug), ['english', 'pinned', 'old']);
  assert.equal((await store.getPublished('es', 'old')).translations.es.title, 'Title');
  assert.equal(await store.getPublished('es', 'private'), null);
  assert.equal(await store.getPublished('es', 'future'), null);
  const native = { ...translation(), title: 'Spanish' };
  assert.equal(store.resolvePublishedTranslation(post('native', { translations: { ko: translation(), es: native } }), 'es').title, 'Spanish');
  for (const category of ['business', 'resources']) {
    assert.equal(store.resolvePublishedTranslation(post('fallback', { category }), 'es').title, 'Title');
  }
});
test('every category and source language is readable in every locale without modifying originals', async () => {
  const originals = [];
  for (const category of ['product-info', 'business', 'resources']) for (const source of ['ko', 'es', 'en']) {
    const content = {...translation(), title: `${category}-${source}`, bodyHtml: '<p>Original</p><img src="/unchanged.png">'};
    const item = post(`all-${category}-${source}`, {category, translations: {[source]: content}});
    originals.push(item);
  }
  await store.transaction(db => {db.posts.push(...originals);});
  for (const locale of ['ko', 'es', 'en']) for (const original of originals) {
    const actual = await store.getPublished(locale, original.slug);
    assert.deepEqual(actual.translations[locale], Object.values(original.translations)[0]);
    assert.equal(store.resolvePublishedLocale(original, locale), Object.keys(original.translations)[0]);
  }
  const saved = (await store.readDatabase()).posts;
  for (const original of originals) assert.deepEqual(saved.find(p=>p.id===original.id), original);
  assert.equal(store.resolvePublishedTranslation(post('none', {translations:{}}), 'en'), undefined);
});
test('validation rejects paths, duplicate URLs, missing publication content and fabricated media', async () => {
  const db = await store.readDatabase();
  assert.throws(() => validatePost(post('../x'), db, 'new'));
  assert.throws(() => validatePost(post('old'), db, 'new'));
  assert.throws(() => validatePost(post('empty', { translations: { ko: { ...translation(), body: '' } } }), db, 'new'));
  assert.throws(() => validatePost(post('media', { translations: { ko: { ...translation(), cover: { id: '../private' } } } }), db, 'new'));
  assert.throws(() => validatePost(post('link', { translations: { ko: { ...translation(), relatedSolution: 'javascript:alert(1)' } } }), db, 'new'));
  assert.equal(validatePost(post('valid'), db, 'new').slug, 'valid');
});
test('rejects SVG/HTML and oversized uploads, records PDF with random private disk path', async () => {
  assert.throws(() => detectMedia(Buffer.from('<svg onload="alert(1)"></svg>')));
  assert.throws(() => detectMedia(Buffer.from('<html>hello</html>')));
  await assert.rejects(saveUpload(new Uint8Array(10 * 1024 * 1024 + 1), 'huge.pdf'));
  const file = await saveUpload(Buffer.from('%PDF-1.7\n%%EOF'), '../../guide.pdf');
  assert.equal(file.name, 'guide.pdf');
  assert.match(file.url, /^\/api\/insights\/media\/[a-f0-9-]+\/$/);
  const db = await store.readDatabase();
  const saved = db.media.find(m => m.id === file.id);
  assert.ok(saved);
  assert.equal((await fs.stat(path.join(temp, 'uploads', saved.filename))).mode & 0o777, 0o600);
});
test('admin fails closed, enforces Origin, validates password, revokes logout and rate limits', async () => {
  const request = new Request('http://localhost:3001/api/insights/admin/session', { method: 'POST', headers: { origin: 'http://localhost:3001' } });
  assert.equal(await auth.configured(), false);
  await assert.rejects(auth.login(request, 'anything'), e => e.status === 503);
  assert.throws(() => auth.checkOrigin(new Request(request.url, { method: 'POST', headers: { origin: 'https://evil.test' } })), e => e.status === 403);
  assert.throws(() => auth.checkOrigin(new Request(request.url)), e => e.status === 403);
  const salt = randomBytes(24).toString('hex'); const password = randomBytes(24).toString('hex');
  await fs.writeFile(path.join(temp, 'auth.json'), JSON.stringify({ salt, hash: scryptSync(password, salt, 64).toString('hex') }));
  await assert.rejects(auth.login(request, 'wrong'), e => e.status === 401);
  const token = await auth.login(request, password);
  const logged = new Request(request.url, { method: 'DELETE', headers: { origin: 'http://localhost:3001', cookie: `${auth.cookieName}=${token}` } });
  assert.equal(await auth.authenticated(logged), true);
  assert.equal(await auth.authenticated(request), false);
  assert.match(auth.sessionCookie(token), /HttpOnly; SameSite=Strict/);
  await auth.logout(logged); assert.equal(await auth.authenticated(logged), false);
  for (let i = 0; i < 8; i++) await assert.rejects(auth.login(request, 'wrong'), e => e.status === 401);
  await assert.rejects(auth.login(request, password), e => e.status === 429);
});
test('bounded requests reject excess data and invalid JSON', async () => {
  await assert.rejects(http.limitedBytes(new Request('http://localhost', { method: 'POST', body: '123456' }), 3), e => e.status === 413);
  await assert.rejects(http.readJson(new Request('http://localhost', { method: 'POST', headers: { 'content-type': 'application/json' }, body: '{' })), e => e.status === 400);
});
test('concurrent writes across Node processes preserve all updates and reads do not rewrite storage', async () => {
  const contentPath = path.join(temp, 'content.json');
  const before = (await fs.stat(contentPath)).mtimeMs;
  await store.listPublished('ko');
  assert.equal((await fs.stat(contentPath)).mtimeMs, before);
  const code = `const s=require(${JSON.stringify(path.join(base, 'store.js'))}); (async()=>{for(let i=0;i<12;i++)await s.transaction(db=>db.attempts.push({at:1}));})().catch(e=>{console.error(e);process.exit(1)});`;
  const run = () => new Promise((resolve, reject) => { const child = spawn(process.execPath, ['-e', code], { env: process.env, stdio: 'pipe' }); let error = ''; child.stderr.on('data', c => error += c); child.on('exit', c => c === 0 ? resolve() : reject(new Error(error))); child.on('error', reject); });
  await Promise.all([run(), run(), run()]);
  assert.equal((await store.readDatabase()).attempts.filter(a => a.at === 1).length, 36);
});

test('merges legacy categories without changing post content, URLs or publication status', async () => {
  const db = await store.readDatabase();
  const legacy = [post('legacy-story', {category:'kiwi-stories',status:'draft'}),post('legacy-news', {category:'product-news',status:'private'})];
  db.posts.push(...legacy);
  await fs.writeFile(path.join(temp,'content.json'), JSON.stringify(db));
  const read = await store.listPosts();
  for (const original of legacy) assert.deepEqual(read.find(p=>p.id===original.id), {...original,category:'product-info'});
  await store.transaction(() => {});
  const persisted=JSON.parse(await fs.readFile(path.join(temp,'content.json'),'utf8'));
  for (const original of legacy) assert.equal(persisted.posts.find(p=>p.id===original.id).category,'product-info');
});


test('rich documents preserve formatting and registered photo layout and derive searchable text', async () => {
  const db = await store.readDatabase();
  const media = {id:'photo-test',url:'/api/insights/media/photo-test/',name:'photo.png',alt:'Photo',mime:'image/png'};
  const richDb={...db,media:[...db.media,media]};
  const bodyRich=[{tag:'h2',children:['Heading']},{tag:'p',children:[{tag:'strong',children:['Bold']},' text']},{tag:'div',imageRow:true,children:[{tag:'img',photo:0,width:70,caption:'Caption',align:'center',layout:'block',href:'https://example.com/'}]}];
  const input=post('rich-valid',{translations:{en:{...translation(),body:'Untrusted preview text',bodyRich,images:[media]}}});
  const result=validatePost(input,richDb,'rich-id');
  assert.deepEqual(result.translations.en.bodyRich,bodyRich);
  assert.equal(result.translations.en.body,'Heading\nBold text\nCaption');
  await store.transaction(db=>{db.media.push(media);db.posts.push(result)});
  assert.deepEqual((await store.getPublished('en','rich-valid')).translations.en.bodyRich,bodyRich);
  assert.equal(validatePost(post('plain-legacy'),db,'plain-id').translations.ko.bodyRich,undefined);
});

test('rich documents reject active tags, invalid photos and excessive nesting, strip unsafe attributes and styles', async () => {
  const db = await store.readDatabase();
  const check = bodyRich => validatePost(post('rich-security',{translations:{ko:{...translation(),bodyRich}}}),db,'security-id');
  for(const bodyRich of [[{tag:'script',children:['alert(1)']}],[{tag:'iframe',children:[]}],[{tag:'img',photo:0}],[{tag:'p',children:['bad\0text']}]]) assert.throws(()=>check(bodyRich));
  let deep=['text'];for(let i=0;i<22;i++)deep=[{tag:'div',children:deep}];assert.throws(()=>check(deep));
  assert.throws(()=>check(Array(3001).fill('a')));
  assert.throws(()=>check(['x'.repeat(100001)]));
  const clean=check([{tag:'p',onclick:'alert(1)',style:{color:'#123456',position:'fixed',backgroundColor:'url(javascript:evil)',fontSize:'99999px'},children:[{tag:'a',href:'javascript:alert(1)',children:['safe']},{tag:'a',href:'data:text/html,evil',children:[' text']}]}]).translations.ko;
  assert.deepEqual(clean.bodyRich,[{tag:'p',style:{color:'#123456'},children:[{tag:'a',children:['safe']},{tag:'a',children:[' text']}]}]);
  assert.equal(clean.body,'safe text');
  assert.throws(()=>check([{tag:'a',href:'javascript:alert(1)',children:[]}]),'cannot publish a rich document with no text');
});

test('published posts accept empty or omitted summaries in every language', async () => {
  const db = await store.readDatabase();
  for (const locale of ['ko', 'es', 'en']) {
    for (const summary of ['', '   ', undefined]) {
      const content = { ...translation(), summary };
      if (summary === undefined) delete content.summary;
      const input = post('optional-summary', { translations: { [locale]: content } });
      assert.equal(validatePost(input, db, 'optional-summary').translations[locale].summary, '');
    }
  }
  for (const summary of [123, null, 'x'.repeat(501)]) {
    assert.throws(() => validatePost(post('invalid-summary', { translations: { ko: { ...translation(), summary } } }), db, 'invalid-summary'));
  }
});


test('orders by newest publication date and newest insertion on ties without mutating storage', () => {
  const posts = [
    post('older-pinned', { pinned: true, publishedAt: '2026-01-01' }),
    post('same-day-first', { publishedAt: '2026-02-01' }),
    post('latest-date', { publishedAt: '2026-03-01' }),
    post('same-day-last', { publishedAt: '2026-02-01' }),
  ];
  const original = [...posts];
  assert.deepEqual(store.orderPosts(posts).map(p => p.slug), ['latest-date', 'same-day-last', 'same-day-first', 'older-pinned']);
  assert.deepEqual(posts, original);
});

test('full HTML documents preserve source separately and keep legacy content compatible', async () => {
  const db = await store.readDatabase();
  const bodyHtml = '<!doctype html><html lang="ko"><head><style>.chart{display:grid;color:#28643a}</style></head><body><h1>문서 제목</h1><input type="checkbox"><script>window.untrusted=true</script></body></html>';
  const input = post('html-document', { translations: { ko: { ...translation(), body: '문서 제목', bodyHtml } } });
  const result = validatePost(input, db, 'html-document-id');
  assert.equal(result.translations.ko.bodyHtml, bodyHtml);
  assert.equal(result.translations.ko.bodyRich, undefined);
  await store.transaction(db => db.posts.push(result));
  assert.equal((await store.getPublished('ko', 'html-document')).translations.ko.bodyHtml, bodyHtml);
  assert.equal(validatePost(post('html-legacy'), db, 'legacy-id').translations.ko.bodyHtml, undefined);
  for (const invalid of [17, {}, 'x'.repeat(200001), '<html>bad\0value</html>']) {
    assert.throws(() => validatePost(post('html-invalid', { translations: { ko: { ...translation(), bodyHtml: invalid } } }), db, 'invalid-id'));
  }
});

test('all body formats accept text beyond the former 12000 character editor limit', async () => {
  const db = await store.readDatabase();
  const body = '긴 본문 '.repeat(3000).trim();
  for (const fields of [{body}, {body,bodyRich:[{tag:'p',children:[body]}]}, {body,bodyHtml:'<!doctype html><html><body>'+body+'</body></html>'}]) {
    const result=validatePost(post('long-body',{translations:{ko:{...translation(),...fields}}}),db,'long-id');
    assert.equal(result.translations.ko.body,body);
  }
});
