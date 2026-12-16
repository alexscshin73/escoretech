'use client';

/* eslint-disable @next/next/no-img-element -- Authenticated upload previews use cookie-protected original media URLs. */

import { useEffect, useState, useRef, type FormEvent } from 'react';
import { Eye, EyeOff } from 'lucide-react';
import type { Category, Locale, Post, Translation } from '@/lib/insights/types';
import s from './Admin.module.css';
import { useLanguage } from '@/app/i18n/LanguageContext';
import RichEditor, { type RichEditorHandle } from './RichEditor';
import InsightArticleContent from '@/app/components/insights/InsightArticleContent';
import articleStyles from '@/app/components/insights/Insights.module.css';

const categories: Record<Category, string> = { 'product-info': '스토리', business: '비즈니스', resources: '자료실' };
const statuses = { draft: '임시저장', published: '공개', private: '비공개' };
const languages: Record<Locale, string> = { ko: '한국어', es: 'Español', en: 'English' };
const emptyTranslation = (): Translation => ({ title: '', summary: '', body: '', images: [], attachments: [] });
type Draft = Omit<Post, 'id'> & { id?: string };
const today = () => new Intl.DateTimeFormat('en-CA', { timeZone: 'America/Mexico_City', year: 'numeric', month: '2-digit', day: '2-digit' }).format(new Date());
const newDraft = (): Draft => ({ slug: '', category: 'product-info', status: 'draft', pinned: false, publishedAt: today(), translations: {} });

async function api<T>(url: string, options?: RequestInit): Promise<T> {
  const response = await fetch(url, { credentials: 'same-origin', cache: 'no-store', ...options });
  const data = await response.json().catch(() => ({}));
  if (!response.ok) throw new Error(data.error || `요청을 처리하지 못했습니다. (${response.status})`);
  return data as T;
}
const json = (method: string, data: unknown): RequestInit => ({ method, headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(data) });

export default function AdminConsole() {
  const editor = useRef<RichEditorHandle>(null);
  const [authenticated, setAuthenticated] = useState(false);
  const [configured, setConfigured] = useState(true);
  const [checking, setChecking] = useState(true);
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [posts, setPosts] = useState<Post[]>([]);
  const [draft, setDraft] = useState<Draft | null>(null);
  const { locale } = useLanguage();
  const [search, setSearch] = useState('');
  const [categoryFilter, setCategoryFilter] = useState<Category | 'all'>('all');
  const [busy, setBusy] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');
  const [dirty, setDirty] = useState(false);
  const [preview, setPreview] = useState(false);
  const [editorValid, setEditorValid] = useState(true);

  async function loadPosts() {
    const data = await api<{ posts: Post[] }>('/api/insights/admin/posts');
    setPosts(data.posts);
  }
  useEffect(() => {
    let active = true;
    api<{ authenticated: boolean; configured: boolean }>('/api/insights/admin/session').then(async data => {
      if (!active) return;
      setConfigured(data.configured !== false);
      setAuthenticated(data.authenticated);
      if (data.authenticated) { await loadPosts(); setDraft(new URLSearchParams(window.location.search).get('write') === '1' ? newDraft() : null); }
    }).catch(err => { if (active) setError(err.message); }).finally(() => { if (active) setChecking(false); });
    return () => { active = false; };
  }, []);
  useEffect(() => {
    if (!dirty) return;
    const handler = (event: BeforeUnloadEvent) => { event.preventDefault(); };
    window.addEventListener('beforeunload', handler);
    return () => window.removeEventListener('beforeunload', handler);
  }, [dirty]);

  const translation = draft?.translations[locale] || emptyTranslation();
  function update(fields: Partial<Draft>) { setDraft(value => value ? { ...value, ...fields } : value); setDirty(true); setNotice(''); }
  function updateTranslation(fields: Partial<Translation>) {
    setDraft(value => value ? { ...value, translations: { ...value.translations, [locale]: { ...(value.translations[locale] || emptyTranslation()), ...fields } } } : value);
    setDirty(true); setNotice('');
  }
  function discardAllowed() { return !dirty || window.confirm('저장하지 않은 변경 사항이 있습니다. 변경 사항을 버릴까요?'); }
  function openPost(post?: Post) {
    if (!discardAllowed()) return;
    setDraft(post ? structuredClone(post) : { ...newDraft(), category: categoryFilter === 'all' ? 'business' : categoryFilter }); setDirty(false); setPreview(false); setError(''); setNotice('');
    window.scrollTo({ top: 0, behavior: 'instant' });
  }
  async function login(event: FormEvent) {
    event.preventDefault(); setBusy(true); setError('');
    try { await api('/api/insights/admin/session', json('POST', { password })); setPassword(''); setShowPassword(false); setAuthenticated(true); await loadPosts(); setDraft(new URLSearchParams(window.location.search).get('write') === '1' ? newDraft() : null); setPreview(false); }
    catch (err) { setError((err as Error).message); }
    finally { setBusy(false); }
  }
  async function requestPasswordReset() {
    setBusy(true); setError(''); setNotice('');
    try {
      await api('/api/insights/admin/recovery', json('POST', { action: 'request' }));
      setNotice('관리자 이메일로 초기화 승인 링크를 보냈습니다. 이메일에서 승인해야 비밀번호가 초기화됩니다.');
    } catch (err) { setError((err as Error).message); }
    finally { setBusy(false); }
  }
  async function logout() {
    if (!discardAllowed()) return;
    setBusy(true); setError('');
    try { await api('/api/insights/admin/session', { method: 'DELETE' }); setAuthenticated(false); setDraft(null); setPosts([]); setDirty(false); }
    catch (err) { setError((err as Error).message); }
    finally { setBusy(false); }
  }
  async function save(status: Post['status'] = draft?.status || 'draft', returnToList = false) {
    if (!draft || !editorValid) return;
    setBusy(true); setError(''); setNotice('');
    const translations = Object.fromEntries(Object.entries(draft.translations).filter(([, value]) => value && (value.title.trim() || value.summary.trim() || value.body.trim() || value.cover || value.images.length || value.attachments.length)).map(([code, value]) => [code, { ...value, summary: value.summary.trim() }]));
    try {
      const result = await api<{ post: Post }>(draft.id ? `/api/insights/admin/posts/${draft.id}` : '/api/insights/admin/posts', json(draft.id ? 'PUT' : 'POST', { ...draft, slug: draft.slug || `insight-${Date.now()}-${crypto.getRandomValues(new Uint32Array(1))[0].toString(36)}`, status, translations }));
      setDraft(result.post); setDirty(false); setNotice(result.post.status === 'published' ? '등록되었습니다. 게시일부터 작성한 언어의 소식 목록에 표시됩니다.' : '저장되었습니다. 공개 전까지 방문자에게 표시되지 않습니다.'); await loadPosts();
      if (returnToList) {
        setDraft(null);
        setPreview(false);
        window.scrollTo({ top: 0, behavior: 'instant' });
      }
    } catch (err) { setError((err as Error).message); }
    finally { setBusy(false); }
  }
  async function remove(post: Post) {
    if (!window.confirm(`“${Object.values(post.translations).find(Boolean)?.title || post.slug}” 게시물을 삭제할까요? 되돌릴 수 없습니다.`)) return;
    setBusy(true); setError('');
    try { await api(`/api/insights/admin/posts/${post.id}`, { method: 'DELETE' }); if (draft?.id === post.id) { setDraft(null); setDirty(false); } await loadPosts(); setNotice('게시물을 삭제했습니다.'); }
    catch (err) { setError((err as Error).message); }
    finally { setBusy(false); }
  }

  return <div className={s.root} data-no-tooltip>
    <div className={s.top}><div><h1>소식 관리자</h1><p className={s.muted}>소식 등록 · 수정 · 삭제 · 미리보기</p></div>{authenticated && <div className={s.row}><button className={s.button} disabled={busy || uploading} onClick={() => openPost()}>글쓰기</button><button className={s.button} disabled={busy || uploading} onClick={logout}>로그아웃</button></div>}</div>
    {error && <div role="alert" className={s.error}>{error}</div>}{notice && <div role="status" className={s.notice}>{notice}</div>}
    {checking ? <p role="status">로그인 상태 확인 중…</p> : !authenticated ? <form className={`${s.login} ${s.stack}`} onSubmit={login}><h2>관리자 로그인</h2>{!configured && <p className={s.error}>관리자 비밀번호 설정이 필요합니다. 서버 관리자에게 초기 설정을 요청하세요.</p>}<div className={s.field}><label htmlFor="admin-password">비밀번호</label><div className={s.passwordField}><input id="admin-password" autoComplete="current-password" type={showPassword ? "text" : "password"} className={s.input} value={password} onChange={event => setPassword(event.target.value)} required /><button type="button" className={s.passwordToggle} aria-label={showPassword ? "비밀번호 숨기기" : "비밀번호 보기"} aria-pressed={showPassword} onClick={() => setShowPassword(value => !value)}>{showPassword ? <EyeOff size={20} aria-hidden="true" /> : <Eye size={20} aria-hidden="true" />}</button></div></div><button className={`${s.button} ${s.primary}`} disabled={busy || !configured}>{busy ? '확인 중…' : '로그인'}</button><button type="button" className={s.button} disabled={busy || !configured} onClick={requestPasswordReset}>비밀번호 초기화 요청</button><p className={s.muted}>초기화 요청은 alex.shin@escoretech.com.mx로 전송됩니다. 이메일 승인 전에는 비밀번호가 변경되지 않습니다.</p></form> : !draft ? <>
      <div className={s.listTools}>
        <label className={s.field}>카테고리<select aria-label="카테고리" className={s.select} value={categoryFilter} onChange={event => setCategoryFilter(event.target.value as Category | 'all')}><option value="all">전체</option>{Object.entries(categories).map(([value, label]) => <option key={value} value={value}>{label}</option>)}</select></label>
        <label className={s.field}>게시물 검색<input className={s.input} type="search" placeholder="제목 또는 URL 검색" value={search} onChange={event => setSearch(event.target.value)} /></label>
      </div>
      <div className={s.list}>{posts.filter(post => (categoryFilter === 'all' || post.category === categoryFilter) && `${post.slug} ${Object.values(post.translations).map(value => value?.title).join(' ')}`.toLowerCase().includes(search.toLowerCase())).map(post => {
        const content = post.translations.ko || post.translations.es || post.translations.en;
        return <article className={s.item} key={post.id}>
          {content?.cover ? <img className={s.listCover} src={content.cover.url} alt={content.cover.alt || content.title} /> : <div className={s.listPlaceholder}>S.CoreTech</div>}
          <div className={s.itemBody}><div><span className={s.badge}>{categories[post.category]}</span><span className={s.badge}>{statuses[post.status]}</span>{post.pinned && <span className={s.badge}>상단 고정</span>}</div><h2>{content?.title || '제목 없음'}</h2><p className={s.listSummary}>{content?.summary || content?.body.slice(0, 180)}</p><p className={s.muted}>{post.publishedAt.slice(0, 10)} · {Object.keys(post.translations).map(code => languages[code as Locale]).join(' / ')}</p><div className={s.row}><button className={`${s.button} ${s.primary}`} disabled={busy} onClick={() => openPost(post)}>수정</button><button className={`${s.button} ${s.danger}`} disabled={busy} onClick={() => remove(post)}>삭제</button></div></div>
        </article>;
      })}</div>{!posts.some(post => (categoryFilter === 'all' || post.category === categoryFilter) && `${post.slug} ${Object.values(post.translations).map(value => value?.title).join(' ')}`.toLowerCase().includes(search.toLowerCase())) && <p className={s.empty}>표시할 게시물이 없습니다. 우측 상단의 글쓰기로 새 소식을 작성하세요.</p>}

    </> : <>
      <div className={s.row} style={{ marginBottom: 20 }}><button className={s.button} disabled={busy || uploading} onClick={() => { if (discardAllowed()) { setDraft(null); setDirty(false); setPreview(false); } }}>← 목록</button><span className={s.muted}>{draft.id ? '게시물 수정' : '새 게시물'}{dirty ? ' · 저장하지 않은 변경 사항' : ''}</span></div>
      <div className={s.workspace}>
      {!preview && <fieldset className={s.stack} disabled={busy || uploading}>

        <section className={`${s.panel} ${s.stack}`} lang={locale}><h2>{draft.id ? "글 수정" : "글쓰기"}</h2><label className={s.field}>카테고리<select aria-label="카테고리" className={s.select} value={draft.category} onChange={event => update({ category: event.target.value as Category })}>{Object.entries(categories).map(([value, label]) => <option value={value} key={value}>{label}</option>)}</select></label><label className={s.field}>제목<input className={s.input} maxLength={200} value={translation.title} onChange={event => updateTranslation({ title: event.target.value })} /></label><div className={s.field}>내용<RichEditor key={`${draft.id || "new"}-${locale}`} ref={editor} translation={translation} locale={locale} disabled={busy || uploading} onChange={updateTranslation} onBusy={setUploading} onError={setError} onValidityChange={setEditorValid} /></div></section>
      </fieldset>}
      {preview && <section aria-label="게시글 미리보기">
        <div className={s.previewHeading}><strong>미리보기</strong><span>등록 전 게시글 화면</span><button type="button" className={s.button} onClick={() => setPreview(false)}>작성으로 돌아가기</button></div>
        <article className={`${articleStyles.page} ${articleStyles.article}`} lang={locale}>
          <InsightArticleContent content={{...translation, title: translation.title || '제목을 입력해 주세요'}} locale={locale} publishedAt={draft.publishedAt || today()}/>
        </article>
      </section>}
      </div>
      <div className={s.actions}>
        <button className={`${s.button} ${s.primary}`} disabled={busy || uploading || !editorValid} onClick={() => save('published', true)}>{busy ? '저장 중…' : draft.id && draft.status === 'published' ? '수정 등록하기' : '등록하기'}</button>
        <button className={s.button} disabled={busy || uploading || !editorValid} onClick={() => save(draft.status === 'published' ? 'published' : draft.status)}>{draft.status === 'published' ? '수정 저장' : draft.status === 'private' ? '비공개 저장' : '임시저장'}</button>
        <button className={s.button} disabled={busy || uploading || !editorValid} aria-pressed={preview} onClick={() => setPreview(value => !value)}>{preview ? '계속 수정하기' : '미리보기'}</button>
        <button className={`${s.button} ${s.danger}`} disabled={busy || uploading} onClick={() => { if (draft.id) void remove(draft as Post); else if (discardAllowed()) { setDraft(null); setDirty(false); } }}>삭제</button>
        {draft.id && draft.status === 'published' && translation.title && <a className={s.button} href={`/insights/${locale}/${draft.slug}/`} target="_blank" rel="noopener noreferrer">공개 페이지 ↗</a>}
        <span className={s.muted}>현재 언어: {languages[locale]} · {statuses[draft.status]}</span>
      </div>
    </>}
  </div>;
}
