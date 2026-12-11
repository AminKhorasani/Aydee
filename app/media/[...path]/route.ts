import fs from 'node:fs';
import path from 'node:path';
import { UPLOAD_DIR } from '@/lib/paths';

/** Serves uploaded photos (and the sample photographs) from the data folder. */
export async function GET(_req: Request, ctx: { params: Promise<{ path: string[] }> }) {
  const parts = (await ctx.params).path;
  const root = path.resolve(UPLOAD_DIR);
  const file = path.resolve(root, ...parts);

  if (path.extname(file).toLowerCase() !== '.webp' || !file.startsWith(root + path.sep)) return new Response('Not found', { status: 404 });

  let body: Buffer;
  try {
    body = await fs.promises.readFile(file);
  } catch {
    return new Response('Not found', { status: 404 });
  }

  return new Response(new Uint8Array(body), {
    headers: {
      'Content-Type': 'image/webp',
      'Cache-Control': 'public, max-age=31536000, immutable',
      'X-Content-Type-Options': 'nosniff',
    },
  });
}
