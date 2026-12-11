import { all, get } from './db';
import type { Channel } from './social';

export type Category = {
  id: number;
  slug: string;
  name: string;
  description: string;
  cover_image: string;
  sort_order: number;
  visible: number;
  count: number;
  /** cover_image, or the first photo of the first piece when no cover is set */
  image: string;
};

export type Product = {
  id: number;
  slug: string;
  title: string;
  category_id: number | null;
  summary: string;
  description: string;
  materials: string;
  dimensions: string;
  care: string;
  price: string;
  status: string;
  featured: number;
  visible: number;
  sort_order: number;
  category_name: string | null;
  category_slug: string | null;
  images: { id: number; path: string }[];
};

export const DEFAULT_SETTINGS = {
  brand: 'Aydee',
  tagline: 'Fine handmade jewellery',
  accent: '#a88a5b',
  site_url: '',
  announcement: 'Each piece is made by hand, in limited numbers\nOrder directly on Telegram, WhatsApp or Bale\nDelivery across Iran',
  hero_eyebrow: 'Fine handmade jewellery — Tehran',
  hero_title: 'Jewellery shaped by hand, *not by mould*',
  hero_text: 'Every piece is designed, formed and finished in our small atelier, one at a time.',
  hero_image: '',
  trust_1: 'Made entirely by hand',
  trust_2: 'One of a kind & limited editions',
  trust_3: 'Ordered directly from the maker',
  spotlight_id: '',
  story_title: 'Made slowly, *to be worn for a lifetime*',
  story_text:
    'Nothing here comes out of a mould. Each piece carries the marks of the hand and the tool that made it, which is why no two are ever quite the same.',
  band_image: '',
  about_title: 'The atelier',
  about_text:
    'This is sample text, and you can change it from the admin panel.\n\nUse this page to introduce yourself: how you came to make jewellery, the metals and stones you work with, and what shapes your pieces.\n\nEvery piece begins as a sketch, is made and finished at the bench, and goes straight from the atelier to the person who will wear it.',
  about_image: '',
  order_title: 'How to order',
  order_step_1: 'Choose the piece that speaks to you.',
  order_step_2: 'Message us from its page, on Telegram, WhatsApp or Bale.',
  order_step_3: 'We confirm size, making time and delivery, then send it to you.',
  order_note:
    'Orders are placed by message.\nMade-to-order pieces are usually ready within 7 to 14 working days.\nDelivery across Iran by insured post.',
  care_default:
    'Keep away from perfume, lotions and cleaning products.\nRemove before bathing, swimming and sleeping.\nStore in its pouch, and polish now and then with a soft dry cloth.',
  message_template: 'Hello, I would like to order “{title}”.\n{link}',
  footer_note: 'We promise to write back.',
  city: 'Tehran',
};

export type Settings = typeof DEFAULT_SETTINGS;
export type SettingKey = keyof Settings;

export function getSettings(): Settings {
  const rows = all<{ key: string; value: string }>('SELECT key, value FROM settings');
  return { ...DEFAULT_SETTINGS, ...Object.fromEntries(rows.map((r) => [r.key, r.value])) };
}

const VISIBLE_PIECE = 'p.visible = 1 AND (c.id IS NULL OR c.visible = 1)';

export function listCategories(opts: { includeHidden?: boolean } = {}): Category[] {
  return all<Category>(
    `SELECT c.*,
        (SELECT COUNT(*) FROM products p WHERE p.category_id = c.id AND p.visible = 1) AS count,
        COALESCE(NULLIF(c.cover_image, ''), (
          SELECT i.path FROM product_images i JOIN products p ON p.id = i.product_id
          WHERE p.category_id = c.id AND p.visible = 1
          ORDER BY p.sort_order, p.id DESC, i.sort_order, i.id LIMIT 1
        ), '') AS image
     FROM categories c
     ${opts.includeHidden ? '' : 'WHERE c.visible = 1'}
     ORDER BY c.sort_order, c.id`
  );
}

export function getCategoryBySlug(slug: string): Category | undefined {
  return listCategories().find((c) => c.slug === slug);
}

const PIECE_SELECT = `SELECT p.*, c.name AS category_name, c.slug AS category_slug
  FROM products p LEFT JOIN categories c ON c.id = p.category_id`;

function withImages(rows: Omit<Product, 'images'>[]): Product[] {
  if (!rows.length) return [];
  const images = all<{ id: number; product_id: number; path: string }>(
    `SELECT id, product_id, path FROM product_images
     WHERE product_id IN (${rows.map(() => '?').join(',')}) ORDER BY sort_order, id`,
    ...rows.map((r) => r.id)
  );
  return rows.map((r) => ({
    ...r,
    images: images.filter((i) => i.product_id === r.id).map(({ id, path }) => ({ id, path })),
  }));
}

export function listProducts(
  opts: { categoryId?: number; featured?: boolean; includeHidden?: boolean; limit?: number; excludeId?: number } = {}
): Product[] {
  const where: string[] = [];
  const params: number[] = [];
  if (!opts.includeHidden) where.push(VISIBLE_PIECE);
  if (opts.categoryId) {
    where.push('p.category_id = ?');
    params.push(opts.categoryId);
  }
  if (opts.featured) where.push('p.featured = 1');
  if (opts.excludeId) {
    where.push('p.id <> ?');
    params.push(opts.excludeId);
  }
  const rows = all<Omit<Product, 'images'>>(
    `${PIECE_SELECT} ${where.length ? 'WHERE ' + where.join(' AND ') : ''}
     ORDER BY p.sort_order, p.id DESC ${opts.limit ? `LIMIT ${Math.floor(opts.limit)}` : ''}`,
    ...params
  );
  return withImages(rows);
}

export function getProductBySlug(slug: string): Product | undefined {
  const row = get<Omit<Product, 'images'>>(`${PIECE_SELECT} WHERE p.slug = ? AND ${VISIBLE_PIECE}`, slug);
  return row ? withImages([row])[0] : undefined;
}

export function getProductById(id: number): Product | undefined {
  const row = get<Omit<Product, 'images'>>(`${PIECE_SELECT} WHERE p.id = ?`, id);
  return row ? withImages([row])[0] : undefined;
}

export function listSocials(opts: { includeInactive?: boolean } = {}): Channel[] {
  return all<Channel>(
    `SELECT * FROM socials ${opts.includeInactive ? '' : 'WHERE active = 1'} ORDER BY sort_order, id`
  );
}

/** Route params can arrive percent-encoded when the slug is Persian. */
export function decodeSlug(raw: string): string {
  try {
    return decodeURIComponent(raw);
  } catch {
    return raw;
  }
}
