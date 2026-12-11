// Helpers that are safe to use on both the server and in client components.

export const pad2 = (n: number) => String(n).padStart(2, '0');

export const STATUS: Record<string, string> = {
  available: 'Available',
  made_to_order: 'Made to order',
  one_of_a_kind: 'One of a kind',
  sold: 'Sold',
};

/** Statuses worth a badge on the grid (plain "available" stays quiet). */
export const BADGE: Record<string, string> = {
  made_to_order: 'Made to order',
  one_of_a_kind: 'One of a kind',
  sold: 'Sold',
};

export const media = (path?: string | null) => (path ? `/media/${path}` : '');

/** Smaller rendition for grids; every stored photo has one next to it. */
export const thumb = (path?: string | null) => (path ? `/media/${path.replace(/\.webp$/, '_m.webp')}` : '');

export function slugify(input: string): string {
  return input
    .trim()
    .toLowerCase()
    .replace(/[‌\s_]+/g, '-')
    .replace(/[^\p{L}\p{N}-]+/gu, '')
    .replace(/-+/g, '-')
    .replace(/^-|-$/g, '');
}

export const paragraphs = (text?: string | null) =>
  (text || '')
    .split(/\n\s*\n/)
    .map((p) => p.trim())
    .filter(Boolean);

export const lines = (text?: string | null) =>
  (text || '')
    .split('\n')
    .map((l) => l.trim())
    .filter(Boolean);

/** Splits "plain *emphasised* plain" into parts, for headings with an italic phrase. */
export const emphasis = (text: string) =>
  text
    .split(/\*([^*]+)\*/)
    .map((part, i) => ({ text: part, em: i % 2 === 1 }))
    .filter((p) => p.text);
