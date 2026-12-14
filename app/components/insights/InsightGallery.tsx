'use client';
import { useRef, useState, useEffect } from 'react';
import Image from 'next/image';
import type { Locale, Media } from '@/lib/insights/types';
import { copy } from './content';
import styles from './Insights.module.css';

export default function InsightGallery({ images, locale }: { images: Media[]; locale: Locale }) {
  const [active,setActive] = useState(0);
  const dialog = useRef<HTMLDialogElement>(null);
  const opener = useRef<HTMLButtonElement | null>(null);
  const t = copy[locale];
  const move = (delta: number) => setActive(index => (index+delta+images.length)%images.length);
  useEffect(() => {
    const element=dialog.current;
    const restore=() => { document.body.style.overflow=''; opener.current?.focus(); };
    element?.addEventListener('close',restore);
    return () => { element?.removeEventListener('close',restore); document.body.style.overflow=''; };
  },[]);
  if (!images.length) return null;
  return <>
    <div className={styles.gallery}>{images.map((image,index) => <button type="button" key={`${image.id}-${index}`} aria-label={`${t.enlarge}: ${image.alt || index+1}`} onClick={event => { setActive(index); opener.current=event.currentTarget; dialog.current?.showModal(); document.body.style.overflow='hidden'; }}><Image unoptimized width={1200} height={800} src={image.url} alt={image.alt} loading="lazy" /></button>)}</div>
    <dialog className={styles.dialog} ref={dialog} aria-label={t.enlarge} onClick={event => { if(event.target===event.currentTarget) dialog.current?.close(); }} onKeyDown={event => { if(event.key==='ArrowLeft') {event.preventDefault();move(-1);} if(event.key==='ArrowRight') {event.preventDefault();move(1);} }}>
      <div className={styles.dialogTop}><span>{images[active].alt}</span><button type="button" onClick={() => dialog.current?.close()}>{t.close} ×</button></div>
      <Image unoptimized width={1600} height={1200} className={styles.dialogImage} src={images[active].url} alt={images[active].alt}/>
      <div className={styles.galleryControls}><button type="button" onClick={() => move(-1)} disabled={images.length<2}>← {t.previous}</button><span aria-live="polite">{active+1} / {images.length}</span><button type="button" onClick={() => move(1)} disabled={images.length<2}>{t.next} →</button></div>
    </dialog>
  </>;
}
