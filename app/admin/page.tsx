import type { Metadata } from 'next';
import AdminConsole from './AdminConsole';

export const metadata: Metadata = {
  title: 'Updates Admin | S.CoreTech',
  robots: { index: false, follow: false },
};

export default function AdminPage() {
  return <AdminConsole />;
}
