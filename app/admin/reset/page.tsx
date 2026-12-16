import type { Metadata } from 'next';
import ResetForm from './ResetForm';
export const metadata: Metadata = { title: '관리자 비밀번호 초기화 | S.CoreTech', robots: { index: false, follow: false }, referrer: 'no-referrer' };
export default function ResetPage() { return <ResetForm />; }
