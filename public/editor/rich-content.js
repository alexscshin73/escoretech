/* Ported from the owned 12TMMS editor. Insights adapter: 20 images, private media URLs, empty draft support. */
/* Shared document allowlist: the server stores structured content, never arbitrary HTML. */
(() => {
  const allowed=new Set(['p','div','h2','h3','h4','span','strong','b','em','i','u','s','strike','sub','sup','blockquote','ul','ol','li','br','hr','table','thead','tbody','tr','td','th','a','img']);
  const fonts=['sans-serif','serif','monospace'];
  const sizes=['12px','14px','16px','18px','20px','24px','32px','48px'];
  const esc=value=>String(value).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  const safeLink=value=>{try {const u=new URL(value);return ['https:','http:','mailto:'].includes(u.protocol)?u.href:null;}catch{return null;}};
  function normalize(document){
    let count=0,length=0;
    function walk(nodes,depth){
      if(!Array.isArray(nodes)||depth>20)throw Error('VALIDATION');
      return nodes.map(node=>{
        if(++count>3000)throw Error('VALIDATION');
        if(typeof node==='string'){length+=node.length;if(length>100000||node.includes('\0'))throw Error('VALIDATION');return node;}
        if(!node||!allowed.has(node.tag))throw Error('VALIDATION');
        const result={tag:node.tag};
        if(node.imageRow!==undefined){if(node.tag!=='div'||node.imageRow!==true||!Array.isArray(node.children)||node.children.length<1||node.children.length>6||node.children.some(n=>!n||n.tag!=='img'))throw Error('VALIDATION');result.imageRow=true;}
        if(node.style){const style={};for(const [key,value] of Object.entries(node.style)){
          if((['color','backgroundColor'].includes(key)&&/^#[0-9a-f]{6}$/i.test(value))||(key==='textAlign'&&['left','center','right','justify'].includes(value))||(key==='fontFamily'&&fonts.includes(value))||(key==='fontSize'&&sizes.includes(value)))style[key]=value;
        }if(Object.keys(style).length)result.style=style;}
        if(node.tag==='a'){const href=safeLink(node.href);if(href)result.href=href;}
        if(node.tag==='img'){if(!Number.isInteger(node.photo)||node.photo<0||node.photo>19)throw Error('VALIDATION');result.photo=node.photo;if(node.width!==undefined){if(!Number.isInteger(node.width)||node.width<20||node.width>100)throw Error('VALIDATION');result.width=node.width;}
          if(node.caption!==undefined){if(typeof node.caption!=='string'||node.caption.length>300||node.caption.includes('\0'))throw Error('VALIDATION');result.caption=node.caption;}
          if(node.align!==undefined){if(!['left','center','right'].includes(node.align))throw Error('VALIDATION');result.align=node.align;}
          if(node.layout!==undefined){if(!['block','wrap-left','wrap-right'].includes(node.layout))throw Error('VALIDATION');result.layout=node.layout;}
          if(node.href){const href=safeLink(node.href);if(href)result.href=href;}
        }
        if(!['img','br','hr'].includes(node.tag))result.children=walk(node.children||[],depth+1);
        return result;
      });
    }
    // Image-only paragraphs would produce invalid <p><figure> markup and phantom lines.
    const blank=n=>typeof n==='string'?!n.trim():n.tag==='br'||(['p','div','span'].includes(n.tag)&&(n.children||[]).every(blank));
    function imageFlow(nodes){
      const flat=nodes.flatMap(n=>{
        if(typeof n==='string'||!n.children)return [n];
        const children=imageFlow(n.children),meaningful=children.filter(c=>!blank(c));
        if(!n.imageRow&&['p','div','span'].includes(n.tag)&&meaningful.length===1&&meaningful[0].tag==='img')return meaningful;
        return [{...n,children}];
      });
      return flat.filter((n,i)=>{
        if(!blank(n))return true;
        let previous=i-1;while(previous>=0&&blank(flat[previous]))previous--;
        const image=flat[previous];
        return !(image?.tag==='img'&&image.layout?.startsWith('wrap-')&&flat.slice(i+1).some(next=>!blank(next)));
      });
    }
    return imageFlow(walk(document,0));
  }
  function plain(document){return document.map(n=>typeof n==='string'?n:n.tag==='br'?'\n':n.tag==='img'?(n.caption?n.caption+'\n':''):plain(n.children||[])+(['p','div','h2','h3','h4','li','blockquote','tr'].includes(n.tag)?'\n':'')).join('');}
  function html(document,images=[]){
    return normalize(document).map(n=>{
      if(typeof n==='string')return esc(n);
      if(n.imageRow)return `<div class="mission-image-row" data-image-row>${html(n.children,images)}</div>`;
      if(n.tag==='img'){
        const src=images[n.photo];if(!src||!(/^\/api\/insights\/media\/[a-zA-Z0-9-]+\/?$/.test(src)||/^data:image\/jpeg;base64,[A-Za-z0-9+/=]+$/.test(src)))return '';
        const meta=['caption','align','layout','href'].map(key=>n[key]?` data-${key}="${esc(n[key])}"`:'').join('');
        const img=`<img data-photo="${n.photo}" src="${esc(src)}"${meta}${n.width?` data-width="${n.width}"`:''} style="width:100%;height:auto" alt="${esc(n.caption||'')}" loading="lazy">`;
        return `<figure class="mission-image" data-align="${n.align||'left'}" data-layout="${n.layout||'block'}" style="--image-weight:${n.width||50};${n.width?'width:'+n.width+'%':'width:fit-content'}">${n.href?`<a href="${esc(n.href)}" target="_blank" rel="noopener noreferrer">${img}</a>`:img}${n.caption?`<figcaption>${esc(n.caption)}</figcaption>`:''}</figure>`;
      }
      const style=n.style?' style="'+Object.entries(n.style).map(([k,v])=>k.replace(/[A-Z]/g,c=>'-'+c.toLowerCase())+':'+v).join(';')+'"':'';
      const attrs=n.tag==='a'&&n.href?` href="${esc(n.href)}" target="_blank" rel="noopener noreferrer"`:'';
      return `<${n.tag}${style}${attrs}>`+(['br','hr'].includes(n.tag)?'':html(n.children||[],images)+`</${n.tag}>`);
    }).join('');
  }
  function photoIndices(document){return document.flatMap(n=>typeof n==='string'?[]:n.tag==='img'?[n.photo]:photoIndices(n.children||[]));}
  globalThis.TMMSRich={normalize,plain,html,photoIndices,safeLink,fonts,sizes};
})();
