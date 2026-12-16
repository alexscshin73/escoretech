'use client';

import { useEffect, useRef, useState, useImperativeHandle, type Ref } from 'react';
import type { Locale, Media, Translation } from '@/lib/insights/types';
import './RichEditor.css';
import HtmlDocumentEditor, {type HtmlDocumentEditorHandle} from './HtmlDocumentEditor';
import { isHtmlDocument, htmlDocumentText } from '@/lib/insights/html-document';

type Snapshot = Pick<Translation, 'body' | 'bodyRich'>;
type EditorApi = { read(): Snapshot; exportHTML(): string; importHTML(source: string): Snapshot; insertPhotos(indices: number[]): void; refreshPhotos(): void; removePhoto(index: number): void };
export type RichEditorHandle = { removePhoto(index: number): Snapshot | undefined };
type Options = { language: Locale; document?: Translation['bodyRich']; text: string; getImages(): string[]; onPhoto(): void; onFiles(files: File[]): void; getCover(): number; onCover(index: number): void; onRemovePhoto(index: number): void; onCommand?(name: string, value?: string): boolean; coverLabels: { selected: string; choose: string; locked: string } };
declare global { interface Window { createMissionRichEditor: (editor: HTMLElement, toolbar: HTMLElement, options: Options) => EditorApi } }
let loading: Promise<void> | undefined;
function loadEditor() {
  return loading ??= (async () => {
    for (const name of ['rich-content', 'rich-editor']) await new Promise<void>((resolve, reject) => {
      const script = document.createElement('script'); script.src = `/editor/${name}.js`; script.onload = () => resolve(); script.onerror = () => { script.remove(); reject(new Error('편집기를 불러오지 못했습니다. 새로고침해 주세요.')); }; document.head.append(script);
    });
  })().catch(error => { loading = undefined; throw error; });
}
export default function RichEditor({ translation, locale, disabled, onChange, onBusy, onError, onValidityChange, ref }: { translation: Translation; locale: Locale; disabled: boolean; onChange(fields: Partial<Translation>): void; onBusy(value: boolean): void; onError(value: string): void; onValidityChange?(valid: boolean): void; ref?: Ref<RichEditorHandle> }) {
  const host = useRef<HTMLDivElement>(null);
  const documentEditor = useRef<HtmlDocumentEditorHandle>(null);
  const htmlInput = useRef<HTMLTextAreaElement>(null);
  const picker = useRef<HTMLInputElement>(null);
  const api = useRef<EditorApi | null>(null);
  const current = useRef({ translation, onChange, onBusy, onError, onValidityChange });
  const modeRef = useRef<'normal' | 'html'>('normal');
  const lastSnapshot = useRef('');
  const [mode, setMode] = useState<'normal' | 'html'>('normal');
  const [html, setHtml] = useState('');
  const [htmlError, setHtmlError] = useState('');
  const uploading = useRef(false);
  const uploadFiles = useRef<(files: File[]) => void>(() => {});
  const [ready, setReady] = useState(false);
  useEffect(() => { current.current = { translation, onChange, onBusy, onError, onValidityChange }; });
  useImperativeHandle(ref, () => ({ removePhoto(index) { if (current.current.translation.bodyHtml) return undefined; api.current?.removePhoto(index); return api.current?.read(); } }), []);
  useEffect(() => {
    let active = true;
    let observer: MutationObserver | undefined;
    const root = host.current!;
    const sync = () => {
      if (!active || !api.current || modeRef.current === 'html' || current.current.translation.bodyHtml) return;
      try {
        const snapshot = api.current.read();
        current.current.onValidityChange?.(true);
        const signature = JSON.stringify(snapshot);
        if (signature !== lastSnapshot.current) { lastSnapshot.current = signature; current.current.onChange(snapshot); }
      } catch { current.current.onValidityChange?.(false); current.current.onError('본문 서식·사진 연결 또는 저장 가능한 크기(100,000자)를 확인해 주세요.'); }
    };
    const files = async (list: File[]) => {
      if (!active || uploading.current || !list.length) return;
      const visualDocument = modeRef.current === 'normal' && !!current.current.translation.bodyHtml;
      const htmlSource = modeRef.current === 'html' ? htmlInput.current?.value : undefined;
      const selection = htmlInput.current?.selectionStart ?? 0;
      const selectionEnd = htmlInput.current?.selectionEnd ?? selection;
      const start = current.current.translation.images.length;
      if (start + list.length > 20) { current.current.onError('본문 이미지는 최대 20개입니다.'); return; }
      uploading.current = true; current.current.onBusy(true);
      try {
        const media: Media[] = [];
        for (const file of list) {
          const form = new FormData(); form.append('file', file);
          const response = await fetch('/api/insights/admin/upload', { method: 'POST', body: form });
          const result = await response.json();
          if (!response.ok) throw new Error(result.error || '사진 업로드에 실패했습니다.');
          media.push({ ...result.media, alt: file.name.replace(/\.[^.]+$/, '') });
        }
        if (!active) return;
        const images = [...current.current.translation.images, ...media];
        current.current.translation = { ...current.current.translation, images };
        current.current.onChange({ images });
        if (visualDocument) {
          await documentEditor.current?.insertImages(media);
          return;
        }
        if (htmlSource !== undefined) {
          const escape = (value: string) => value.replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
          const markup = media.map(image => `<figure><img src="${escape(image.url)}" alt="${escape(image.alt || '')}" style="max-width:100%;height:auto" /></figure>`).join('\n');
          const closing = htmlSource.search(/<\/body\s*>/i);
          const position = closing >= 0 && selection >= closing ? closing : selection;
          const end = position === selection ? selectionEnd : position;
          changeHTML(htmlSource.slice(0, position) + '\n' + markup + '\n' + htmlSource.slice(end));
          return;
        }
        const body = root.querySelector<HTMLElement>('.rich-body');
        if (body) body.contentEditable = 'true';
        api.current?.insertPhotos(media.map((_, i) => start + i));
        api.current?.refreshPhotos(); sync();
      } catch (error) { if (active) current.current.onError((error as Error).message); }
      finally { uploading.current = false; current.current.onBusy(false); }
    };
    uploadFiles.current = list => { void files(list); };
    const pick = (event: Event) => { const input = event.target as HTMLInputElement; void files(Array.from(input.files || [])); input.value = ''; };
    const input = picker.current!; input.addEventListener('change', pick);
    void loadEditor().then(() => {
      if (!active) return;
      // This subtree is owned by the imported editor, not by React reconciliation.
      const toolbar = document.createElement('div'); toolbar.className = 'rich-toolbar'; toolbar.setAttribute('role', 'toolbar'); toolbar.setAttribute('aria-label', '글쓰기 서식');
      const body = document.createElement('div'); body.className = 'rich-body'; body.contentEditable = 'true'; body.setAttribute('role', 'textbox'); body.setAttribute('aria-label', '본문'); body.setAttribute('aria-multiline', 'true');
      body.hidden = !!current.current.translation.bodyHtml;
      root.replaceChildren(toolbar, body);
      const value = current.current.translation;
      api.current = window.createMissionRichEditor(body, toolbar, {
        language: locale, document: value.bodyRich, text: value.body,
        getImages: () => current.current.translation.images.map(m => m.url),
        onCommand: (name, value) => {
          if (!current.current.translation.bodyHtml || modeRef.current !== 'normal') return false;
          documentEditor.current?.command(name, value); return true;
        },
        onPhoto: () => input.click(), onFiles: list => { void files(list); },
        getCover: () => current.current.translation.images.findIndex(m => m.id === current.current.translation.cover?.id),
        onCover: index => { const t = current.current.translation; const cover = t.cover?.id === t.images[index]?.id ? undefined : t.images[index]; current.current.translation = { ...t, cover }; current.current.onChange({ cover }); api.current?.refreshPhotos(); },
        onRemovePhoto: index => {
          const t = current.current.translation;
          api.current?.removePhoto(index);
          const images = t.images.filter((_, i) => i !== index);
          const cover = t.cover?.id === t.images[index]?.id ? undefined : t.cover;
          current.current.translation = { ...t, images, cover };
          current.current.onChange({ ...api.current?.read(), images, cover });
          api.current?.refreshPhotos();
        },
        coverLabels: { selected: '대표 이미지', choose: '대표 이미지로', locked: '기존 대표 이미지를 해제하세요' },
      });
      lastSnapshot.current = JSON.stringify(api.current.read());
      observer = new MutationObserver(sync);
      observer.observe(body, { childList: true, subtree: true, characterData: true, attributes: true, attributeFilter: ['style', 'data-caption', 'data-width', 'data-align', 'data-layout', 'data-href', 'data-photo'] });
      body.addEventListener('input', sync); current.current.onValidityChange?.(true); setReady(true);
    }).catch(error => { if (active) current.current.onError(error.message); });
    return () => { active = false; observer?.disconnect(); input.removeEventListener('change', pick); api.current = null; root.replaceChildren(); document.querySelectorAll('dialog.rich-dialog').forEach(dialog => dialog.remove()); };
  }, [locale]);
  useEffect(() => { const body = host.current?.querySelector<HTMLElement>('.rich-body'); if (body) { body.contentEditable = String(!disabled); body.hidden = !!translation.bodyHtml; } }, [disabled, ready, translation.bodyHtml]);
  function changeMode(next: 'normal' | 'html') {
    if (!api.current || disabled || htmlError) return;
    if (next === 'html') {
      try { setHtml(current.current.translation.bodyHtml ?? api.current.exportHTML()); }
      catch { current.current.onError('본문 서식 또는 길이를 확인해 주세요.'); current.current.onValidityChange?.(false); return; }
    }
    modeRef.current = next; setMode(next);
  }
  function changeHTML(source: string) {
    setHtml(source);
    try {
      const snapshot: Partial<Translation> = isHtmlDocument(source)
        ? { body: htmlDocumentText(source), bodyHtml: source, bodyRich: undefined }
        : { ...api.current!.importHTML(source), bodyHtml: undefined };
      lastSnapshot.current = JSON.stringify(snapshot);
      current.current.translation = { ...current.current.translation, ...snapshot };
      current.current.onChange(snapshot);
      setHtmlError(''); current.current.onValidityChange?.(true);
    } catch {
      setHtmlError('HTML을 적용하지 못했습니다. 본문 100,000자, HTML 원문 200,000자 이내로 작성하고 이미지 연결과 서식 구조를 확인해 주세요. 오류를 수정한 뒤 저장할 수 있습니다.');
      current.current.onChange({}); current.current.onValidityChange?.(false);
    }
  }
  function selectCover(image?: Media) {
    if (disabled) return;
    current.current.translation = {...current.current.translation, cover:image};
    current.current.onChange({cover:image}); api.current?.refreshPhotos();
  }
  async function insertUploaded(image: Media) {
    if (disabled || !ready || htmlError || uploading.current) return;
    try {
      if (modeRef.current === 'normal' && current.current.translation.bodyHtml) {
        uploading.current = true; current.current.onBusy(true);
        await documentEditor.current?.insertImages([image]);
      } else if (modeRef.current === 'html') {
        const input = htmlInput.current!;
        const source = input.value;
        const closing = source.search(/<\/body\s*>/i);
        const position = closing >= 0 && input.selectionStart >= closing ? closing : input.selectionStart;
        const escape = (value: string) => value.replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
        const markup = `<img src="${escape(image.url)}" alt="${escape(image.alt || '')}" style="max-width:100%;height:auto" />`;
        changeHTML(source.slice(0, position) + markup + source.slice(position === input.selectionStart ? input.selectionEnd : position));
      } else {
        api.current?.insertPhotos([current.current.translation.images.findIndex(item => item.id === image.id)]);
        api.current?.refreshPhotos();
        const snapshot = api.current?.read(); if (snapshot) current.current.onChange(snapshot);
      }
    } catch (error) { current.current.onError((error as Error).message); }
    finally { uploading.current = false; current.current.onBusy(false); }
  }
  return <div className="insights-editor" data-no-tooltip>
    {!ready && <p role="status">편집기 불러오는 중…</p>}
    <div className="editor-modes" role="group" aria-label="본문 편집 모드">
      <button type="button" aria-pressed={mode === 'normal'} disabled={disabled || !ready || !!htmlError} onClick={() => changeMode('normal')}>일반</button>
      <button type="button" aria-pressed={mode === 'html'} disabled={disabled || !ready} onClick={() => changeMode('html')}>HTML</button>
    </div>
    {translation.images.length > 0 && <section className="editor-photo-library" aria-label="올린 사진">
      <strong>올린 사진</strong>
      <p>사진을 다시 올릴 필요 없이 본문에 넣을 수 있습니다. HTML 본문을 바꿔도 대표 이미지는 유지됩니다.</p>
      <div className="editor-photo-list">{translation.images.map((image, index) => <div className="editor-photo-item" key={image.id}>
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={image.url} alt={image.alt || `올린 사진 ${index + 1}`} />
        <button type="button" disabled={disabled || !ready || !!htmlError} onMouseDown={event => event.preventDefault()} onClick={() => { void insertUploaded(image); }}>본문에 넣기</button>
        <button type="button" disabled={disabled} aria-pressed={translation.cover?.id === image.id} onClick={() => selectCover(image)}>{translation.cover?.id === image.id ? '대표 이미지 선택됨' : '대표 이미지로 선택'}</button>
        {translation.cover?.id === image.id && <button type="button" disabled={disabled} onClick={() => selectCover()}>대표 해제</button>}
      </div>)}</div>
    </section>}
    <div ref={host} aria-disabled={disabled} hidden={mode === 'html'} />
    {mode === 'normal' && translation.bodyHtml && <HtmlDocumentEditor ref={documentEditor} source={translation.bodyHtml} images={translation.images} locale={locale} disabled={disabled} cover={translation.cover?.url} onFiles={files => uploadFiles.current(files)} onCover={url => {
      selectCover(current.current.translation.images.find(image => image.url === url));
    }} onChange={changeHTML} />}
    {mode === 'normal' && htmlError && <p className="editor-html-error" role="alert">{htmlError}</p>}
    {mode === 'html' && <div className="editor-html-panel">
      <label htmlFor={`html-source-${locale}`}>본문 HTML</label>
      <button type="button" disabled={disabled || !ready || !!htmlError} onClick={() => picker.current?.click()}>사진 추가</button>
      <textarea ref={htmlInput} id={`html-source-${locale}`} className="editor-html-source" value={html} onChange={event => changeHTML(event.target.value)} disabled={disabled || !ready} spellCheck={false} aria-invalid={!!htmlError} />
      {htmlError && <p className="editor-html-error" role="alert">{htmlError}</p>}
    </div>}
    <input ref={picker} type="file" accept="image/png,image/jpeg,image/webp" multiple hidden disabled={disabled} />
    {!translation.bodyHtml && <p className="editor-help">사진을 드래그하거나 붙여넣기·사진 버튼으로 추가하세요. 다른 사진의 왼쪽이나 오른쪽 가장자리에 놓으면 작은 간격으로 나란히 배치됩니다. 사진을 선택하면 크기·배치·설명을 편집할 수 있습니다.</p>}
  </div>;
}
