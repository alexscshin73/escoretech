import {test, after} from 'node:test';
import {mkdtempSync, rmSync, writeFileSync, readFileSync} from 'node:fs';
import {tmpdir} from 'node:os';
import path from 'node:path';
const cacheDir=mkdtempSync(path.join(tmpdir(),'insights-translation-cache-'));
process.env.INSIGHTS_DATA_DIR=cacheDir;
after(()=>rmSync(cacheDir,{recursive:true,force:true}));
import assert from 'node:assert/strict';
import {createRequire} from 'node:module';
const require=createRequire(import.meta.url);
const {translationRevision,translateText,readCachedTranslations,TranslationBusy}=require(process.env.INSIGHTS_TEST_BUILD+'/translation.js');
const {createTranslationDocument}=require(process.env.INSIGHTS_TEST_BUILD+'/translation-document.js');
const content=(extra={})=>({title:'제목',summary:'요약',body:'본문입니다.',images:[],attachments:[],...extra});
test('chunks all plain text, preserves line breaks and never mutates original media',()=>{
 const source=content({body:'문장입니다. '.repeat(1000)+'마지막\n다음 문단',images:[{url:'IMAGE'}],attachments:[{url:'FILE'}]});
 const before=structuredClone(source);const plan=createTranslationDocument(source);
 assert.ok(plan.chunks.every(x=>x.length<=400));
 assert.equal(plan.chunks.join('').replace(/\s/g,''),[source.title,source.summary,source.body].join('').replace(/\s/g,''));
 const result=plan.apply(plan.chunks.map(()=> 'Translated'));
 assert.deepEqual(source,before);assert.deepEqual(result.images,source.images);assert.ok(result.body.includes('\n'));
 assert.notEqual(translationRevision('ko',plan.chunks),translationRevision('es',plan.chunks));
 assert.throws(()=>plan.apply([]),/Incomplete/);
});
test('HTML translation preserves CSS, tables, images, links and escapes engine markup',()=>{
 const html='<!doctype html><html><head><style>.x{color:red}</style><title>Hidden</title></head><body><!-- Keep --><h1>안내</h1><p title="a > b">고객 &amp; 직원</p><img src="/same.png"><table><tr><td>주문</td></tr></table><script>alert(1)</script></body></html>';
 const original=content({bodyHtml:html});const plan=createTranslationDocument(original);
 assert.deepEqual(plan.chunks,['제목','요약','안내','고객 & 직원','주문']);
 const result=plan.apply(plan.chunks.map(()=>'<img src=x onerror=alert(1)>'));
 assert.ok(result.bodyHtml.includes('<style>.x{color:red}</style>'));assert.ok(result.bodyHtml.includes('title="a > b"'));
 assert.ok(result.bodyHtml.includes('<img src="/same.png">'));assert.ok(result.bodyHtml.includes('<table><tr><td>'));
 assert.ok(result.bodyHtml.includes('&lt;img src=x onerror=alert(1)&gt;'));assert.equal(original.bodyHtml,html);
 assert.ok(!plan.chunks.join('').includes('alert'));assert.ok(!plan.chunks.join('').includes('color'));
});
test('rich document text/captions are replaced while photo layout and links stay unchanged',()=>{
 const original=content({bodyRich:[{tag:'p',children:['안내 ',{tag:'strong',children:['주문']}]},{tag:'img',photo:0,width:50,caption:'사진',href:'https://example.com'}]});
 const plan=createTranslationDocument(original);const result=plan.apply(plan.chunks.map(()=> 'Translated'));
 assert.deepEqual(result.bodyRich[1],{...original.bodyRich[1],caption:'Translated'});
 assert.equal(result.bodyRich[0].children[1].tag,'strong');assert.equal(original.bodyRich[0].children[0],'안내 ');
});
test('local engine uses bounded sequential inference, shares requests, caches by content and target',async()=>{
 const original=globalThis.fetch;const calls=[];let release;
 globalThis.fetch=async(url,options)=>{calls.push([url,JSON.parse(options.body)]);await new Promise(resolve=>release=resolve);return Response.json({translation:'Translated'});};
 try {
 const first=translateText('Original','ko','en');const duplicate=translateText('Original','ko','en');
 await assert.rejects(translateText('Other','ko','en'),TranslationBusy);
 while(!release) await new Promise(resolve=>setImmediate(resolve));
 release();assert.equal(await first,'Translated');assert.equal(await duplicate,'Translated');
 assert.equal(await translateText('Original','ko','en'),'Translated');assert.equal(calls.length,1);
 assert.deepEqual(calls[0],['http://127.0.0.1:8000/translate',{text:'Original',source_lang:'ko',target_lang:'en'}]);
 assert.equal(await translateText('Same','ko','ko'),'Same');assert.equal(calls.length,1);
 } finally {globalThis.fetch=original;}
});
test('persistent cache survives process state reset and is keyed by source, target and text',async()=>{
 const original=globalThis.fetch;let calls=0;
 globalThis.fetch=async()=>{calls++;throw new Error('Engine must not be called');};
 try {
  delete globalThis.insightTranslations;
  assert.equal(await translateText('Original','ko','en'),'Translated');
  assert.deepEqual(await readCachedTranslations(['Original','Edited','2027','48 / 40'],'ko','en'),['Translated',null,'2027','48 / 40']);
  assert.deepEqual(await readCachedTranslations(['Original'],'ko','es'),[null]);
  assert.deepEqual(await readCachedTranslations(['Original'],'es','en'),[null]);
  assert.equal(calls,0);
  assert.ok(JSON.parse(readFileSync(path.join(cacheDir,'translation-cache-v1.json'),'utf8')).length>0);
 } finally {globalThis.fetch=original;}
});
test('numbers and punctuation retain exact text without an engine request',async()=>{
 const original=globalThis.fetch;globalThis.fetch=async()=>{throw new Error('Unexpected engine call');};
 try {assert.equal(await translateText(' 2027.01.01 · 48 → 40 / 9 ','ko','en'),' 2027.01.01 · 48 → 40 / 9 ');}finally{globalThis.fetch=original;}
});
test('corrupt cache falls back to inference and writes a valid replacement',async()=>{
 const original=globalThis.fetch;
 writeFileSync(path.join(cacheDir,'translation-cache-v1.json'),'{broken');delete globalThis.insightTranslations;
 globalThis.fetch=async()=>Response.json({translation:'Recovered'});
 try {
  assert.equal(await translateText('Recovery','ko','en'),'Recovered');
  delete globalThis.insightTranslations;
  assert.deepEqual(await readCachedTranslations(['Recovery'],'ko','en'),['Recovered']);
 }finally{globalThis.fetch=original;}
});
test('cache write failure does not turn a successful translation into an error',async()=>{
 const original=globalThis.fetch;const blocked=path.join(cacheDir,'blocked');writeFileSync(blocked,'file');
 process.env.INSIGHTS_DATA_DIR=blocked;delete globalThis.insightTranslations;
 globalThis.fetch=async()=>Response.json({translation:'Available'});
 try {assert.equal(await translateText('No disk','ko','en'),'Available');}
 finally{globalThis.fetch=original;process.env.INSIGHTS_DATA_DIR=cacheDir;delete globalThis.insightTranslations;}
});
test('engine failure is not cached as a successful translation and prevents immediate retry storms',async()=>{
 const original=globalThis.fetch;globalThis.fetch=async()=>Response.json({translation:''});
 try {await assert.rejects(translateText('Failed','es','ko'),/unavailable/);await assert.rejects(translateText('Failed','es','ko'),TranslationBusy);}finally{globalThis.fetch=original;}
});
