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
    if(locale==='ko') assert.equal(messages[0].body,`제목: ${kind==='sales'?'도입 문의':'AS 문의'}\n이름: ${sample.name}\n이메일: ${sample.email}\n\n내용\n${sample.message}`);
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
