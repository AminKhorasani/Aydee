import Link from 'next/link';
import { Monogram } from '@/components/Logo';

export default function NotFound() {
  return (
    <div className="notfound">
      <Monogram className="mark" />
      <span className="eyebrow">404</span>
      <h1>
        This page has <em>wandered off</em>
      </h1>
      <Link href="/" className="more">
        Back to the house <span className="arrow">→</span>
      </Link>
    </div>
  );
}
