import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import sharp from 'sharp';
import { UPLOAD_DIR } from './paths';

const MAX_BYTES = 40 * 1024 * 1024;

/**
 * Re-encodes an uploaded photo to WebP in two sizes (full + grid) and returns
 * the stored path relative to the uploads folder. Throws if it is not an image.
 */
export async function saveImage(file: File): Promise<string> {
  if (file.size > MAX_BYTES) throw new Error('too-large');
  const input = Buffer.from(await file.arrayBuffer());
  const meta = await sharp(input).metadata();
  if (!meta.width || !meta.height) throw new Error('not-an-image');

  const folder = new Date().toISOString().slice(0, 7);
  const id = crypto.randomBytes(9).toString('hex');
  const dir = path.join(UPLOAD_DIR, folder);
  await fs.promises.mkdir(dir, { recursive: true });

  const base = () => sharp(input).rotate();
  await base()
    .resize({ width: 2200, height: 2200, fit: 'inside', withoutEnlargement: true })
    .webp({ quality: 86 })
    .toFile(path.join(dir, `${id}.webp`));
  await base()
    .resize({ width: 900, height: 1200, fit: 'inside', withoutEnlargement: true })
    .webp({ quality: 80 })
    .toFile(path.join(dir, `${id}_m.webp`));

  return `${folder}/${id}.webp`;
}

/** Deletes an uploaded photo from disk. Sample artwork under seed/ is left alone. */
export function removeImage(rel: string) {
  if (!rel || rel.startsWith('seed/') || rel.includes('..')) return;
  for (const file of [rel, rel.replace(/\.webp$/, '_m.webp')]) {
    try {
      fs.unlinkSync(path.join(UPLOAD_DIR, file));
    } catch {
      // already gone
    }
  }
}

export const pickFile = (value: FormDataEntryValue | null): File | null =>
  value instanceof File && value.size > 0 ? value : null;
