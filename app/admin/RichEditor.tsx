'use client';

import { useEffect, useRef, useState, useImperativeHandle, type Ref } from 'react';
import type { Locale, Media, Translation } from '@/lib/insights/types';
import './RichEditor.css';

type Snapshot = Pick<Translation, 'body' | 'bodyRich'>;
type EditorApi = { read(): Snapshot; insertPhotos(indices: number[]): void; refreshPhotos(): void; removePhoto(index: number): void };
export type RichEditorHandle = { removePhoto(index: number): Snapshot | undefined };
type Options = { language: Locale; document?: Translation['bodyRich']; text: string; getImages(): string[]; onPhoto(): void; onFiles(files: File[]): void; getCover(): number; onCover(index: number): void; onRemovePhoto(index: number): void; coverLabels: { selected: string; choose: string; locked: string } };
declare global { interface Window { createMissionRichEditor: (editor: HTMLElement, toolbar: HTMLElement, options: Options) => EditorApi } }
let loading: Promise<void> | undefined;
function loadEditor() {
  return loading ??= (async () => {
    for (const name of ['rich-content', 'rich-editor']) await new Promise<void>((resolve, reject) => {
      const script = document.createElement('script'); script.src = `/editor/${name}.js`; script.onload = () => resolve(); script.onerror = () => { script.remove(); reject(new Error('편집기를 불러오지 못했습니다. 새로고침해 주세요.')); }; document.head.append(script);
    });
  })().catch(error => { loading = undefined; throw error; });
}
export default function RichEditor({ translation, locale, disabled, onChange, onBusy, onError, ref }: { translation: Translation; locale: Locale; disabled: boolean; onChange(fields: Partial<Translation>): void; onBusy(value: boolean): void; onError(value: string): void; ref?: Ref<RichEditorHandle> }) {
  const host = useRef<HTMLDivElement>(null);
  const picker = useRef<HTMLInputElement>(null);
  const api = useRef<EditorApi | null>(null);
  const current = useRef({ translation, onChange, onBusy, onError });
  const uploading = useRef(false);
  const [ready, setReady] = useState(false);
  useEffect(() => { current.current = { translation, onChange, onBusy, onError }; });
  useImperativeHandle(ref, () => ({ removePhoto(index) { api.current?.removePhoto(index); return api.current?.read(); } }), []);
  useEffect(() => {
    let active = true;
    let observer: MutationObserver | undefined;
    let last = '';
    const root = host.current!;
    const sync = () => {
      if (!active || !api.current) return;
      try {
        const snapshot = api.current.read();
        const signature = JSON.stringify(snapshot);
        if (signature !== last) { last = signature; current.current.onChange(snapshot); }
      } catch { current.current.onError('본문은 12,000자 이내로 작성해 주세요.'); }
    };
    const files = async (list: File[]) => {
      if (!active || uploading.current || !list.length) return;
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
        const body = root.querySelector<HTMLElement>('.rich-body');
        if (body) body.contentEditable = 'true';
        api.current?.insertPhotos(media.map((_, i) => start + i));
        api.current?.refreshPhotos(); sync();
      } catch (error) { if (active) current.current.onError((error as Error).message); }
      finally { uploading.current = false; current.current.onBusy(false); }
    };
    const pick = (event: Event) => { const input = event.target as HTMLInputElement; void files(Array.from(input.files || [])); input.value = ''; };
    const input = picker.current!; input.addEventListener('change', pick);
    void loadEditor().then(() => {
      if (!active) return;
      // This subtree is owned by the imported editor, not by React reconciliation.
      const toolbar = document.createElement('div'); toolbar.className = 'rich-toolbar'; toolbar.setAttribute('role', 'toolbar'); toolbar.setAttribute('aria-label', '글쓰기 서식');
      const body = document.createElement('div'); body.className = 'rich-body'; body.contentEditable = 'true'; body.setAttribute('role', 'textbox'); body.setAttribute('aria-label', '본문'); body.setAttribute('aria-multiline', 'true');
      root.replaceChildren(toolbar, body);
      const value = current.current.translation;
      api.current = window.createMissionRichEditor(body, toolbar, {
        language: locale, document: value.bodyRich, text: value.body,
        getImages: () => current.current.translation.images.map(m => m.url),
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
      last = JSON.stringify(api.current.read());
      observer = new MutationObserver(sync);
      observer.observe(body, { childList: true, subtree: true, characterData: true, attributes: true, attributeFilter: ['style', 'data-caption', 'data-width', 'data-align', 'data-layout', 'data-href', 'data-photo'] });
      body.addEventListener('input', sync); setReady(true);
    }).catch(error => { if (active) current.current.onError(error.message); });
    return () => { active = false; observer?.disconnect(); input.removeEventListener('change', pick); api.current = null; root.replaceChildren(); document.querySelectorAll('dialog.rich-dialog').forEach(dialog => dialog.remove()); };
  }, [locale]);
  useEffect(() => { const body = host.current?.querySelector<HTMLElement>('.rich-body'); if (body) body.contentEditable = String(!disabled); }, [disabled, ready]);
  return <div className="insights-editor" data-no-tooltip>
    {!ready && <p role="status">편집기 불러오는 중…</p>}
    <div ref={host} aria-disabled={disabled} />
    <input ref={picker} type="file" accept="image/png,image/jpeg,image/webp" multiple hidden disabled={disabled} />
    <p className="editor-help">사진을 드래그하거나 붙여넣기·사진 버튼으로 추가하세요. 다른 사진의 왼쪽이나 오른쪽 가장자리에 놓으면 작은 간격으로 나란히 배치됩니다. 사진을 선택하면 크기·배치·설명을 편집할 수 있습니다. 본문 최대 12,000자.</p>
  </div>;
}
