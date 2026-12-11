import type { Metadata } from 'next';
import '@fontsource-variable/vazirmatn';
import './admin.css';

export const metadata: Metadata = {
  title: { absolute: 'پنل مدیریت' },
  robots: { index: false, follow: false },
};

export default function AdminRoot({ children }: { children: React.ReactNode }) {
  return children;
}
