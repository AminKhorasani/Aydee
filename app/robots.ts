import type { MetadataRoute } from 'next';

/** Set SITE_NOINDEX=1 (e.g. on a preview server) to keep search engines away; the admin panel is always excluded. */
export default function robots(): MetadataRoute.Robots {
  if (process.env.SITE_NOINDEX === '1') return { rules: { userAgent: '*', disallow: '/' } };
  return { rules: { userAgent: '*', allow: '/', disallow: '/admin' } };
}
