'use client';

import { useEffect, useImperativeHandle, useRef, type Ref } from 'react';
import { htmlDocumentPreview } from '@/lib/insights/html-document';
import type { Locale, Media } from '@/lib/insights/types';

export type HtmlDocumentEditorHandle = { insertImages(images: Media[]): Promise<void>; command(name: string, value?: string): void };

async function imageData(image: Media, signal?: AbortSignal) {
  if (!/^\/api\/insights\/media\/[a-f0-9-]{36}\/$/.test(image.url)) return '';
  const response = await fetch(image.url, {signal, credentials:'same-origin', redirect:'error'});
  if (!response.ok || !/^image\/(png|jpeg|webp)$/.test(response.headers.get('content-type') || '')) return '';
  const blob = await response.blob();
  return new Promise<string>((resolve, reject) => {
    const reader = new FileReader(); reader.onload = () => resolve(String(reader.result)); reader.onerror = reject; reader.readAsDataURL(blob);
  });
}

/** Editing stays in the opaque-origin sandbox; only our token-bound bridge can return content. */
export default function HtmlDocumentEditor({source, locale, images, disabled, cover, onFiles, onCover, onChange, ref}: {
  source: string; locale: Locale; images: Media[]; disabled: boolean;
  cover?: string; onFiles(files: File[]): void; onCover(url: string): void;
  onChange(source: string): void; ref?: Ref<HtmlDocumentEditorHandle>;
}) {
  const frame = useRef<HTMLIFrameElement>(null);
  const token = useRef('');
  const lastSource = useRef('');
  const pendingEdits = useRef(new Set<string>());
  const current = useRef({onChange, disabled, onFiles, onCover, images, cover});
  const resolved = useRef<Record<string, string>>({});
  useEffect(() => { current.current = {onChange, disabled, onFiles, onCover, images, cover}; });
  const send = (message: Record<string, unknown>) => frame.current?.contentWindow?.postMessage({...message, token:token.current}, '*');
  useImperativeHandle(ref, () => ({
    command(name, value) { send({type:'insights-html-command', command:name, value}); },
    async insertImages(media) {
    const entries = await Promise.all(media.map(async image => ({url:image.url, alt:image.alt, data:await imageData(image)})));
    send({type:'insights-html-insert-images', images:entries});
  }}), []);
  useEffect(() => {
    const receive = (event: MessageEvent) => {
      if (event.source !== frame.current?.contentWindow || event.origin !== 'null') return;
      const message = event.data;
      if (message?.type === 'insights-html-height') {
        if (typeof message.height === 'number' && Number.isFinite(message.height) && message.height >= 0) frame.current!.style.height = `${Math.min(40000, Math.max(320, Math.ceil(message.height)))}px`;
        return;
      }
      if (message?.token !== token.current) return;
      if (message.type === 'insights-html-ready') {
        send({type:'insights-html-disabled', disabled:current.current.disabled});
        send({type:'insights-html-media', images:resolved.current, cover:current.current.cover});
      }
      if (!current.current.disabled && message.type === 'insights-html-files' && Array.isArray(message.files)) {
        const files = message.files.filter((file: unknown): file is File => file instanceof File && /^image\/(png|jpeg|webp)$/.test(file.type));
        if (files.length) current.current.onFiles(files);
      }
      if (!current.current.disabled && message.type === 'insights-html-cover' && current.current.images.some(image => image.url === message.url)) current.current.onCover(message.url);
      if (message.type === 'insights-html-edit' && typeof message.source === 'string') {
        pendingEdits.current.add(message.source);
        if (pendingEdits.current.size > 32) pendingEdits.current.delete(pendingEdits.current.values().next().value!);
        current.current.onChange(message.source);
      }
    };
    window.addEventListener('message', receive);
    return () => window.removeEventListener('message', receive);
  }, []);
  useEffect(() => {
    if (pendingEdits.current.has(source)) {
      for (const pending of pendingEdits.current) { pendingEdits.current.delete(pending); if (pending === source) break; }
      lastSource.current = source; return;
    }
    if (source === lastSource.current) return;
    lastSource.current = source;
    token.current = Array.from(crypto.getRandomValues(new Uint8Array(24)), b => b.toString(16).padStart(2, '0')).join('');
    frame.current!.srcdoc = htmlDocumentPreview(source, token.current, locale, resolved.current, true);
  }, [source, locale]);
  useEffect(() => { send({type:'insights-html-disabled', disabled}); }, [disabled]);
  useEffect(() => { send({type:'insights-html-media', images:resolved.current, cover}); }, [cover]);
  useEffect(() => {
    const controller = new AbortController();
    void (async () => {
      const entries = await Promise.all(images.map(async image => {
        try { return [image.url, await imageData(image, controller.signal)] as const; }
        catch { return [image.url, ''] as const; }
      }));
      if (controller.signal.aborted) return;
      resolved.current = Object.fromEntries(entries.filter(([, data]) => data));
      send({type:'insights-html-media', images:resolved.current, cover:current.current.cover});
    })();
    return () => controller.abort();
  }, [images]);
  return <div>
    <iframe ref={frame} title="HTML 문서 편집" sandbox="allow-scripts" referrerPolicy="no-referrer" style={{display:'block',border:0,width:'100%',height:640,minWidth:0}} />
  </div>;
}
