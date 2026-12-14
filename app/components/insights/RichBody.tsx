'use client';

/* eslint-disable @next/next/no-img-element -- Inline uploads retain author-selected proportions and protected admin preview URLs. */
import { createElement, useEffect, useMemo, useRef, useState, type CSSProperties, type ReactNode } from 'react';
import { normalizeRichDocument, richPhotoIndices, type RichNode } from '@/lib/insights/rich-text';
import type { Locale, Media } from '@/lib/insights/types';
import { copy } from './content';
import InsightGallery from './InsightGallery';
import galleryStyles from './Insights.module.css';
import s from './RichBody.module.css';

type Props = { body: string; bodyRich?: RichNode[]; images: Media[]; locale?: Locale; includeGallery?: boolean };
export default function RichBody({ body, bodyRich, images, locale = 'ko', includeGallery = true }: Props) {
  const document = useMemo(() => {
    if (!bodyRich) return null;
    try { return normalizeRichDocument(bodyRich, images.length); } catch { return null; }
  }, [bodyRich, images.length]);
  const indices = document ? [...new Set(richPhotoIndices(document))] : [];
  const [active, setActive] = useState(0);
  const dialog = useRef<HTMLDialogElement>(null);
  const opener = useRef<HTMLButtonElement | null>(null);
  const priorOverflow = useRef('');
  const t = copy[locale];
  useEffect(() => {
    const element = dialog.current;
    const restore = () => { documentGlobal.body.style.overflow = priorOverflow.current; opener.current?.focus(); };
    const documentGlobal = window.document;
    element?.addEventListener('close', restore);
    return () => { element?.removeEventListener('close', restore); if (element?.open) documentGlobal.body.style.overflow = priorOverflow.current; };
  }, []);
  const move = (delta: number) => setActive(index => (index + delta + indices.length) % indices.length);
  const selected = images[indices[active]];
  function render(nodes: RichNode[], path = 'body'): ReactNode {
    return nodes.map((node,index) => {
      if (typeof node === 'string') return node;
      const key = `${path}-${index}`;
      if (node.tag === 'img') {
        const media = images[node.photo!];
        const image = <img src={media.url} alt={node.caption || media.alt} loading="lazy" />;
        return <figure className={s.image} key={key} data-align={node.align || 'left'} data-layout={node.layout || 'block'} style={{ '--image-weight': node.width || 50, width: node.width ? `${node.width}%` : 'fit-content' } as CSSProperties}>
          {node.href ? <a href={node.href} target="_blank" rel="noopener noreferrer">{image}</a> : <button type="button" className={s.imageButton} aria-label={`${t.enlarge}: ${node.caption || media.alt}`} onClick={event => { setActive(indices.indexOf(node.photo!)); opener.current = event.currentTarget; priorOverflow.current = window.document.body.style.overflow; dialog.current?.showModal(); window.document.body.style.overflow = 'hidden'; }}>{image}</button>}
          {node.caption && <figcaption>{node.caption}</figcaption>}
        </figure>;
      }
      // A figure is flow content and cannot be nested in a paragraph or span.
      const tag = ['p','span'].includes(node.tag) && richPhotoIndices(node.children || []).length ? 'div' : node.tag;
      return createElement(tag, { key, style: node.style as CSSProperties, ...(node.imageRow ? { className: s.imageRow } : {}), ...(node.tag === 'a' && node.href ? { href: node.href, target: '_blank', rel: 'noopener noreferrer' } : {}) }, ...(['br','hr'].includes(node.tag) ? [] : [render(node.children || [], key)]));
    });
  }
  return <>
    <div className={s.body}>{document ? render(document) : body.split(/\n\s*\n/).filter(Boolean).map((paragraph,index) => <p key={index}>{paragraph}</p>)}</div>
    {includeGallery && <InsightGallery images={images.filter((_, index) => !indices.includes(index))} locale={locale} />}
    <dialog ref={dialog} className={galleryStyles.dialog} aria-label={t.enlarge} onClick={event => { if (event.target === event.currentTarget) dialog.current?.close(); }} onKeyDown={event => { if (event.key === 'ArrowLeft') { event.preventDefault(); move(-1); } if (event.key === 'ArrowRight') { event.preventDefault(); move(1); } }}>
      {selected && <><div className={galleryStyles.dialogTop}><span>{selected.alt}</span><button type="button" onClick={() => dialog.current?.close()}>{t.close} ×</button></div><img className={galleryStyles.dialogImage} src={selected.url} alt={selected.alt} /><div className={galleryStyles.galleryControls}><button type="button" onClick={() => move(-1)} disabled={indices.length < 2}>← {t.previous}</button><span aria-live="polite">{active + 1} / {indices.length}</span><button type="button" onClick={() => move(1)} disabled={indices.length < 2}>{t.next} →</button></div></>}
    </dialog>
  </>;
}
