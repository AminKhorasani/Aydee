'use client';

import { useEffect, useMemo, useState } from 'react';

type Existing = { id: number; url: string };

/**
 * Photo picker for the piece form: reorder / remove the photos already saved
 * and add new ones. The first photo is the cover; the second shows on hover.
 */
export default function ImageManager({ existing }: { existing: Existing[] }) {
  const [kept, setKept] = useState(existing);
  const [files, setFiles] = useState<File[]>([]);

  const previews = useMemo(() => files.map((f) => URL.createObjectURL(f)), [files]);
  useEffect(() => () => previews.forEach((u) => URL.revokeObjectURL(u)), [previews]);

  const move = (index: number, by: number) =>
    setKept((list) => {
      const next = [...list];
      const target = index + by;
      if (target < 0 || target >= next.length) return list;
      [next[index], next[target]] = [next[target], next[index]];
      return next;
    });

  return (
    <div className="adm-images">
      <input type="hidden" name="keep_images" value={JSON.stringify(kept.map((i) => i.id))} />

      <div className="adm-thumbs">
        {kept.map((img, i) => (
          <figure key={img.id}>
            <img src={img.url} alt="" />
            {i === 0 && <figcaption>کاور</figcaption>}
            <div className="tools">
              <button type="button" onClick={() => move(i, -1)} disabled={i === 0} title="جلوتر">
                →
              </button>
              <button type="button" onClick={() => move(i, 1)} disabled={i === kept.length - 1} title="عقب‌تر">
                ←
              </button>
              <button type="button" onClick={() => setKept((l) => l.filter((x) => x.id !== img.id))} title="حذف">
                ×
              </button>
            </div>
          </figure>
        ))}
        {previews.map((url, i) => (
          <figure key={url} className="new">
            <img src={url} alt="" />
            <figcaption>{kept.length === 0 && i === 0 ? 'کاور (جدید)' : 'جدید'}</figcaption>
          </figure>
        ))}
        {kept.length + previews.length === 0 && <p className="adm-muted">هنوز عکسی اضافه نشده است.</p>}
      </div>

      <label className="adm-upload">
        <input
          type="file"
          name="new_images"
          accept="image/jpeg,image/png,image/webp"
          multiple
          onChange={(e) => setFiles(Array.from(e.target.files ?? []))}
        />
        <span>افزودن عکس</span>
        <small>JPG، PNG یا WebP. می‌توانید چند عکس را با هم انتخاب کنید؛ بهترین نسبت برای کارت‌ها ۴ به ۵ (عمودی) است.</small>
      </label>
    </div>
  );
}
