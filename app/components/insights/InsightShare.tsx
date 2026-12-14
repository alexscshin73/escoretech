'use client';
import { useState, useSyncExternalStore } from 'react';
import type { Locale } from '@/lib/insights/types';
import { copy } from './content';
import styles from './Insights.module.css';
const subscribe = () => () => {};
export default function InsightShare({locale,title,url}: {locale:Locale;title:string;url:string}) {
  const [message,setMessage] = useState('');
  const t=copy[locale];
  const currentUrl=useSyncExternalStore(subscribe, () => window.location.href.split('#')[0], () => url);
  const encoded=encodeURIComponent(currentUrl);
  async function copyLink(instagram=false) {
    try {
      if (navigator.clipboard) await navigator.clipboard.writeText(currentUrl);
      else {
        const input=document.createElement('textarea'); input.value=currentUrl; input.style.position='fixed'; input.style.opacity='0'; document.body.appendChild(input); input.select();
        const success=document.execCommand('copy'); input.remove(); if(!success) throw new Error('Clipboard unavailable');
      }
      setMessage(instagram ? `${t.copied} ${t.instagramHint}` : t.copied); }
    catch { setMessage(t.copyFailed); }
  }
  return <section className={styles.share}><h2>{t.share}</h2><div className={styles.shareLinks}>
    <a href={`https://www.facebook.com/sharer/sharer.php?u=${encoded}`} target="_blank" rel="noopener noreferrer">Facebook</a>
    <a href={`https://wa.me/?text=${encodeURIComponent(title+' '+currentUrl)}`} target="_blank" rel="noopener noreferrer">WhatsApp</a>
    <a href={`https://www.linkedin.com/sharing/share-offsite/?url=${encoded}`} target="_blank" rel="noopener noreferrer">LinkedIn</a>
    <button type="button" onClick={() => copyLink(true)}>{t.instagram}</button><button type="button" onClick={() => copyLink()}>{t.copy}</button>
  </div><p className={styles.shareNote} role="status">{message}</p></section>;
}
