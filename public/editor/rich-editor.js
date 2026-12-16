/* Ported from the owned 12TMMS editor. Insights adapter: 20 images, private media URLs, empty draft support. */
/* Small rich-text toolbar backed by a strictly allowlisted document tree. */
(() => {
  const labels={
    ko:['사진','문단','글꼴','크기','굵게','기울임','밑줄','취소선','글자색','배경색','왼쪽 정렬','가운데 정렬','오른쪽 정렬','양쪽 정렬','인용','표','링크','글머리 목록','번호 목록','구분선','서식 지우기','실행 취소','다시 실행','위치','본문','제목 1','제목 2','기본서체','명조체','고정폭','삽입','취소','주소','표 행 수','표 열 수','표시할 글자','올바른 주소를 입력하세요.','내용을 입력해 주세요.'],
    es:['Foto','Párrafo','Fuente','Tamaño','Negrita','Cursiva','Subrayado','Tachado','Color de texto','Color de fondo','Alinear izquierda','Centrar','Alinear derecha','Justificar','Cita','Tabla','Enlace','Viñetas','Lista numerada','Separador','Quitar formato','Deshacer','Rehacer','Ubicación','Texto','Título 1','Título 2','Predeterminada','Serif','Monoespaciada','Insertar','Cancelar','Dirección','Filas','Columnas','Texto del enlace','Introduce una dirección válida.','Escribe contenido.'],
    en:['Photo','Paragraph','Font','Size','Bold','Italic','Underline','Strikethrough','Text color','Highlight','Align left','Align center','Align right','Justify','Quote','Table','Link','Bulleted list','Numbered list','Divider','Clear formatting','Undo','Redo','Location','Body','Heading 1','Heading 2','Default font','Serif','Monospace','Insert','Cancel','Address','Rows','Columns','Link text','Enter a valid address.','Enter content.']
  };
  const escape=v=>String(v).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  const icons={photo:'▧',bold:'<b>B</b>',italic:'<i>I</i>',underline:'<u>U</u>',strikeThrough:'<s>S</s>',justifyLeft:'☰',justifyCenter:'≡',justifyRight:'☰',justifyFull:'▤',quote:'❝',table:'⊞',link:'↗',insertUnorderedList:'• ≡',insertOrderedList:'1. ≡',insertHorizontalRule:'—',removeFormat:'T×',undo:'↶',redo:'↷',location:'⌖'};
  const svg=paths=>`<svg viewBox="0 0 24 24" aria-hidden="true">${paths}</svg>`;
  icons.photo=svg('<rect x="3" y="3" width="18" height="18" rx="2"/><circle cx="8" cy="8" r="1.5"/><path d="m4 18 5-5 4 3 4-6 4 7"/>');
  icons.insertUnorderedList=svg('<circle cx="4" cy="6" r="1"/><circle cx="4" cy="12" r="1"/><circle cx="4" cy="18" r="1"/><path d="M9 6h12M9 12h12M9 18h12"/>');
  icons.insertOrderedList=svg('<path d="m2 4 2-1v6M2 9h4M2 14c0-3 5-3 4 0l-4 5h4M10 6h11M10 12h11M10 18h11"/>');
  icons.table=svg('<rect x="3" y="3" width="18" height="18" rx="1"/><path d="M3 10h18M10 3v18"/>');
  icons.link=svg('<path d="m9 15 6-6M8 17l-2 2a4 4 0 0 1-5-5l5-5a4 4 0 0 1 5 0M13 15a4 4 0 0 0 5 0l5-5a4 4 0 0 0-5-5l-2 2" transform="translate(0 -1) scale(.95)"/>');
  icons.location=svg('<path d="M19 10c0 5-7 11-7 11S5 15 5 10a7 7 0 1 1 14 0Z"/><circle cx="12" cy="10" r="2.5"/>');
  icons.justifyLeft=svg('<path d="M3 5h18M3 10h12M3 15h18M3 20h12"/>');
  icons.justifyCenter=svg('<path d="M3 5h18M6 10h12M3 15h18M6 20h12"/>');
  icons.justifyRight=svg('<path d="M3 5h18M9 10h12M3 15h18M9 20h12"/>');
  icons.justifyFull=svg('<path d="M3 5h18M3 10h18M3 15h18M3 20h18"/>');
  function color(value){if(/^#[a-f0-9]{6}$/i.test(value))return value;const m=value.match(/^rgb\((\d+),\s*(\d+),\s*(\d+)\)$/);return m?'#'+m.slice(1).map(n=>Number(n).toString(16).padStart(2,'0')).join(''):undefined;}
  function fromDOM(root){
    function read(node){
      if(!node)return null;
      if(node.nodeType===3)return node.textContent;
      if(node.nodeType!==1||node.hasAttribute('data-editor-control'))return null;
      if(node.hasAttribute('data-photo-frame'))return read(node.querySelector('img[data-photo]'));
      let tag=node.tagName.toLowerCase();
      // Exported image figures carry their caption/link metadata on the image.
      if(tag==='figure'&&node.querySelector('img[data-photo]'))return read(node.querySelector('img[data-photo]'));
      if(['script','style','iframe','object','embed','svg','math','form','input','button','textarea','select','option','link','meta','base','template','noscript'].includes(tag))return null;
      if(tag==='img'){const photo=Number(node.dataset.photo);return Number.isInteger(photo)&&node.hasAttribute('data-photo')?{tag,photo,...Object.fromEntries(['caption','align','layout','href'].filter(key=>node.dataset[key]).map(key=>[key,node.dataset[key]])),...(node.dataset.width?{width:Number(node.dataset.width)}:{})}:null;}
      const children=[...node.childNodes].map(read).filter(n=>n!==null).flat();
      const allowed=['p','div','h2','h3','h4','span','strong','b','em','i','u','s','strike','sub','sup','blockquote','ul','ol','li','br','hr','table','thead','tbody','tr','td','th','a','font'];
      if(!allowed.includes(tag))return children;
      const style={};for(const key of ['color','backgroundColor']){const c=color(node.style[key]|| (key==='color'?node.getAttribute('color')||'':''));if(c)style[key]=c;}
      const family=(node.style.fontFamily||node.getAttribute('face')||'').replace(/["']/g,'');if(TMMSRich.fonts.includes(family))style.fontFamily=family;
      const size=node.style.fontSize||({'1':'12px','2':'14px','3':'16px','4':'18px','5':'24px','6':'32px','7':'48px'}[node.getAttribute('size')]);if(TMMSRich.sizes.includes(size))style.fontSize=size;
      const align=node.style.textAlign||node.getAttribute('align');if(['left','center','right','justify'].includes(align))style.textAlign=align;
      if(tag==='font')tag='span';
      let inner=children;
      if(['bold','700'].includes(node.style.fontWeight))inner=[{tag:'strong',children:inner}];
      if(node.style.fontStyle==='italic')inner=[{tag:'em',children:inner}];
      if(node.style.textDecoration.includes('underline'))inner=[{tag:'u',children:inner}];
      const result={tag,children:inner};if(node.hasAttribute('data-image-row'))result.imageRow=true;if(Object.keys(style).length)result.style=style;if(tag==='a')result.href=node.getAttribute('href')||'';return result;
    }
    return TMMSRich.normalize([...root.childNodes].map(read).filter(n=>n!==null).flat());
  }
  window.createMissionRichEditor=function(editor,toolbar,{language='ko',document:doc,text='',getImages,onPhoto,onFiles,getCover,onCover,onRemovePhoto,coverLabels,onCommand}){
    const t=labels[language]||labels.ko;
    editor.innerHTML=doc?TMMSRich.html(doc,getImages()):escape(text).replace(/\n/g,'<br>');
    let savedRange=null;
    function remember(){const selection=window.getSelection();if(selection.rangeCount&&editor.contains(selection.anchorNode)&&editor.contains(selection.focusNode))savedRange=selection.getRangeAt(0).cloneRange();}
    function restore(){editor.focus();const selection=window.getSelection();selection.removeAllRanges();if(savedRange&&editor.contains(savedRange.commonAncestorContainer)){selection.addRange(savedRange);}else{const range=document.createRange();range.selectNodeContents(editor);range.collapse(false);selection.addRange(range);}}
    function command(name,value){if(onCommand?.(name,value))return;restore();document.execCommand('styleWithCSS',false,false);document.execCommand(name,false,value);remember();update();}
    function update(){toolbar.querySelectorAll('[data-command]').forEach(button=>{if(['bold','italic','underline','strikeThrough','insertUnorderedList','insertOrderedList'].includes(button.dataset.command)){button.setAttribute('aria-pressed',String(document.queryCommandState(button.dataset.command)));}});}
    const button=(key,index,cmd=key)=>`<button type="button" data-${cmd===key?'command':'action'}="${key}" title="${escape(t[index])}" aria-label="${escape(t[index])}">${icons[key]}</button>`;
    const special=(key,index)=>`<button type="button" data-action="${key}" title="${escape(t[index])}" aria-label="${escape(t[index])}">${icons[key]}</button>`;
    toolbar.innerHTML=`${special('photo',0)}<select data-format aria-label="${t[1]}" title="${t[1]}"><option value="p">${t[24]}</option><option value="h2">${t[25]}</option><option value="h3">${t[26]}</option></select><select data-font aria-label="${t[2]}" title="${t[2]}">${TMMSRich.fonts.map((font,i)=>`<option value="${font}">${t[27+i]}</option>`).join('')}</select><select data-size aria-label="${t[3]}" title="${t[3]}"><option value="2">14</option><option value="4" selected>18</option><option value="5">24</option><option value="6">32</option></select><span class="rich-separator"></span>${button('bold',4)}${button('italic',5)}${button('underline',6)}${button('strikeThrough',7)}<label class="rich-color" title="${t[8]}">A<input type="color" data-color="foreColor" value="#333333" aria-label="${t[8]}"></label><label class="rich-color rich-highlight" title="${t[9]}">T<input type="color" data-color="hiliteColor" value="#fff2a8" aria-label="${t[9]}"></label><span class="rich-separator"></span>${button('justifyLeft',10)}${button('justifyCenter',11)}${button('justifyRight',12)}${button('justifyFull',13)}<span class="rich-separator"></span>${special('quote',14)}${special('table',15)}${special('link',16)}${button('insertUnorderedList',17)}${button('insertOrderedList',18)}${button('insertHorizontalRule',19)}${special('location',23)}${button('removeFormat',20)}${button('undo',21)}${button('redo',22)}`;
    toolbar.addEventListener('mousedown',e=>{remember();if(e.target.closest('button'))e.preventDefault();});
    toolbar.querySelectorAll('[data-command]').forEach(b=>b.onclick=()=>command(b.dataset.command));
    toolbar.querySelector('[data-format]').onchange=e=>command('formatBlock',e.target.value);
    toolbar.querySelector('[data-font]').onchange=e=>command('fontName',e.target.value);
    toolbar.querySelector('[data-size]').onchange=e=>command('fontSize',e.target.value);
    toolbar.querySelectorAll('[data-color]').forEach(input=>{input.oninput=()=>command(input.dataset.color,input.value);});
    toolbar.querySelector('[data-action=photo]').onclick=()=>{remember();onPhoto();};
    toolbar.querySelector('[data-action=quote]').onclick=()=>command('formatBlock','blockquote');
    function dialog(kind){
      remember();const box=document.createElement('dialog');box.className='rich-dialog';
      box.innerHTML=`<h3>${escape(t[kind==='table'?15:kind==='location'?23:16])}</h3>${kind==='table'?`<label>${t[33]}<input data-rows type="number" min="1" max="10" value="3"></label><label>${t[34]}<input data-cols type="number" min="1" max="6" value="3"></label>`:`<label>${t[32]}<input data-url type="${kind==='link'?'url':'text'}" placeholder="${kind==='link'?'https://':'Monterrey, México'}"></label><label>${t[35]}<input data-label></label>`}<p role="alert"></p><div class="board-actions"><button type="button" data-apply class="board-button">${t[30]}</button><button type="button" data-cancel class="board-button secondary">${t[31]}</button></div>`;
      document.body.append(box);box.addEventListener('close',()=>box.remove());box.querySelector('[data-cancel]').onclick=()=>{box.close();restore();};
      box.querySelector('[data-apply]').onclick=()=>{
        let content;
        if(kind==='table'){const rows=Number(box.querySelector('[data-rows]').value),cols=Number(box.querySelector('[data-cols]').value);if(!Number.isInteger(rows)||!Number.isInteger(cols)||rows<1||rows>10||cols<1||cols>6)return;content='<table><tbody>'+Array.from({length:rows},()=>'<tr>'+Array.from({length:cols},()=>'<td><br></td>').join('')+'</tr>').join('')+'</tbody></table><p><br></p>';}
        else {const value=box.querySelector('[data-url]').value.trim();const href=kind==='location'&&value?'https://www.google.com/maps/search/?api=1&query='+encodeURIComponent(value):TMMSRich.safeLink(value);if(!href){box.querySelector('[role=alert]').textContent=t[36];return;}const label=box.querySelector('[data-label]').value.trim()||value;content=`<a href="${escape(href)}" target="_blank" rel="noopener noreferrer">${escape(label)}</a> `;}
        box.close();command('insertHTML',content);
      };box.showModal();box.querySelector('input').focus();
    }
    for(const kind of ['table','link','location'])toolbar.querySelector(`[data-action=${kind}]`).onclick=()=>dialog(kind);
    editor.addEventListener('keyup',()=>{remember();update();});editor.addEventListener('mouseup',()=>{remember();update();});editor.addEventListener('input',remember);editor.addEventListener('blur',remember);
    editor.addEventListener('paste',event=>{if(event.target.closest('[data-editor-control]'))return;event.preventDefault();remember();const files=[...event.clipboardData.files].filter(file=>file.type.startsWith('image/'));if(files.length){onFiles(files);return;}const plain=event.clipboardData.getData('text/plain');command('insertText',plain);});
    let draggedPhoto=null,dropTarget=null,dropSide=null,pendingFileDrop=null;
    const clearDrop=()=>{editor.querySelectorAll('[data-drop-side]').forEach(n=>delete n.dataset.dropSide);dropTarget=null;dropSide=null;};
    const findDrop=(x,y)=>{clearDrop();const target=document.elementFromPoint(x,y)?.closest('[data-photo-frame]');if(!target||target===draggedPhoto||!editor.contains(target))return;const r=target.querySelector('img').getBoundingClientRect();dropSide=x<r.left+r.width*.3?'left':x>r.right-r.width*.3?'right':y<r.top+r.height/2?'above':'below';dropTarget=target;target.dataset.dropSide=dropSide;};
    const tidyRows=()=>editor.querySelectorAll('[data-image-row]').forEach(row=>{if(row.children.length===1)row.replaceWith(row.firstElementChild);else if(!row.children.length)row.remove();});
    const placePhoto=()=>{const source=draggedPhoto,target=dropTarget,side=dropSide;clearDrop();draggedPhoto=null;if(!source||!target)return;
      if(side==='left'||side==='right'){
        let row=target.closest('[data-image-row]');if(!row){row=document.createElement('div');row.className='mission-image-row';row.dataset.imageRow='';target.before(row);row.append(target);}
        side==='left'?target.before(source):target.after(source);
        [...row.children].forEach(frame=>{const img=frame.querySelector('img[data-photo]');img.dataset.layout='block';img.dataset.align='left';if(!img.dataset.width)img.dataset.width=Math.max(20,Math.min(100,Math.round(40*(img.naturalWidth/img.naturalHeight||1))));});
      }else{const anchor=target.closest('[data-image-row]')||target;side==='above'?anchor.before(source):anchor.after(source);}
      tidyRows();refreshPhotos();remember();
    };
    editor.addEventListener('dragstart',event=>{const img=event.target.closest('img[data-photo]');if(!img)return;draggedPhoto=img.closest('[data-photo-frame]');event.dataTransfer.effectAllowed='move';event.dataTransfer.setData('text/plain','12tmms-photo');});
    editor.addEventListener('dragover',event=>{
      if(!editor.isContentEditable||(!draggedPhoto&&![...event.dataTransfer.types].includes('Files')))return;
      event.preventDefault();event.dataTransfer.dropEffect=draggedPhoto?'move':'copy';findDrop(event.clientX,event.clientY);
    });
    editor.addEventListener('drop',event=>{
      event.preventDefault();if(!editor.isContentEditable)return;
      if(draggedPhoto){findDrop(event.clientX,event.clientY);placePhoto();return;}
      const files=[...event.dataTransfer.files].filter(file=>file.type.startsWith('image/'));
      if(!files.length){clearDrop();return;}
      findDrop(event.clientX,event.clientY);pendingFileDrop=dropTarget?{target:dropTarget,side:dropSide}:null;
      const caret=pendingFileDrop?null:document.caretPositionFromPoint?.(event.clientX,event.clientY);
      const range=caret?document.createRange():document.caretRangeFromPoint?.(event.clientX,event.clientY);
      if(caret){range.setStart(caret.offsetNode,caret.offset);range.collapse(true);}
      if(pendingFileDrop){const insertion=document.createRange();insertion.selectNodeContents(editor);insertion.collapse(false);const selection=window.getSelection();selection.removeAllRanges();selection.addRange(insertion);}
      if(!pendingFileDrop&&range&&editor.contains(range.startContainer)){const selection=window.getSelection();selection.removeAllRanges();selection.addRange(range);}
      remember();clearDrop();onFiles(files);
    });
    editor.addEventListener('dragleave',event=>{if(!editor.contains(event.relatedTarget))clearDrop();});
    editor.addEventListener('dragend',()=>{clearDrop();draggedPhoto=null;});
    function refreshPhotos(){
      editor.querySelectorAll('img[data-photo]').forEach(img=>{
        const index=Number(img.dataset.photo);let frame=img.closest('[data-photo-frame]');
        if(!frame){frame=img.closest('figure.mission-image');if(frame){img.remove();frame.replaceChildren(img);}else{frame=document.createElement('figure');img.replaceWith(frame);frame.append(img);}frame.dataset.photoFrame='';frame.contentEditable='false';const button=document.createElement('button');button.type='button';button.className='inline-cover-toggle';button.dataset.editorControl='';frame.append(button);}
        // Keep the figure out of image-only paragraph wrappers in the live editor too.
        while(!frame.parentElement.hasAttribute('data-image-row')&&frame.parentElement!==editor&&['P','DIV','SPAN'].includes(frame.parentElement.tagName)&&[...frame.parentElement.childNodes].every(n=>n===frame||(n.nodeType===3&&!n.textContent.trim())||n.nodeName==='BR'))frame.parentElement.replaceWith(frame);
        const photoLabels=({ko:['이미지 설명을 입력하세요','이미지 배치','왼쪽','가운데','오른쪽','이미지와 글','글 위아래','이미지 왼쪽 · 글 오른쪽','이미지 오른쪽 · 글 왼쪽','링크','링크 삭제'],es:['Escribe una descripción','Alineación','Izquierda','Centro','Derecha','Imagen y texto','Arriba y abajo','Imagen izquierda · texto derecha','Imagen derecha · texto izquierda','Enlace','Quitar enlace'],en:['Add an image caption','Image alignment','Left','Center','Right','Image and text','Above and below','Image left · text right','Image right · text left','Link','Remove link']})[language];
        const applyLayout=()=>{frame.dataset.align=img.dataset.align||'left';frame.dataset.layout=img.dataset.layout||'block';
          if(frame.dataset.layout.startsWith('wrap-')){
            const blank=n=>n.nodeType===3?!n.textContent.trim():n.nodeName==='BR'||(['P','DIV','SPAN'].includes(n.nodeName)&&[...n.childNodes].every(blank));
            const spacers=[];let next=frame.nextSibling;while(next&&blank(next)){spacers.push(next);next=next.nextSibling;}if(next)spacers.forEach(n=>n.remove());
          }
          requestAnimationFrame(()=>syncHandles());};applyLayout();
        if(!frame.querySelector('.image-caption-input')){
          const caption=document.createElement('textarea');caption.className='image-caption-input';caption.dataset.editorControl='';caption.rows=1;caption.maxLength=300;caption.placeholder=photoLabels[0];caption.setAttribute('aria-label',photoLabels[0]);caption.value=img.dataset.caption||'';caption.oninput=()=>{img.dataset.caption=caption.value;caption.style.height='auto';caption.style.height=caption.scrollHeight+'px';};frame.append(caption);
          const tools=document.createElement('div');tools.className='image-context-tools';tools.dataset.editorControl='';tools.setAttribute('role','toolbar');tools.setAttribute('aria-label',photoLabels[1]);
          const icon=content=>`<svg viewBox="0 0 24 24" aria-hidden="true" focusable="false">${content}</svg>`;
          const line='<path d="M3 3h18M3 21h18"/>';
          const alignIcons=[3,8,13].map(x=>icon(line+`<rect x="${x}" y="8" width="8" height="8" rx="1" fill="currentColor" stroke="none"/>`));
          const layoutIcons=[icon(line+'<rect x="3" y="8" width="18" height="8" rx="1" fill="currentColor" stroke="none"/>'),icon('<rect x="3" y="3" width="8" height="8" rx="1" fill="currentColor" stroke="none"/><path d="M15 4h6M15 9h6M3 15h18M3 21h18"/>'),icon('<rect x="13" y="3" width="8" height="8" rx="1" fill="currentColor" stroke="none"/><path d="M3 4h6M3 9h6M3 15h18M3 21h18"/>')];
          const linkIcon=icon('<path d="M10 13a5 5 0 0 0 7 0l3-3a5 5 0 0 0-7-7l-2 2M14 11a5 5 0 0 0-7 0l-3 3a5 5 0 0 0 7 7l2-2"/>');
          const unlinkIcon=icon('<path d="m3 3 18 18M9 5l2-2a5 5 0 0 1 7 7l-1 1M7 13l-3 3a4 4 0 0 0 6 6l3-3M3 9H1M9 3V1"/>');
          const button=(attribute,value,label,svg)=>`<button type="button" ${attribute}${value?`="${value}"`:''} title="${escape(label)}" aria-label="${escape(label)}">${svg}</button>`;
          tools.innerHTML=['left','center','right'].map((v,i)=>button('data-image-align',v,photoLabels[i+2],alignIcons[i])).join('')+'<span class="image-tool-separator" aria-hidden="true"></span>'+['block','wrap-left','wrap-right'].map((v,i)=>button('data-image-layout',v,photoLabels[i+6],layoutIcons[i])).join('')+'<span class="image-tool-separator" aria-hidden="true"></span>'+button('data-image-link','',photoLabels[9],linkIcon)+button('data-image-unlink','',photoLabels[10],unlinkIcon)+button('data-image-delete','',({ko:'사진 삭제',es:'Eliminar foto',en:'Delete photo'})[language],icon('<path d="M4 6h16M9 6V3h6v3M6 6l1 15h10l1-15M10 10v7M14 10v7"/>'));frame.append(tools);
          const syncButtons=()=>{tools.querySelectorAll('[data-image-align]').forEach(b=>b.setAttribute('aria-pressed',String((img.dataset.layout||'block')==='block'&&b.dataset.imageAlign===(img.dataset.align||'left'))));tools.querySelectorAll('[data-image-layout]').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.imageLayout===(img.dataset.layout||'block'))));};syncButtons();
          tools.querySelectorAll('[data-image-align]').forEach(b=>b.onclick=()=>{img.dataset.align=b.dataset.imageAlign;img.dataset.layout='block';syncButtons();applyLayout();});
          tools.querySelectorAll('[data-image-layout]').forEach(b=>b.onclick=()=>{img.dataset.layout=b.dataset.imageLayout;if(img.dataset.layout!=='block'&&!img.dataset.width){img.dataset.width=50;applyWidth();}syncButtons();applyLayout();});
          tools.querySelector('[data-image-delete]').onclick=()=>onRemovePhoto?.(Number(img.dataset.photo));
          tools.querySelector('[data-image-unlink]').onclick=()=>{delete img.dataset.href;tools.querySelector('[data-image-link]').setAttribute('aria-pressed','false');};
          tools.querySelector('[data-image-link]').setAttribute('aria-pressed',String(!!img.dataset.href));
          tools.querySelector('[data-image-link]').onclick=()=>{
            const box=document.createElement('dialog');box.className='rich-dialog';box.innerHTML=`<h3>${photoLabels[9]}</h3><label>URL<input data-url type="url" placeholder="https://" value="${escape(img.dataset.href||'')}"></label><p role="alert"></p><div class="board-actions"><button type="button" data-apply class="board-button">${t[30]}</button><button type="button" data-cancel class="board-button secondary">${t[31]}</button></div>`;document.body.append(box);box.addEventListener('close',()=>box.remove());box.querySelector('[data-cancel]').onclick=()=>box.close();box.querySelector('[data-apply]').onclick=()=>{const href=TMMSRich.safeLink(box.querySelector('input').value.trim());if(!href){box.querySelector('[role=alert]').textContent=t[36];return;}img.dataset.href=href;tools.querySelector('[data-image-link]').setAttribute('aria-pressed','true');box.close();};box.showModal();box.querySelector('input').focus();
          };
        }
        const syncHandles=()=>{frame.style.setProperty('--photo-height',img.getBoundingClientRect().height+'px');const tools=frame.querySelector('.image-context-tools'),bounds=editor.getBoundingClientRect(),photo=frame.getBoundingClientRect();if(tools){const width=Math.min(400,bounds.width);tools.style.width=width+'px';tools.style.right='auto';tools.style.left=Math.max(bounds.left-photo.left,Math.min(0,bounds.right-photo.left-width))+'px';}};img.onload=syncHandles;
        const applyWidth=()=>{frame.style.width=img.dataset.width+'%';frame.style.setProperty('--image-weight',img.dataset.width);img.style.width='100%';img.style.height='auto';syncHandles();};
        if(img.dataset.width)applyWidth();
        if(!frame.querySelector('[data-resize]')){
          const label=({ko:'사진 크기 조절',es:'Cambiar tamaño de imagen',en:'Resize image'})[language]||'Resize image';
          for(const direction of ['nw','n','ne','e','se','s','sw','w']){
            const handle=document.createElement('button');handle.type='button';handle.className='photo-resize-handle';handle.dataset.resize=direction;handle.dataset.editorControl='';handle.setAttribute('aria-label',label+' '+direction);frame.append(handle);
            handle.onpointerdown=event=>{
              event.preventDefault();event.stopPropagation();
              const rect=img.getBoundingClientRect(),parentWidth=frame.parentElement.clientWidth;
              const startX=event.clientX,startY=event.clientY;
              try{handle.setPointerCapture(event.pointerId);}catch{}
              const move=e=>{
                let delta;
                if(direction==='n'||direction==='s')delta=(e.clientY-startY)*(direction==='n'?-1:1)*rect.width/rect.height;
                else {delta=(e.clientX-startX)*(direction.includes('w')?-1:1);if(direction.length===2){const vertical=(e.clientY-startY)*(direction.includes('n')?-1:1)*rect.width/rect.height;if(Math.abs(vertical)>Math.abs(delta))delta=vertical;}}
                const row=frame.closest('[data-image-row]');let size=(rect.width+delta)/parentWidth*100;
                if(row){const others=[...row.children].filter(n=>n!==frame).reduce((sum,n)=>sum+(Number(n.querySelector('img').dataset.width)||50),0),available=parentWidth-10*(row.children.length-1),wanted=Math.max(1,Math.min(available-1,rect.width+delta));size=others*wanted/(available-wanted);}
                img.dataset.width=Math.max(20,Math.min(100,Math.round(size)));applyWidth();
              };
              const stop=()=>{handle.removeEventListener('pointermove',move);handle.removeEventListener('pointerup',stop);handle.removeEventListener('pointercancel',stop);};
              handle.addEventListener('pointermove',move);handle.addEventListener('pointerup',stop);handle.addEventListener('pointercancel',stop);
            };
            handle.onkeydown=event=>{if(!['ArrowLeft','ArrowRight','ArrowUp','ArrowDown'].includes(event.key))return;event.preventDefault();const current=Number(img.dataset.width)||Math.round(img.getBoundingClientRect().width/frame.parentElement.clientWidth*100);img.dataset.width=Math.max(20,Math.min(100,current+(['ArrowLeft','ArrowUp'].includes(event.key)?-1:1)));applyWidth();};
          }
        }
        const selected=getCover()===index,locked=getCover()!==-1&&!selected;
        frame.classList.toggle('is-cover',selected);const button=frame.querySelector('.inline-cover-toggle');button.textContent=selected?'✓ '+coverLabels.selected+' · '+({ko:'해제',es:'Desmarcar',en:'Deselect'})[language]:coverLabels.choose;button.setAttribute('aria-pressed',String(selected));button.disabled=locked;button.title=locked?coverLabels.locked:button.textContent;button.onpointerdown=event=>event.stopPropagation();button.onclick=event=>{event.preventDefault();event.stopPropagation();onCover(Number(img.dataset.photo));};img.onclick=()=>{editor.querySelectorAll('[data-photo-frame]').forEach(node=>node.classList.toggle('is-resizing',node===frame));syncHandles();};img.style.cursor='pointer';img.draggable=true;syncHandles();
        if(!frame.querySelector('.photo-move-handle')){
          const move=document.createElement('button');move.type='button';move.className='photo-move-handle';move.dataset.editorControl='';move.textContent='✥';move.title=({ko:'드래그하여 사진 이동 · 좌우에 놓으면 나란히 배치',es:'Arrastra al lado de otra foto para agrupar',en:'Drag beside another photo to group'})[language];move.setAttribute('aria-label',move.title);frame.append(move);
          move.onpointerdown=event=>{event.preventDefault();event.stopPropagation();draggedPhoto=frame;move.setPointerCapture(event.pointerId);};
          move.onpointermove=event=>{if(draggedPhoto===frame)findDrop(event.clientX,event.clientY);};
          move.onpointerup=()=>{if(draggedPhoto===frame)placePhoto();};move.onpointercancel=()=>{clearDrop();draggedPhoto=null;};
        }
      });
    }
    editor.addEventListener('pointerdown',event=>{if(!event.target.closest('[data-photo-frame]'))editor.querySelectorAll('.is-resizing').forEach(node=>node.classList.remove('is-resizing'));});
    refreshPhotos();
    return {
      exportHTML(){return TMMSRich.html(fromDOM(editor),getImages()) || '<p><br></p>';},
      importHTML(source){
        if(typeof source!=='string'||source.length>200000||source.includes('\0'))throw Error('VALIDATION');
        // A template is inert: pasted scripts, handlers and remote resources never enter the live document.
        const template=document.createElement('template');template.innerHTML=source;
        template.content.querySelectorAll('script,style,iframe,object,embed,svg,math,form,input,button,textarea,select,option,link,meta,base,template,noscript').forEach(node=>node.remove());
        const images=getImages();
        const absolute=value=>{try{return new URL(value,window.location.href).href;}catch{return null;}};
        template.content.querySelectorAll('img').forEach(img=>{
          const source=img.getAttribute('src');
          const index=source?images.findIndex(url=>absolute(url)===absolute(source)):-1;
          // Only images already uploaded for this post can enter its document tree.
          if(index<0){img.remove();return;}
          img.dataset.photo=String(index);
        });
        const tree=fromDOM(template.content),body=TMMSRich.plain(tree).trim();
        if(body.length>100000)throw Error('VALIDATION');
        const safeHTML=TMMSRich.html(tree,images);
        editor.innerHTML=safeHTML; savedRange=null; refreshPhotos();
        return {body,bodyRich:tree};
      },
      read(){const document=fromDOM(editor);const body=TMMSRich.plain(document).trim();if(body.length>100000){editor.focus();throw Error('VALIDATION');}return {body,bodyRich:document};},
      insertPhotos(indices){
        const destination=pendingFileDrop;pendingFileDrop=null;
        command('insertHTML',indices.map(i=>`<p><img data-photo="${i}" src="${escape(getImages()[i])}" alt=""></p>`).join('')+'<p><br></p>');
        refreshPhotos();
        if(destination&&editor.contains(destination.target)){
          let target=destination.target;
          for(const index of indices){
            draggedPhoto=editor.querySelector(`img[data-photo="${index}"]`)?.closest('[data-photo-frame]');
            const inserted=draggedPhoto;dropTarget=target;dropSide=destination.side;placePhoto();
            if(inserted&&(destination.side==='right'||destination.side==='below'))target=inserted;
          }
        }
      },
      removePhoto(index){editor.querySelectorAll('img[data-photo]').forEach(img=>{const i=Number(img.dataset.photo);if(i===index)(img.closest('[data-photo-frame]')||img).remove();else if(i>index)img.dataset.photo=i-1;});tidyRows();},
      remember,refreshPhotos
    };
  };
})();
