import type { Translation } from './types';
import type { RichNode } from './rich-text';

// Text-only slots keep the authored HTML, CSS, URLs and image references immutable.
const entities: Record<string,string> = {amp:'&',lt:'<',gt:'>',quot:'"',apos:"'",nbsp:' ',ndash:'–',mdash:'—',hellip:'…',copy:'©',reg:'®',bull:'•'};
function decodeText(text:string) {
  return text.replace(/&(#x[\da-f]+|#\d+|[a-z]+);/gi,(original,key:string)=>{
    if(!key.startsWith('#')) return entities[key] ?? original;
    const code=key[1].toLowerCase()==='x'?parseInt(key.slice(2),16):parseInt(key.slice(1),10);
    return code>0&&code<=0x10ffff?String.fromCodePoint(code):original;
  });
}
const escapeText=(text:string)=>text.replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;');
export function createTranslationDocument(content:Translation) {
  const chunks:string[]=[];
  const slot=(value:string,html=false)=>{
    const text=html?decodeText(value):value;
    if(!text.trim()) return ()=>value;
    const start=chunks.length;
    let rest=text.trim();
    while(rest.length>400) {
      const head=rest.slice(0,400);
      const sentence=Math.max(head.lastIndexOf('. '),head.lastIndexOf('? '),head.lastIndexOf('! '));
      const space=head.lastIndexOf(' ');
      const end=sentence>80?sentence+1:space>80?space:400;
      chunks.push(rest.slice(0,end));rest=rest.slice(end).trimStart();
    }
    chunks.push(rest);const end=chunks.length;
    return (translated:string[])=>{
      const result=(text.match(/^\s*/)?.[0]||'')+translated.slice(start,end).join(' ')+(text.match(/\s*$/)?.[0]||'');
      return html?escapeText(result):result;
    };
  };
  const title=slot(content.title),summary=slot(content.summary);
  let body:(values:string[])=>Partial<Translation>;
  if(content.bodyHtml) {
    // Consume complete tags (including quoted >), comments and raw-text containers.
    const tokens=content.bodyHtml.match(/<!--[\s\S]*?(?:-->|$)|<(script|style|title|textarea|template|noscript)\b[^>]*>[\s\S]*?<\/\1\s*>|<(?:"[^"]*"|'[^']*'|[^'">])*>|[^<]+|</gi)||[];
    const render=tokens.map(token=>token.startsWith('<')?()=>token:slot(token,true));
    body=values=>({bodyHtml:render.map(fn=>fn(values)).join(''),body:content.body});
  } else if(content.bodyRich) {
    const walk=(nodes:RichNode[]):((values:string[])=>RichNode[])=>{
      const render=nodes.map(node=>{
        if(typeof node==='string') {const text=slot(node);return (values:string[])=>text(values);}
        const children=node.children?walk(node.children):null;
        const caption=node.caption?slot(node.caption):null;
        return (values:string[]):RichNode=>({...node,...(children?{children:children(values)}:{}),...(caption?{caption:caption(values)}:{})});
      });return values=>render.map(fn=>fn(values));
    };
    const render=walk(content.bodyRich);body=values=>({bodyRich:render(values),body:content.body});
  } else {
    const render=content.body.split(/(\n+)/).map(value=>slot(value));
    body=values=>({body:render.map(fn=>fn(values)).join('')});
  }
  return {chunks,apply(values:string[]):Translation {
    if(values.length!==chunks.length||values.some(value=>typeof value!=='string')) throw new Error('Incomplete translation');
    const translatedBody=body(values);
    if(translatedBody.bodyHtml && translatedBody.bodyHtml.length>200000) throw new Error('Translated document is too large');
    return {...content,title:title(values),summary:summary(values),...translatedBody};
  }};
}
