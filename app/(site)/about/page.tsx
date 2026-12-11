import Link from 'next/link';
import Emphasis from '@/components/Emphasis';
import { getSettings, listProducts } from '@/lib/data';
import { media, paragraphs } from '@/lib/format';

export const metadata = { title: 'The atelier' };

export default function AboutPage() {
  const s = getSettings();
  const image = s.about_image || listProducts({ featured: true, limit: 1 })[0]?.images[0]?.path || '';
  return (
    <div className="wrap about">
      <div className="about-img">{image && <img src={media(image)} alt="" />}</div>
      <div>
        <span className="eyebrow">About the house</span>
        <h1>
          <Emphasis text={s.about_title} />
        </h1>
        <div className="text">
          {paragraphs(s.about_text).map((p, i) => (
            <p key={i}>{p}</p>
          ))}
        </div>
        <div style={{ marginTop: 44 }}>
          <Link href="/collection" className="more">
            Explore the collection <span className="arrow">→</span>
          </Link>
        </div>
      </div>
    </div>
  );
}
