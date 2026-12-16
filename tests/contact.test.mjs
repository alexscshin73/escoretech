import test from 'node:test';
import assert from 'node:assert/strict';
import { createRequire } from 'node:module';
const require = createRequire(import.meta.url);
const { parseInquiry, sendInquiry } = require(process.env.CONTACT_TEST_BUILD + '/send.js');
const sample = {kind:'sales', name:'Sample Company', email:'customer@example.com', message:'Please explain KIWI.'};

test('validates required fields, bounds, email and header injection', () => {
  assert.deepEqual(parseInquiry(sample), sample);
  for (const patch of [{kind:'other'}, {locale:'fr'}, {name:'a\nBcc: attacker@example.com'}, {email:'a@example.com,b@example.com'}, {email:'no-email'}, {message:''}, {message:'a'.repeat(5001)}, {website:'spam'}]) {
    assert.equal(parseInquiry({...sample,...patch}),null);
  }
});
test('sends structured inquiry first, then localized confirmation to customer', async()=>{
  process.env.CONTACT_MAIL_API_URL='http://127.0.0.1:8111';
  process.env.CONTACT_MAIL_API_KEY='test-key';
  for(const locale of ['ko','es','en']) for(const [kind,to] of [['sales','sales@escoretech.com.mx'],['support','cs@escoretech.com.mx']]) {
    const messages=[];
    const result=await sendInquiry({...sample,kind,locale}, async(url,options)=>{
      assert.equal(String(url),'http://127.0.0.1:8111/api/v1/notifications');
      assert.equal(options.headers['X-API-Key'],'test-key');
      const payload=JSON.parse(options.body);messages.push(payload);
      return Response.json({sent:true,to:payload.to});
    });
    assert.deepEqual(result,{sent:true,confirmationSent:true});
    assert.equal(messages.length,2);
    assert.equal(messages[0].to,to);
    assert.equal(messages[1].to,sample.email);
    assert(messages[1].body.includes(to));
    assert(messages[1].body.includes(messages[0].body));
    assert(messages[0].body.includes('Message\nPlease explain KIWI.')); // English text overrides UI locale.
    assert(!messages[0].body.includes('자동 번역'));
  }
});
test('confirmation failure preserves successful staff delivery',async()=>{
  let calls=0;
  const result=await sendInquiry(sample,async()=>{
    calls++;
    if(calls===1)return Response.json({sent:true,to:'sales@escoretech.com.mx'});
    throw new Error('receipt failed');
  });
  assert.equal(calls,2);
  assert.deepEqual(result,{sent:true,confirmationSent:false});
});
test('does not claim success for errors or an unconfirmed send',async()=>{
  for(const response of [Response.json({sent:false}),Response.json({sent:true,to:'wrong@example.com'}),Response.json({error:'SMTP down'},{status:503})]) {
    let calls=0;
    await assert.rejects(sendInquiry(sample,async()=>{calls++;return response;}));
    assert.equal(calls,1);
  }
  delete process.env.CONTACT_MAIL_API_KEY;
  let called=false;
  await assert.rejects(sendInquiry(sample,async()=>{called=true;}));
  assert.equal(called,false);
});

const { inquiryLanguage, translateInquiry } = require(process.env.CONTACT_TEST_BUILD + '/translation.js');
test('detects body language independently from the interface, with an ambiguous-text fallback', () => {
  assert.equal(inquiryLanguage('안녕하세요. KIWI 도입 비용을 알려주세요.', 'es'), 'ko');
  assert.equal(inquiryLanguage('Hola, necesito informacion sobre el precio para mi tienda.', 'en'), 'es');
  assert.equal(inquiryLanguage('Please send pricing information for our store.', 'ko'), 'en');
  assert.equal(inquiryLanguage('KIWI POS', 'es'), 'es');
});
test('both recipients receive the unchanged original and the same single translation', async () => {
  process.env.CONTACT_MAIL_API_KEY='test-key';
  for (const [source,target,message,translation] of [
    ['ko','es','도입 비용을 알려주세요.','Por favor, indique el costo.'],
    ['es','ko','Hola, quiero saber el precio.','안녕하세요, 가격을 알고 싶습니다.'],
  ]) {
    const messages=[]; let calls=0;
    await sendInquiry({...sample,message,locale:'en'}, async (_url, options) => {
      const payload=JSON.parse(options.body); messages.push(payload);
      return Response.json({sent:true,to:payload.to});
    }, async (text,from,to) => {calls++;assert.equal(text,message);assert.equal(from,source);assert.equal(to,target);return translation;});
    assert.equal(calls,1);
    assert.equal(messages.length,2);
    for (const mail of messages) {assert(mail.body.includes(message));assert(mail.body.includes(translation));assert(mail.body.indexOf(message)<mail.body.indexOf(translation));}
    assert(messages[1].body.includes(messages[0].body));
  }
});
test('English sends no translation request even on a Korean interface', async () => {
  await sendInquiry({...sample,locale:'ko'}, async (_url,options) => Response.json({sent:true,to:JSON.parse(options.body).to}), async()=>{assert.fail('English must not be translated');});
});
test('translation failure sends neither email and allows a safe retry', async () => {
  for (const translate of [async()=>{throw new Error('offline');}, async()=> '']) {
    let calls=0;
    await assert.rejects(sendInquiry({...sample,message:'가격을 알려주세요.'},async()=>{calls++;},translate));
    assert.equal(calls,0);
  }
});
test('local translation adapter validates output and covers long input in bounded chunks', async () => {
  const input='문의 내용입니다. '.repeat(150); const chunks=[];
  const result=await translateInquiry(input,'ko','es',async (url,options)=>{
    assert.equal(url,'http://127.0.0.1:8000/translate');
    assert.equal(options.cache,'no-store');
    const data=JSON.parse(options.body);chunks.push(data.text);assert(data.text.length<=501);
    assert.equal(data.source_lang,'ko'); assert.equal(data.target_lang,'es');
    return Response.json({translation:'Traducción.'});
  });
  assert.equal(chunks.join(''),input);assert(chunks.length>1);assert(result.includes('Traducción.'));
  for(const response of [Response.json({translation:''}),Response.json({translation:32}),new Response('',{status:503})]) {
    await assert.rejects(translateInquiry('test','es','ko',async()=>response));
  }
});
