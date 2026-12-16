'use client';

import { useEffect, useRef } from 'react';
import { htmlDocumentPreview } from '@/lib/insights/html-document';
import type { Locale, Media } from '@/lib/insights/types';

/** The sandbox intentionally omits allow-same-origin, forms and top navigation. */
export default function HtmlDocument({ source, locale, images }: { source: string; locale: Locale; images?: Media[] }) {
  const frame = useRef<HTMLIFrameElement>(null);
  useEffect(() => {
    const iframe = frame.current!;
    const resize = (event: MessageEvent) => {
      if (event.source !== iframe.contentWindow || event.origin !== 'null' || event.data?.type !== 'insights-html-height') return;
      const height = event.data.height;
      if (typeof height !== 'number' || !Number.isFinite(height) || height < 0) return;
      iframe.style.height = `${Math.min(40000, Math.max(320, Math.ceil(height)))}px`;
    };
    window.addEventListener('message', resize);
    const nonce = Array.from(crypto.getRandomValues(new Uint8Array(24)), byte => byte.toString(16).padStart(2, '0')).join('');
    const controller = new AbortController();
    iframe.srcdoc = htmlDocumentPreview(source, nonce, locale);
    // Fetch only this post's uploaded media in the parent; the isolated document still allows data images only.
    void (async () => {
      const resolved: Record<string, string> = {};
      await Promise.all((images || []).filter(image => /^\/api\/insights\/media\/[a-f0-9-]{36}\/$/.test(image.url) && source.includes(image.url)).map(async image => {
        try {
          const response = await fetch(image.url, {signal: controller.signal, credentials: 'same-origin', redirect: 'error'});
          if (!response.ok || !/^image\/(png|jpeg|webp)$/.test(response.headers.get('content-type') || '')) return;
          const blob = await response.blob();
          resolved[image.url] = await new Promise<string>((resolve, reject) => {
            const reader = new FileReader(); reader.onload = () => resolve(String(reader.result)); reader.onerror = reject; reader.readAsDataURL(blob);
          });
        } catch { /* Missing media does not prevent reading the rest of the document. */ }
      }));
      if (!controller.signal.aborted && Object.keys(resolved).length) iframe.srcdoc = htmlDocumentPreview(source, nonce, locale, resolved);
    })();
    return () => { controller.abort(); window.removeEventListener('message', resize); };
  }, [source, locale, images]);
  return <iframe ref={frame} title="HTML 문서 본문" sandbox="allow-scripts allow-popups allow-popups-to-escape-sandbox" referrerPolicy="no-referrer" style={{ display: 'block', border: 0, width: '100%', height: 640, minWidth: 0 }} />;
}
