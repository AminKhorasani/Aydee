import type { Platform } from '@/lib/social';

const chat = <path d="M4 5.5h16v10.5H9.5L4 20z" />;

const PATHS: Record<Platform, React.ReactNode> = {
  telegram: (
    <>
      <path d="M21 4 3 11l6 2.2L11 20l3.2-4.3L19 19z" />
      <path d="M9 13.2 21 4" />
    </>
  ),
  whatsapp: (
    <>
      <path d="M4 20l1.3-4A8 8 0 1 1 8.2 18.8z" />
      <path d="M9.3 9.2c0 3 2.5 5.5 5.5 5.5" />
    </>
  ),
  instagram: (
    <>
      <rect x="4" y="4" width="16" height="16" rx="4.5" />
      <circle cx="12" cy="12" r="3.6" />
      <circle cx="16.7" cy="7.3" r=".6" fill="currentColor" />
    </>
  ),
  bale: chat,
  eitaa: chat,
  rubika: chat,
  phone: <path d="M6 4h3l1.5 4-2 1.5a10 10 0 0 0 6 6l1.5-2 4 1.5v3a2 2 0 0 1-2 2A15 15 0 0 1 4 6a2 2 0 0 1 2-2z" />,
  email: (
    <>
      <rect x="3.5" y="5.5" width="17" height="13" />
      <path d="m3.5 6.5 8.5 6.5 8.5-6.5" />
    </>
  ),
  link: (
    <>
      <path d="M8 16 16 8" />
      <path d="M9 8h7v7" />
    </>
  ),
};

export default function SocialIcon({ platform }: { platform: Platform }) {
  return (
    <svg
      className="icon"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.3"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      {PATHS[platform]}
    </svg>
  );
}
