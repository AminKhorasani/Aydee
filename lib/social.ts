// Social / messaging channels. Safe for client components.

export type Platform =
  | 'telegram'
  | 'whatsapp'
  | 'bale'
  | 'eitaa'
  | 'rubika'
  | 'instagram'
  | 'phone'
  | 'email'
  | 'link';

export type Channel = {
  id: number;
  platform: Platform;
  label: string;
  value: string;
  for_orders: number;
  active: number;
  sort_order: number;
};

export const PLATFORMS: Record<Platform, { label: string; hint: string; prefill: boolean }> = {
  telegram: { label: 'Telegram', hint: 'نام کاربری، بدون @', prefill: true },
  whatsapp: { label: 'WhatsApp', hint: 'شماره با کد کشور، مثل 989121234567', prefill: true },
  bale: { label: 'Bale', hint: 'نام کاربری', prefill: false },
  eitaa: { label: 'Eitaa', hint: 'نام کاربری', prefill: false },
  rubika: { label: 'Rubika', hint: 'نام کاربری', prefill: false },
  instagram: { label: 'Instagram', hint: 'نام کاربری، بدون @', prefill: false },
  phone: { label: 'Call us', hint: 'شماره تلفن', prefill: false },
  email: { label: 'Email', hint: 'نشانی ایمیل', prefill: true },
  link: { label: 'Link', hint: 'نشانی کامل با https://', prefill: false },
};

export const isPlatform = (p: string): p is Platform => p in PLATFORMS;

const toLatinDigits = (s: string) =>
  s.replace(/[۰-۹]/g, (d) => String('۰۱۲۳۴۵۶۷۸۹'.indexOf(d))).replace(/[٠-٩]/g, (d) => String('٠١٢٣٤٥٦٧٨٩'.indexOf(d)));

/** Accepts "@name", "name" or a pasted profile URL and returns the bare handle. */
function handle(value: string): string {
  let v = value.trim();
  if (/^https?:\/\//i.test(v)) {
    try {
      v = new URL(v).pathname.split('/').filter(Boolean).pop() || '';
    } catch {
      v = '';
    }
  }
  return v.replace(/^@/, '').replace(/[^\w.\-]/g, '');
}

function phoneDigits(value: string): string {
  let d = toLatinDigits(value).replace(/\D/g, '');
  if (d.startsWith('00')) d = d.slice(2);
  else if (d.startsWith('0')) d = '98' + d.slice(1);
  return d;
}

/**
 * Builds the link for a channel. With a `message`, channels that support it open
 * with the text already typed in; the rest just open the chat.
 */
export function buildLink(platform: Platform, value: string, message?: string): string {
  const text = message ? encodeURIComponent(message) : '';
  switch (platform) {
    case 'telegram': {
      const h = handle(value);
      return h ? `https://t.me/${h}${text ? `?text=${text}` : ''}` : '';
    }
    case 'whatsapp': {
      const d = phoneDigits(value);
      return d ? `https://wa.me/${d}${text ? `?text=${text}` : ''}` : '';
    }
    case 'bale': {
      const h = handle(value);
      return h ? `https://ble.ir/${h}` : '';
    }
    case 'eitaa': {
      const h = handle(value);
      return h ? `https://eitaa.com/${h}` : '';
    }
    case 'rubika': {
      const h = handle(value);
      return h ? `https://rubika.ir/${h}` : '';
    }
    case 'instagram': {
      const h = handle(value);
      if (!h) return '';
      return message ? `https://ig.me/m/${h}` : `https://instagram.com/${h}`;
    }
    case 'phone': {
      const d = phoneDigits(value);
      return d ? `tel:+${d}` : '';
    }
    case 'email': {
      const v = value.trim();
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v)) return '';
      return `mailto:${v}${text ? `?body=${text}` : ''}`;
    }
    case 'link':
      return /^https?:\/\//i.test(value.trim()) ? value.trim() : '';
  }
}

export function orderMessage(template: string, title: string, link: string): string {
  return template.replaceAll('{title}', title).replaceAll('{link}', link).trim();
}
