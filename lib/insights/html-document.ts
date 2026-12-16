/** Raw source is stored for editing, never inserted into the application's DOM. */
export const HTML_DOCUMENT_LIMIT = 200000;
export const HTML_DOCUMENT_TEXT_LIMIT = 100000;

export function isHtmlDocument(source: string) {
  return /<!doctype\s+html\b|<html\b|<style\b/i.test(source);
}

export function validateHtmlDocument(source: unknown): string {
  if (typeof source !== 'string' || source.length > HTML_DOCUMENT_LIMIT || source.includes('\0') || !isHtmlDocument(source)) {
    throw new Error('HTML 문서 형식 또는 길이를 확인해 주세요.');
  }
  return source;
}

// A template is inert, including image loads. Never parse author content in a live subtree.
function documentTemplate(source: string) {
  const template = document.createElement('template');
  template.innerHTML = validateHtmlDocument(source);
  return template;
}

export function htmlDocumentText(source: string) {
  const template = documentTemplate(source);
  template.content.querySelectorAll('style,script,title,template,noscript').forEach(node => node.remove());
  const text = template.content.textContent?.replace(/\s+/g, ' ').trim() || '';
  if (text.length > HTML_DOCUMENT_TEXT_LIMIT) throw new Error('본문이 저장 가능한 크기(100,000자)를 초과했습니다.');
  return text;
}

/** Build an isolated document with author CSS, but only our fixed, nonce-authorized behavior. */
export function htmlDocumentPreview(source: string, nonce: string, locale: string, uploadedImages: Record<string, string> = {}, editable = false) {
  const template = documentTemplate(source);
  template.content.querySelectorAll('script,meta,link,base,iframe,frame,frameset,object,embed,form,template,noscript,svg,math,portal,fencedframe,applet,audio,video,source,track').forEach(node => node.remove());
  for (const element of template.content.querySelectorAll('*')) {
    for (const attribute of Array.from(element.attributes)) {
      const name = attribute.name.toLowerCase();
      if (name.startsWith('on') || ['data-insights-upload', 'contenteditable', 'nonce', 'srcdoc', 'srcset', 'ping', 'action', 'formaction', 'form', 'autofocus', 'background', 'download', 'is'].includes(name)) element.removeAttribute(attribute.name);
    }
    if (element.tagName === 'INPUT' && element.getAttribute('type')?.toLowerCase() !== 'checkbox') { element.remove(); continue; }
    if (element.tagName === 'IMG') {
      const original = element.getAttribute('src') || '';
      const src = uploadedImages[original] || original;
      if (/^\/api\/insights\/media\/[a-f0-9-]{36}\/$/.test(original)) element.setAttribute('data-insights-upload', original);
      if (src !== original) element.setAttribute('src', src);
      if (!/^data:image\/(?:png|jpeg|gif|webp);base64,[a-z0-9+/=\s]+$/i.test(src)) element.removeAttribute('src');
    } else element.removeAttribute('src');
    if (element.tagName === 'A') {
      const href = element.getAttribute('href') || '';
      if (href.startsWith('#')) { element.removeAttribute('target'); }
      else {
        let valid = false;
        try { valid = ['https:', 'http:'].includes(new URL(href).protocol); } catch { /* Relative and executable URLs are not external references. */ }
        if (!valid) element.removeAttribute('href');
        element.setAttribute('target', '_blank');
        element.setAttribute('rel', 'noopener noreferrer');
      }
    } else element.removeAttribute('href');
  }
  // No author scripts, inline handlers, external resources, forms, nested frames or same-origin access.
  const policy = `default-src 'none'; script-src 'nonce-${nonce}'; style-src 'unsafe-inline'; img-src data:; font-src 'none'; connect-src 'none'; frame-src 'none'; object-src 'none'; base-uri 'none'; form-action 'none'`;
  const language = ['ko', 'en', 'es'].includes(locale) ? locale : 'ko';
  const editorBootstrap = editable ? `
    const token = ${JSON.stringify(nonce)};
    document.body.contentEditable = 'true';
    document.body.setAttribute('role', 'textbox');
    document.body.setAttribute('aria-label', 'HTML 문서 편집');
    document.body.setAttribute('aria-multiline', 'true');
    document.querySelectorAll('style,script').forEach(node => node.contentEditable = 'false');
    let savedRange = null;
    function remember() {
      const selection = getSelection();
      if (selection.rangeCount && document.body.contains(selection.anchorNode)) savedRange = selection.getRangeAt(0).cloneRange();
    }
    function restore() {
      document.body.focus(); const selection = getSelection(); selection.removeAllRanges();
      if (savedRange && document.body.contains(savedRange.commonAncestorContainer)) selection.addRange(savedRange);
      else { const range = document.createRange(); range.selectNodeContents(document.body); range.collapse(false); selection.addRange(range); }
    }
    function publish() {
      const clone = document.body.cloneNode(true);
      clone.querySelectorAll('script,[data-insights-editor-control]').forEach(node => node.remove());
      clone.querySelectorAll('[data-insights-upload]').forEach(node => { node.setAttribute('src', node.getAttribute('data-insights-upload')); node.removeAttribute('data-insights-upload'); });
      clone.querySelectorAll('[contenteditable]').forEach(node => node.removeAttribute('contenteditable'));
      parent.postMessage({type:'insights-html-edit', token, source:'<!doctype html><html><body>' + clone.innerHTML + '</body></html>'}, '*');
    }
    document.addEventListener('selectionchange', remember);
    document.addEventListener('input', event => { if (!(event.target instanceof HTMLInputElement && event.target.type === 'checkbox')) publish(); });
    document.addEventListener('click', event => { if (event.target.closest('a')) event.preventDefault(); });
    document.addEventListener('paste', event => {
      event.preventDefault();
      if (!document.body.isContentEditable) return;
      remember();
      const files = Array.from(event.clipboardData.files).filter(file => file.type.startsWith('image/'));
      if (files.length) { parent.postMessage({type:'insights-html-files', token, files}, '*'); return; }
      document.execCommand('insertText', false, event.clipboardData.getData('text/plain'));
      publish();
    });
    document.addEventListener('drop', event => event.preventDefault());
    let cover = '';
    function refreshCoverButtons() {
      document.querySelectorAll('[data-insights-editor-control]').forEach(node => node.remove());
      document.querySelectorAll('img[data-insights-upload]').forEach(img => {
        const url = img.getAttribute('data-insights-upload');
        const button = document.createElement('button'); button.type = 'button';
        button.setAttribute('data-insights-editor-control', ''); button.contentEditable = 'false';
        button.textContent = cover === url ? '대표 이미지' : '대표 이미지로';
        button.setAttribute('aria-pressed', String(cover === url));
        button.disabled = !document.body.isContentEditable;
        button.title = button.textContent;
        button.style.cssText = 'display:block;background:#fff;color:#24366e;border:1px solid #24366e;border-radius:6px;padding:6px 12px;margin:6px 0;font:14px sans-serif;cursor:pointer';
        button.addEventListener('click', event => { event.preventDefault(); parent.postMessage({type:'insights-html-cover', token, url}, '*'); });
        img.after(button);
      });
    }
    window.addEventListener('message', event => {
      if (event.source !== parent || event.data?.token !== token) return;
      const message = event.data;
      if (message.type === 'insights-html-disabled') { document.body.contentEditable = String(!message.disabled); refreshCoverButtons(); return; }
      if (message.type === 'insights-html-media') {
        cover = typeof message.cover === 'string' ? message.cover : '';
        document.querySelectorAll('img[data-insights-upload]').forEach(img => {
          const data = message.images[img.getAttribute('data-insights-upload')];
          if (typeof data === 'string' && /^data:image\\/(png|jpeg|webp);base64,/.test(data)) img.src = data;
        });
        refreshCoverButtons(); return;
      }
      if (document.body.isContentEditable && message.type === 'insights-html-command') {
        const commands = ['bold','italic','underline','strikeThrough','undo','redo','justifyLeft','justifyCenter','justifyRight','justifyFull','insertUnorderedList','insertOrderedList','insertHorizontalRule','removeFormat'];
        const values = {formatBlock:['p','h2','h3','blockquote'],fontName:['sans-serif','serif','monospace'],fontSize:['2','4','5','6']};
        let value = typeof message.value === 'string' ? message.value : '';
        let allowed = commands.includes(message.command) || (Object.hasOwn(values, message.command) && values[message.command].includes(value));
        if (['foreColor','hiliteColor'].includes(message.command)) allowed = /^#[a-f0-9]{6}$/i.test(value);
        if (message.command === 'insertHTML' && value.length <= 20000) {
          // Parent toolbar creates table/link/location markup; keep this bridge narrowly allowlisted.
          const template = document.createElement('template'); template.innerHTML = value;
          for (const node of template.content.querySelectorAll('*')) {
            if (!['TABLE','TBODY','TR','TD','BR','P','A'].includes(node.tagName)) { node.replaceWith(...node.childNodes); continue; }
            const href = node.getAttribute('href');
            for (const attribute of Array.from(node.attributes)) node.removeAttribute(attribute.name);
            if (node.tagName === 'A' && href && /^(https?:|mailto:|tel:)/i.test(href)) { node.setAttribute('href',href); node.setAttribute('target','_blank'); node.setAttribute('rel','noopener noreferrer'); }
          }
          value = template.innerHTML; allowed = true;
        }
        if (allowed) { restore(); document.execCommand('styleWithCSS', false, message.command.startsWith('justify')); document.execCommand(message.command, false, value); remember(); publish(); }
      }
      if (message.type === 'insights-html-insert-images' && Array.isArray(message.images)) {
        restore();
        const selection = getSelection(); const range = selection.getRangeAt(0); range.deleteContents();
        for (const media of message.images) {
          if (typeof media.url !== 'string' || !/^\\/api\\/insights\\/media\\/[a-f0-9-]{36}\\/$/.test(media.url)) continue;
          const img = document.createElement('img');
          img.setAttribute('data-insights-upload', media.url); img.alt = typeof media.alt === 'string' ? media.alt : '';
          img.style.maxWidth = '100%'; img.style.height = 'auto'; img.style.display = 'block';
          if (typeof media.data === 'string' && /^data:image\\/(png|jpeg|webp);base64,/.test(media.data)) img.src = media.data;
          range.insertNode(img); range.setStartAfter(img); range.collapse(true);
        }
        selection.removeAllRanges(); selection.addRange(range); remember(); publish(); refreshCoverButtons();
      }
    });
    parent.postMessage({type:'insights-html-ready', token}, '*');
  ` : '';
  const bootstrap = `(() => {
    document.addEventListener('click', event => {
      const link = event.target instanceof Element ? event.target.closest('a[href^="#"]') : null;
      if (!link) return;
      event.preventDefault();
      try { document.getElementById(decodeURIComponent(link.getAttribute('href').slice(1)))?.scrollIntoView(); } catch {}
    });
    const checks = Array.from(document.querySelectorAll('input.prep-check[type="checkbox"]'));
    const count = document.getElementById('check-count');
    const progress = document.getElementById('check-progress');
    function update() {
      const completed = checks.filter(input => input.checked).length;
      if (count) count.textContent = completed + ' / ' + checks.length + ' 완료';
      if (progress instanceof HTMLProgressElement) { progress.max = checks.length || 1; progress.value = completed; }
    }
    checks.forEach(input => input.addEventListener('change', update));
    if (checks.length) update();
    let pending = false;
    function resize() {
      if (pending) return;
      pending = true;
      requestAnimationFrame(() => {
        pending = false;
        const box = document.body.getBoundingClientRect();
        const margin = parseFloat(getComputedStyle(document.body).marginBottom) || 0;
        parent.postMessage({type: 'insights-html-height', height: Math.ceil(Math.max(document.documentElement.getBoundingClientRect().height, box.top + box.height + margin))}, '*');
      });
    }
    new ResizeObserver(resize).observe(document.body);
    new MutationObserver(resize).observe(document.body, {subtree: true, childList: true, attributes: true, characterData: true});
    window.addEventListener('load', resize);
    resize();
    ${editorBootstrap}
  })();`;
  return `<!doctype html><html lang="${language}"><head><meta charset="utf-8"><meta http-equiv="Content-Security-Policy" content="${policy}"><meta name="referrer" content="no-referrer"><meta name="viewport" content="width=device-width, initial-scale=1"></head><body>${template.innerHTML}<script nonce="${nonce}">${bootstrap}</script></body></html>`;
}
