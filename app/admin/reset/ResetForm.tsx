"use client";
import { useEffect, useRef, useState, type FormEvent } from 'react';
import Link from 'next/link';
import s from '../Admin.module.css';

export default function ResetForm() {
  const token = useRef('');
  const [busy, setBusy] = useState(false);
  const [done, setDone] = useState(false);
  const [error, setError] = useState('');
  useEffect(() => {
    const value = new URLSearchParams(window.location.hash.slice(1)).get('token');
    if (value) {
      token.current = value;
      window.history.replaceState(window.history.state, '', window.location.pathname);
    }
  }, []);
  async function confirm(event: FormEvent) {
    event.preventDefault(); setError('');
    if (!/^[a-f0-9]{64}$/.test(token.current)) { setError('유효한 초기화 링크가 없습니다. 관리자 로그인 화면에서 다시 요청해 주세요.'); return; }
    setBusy(true);
    try {
      const response = await fetch('/api/insights/admin/recovery', { method: 'POST', credentials: 'same-origin', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ action: 'confirm', token: token.current }) });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error || '초기화에 실패했습니다.');
      token.current = ''; setDone(true);
    } catch (err) { setError((err as Error).message); }
    finally { setBusy(false); }
  }
  return <div className={s.root}><form className={`${s.login} ${s.stack}`} onSubmit={confirm}>
    <h2>관리자 비밀번호 초기화</h2>
    {done ? <p role="status" className={s.notice}>비밀번호가 사전에 지정한 초기화 비밀번호로 변경되었습니다. 기존 로그인은 모두 해제되었습니다.</p> : <><p className={s.muted}>본인이 요청한 초기화인 경우에만 아래 버튼을 눌러 주세요. 사전에 지정한 초기화 비밀번호로 변경되며, 기존 로그인은 모두 해제됩니다. 승인 링크는 발급 후 30분 동안 한 번만 사용할 수 있습니다.</p>{error && <p role="alert" className={s.error}>{error}</p>}<button className={`${s.button} ${s.primary}`} disabled={busy}>{busy ? '초기화 중…' : '비밀번호 초기화 승인'}</button></>}
    <Link href="/admin/" className={s.button}>관리자 로그인으로 이동</Link>
  </form></div>;
}
