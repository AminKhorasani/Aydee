'use server';

import { revalidatePath } from 'next/cache';
import { headers } from 'next/headers';
import { redirect } from 'next/navigation';
import {
  checkAdminPassword,
  createSession,
  destroySession,
  loginLocked,
  recordLoginFailure,
  requireAdmin,
  setAdminPassword,
} from '@/lib/auth';
import { DEFAULT_SETTINGS, getSettings, type SettingKey } from '@/lib/data';
import { all, get, run, transaction } from '@/lib/db';
import { slugify, STATUS } from '@/lib/format';
import { pickFile, removeImage, saveImage } from '@/lib/images';
import { isPlatform } from '@/lib/social';

export type FormState = { error: string } | null;

const BAD_IMAGE = 'یکی از فایل‌ها تصویر معتبری نبود. لطفاً JPG، PNG یا WebP بفرستید.';

const str = (fd: FormData, key: string) => String(fd.get(key) ?? '').trim();
const flag = (fd: FormData, key: string) => (fd.get(key) ? 1 : 0);
const int = (fd: FormData, key: string) => {
  const n = parseInt(str(fd, key), 10);
  return Number.isFinite(n) ? n : 0;
};

function uniqueSlug(table: 'products' | 'categories', wanted: string, id: number): string {
  const base = slugify(wanted) || 'item';
  let slug = base;
  for (let n = 2; get(`SELECT id FROM ${table} WHERE slug = ? AND id <> ?`, slug, id); n++) slug = `${base}-${n}`;
  return slug;
}

const refreshSite = () => revalidatePath('/', 'layout');

// ---------------------------------------------------------------- session

export async function loginAction(_prev: FormState, fd: FormData): Promise<FormState> {
  const ip = (await headers()).get('x-forwarded-for')?.split(',')[0]?.trim() || 'local';
  if (loginLocked(ip)) return { error: 'تعداد تلاش‌های ناموفق زیاد بود. چند دقیقهٔ دیگر دوباره امتحان کنید.' };
  if (!checkAdminPassword(String(fd.get('password') ?? ''))) {
    recordLoginFailure(ip);
    return { error: 'رمز عبور درست نیست.' };
  }
  await createSession();
  redirect('/admin');
}

export async function logoutAction() {
  await destroySession();
  redirect('/admin/login');
}

export async function changePasswordAction(_prev: FormState, fd: FormData): Promise<FormState> {
  await requireAdmin();
  const next = String(fd.get('new_password') ?? '');
  if (!checkAdminPassword(String(fd.get('current_password') ?? ''))) return { error: 'رمز فعلی درست نیست.' };
  if (next.length < 8) return { error: 'رمز جدید باید دست‌کم ۸ نویسه باشد.' };
  if (next !== String(fd.get('confirm_password') ?? '')) return { error: 'تکرار رمز جدید با خودش یکی نیست.' };
  setAdminPassword(next);
  await destroySession({ all: true });
  await createSession();
  redirect('/admin/settings?ok=password');
}

// ---------------------------------------------------------------- pieces

export async function saveProductAction(_prev: FormState, fd: FormData): Promise<FormState> {
  await requireAdmin();
  const id = int(fd, 'id');
  const title = str(fd, 'title');
  const status = str(fd, 'status');
  if (!title) return { error: 'عنوان کار را وارد کنید.' };
  if (!(status in STATUS)) return { error: 'وضعیت انتخاب‌شده معتبر نیست.' };

  const saved: string[] = [];
  try {
    for (const entry of fd.getAll('new_images')) {
      const file = pickFile(entry);
      if (file) saved.push(await saveImage(file));
    }
  } catch {
    saved.forEach(removeImage);
    return { error: BAD_IMAGE };
  }

  let keep: number[] = [];
  try {
    keep = (JSON.parse(str(fd, 'keep_images') || '[]') as unknown[]).map(Number).filter(Number.isFinite);
  } catch {
    keep = [];
  }

  const slug = uniqueSlug('products', str(fd, 'slug') || title, id);
  const values = [
    slug, title, int(fd, 'category_id') || null, str(fd, 'summary'), str(fd, 'description'),
    str(fd, 'materials'), str(fd, 'dimensions'), str(fd, 'care'), str(fd, 'price'), status,
    flag(fd, 'featured'), flag(fd, 'visible'), int(fd, 'sort_order'),
  ];

  const removed: string[] = [];
  transaction(() => {
    let pid = id;
    if (pid) {
      run(
        `UPDATE products SET slug=?, title=?, category_id=?, summary=?, description=?, materials=?,
           dimensions=?, care=?, price=?, status=?, featured=?, visible=?, sort_order=? WHERE id=?`,
        ...values, pid
      );
    } else {
      const result = run(
        `INSERT INTO products (slug, title, category_id, summary, description, materials, dimensions,
           care, price, status, featured, visible, sort_order) VALUES (?,?,?,?,?,?,?,?,?,?,?,?,?)`,
        ...values
      );
      pid = Number(result.lastInsertRowid);
    }
    for (const img of all<{ id: number; path: string }>('SELECT id, path FROM product_images WHERE product_id = ?', pid)) {
      if (!keep.includes(img.id)) {
        run('DELETE FROM product_images WHERE id = ?', img.id);
        removed.push(img.path);
      }
    }
    keep.forEach((imgId, i) => run('UPDATE product_images SET sort_order = ? WHERE id = ? AND product_id = ?', i, imgId, pid));
    saved.forEach((p, i) => run('INSERT INTO product_images (product_id, path, sort_order) VALUES (?,?,?)', pid, p, keep.length + i));
  });
  removed.forEach(removeImage);

  refreshSite();
  redirect('/admin/products?ok=saved');
}

export async function deleteProductAction(fd: FormData) {
  await requireAdmin();
  const id = int(fd, 'id');
  const images = all<{ path: string }>('SELECT path FROM product_images WHERE product_id = ?', id);
  run('DELETE FROM products WHERE id = ?', id);
  images.forEach((i) => removeImage(i.path));
  refreshSite();
  redirect('/admin/products?ok=deleted');
}

export async function toggleProductAction(fd: FormData) {
  await requireAdmin();
  const field = str(fd, 'field');
  if (field !== 'featured' && field !== 'visible') return;
  run(`UPDATE products SET ${field} = 1 - ${field} WHERE id = ?`, int(fd, 'id'));
  refreshSite();
}

// ---------------------------------------------------------------- categories

export async function saveCategoryAction(_prev: FormState, fd: FormData): Promise<FormState> {
  await requireAdmin();
  const id = int(fd, 'id');
  const name = str(fd, 'name');
  if (!name) return { error: 'نام دسته را وارد کنید.' };

  const current = id ? get<{ cover_image: string }>('SELECT cover_image FROM categories WHERE id = ?', id) : undefined;
  let cover = current?.cover_image ?? '';
  const file = pickFile(fd.get('cover_file'));
  try {
    if (file) cover = await saveImage(file);
    else if (fd.get('cover_remove')) cover = '';
  } catch {
    return { error: BAD_IMAGE };
  }
  if (current && current.cover_image !== cover) removeImage(current.cover_image);

  const slug = uniqueSlug('categories', str(fd, 'slug') || name, id);
  const values = [slug, name, str(fd, 'description'), cover, int(fd, 'sort_order'), flag(fd, 'visible')];
  if (id) {
    run('UPDATE categories SET slug=?, name=?, description=?, cover_image=?, sort_order=?, visible=? WHERE id=?', ...values, id);
  } else {
    run('INSERT INTO categories (slug, name, description, cover_image, sort_order, visible) VALUES (?,?,?,?,?,?)', ...values);
  }
  refreshSite();
  redirect('/admin/categories?ok=saved');
}

export async function deleteCategoryAction(fd: FormData) {
  await requireAdmin();
  const id = int(fd, 'id');
  const row = get<{ cover_image: string }>('SELECT cover_image FROM categories WHERE id = ?', id);
  run('DELETE FROM categories WHERE id = ?', id);
  if (row) removeImage(row.cover_image);
  refreshSite();
  redirect('/admin/categories?ok=deleted');
}

// ---------------------------------------------------------------- social channels

export async function saveSocialAction(_prev: FormState, fd: FormData): Promise<FormState> {
  await requireAdmin();
  const id = int(fd, 'id');
  const platform = str(fd, 'platform');
  const value = str(fd, 'value');
  if (!isPlatform(platform)) return { error: 'نوع شبکه معتبر نیست.' };
  if (!value) return { error: 'نام کاربری، شماره یا نشانی را وارد کنید.' };
  if (platform === 'link' && !/^https?:\/\//i.test(value)) return { error: 'لینک باید با https:// شروع شود.' };

  const values = [platform, str(fd, 'label'), value, flag(fd, 'for_orders'), flag(fd, 'active'), int(fd, 'sort_order')];
  if (id) run('UPDATE socials SET platform=?, label=?, value=?, for_orders=?, active=?, sort_order=? WHERE id=?', ...values, id);
  else run('INSERT INTO socials (platform, label, value, for_orders, active, sort_order) VALUES (?,?,?,?,?,?)', ...values);
  refreshSite();
  redirect('/admin/socials?ok=saved');
}

export async function deleteSocialAction(fd: FormData) {
  await requireAdmin();
  run('DELETE FROM socials WHERE id = ?', int(fd, 'id'));
  refreshSite();
  redirect('/admin/socials?ok=deleted');
}

// ---------------------------------------------------------------- site settings

const IMAGE_SETTINGS: SettingKey[] = ['hero_image', 'band_image', 'about_image'];

export async function saveSettingsAction(_prev: FormState, fd: FormData): Promise<FormState> {
  await requireAdmin();
  const current = getSettings();
  const next: Partial<Record<SettingKey, string>> = {};

  for (const key of Object.keys(DEFAULT_SETTINGS) as SettingKey[]) {
    if (IMAGE_SETTINGS.includes(key) || !fd.has(key)) continue;
    next[key] = String(fd.get(key) ?? '').replace(/\r\n/g, '\n').trim();
  }
  if (next.accent !== undefined && !/^#[0-9a-f]{6}$/i.test(next.accent)) return { error: 'رنگ تأکیدی باید یک کد رنگ مثل ‎#a88a5b باشد.' };
  if (next.site_url && !/^https?:\/\//i.test(next.site_url)) return { error: 'نشانی سایت باید با http:// یا https:// شروع شود.' };
  if (next.brand !== undefined && !next.brand) return { error: 'نام برند نمی‌تواند خالی باشد.' };

  const replaced: string[] = [];
  try {
    for (const key of IMAGE_SETTINGS) {
      const file = pickFile(fd.get(`${key}_file`));
      if (file) next[key] = await saveImage(file);
      else if (fd.get(`${key}_remove`)) next[key] = '';
      if (next[key] !== undefined && next[key] !== current[key]) replaced.push(current[key]);
    }
  } catch {
    return { error: BAD_IMAGE };
  }

  transaction(() => {
    for (const [key, value] of Object.entries(next)) {
      run('INSERT INTO settings (key, value) VALUES (?, ?) ON CONFLICT(key) DO UPDATE SET value = excluded.value', key, value ?? '');
    }
  });
  replaced.forEach(removeImage);

  refreshSite();
  redirect('/admin/settings?ok=saved');
}
