import { createRequire } from 'node:module';
import { mkdtemp, readFile, writeFile, rm } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import path from 'node:path';
import { randomBytes, scryptSync } from 'node:crypto';
import { spawn } from 'node:child_process';
import assert from 'node:assert/strict';

// Uses a disposable database. Optional argv[3] is a local full-document fixture;
// customer content is neither committed here nor written to production.
const require = createRequire(import.meta.url);
const { firefox } = require(process.env.PLAYWRIGHT_MODULE || 'playwright');
const fixture = process.argv[3] ? await readFile(process.argv[3], 'utf8') : `<!doctype html>
<html lang="ko"><head><meta charset="utf-8"><style>
:root{--ink:#213126;--green:#28643a}*{box-sizing:border-box}body{margin:0;color:var(--ink);font:16px/1.8 Arial,sans-serif}article{max-width:860px;margin:24px auto;padding:24px}h1{font-size:32px}.note{background:#eef5ef;padding:16px;border-left:4px solid #57966a}table{border-collapse:collapse;width:100%}td,th{border:1px solid #dbe5dc;padding:10px}.chart-card,.checklist{border:1px solid #dbe5dc;padding:20px;margin:16px 0;border-radius:12px}.chart{display:flex}.chart-bars{display:grid;grid-template-columns:repeat(5,minmax(0,1fr));gap:12px;width:100%}.chart-track{height:220px;display:flex;align-items:flex-end}.chart-bar{height:var(--height);background:#a6c9a8;width:100%}.current .chart-bar{background:#347c46}.check-item{display:flex;gap:12px;padding:12px 0}progress{width:100%}@media(max-width:600px){article{padding:17px;margin:0}.chart-track{height:180px}}
</style></head><body><article><h1>HTML 문서 검증</h1><p class="note">스타일 보존 확인</p><table><tr><th>일자</th><th>내용</th></tr><tr><td>2026</td><td>표 내용</td></tr></table><figure class="chart-card"><figcaption>차트 검증</figcaption><div class="chart"><div class="chart-bars">${[48,46,44,42,40].map((n,i)=>`<div class="chart-col${i===1?' current':''}"><div class="chart-track"><div class="chart-bar" style="--height:${n*2}%"><span>${n}</span></div></div><span class="chart-year">${2026+i}</span></div>`).join('')}</div></div></figure><section class="checklist"><output id="check-count">0 / 9 완료</output><progress id="check-progress" max="9" value="0"></progress>${Array.from({length:9},(_,i)=>`<label class="check-item"><input class="prep-check" type="checkbox"><span>준비 항목 ${i+1}</span></label>`).join('')}</section><a href="https://example.com/reference" target="_blank">참고 링크</a></article><script>document.documentElement.dataset.authoredScript='executed';</script></body></html>`;
let expectedSource = fixture;
const directory = await mkdtemp(path.join(tmpdir(), 'html-document-browser-'));
const password = randomBytes(20).toString('hex'), salt = randomBytes(24).toString('hex');
await writeFile(path.join(directory, 'auth.json'), JSON.stringify({salt,hash:scryptSync(password,salt,64).toString('hex')}), {mode:0o600});
const port = Number(process.env.HTML_DOCUMENT_TEST_PORT || 3204);
const base = `http://127.0.0.1:${port}`;
const server = spawn(process.execPath, ['node_modules/next/dist/bin/next','start','-H','127.0.0.1','-p',String(port)], {
  cwd:process.argv[2] || process.cwd(), stdio:['ignore','pipe','pipe'],
  env:{...process.env,INSIGHTS_DATA_DIR:directory,INSIGHTS_ADMIN_ORIGIN:base,NEXT_PUBLIC_SITE_URL:base}
});
let serverOutput = '';
server.stdout.on('data', chunk=>{serverOutput=(serverOutput+chunk).slice(-5000);});
server.stderr.on('data', chunk=>{serverOutput=(serverOutput+chunk).slice(-5000);});
let browser;
async function waitFor(check, label) {
  for(let i=0;i<80;i++) { if(await check()) return; await new Promise(resolve=>setTimeout(resolve,100)); }
  throw new Error(`Timed out: ${label}`);
}
async function documentFrame(page) {
  const element = page.locator('iframe[title="HTML 문서 본문"], iframe[title="HTML 문서 편집"]').last();
  await element.waitFor({state:'visible'});
  const handle = await element.elementHandle();
  const frame = await handle.contentFrame();
  assert(frame, 'HTML document iframe is mounted');
  await frame.locator('body').waitFor();
  return {element,frame};
}
async function verifyDocument(page, checkInteraction=true) {
  const {element,frame} = await documentFrame(page);
  await frame.locator('.chart-bar').first().waitFor();
  assert.equal(await frame.locator('.chart-bar').count(),5);
  assert.equal(await frame.locator('.prep-check').count(),9);
  const layout = await frame.evaluate(()=>({
    chartDisplay:getComputedStyle(document.querySelector('.chart')).display,
    bars:[...document.querySelectorAll('.chart-bar')].map(el=>el.getBoundingClientRect().height),
    current:getComputedStyle(document.querySelector('.current .chart-bar')).backgroundColor,
    note:getComputedStyle(document.querySelector('.note')).backgroundColor,
    fontSize:getComputedStyle(document.body).fontSize,
    width:document.documentElement.scrollWidth,viewport:innerWidth,
    sourceScript:document.documentElement.dataset.authoredScript
  }));
  assert.equal(layout.chartDisplay,'flex');
  assert.equal(layout.current,'rgb(52, 124, 70)');
  assert.equal(layout.note,'rgb(238, 245, 239)');
  assert.equal(layout.fontSize,'16px');
  assert(layout.bars.every((height,i)=>height>100 && (!i || height<layout.bars[i-1])), 'CSS custom property chart heights preserved');
  assert(layout.width<=layout.viewport+1, `document horizontal overflow: ${layout.width}/${layout.viewport}`);
  assert.equal(layout.sourceScript,undefined,'authored JavaScript must not execute');
  if(checkInteraction) {
    await frame.locator('.prep-check').nth(0).check();
    await frame.locator('.prep-check').nth(2).check();
    assert.equal((await frame.locator('#check-count').textContent()).trim(),'2 / 9 완료');
    assert.equal(await frame.locator('#check-progress').evaluate(el=>el.value),2);
    await frame.locator('.prep-check').nth(0).uncheck();
    assert.equal((await frame.locator('#check-count').textContent()).trim(),'1 / 9 완료');
    await frame.locator('.prep-check').nth(2).uncheck();
  }
  await waitFor(async()=>{
    const contentHeight = await frame.evaluate(()=>document.documentElement.scrollHeight);
    const height = await element.evaluate(el=>el.clientHeight);
    return height>=contentHeight-2 && height<contentHeight+30;
  },'iframe automatically fits content height').catch(async error => {
    console.log('HEIGHT', await frame.evaluate(()=>({scroll:document.documentElement.scrollHeight, body:document.body.getBoundingClientRect().toJSON(), html:document.documentElement.getBoundingClientRect().toJSON(), margin:getComputedStyle(document.body).margin, article:document.querySelector('article')?.getBoundingClientRect().toJSON()})), await element.evaluate(el=>({height:el.clientHeight,style:el.getAttribute('style')})));
    await element.screenshot({path:'/tmp/html-document-height-failure.png'});
    throw error;
  });
  const sandbox=(await element.getAttribute('sandbox') || '').split(/\s+/);
  assert(sandbox.includes('allow-scripts'));
  assert(!sandbox.includes('allow-same-origin'));
  assert(!sandbox.includes('allow-top-navigation'));
  assert(!sandbox.includes('allow-forms'));
  if (await element.getAttribute('title') === 'HTML 문서 본문') assert(sandbox.includes('allow-popups'));
  for (const link of await frame.locator('a[href^="https://"]').all()) {
    assert.equal(await link.getAttribute('target'),'_blank');
    assert.match(await link.getAttribute('rel'),/noopener/);
  }
  assert.equal(await element.evaluate(el=>el.getBoundingClientRect().right<=innerWidth+1),true);
  return {element,frame};
}
try {
  let ready=false;
  for(let i=0;i<80;i++) {
    if(server.exitCode!==null) throw new Error(`Test server exited: ${serverOutput}`);
    try { if((await fetch(base+'/admin/')).ok) {ready=true;break;} } catch {}
    await new Promise(resolve=>setTimeout(resolve,200));
  }
  assert(ready,`Server did not start: ${serverOutput}`);
  browser=await firefox.launch({headless:true,...(process.env.FIREFOX_EXECUTABLE?{executablePath:process.env.FIREFOX_EXECUTABLE}:{})});
  const page=await browser.newPage({viewport:{width:1440,height:1000}});
  await page.addInitScript(()=>localStorage.setItem('escoretech.locale','ko'));
  const errors=[]; page.on('pageerror',error=>errors.push(error.message));
  await page.goto(base+'/admin/');
  await page.locator('#admin-password').fill(password);
  await page.getByRole('button',{name:'로그인',exact:true}).click();
  await page.getByRole('button',{name:'로그아웃',exact:true}).waitFor();
  await page.getByRole('button',{name:'글쓰기',exact:true}).click();
  await page.getByRole('textbox',{name:'제목',exact:true}).fill('HTML 문서 격리 검증');
  const normalToolbar = page.getByRole('toolbar', {name:'글쓰기 서식',exact:true});
  await normalToolbar.waitFor();
  const chooser = page.waitForEvent('filechooser');
  await normalToolbar.getByRole('button',{name:'사진',exact:true}).click();
  await (await chooser).setFiles(path.join(process.argv[2], 'public/solutions/kiwi/hardware/kiosk-tablet.png'));
  const library = page.getByRole('region',{name:'올린 사진'});
  await library.getByRole('button',{name:'대표 이미지로 선택',exact:true}).click();
  await library.getByRole('button',{name:'대표 이미지 선택됨',exact:true}).waitFor();
  const toolbarBefore = await normalToolbar.evaluate(node => node.innerHTML);
  await page.getByRole('button',{name:'HTML',exact:true}).click();
  await page.getByRole('textbox',{name:'본문 HTML',exact:true}).fill(fixture);
  await page.getByRole('button',{name:'일반',exact:true}).click();
  const normal=await verifyDocument(page);
  assert.equal(await normalToolbar.evaluate(node => node.innerHTML), toolbarBefore, 'same normal writing toolbar after HTML import');
  await normalToolbar.screenshot({path:'/tmp/html-shared-toolbar.png'});
  await normal.frame.evaluate(() => window.__editorIdentity = 'stable');
  await normal.frame.locator('.note').evaluate(element => {
    const range = document.createRange(); range.selectNodeContents(element);
    const selection = getSelection(); selection.removeAllRanges(); selection.addRange(range); element.focus();
  });
  await page.keyboard.type('일반 보기에서 수정한 본문');
  assert.equal(await normal.frame.locator('.note').textContent(), '일반 보기에서 수정한 본문');
  assert.equal(await normal.frame.evaluate(() => window.__editorIdentity), 'stable', 'typing must not reload the iframe or lose the caret');
  async function selectNote() {
    await normal.frame.locator('.note').evaluate(element => {
      const range = document.createRange(); range.selectNodeContents(element);
      const selection = getSelection(); selection.removeAllRanges(); selection.addRange(range);
    });
  }
  await selectNote();
  await normalToolbar.getByRole('button',{name:'굵게',exact:true}).click();
  await waitFor(() => normal.frame.locator('.note b,.note strong').count().then(n=>n>0), 'shared bold button');
  await selectNote();
  await normalToolbar.getByRole('combobox',{name:'크기',exact:true}).selectOption('5');
  await waitFor(() => normal.frame.locator('.note').evaluate(node => [...node.querySelectorAll('*')].some(el => getComputedStyle(el).fontSize === '24px')), 'shared font size');
  await selectNote();
  await normalToolbar.getByRole('combobox',{name:'글꼴',exact:true}).selectOption('serif');
  await waitFor(() => normal.frame.locator('.note').evaluate(node => [...node.querySelectorAll('*')].some(el => getComputedStyle(el).fontFamily.includes('serif'))), 'shared font family');
  await selectNote();
  await normalToolbar.getByRole('button',{name:'가운데 정렬',exact:true}).click();
  await waitFor(() => normal.frame.locator('.note').evaluate(node => [node,...node.querySelectorAll('*')].some(el => getComputedStyle(el).textAlign === 'center')), 'shared paragraph alignment');
  await normal.frame.locator('.note').evaluate(element => {
    const range = document.createRange(); range.selectNodeContents(element); range.collapse(false);
    const selection = getSelection(); selection.removeAllRanges(); selection.addRange(range);
  });
  assert.equal(await library.locator('img').count(),1);
  await library.getByRole('button',{name:'대표 이미지 선택됨',exact:true}).waitFor();
  await library.getByRole('button',{name:'본문에 넣기',exact:true}).click();
  await library.screenshot({path:'/tmp/html-photo-library.png'});
  await normal.frame.locator('img').waitFor();
  await waitFor(() => normal.frame.locator('img').evaluate(img => img.complete && img.naturalWidth > 0), 'uploaded image in normal editor');
  await normal.frame.getByRole('button',{name:'대표 이미지',exact:true}).click();
  await library.getByRole('button',{name:'대표 이미지 선택됨',exact:true}).waitFor();
  await normal.frame.locator('article').evaluate(element => {
    const range = document.createRange(); range.selectNodeContents(element); range.collapse(false);
    const selection = getSelection(); selection.removeAllRanges(); selection.addRange(range);
  });
  await normalToolbar.getByRole('button',{name:'표',exact:true}).click();
  const tableDialog = page.getByRole('dialog');
  await tableDialog.getByLabel('표 행 수').fill('2');
  await tableDialog.getByLabel('표 열 수').fill('2');
  await tableDialog.getByRole('button',{name:'삽입',exact:true}).click();
  await waitFor(() => normal.frame.locator('table').count().then(n=>n===2), 'shared table dialog inserts in HTML document');
  await normalToolbar.getByRole('button',{name:'링크',exact:true}).click();
  const linkDialog = page.getByRole('dialog');
  await linkDialog.getByLabel('주소', {exact:true}).fill('https://example.com/editor');
  await linkDialog.getByLabel('표시할 글자', {exact:true}).fill('추가 링크');
  await linkDialog.getByRole('button',{name:'삽입',exact:true}).click();
  await normal.frame.getByRole('link',{name:'추가 링크',exact:true}).waitFor();
  await normal.element.screenshot({path:'/tmp/html-normal-edit.png'});
  await page.getByRole('button',{name:'HTML',exact:true}).click();
  expectedSource = await page.getByRole('textbox',{name:'본문 HTML',exact:true}).inputValue();
  assert(expectedSource.includes('일반 보기에서 수정한 본문'));
  assert(expectedSource.includes('/api/insights/media/'));
  assert(!expectedSource.includes('data:image/'), 'save media URLs instead of large data URIs');
  assert(!expectedSource.includes('insights-html-edit'), 'never save our editor bootstrap');

  await page.getByRole('button',{name:'HTML',exact:true}).click();
  assert.equal(await page.getByRole('textbox',{name:'본문 HTML',exact:true}).inputValue(),expectedSource);
  await page.getByRole('button',{name:'미리보기',exact:true}).click();
  await verifyDocument(page);
  await page.getByRole('button',{name:'작성으로 돌아가기',exact:true}).click();
  await page.getByRole('button',{name:'등록하기',exact:true}).click();
  await page.getByRole('status').filter({hasText:'등록되었습니다'}).waitFor();
  const posts=await page.evaluate(async()=>(await fetch('/api/insights/admin/posts')).json());
  const post=posts.posts.find(item=>item.translations.ko?.title==='HTML 문서 격리 검증');
  assert(post);
  assert.equal(post.translations.ko.images.length,1, 'reuse does not upload duplicate photos');
  assert.equal(post.translations.ko.cover?.id, post.translations.ko.images[0].id);
  assert(!expectedSource.includes('data-insights-editor-control'));
  assert.equal(post.translations.ko.bodyHtml,expectedSource,'server preserves original HTML source');
  assert(post.translations.ko.body.length>0,'plain summary text available');
  assert.equal(post.translations.ko.bodyRich,undefined,'one authoritative document representation');
  await page.reload();
  await page.locator('article').filter({hasText:'HTML 문서 격리 검증'}).getByRole('button',{name:'수정',exact:true}).click();
  await verifyDocument(page);
  await page.getByRole('button',{name:'HTML',exact:true}).click();
  assert.equal(await page.getByRole('textbox',{name:'본문 HTML',exact:true}).inputValue(),expectedSource);
  await page.goto(base+'/insights/ko/'+post.slug+'/');
  const publicEdited = await verifyDocument(page);
  assert.equal(await publicEdited.frame.locator('.note').textContent(), '일반 보기에서 수정한 본문');
  await waitFor(() => publicEdited.frame.locator('img').evaluate(img => img.complete && img.naturalWidth > 0), 'public uploaded image');
  await page.setViewportSize({width:390,height:900});
  const mobile=await verifyDocument(page);
  await mobile.frame.locator('.chart-card').screenshot({path:'/tmp/html-document-chart-mobile.png'});
  await mobile.frame.locator('.checklist').screenshot({path:'/tmp/html-document-checklist-mobile.png'});
  assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1),true,'public mobile page does not overflow');

  // An authenticated direct API save cannot bypass the isolated renderer.
  const attack=`<!doctype html><html><head><style>body{color:rgb(1,2,3);background-image:url(https://html-document.invalid/css)}</style><meta http-equiv="refresh" content="0;url=https://html-document.invalid/refresh"><base target="_top"></head><body><h1 id="attack-title">격리 보안 검사</h1><script>window.AUTHORED_EXECUTED=true;try{parent.document.body.dataset.htmlEscaped='yes'}catch{};try{localStorage.setItem('escaped','yes')}catch{};fetch('https://html-document.invalid/fetch');top.location='https://html-document.invalid/top';</script><img src="https://html-document.invalid/image" onerror="window.EVENT_EXECUTED=true"><iframe src="https://html-document.invalid/frame"></iframe><form action="https://html-document.invalid/form" method="post"><button>전송</button></form><a href="javascript:window.LINK_EXECUTED=true">위험 링크</a><p onclick="window.CLICK_EXECUTED=true">위험 이벤트</p></body></html>`;
  const externalRequests=[];
  await page.route('https://html-document.invalid/**',route=>{externalRequests.push(route.request().url());return route.abort();});
  const response=await page.evaluate(async({post,attack})=>{
    post.translations.ko.bodyHtml=attack;
    const response=await fetch('/api/insights/admin/posts/'+post.id,{method:'PUT',headers:{'Content-Type':'application/json'},body:JSON.stringify(post)});
    return {status:response.status,text:await response.text()};
  },{post,attack});
  assert.equal(response.status,200,response.text);
  await page.reload();
  const security=await documentFrame(page);
  await security.frame.locator('#attack-title').waitFor();
  assert.equal(await security.frame.evaluate(()=>window.AUTHORED_EXECUTED),undefined);
  assert.equal(await security.frame.evaluate(()=>window.EVENT_EXECUTED),undefined);
  assert.equal(await security.frame.locator('iframe,form,[onclick],[onerror],a[href^="javascript:"],meta[http-equiv="refresh"],base').count(),0);
  const isolation=await security.frame.evaluate(()=>{
    let parentBlocked=false,storageBlocked=false;
    try{void parent.document.body;}catch{parentBlocked=true;}
    try{localStorage.setItem('html-document-test','1');}catch{storageBlocked=true;}
    return {parentBlocked,storageBlocked,csp:document.querySelector('meta[http-equiv="Content-Security-Policy"]')?.getAttribute('content')};
  });
  assert.equal(isolation.parentBlocked,true);
  assert.equal(isolation.storageBlocked,true);
  assert.match(isolation.csp,/default-src 'none'/);
  assert.match(isolation.csp,/connect-src 'none'/);
  assert.match(isolation.csp,/form-action 'none'/);
  assert.equal(await security.frame.evaluate(async()=>{try{await fetch('https://html-document.invalid/probe');return false;}catch{return true;}}),true);
  await page.waitForTimeout(200);
  assert.deepEqual(externalRequests,[],'document assets and scripts cannot send external network requests');
  assert.equal(await page.evaluate(()=>document.body.dataset.htmlEscaped),undefined);
  assert.equal(page.url(),base+'/insights/ko/'+post.slug+'/');
  assert.equal(await page.evaluate(async()=>(await fetch('/api/insights/admin/posts')).status),200,'admin session remains intact');
  assert.deepEqual(errors,[]);
  console.log('PASS full HTML document: exact save/reload, normal/preview/public, chart CSS, checklist/progress, mobile/autoheight, script/network/form/frame/parent isolation');
} finally {
  await browser?.close();
  server.kill('SIGTERM');
  await new Promise(resolve=>{if(server.exitCode!==null)resolve();else server.once('exit',resolve);});
  await rm(directory,{recursive:true,force:true});
}
