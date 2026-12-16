'use client';
import { useEffect, useState } from 'react';
import type { Locale, Translation } from '@/lib/insights/types';
import { createTranslationDocument } from '@/lib/insights/translation-document';
import InsightArticleContent from './InsightArticleContent';
// Complete documents only; revision keys prevent stale results after an edit.
const completed = new Map<string, Translation>();
const labels = {
  ko: {loading:'본문을 한국어로 번역하고 있습니다.', error:'번역을 완료하지 못해 원문을 표시합니다. 잠시 후 페이지를 새로고침해 주세요.', note:'이 문서는 원문을 자동 번역한 것으로, 번역 오류가 있을 수 있습니다.'},
  es: {loading:'Traduciendo el artículo al español.', error:'No se pudo completar la traducción. Se muestra el original. Vuelve a cargar la página más tarde.', note:'Este documento es una traducción automática del original y puede contener errores.'},
  en: {loading:'Translating the article into English.', error:'Translation could not be completed. The original is shown. Please refresh the page later.', note:'This document has been automatically translated from the original and may contain translation errors.'},
};
export default function InsightTranslation({slug, source, locale, content, publishedAt, revision: initialRevision}: {slug:string; source:Locale; locale:Locale; content:Translation; publishedAt:string; revision:string}) {
  const [result,setResult]=useState<Translation|null>(null);
  const [error,setError]=useState(false);
  const [progress,setProgress]=useState(0);
  useEffect(()=>{
    if(source===locale) return;
    const controller=new AbortController();
    void (async()=>{
      try {
        const cacheKey=JSON.stringify([slug,source,locale,initialRevision]);
        const cached=completed.get(cacheKey);
        if(cached) {setResult(cached);return;}
        const plan=createTranslationDocument(content);const parts:string[]=[];const revision=initialRevision;
        for(let index=0;index<plan.chunks.length;) {
          let response:Response|undefined;
          for(let retry=0;retry<20;retry++) {
            if(controller.signal.aborted) return;
            response=await fetch('/api/insights/translate/',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({slug,source,target:locale,index,revision}),signal:controller.signal});
            if(response.status!==429) break;
            await new Promise<void>(resolve=>{const timer=setTimeout(resolve,3000);controller.signal.addEventListener('abort',()=>{clearTimeout(timer);resolve();},{once:true});});
          }
          if(!response?.ok) throw new Error('Translation failed');
          const data=await response.json();
          if(controller.signal.aborted) return;
          if(data.total!==plan.chunks.length||data.revision!==revision) throw new Error('Post changed');
          const texts=data.texts??[data.text];
          if(!Array.isArray(texts)||!texts.length||texts.length>64||index+texts.length>plan.chunks.length||texts.some(text=>typeof text!=='string')) throw new Error('Invalid translation');
          parts.push(...texts);index+=texts.length;setProgress(Math.round(parts.length/plan.chunks.length*100));
        }
        if(!controller.signal.aborted) {
          const translated=plan.apply(parts);completed.set(cacheKey,translated);
          if(completed.size>20) completed.delete(completed.keys().next().value!);
          setResult(translated);
        }
      }catch {if(!controller.signal.aborted) setError(true);}
    })();
    return ()=>controller.abort();
  },[slug,source,locale,content,initialRevision]);
  const t=labels[locale];
  return <div lang={result?locale:source} data-translated={result?'true':'false'}>
    {source!==locale&&!result&&<p role="status" lang={locale} className="my-4 text-sm text-[#92400e]">{error?t.error:`${t.loading} ${progress}%`}</p>}
    <InsightArticleContent content={result||content} locale={locale} publishedAt={publishedAt} translationNote={result?t.note:undefined}/>
  </div>;
}
