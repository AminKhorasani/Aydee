import type { DatabaseSync } from 'node:sqlite';
import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import { UPLOAD_DIR } from './paths';
import { hashPassword } from './password';

// Sample content for a brand-new database. The photographs in seed-media/ are
// free stock photos (see CREDITS.md), stand-ins until the real work is uploaded.

const SEED_MEDIA = path.join(process.cwd(), 'seed-media');

const CATEGORIES = [
  { slug: 'rings', name: 'Rings', description: 'Signets, bands and sculptural rings, each formed and finished by hand.' },
  { slug: 'earrings', name: 'Earrings', description: 'Light enough for every day, with enough presence for the evening.' },
  { slug: 'necklaces', name: 'Necklaces', description: 'Pendants and chains made to sit close to the skin.' },
  { slug: 'bracelets', name: 'Bracelets', description: 'Bangles and hand-forged links with a quiet weight.' },
];

type SeedPiece = {
  slug: string;
  title: string;
  cat: string;
  summary: string;
  materials: string;
  dimensions: string;
  status: string;
  featured: number;
};

const PIECES: SeedPiece[] = [
  { slug: 'ellipse-ring', title: 'Ellipse Ring', cat: 'rings', summary: 'An open oval drawn in a single line of gold, worn lengthwise along the finger.', materials: 'Gold vermeil on sterling silver\nHand-polished finish', dimensions: 'Made in sizes 50–58\nFace: 22 × 12 mm', status: 'made_to_order', featured: 1 },
  { slug: 'dewdrop-earrings', title: 'Dewdrop Earrings', cat: 'earrings', summary: 'A pair of full, polished drops that sit close to the ear and catch every light.', materials: 'Gold vermeil on sterling silver\nSterling silver posts', dimensions: 'Length: 28 mm\nWeight: 5 g each', status: 'available', featured: 1 },
  { slug: 'ellipse-pendant', title: 'Ellipse Pendant', cat: 'necklaces', summary: 'A weighty oval on a snake chain; the companion to the Ellipse Ring.', materials: 'Gold vermeil on sterling silver\nSnake chain', dimensions: 'Chain: 45 cm\nPendant: 30 × 22 mm', status: 'made_to_order', featured: 1 },
  { slug: 'citrine-bangle', title: 'Citrine Bangle', cat: 'bracelets', summary: 'A slender bangle carrying four bezel-set citrines.', materials: 'Gold vermeil on sterling silver\nNatural citrine', dimensions: 'Inner diameter: 60 mm\nStones: 6 mm', status: 'made_to_order', featured: 1 },
  { slug: 'onyx-signet', title: 'Onyx Signet', cat: 'rings', summary: 'A classic signet set with a slab of black onyx, softened at every edge.', materials: 'Gold vermeil on sterling silver\nNatural black onyx', dimensions: 'Size 56\nFace: 14 × 12 mm', status: 'one_of_a_kind', featured: 1 },
  { slug: 'molten-studs', title: 'Molten Studs', cat: 'earrings', summary: 'Sheets of gold folded while warm, so no two pairs ever fall the same way.', materials: 'Gold vermeil on sterling silver\nHand-formed', dimensions: 'Approx. 22 × 20 mm', status: 'one_of_a_kind', featured: 1 },
  { slug: 'orbit-pearl-pendant', title: 'Orbit Pearl Pendant', cat: 'necklaces', summary: 'A baroque pearl held inside a ring of pavé, like a planet in its orbit.', materials: 'Sterling silver\nFreshwater baroque pearl\nWhite sapphire pavé', dimensions: 'Chain: 50 cm\nPearl: 12 mm', status: 'one_of_a_kind', featured: 1 },
  { slug: 'link-bracelet', title: 'Link Bracelet', cat: 'bracelets', summary: 'Hand-forged oval links, closed one by one.', materials: 'Gold vermeil on sterling silver', dimensions: 'Length: 18 cm (adjustable)\nLink: 12 × 9 mm', status: 'available', featured: 1 },
  { slug: 'heirloom-signet', title: 'Heirloom Signet', cat: 'rings', summary: 'A hand-engraved signet, made to be passed on.', materials: 'Gold vermeil on sterling silver\nHand engraving', dimensions: 'Made in sizes 50–62\nFace: 13 mm', status: 'available', featured: 0 },
  { slug: 'dome-hoops', title: 'Dome Hoops', cat: 'earrings', summary: 'Generous, hollow-formed hoops: bold in shape, light to wear.', materials: 'Gold vermeil on sterling silver', dimensions: 'Diameter: 24 mm\nWidth: 8 mm', status: 'made_to_order', featured: 0 },
  { slug: 'halo-necklace', title: 'Halo Necklace', cat: 'necklaces', summary: 'A fine open circle held between two lengths of doubled chain.', materials: 'Gold vermeil on sterling silver', dimensions: 'Length: 42 cm\nCircle: 26 mm', status: 'available', featured: 0 },
  { slug: 'trio-bangles', title: 'Trio Bangles', cat: 'bracelets', summary: 'Three bangles made to be worn together, and to chime a little.', materials: 'Gold vermeil on sterling silver', dimensions: 'Inner diameter: 62 mm', status: 'available', featured: 0 },
  { slug: 'solitaire-band', title: 'Solitaire Band', cat: 'rings', summary: 'A slim silver band with a single flush-set stone.', materials: 'Sterling silver 925\nWhite sapphire', dimensions: 'Size 54\nBand: 3 mm', status: 'sold', featured: 0 },
  { slug: 'pearl-half-hoops', title: 'Pearl Half-Hoops', cat: 'earrings', summary: 'Fine open hoops, each finished with a single freshwater pearl.', materials: 'Gold vermeil on sterling silver\nFreshwater pearls', dimensions: 'Hoop: 16 mm\nPearl: 8 mm', status: 'available', featured: 0 },
  { slug: 'ingot-pendant', title: 'Ingot Pendant', cat: 'necklaces', summary: 'A small framed bar of gold on a rope chain.', materials: 'Gold vermeil on sterling silver\nRope chain', dimensions: 'Chain: 48 cm\nPendant: 24 × 12 mm', status: 'available', featured: 0 },
  { slug: 'plaque-bracelet', title: 'Plaque Bracelet', cat: 'bracelets', summary: 'A fine chain with a smooth plaque, ready to be engraved.', materials: 'Gold vermeil on sterling silver', dimensions: 'Length: 17 cm (adjustable)\nPlaque: 28 × 9 mm', status: 'made_to_order', featured: 0 },
];

const DESCRIPTION =
  'This is sample text. From the admin panel you can tell the story of this piece here: the idea behind it, and how it was made.';

const SOCIALS: [string, string][] = [
  ['telegram', 'your_telegram_id'],
  ['whatsapp', '989120000000'],
  ['bale', 'your_bale_id'],
  ['instagram', 'your_instagram_id'],
];

/** Creates the admin account and, on a brand-new database, the sample content. */
export function seed(db: DatabaseSync) {
  if (!db.prepare('SELECT 1 FROM admin WHERE id = 1').get()) {
    let password = process.env.ADMIN_PASSWORD || '';
    if (!password) {
      password = crypto.randomBytes(9).toString('base64url');
      console.log(`\n[aydee] No ADMIN_PASSWORD set. Generated admin password: ${password}\n`);
    }
    db.prepare('INSERT INTO admin (id, password_hash) VALUES (1, ?)').run(hashPassword(password));
  }

  if (db.prepare("SELECT 1 FROM settings WHERE key = '_seeded'").get()) return;
  if (!fs.existsSync(SEED_MEDIA)) return;

  const seedDir = path.join(UPLOAD_DIR, 'seed');
  fs.mkdirSync(seedDir, { recursive: true });
  for (const file of fs.readdirSync(SEED_MEDIA)) {
    if (file.endsWith('.webp')) fs.copyFileSync(path.join(SEED_MEDIA, file), path.join(seedDir, file));
  }
  const has = (file: string) => fs.existsSync(path.join(seedDir, file));

  db.exec('BEGIN');
  try {
    const catIds = new Map<string, number>();
    const insertCat = db.prepare(
      'INSERT INTO categories (slug, name, description, cover_image, sort_order) VALUES (?, ?, ?, ?, ?)'
    );
    CATEGORIES.forEach((c, i) => {
      const cover = has(`cover-${c.slug}.webp`) ? `seed/cover-${c.slug}.webp` : '';
      catIds.set(c.slug, Number(insertCat.run(c.slug, c.name, c.description, cover, i + 1).lastInsertRowid));
    });

    const insertPiece = db.prepare(
      `INSERT INTO products (slug, title, category_id, summary, description, materials, dimensions, status, featured, sort_order)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`
    );
    const insertImage = db.prepare('INSERT INTO product_images (product_id, path, sort_order) VALUES (?, ?, ?)');
    PIECES.forEach((p, i) => {
      const id = Number(
        insertPiece.run(p.slug, p.title, catIds.get(p.cat) ?? null, p.summary, DESCRIPTION, p.materials, p.dimensions, p.status, p.featured, i + 1)
          .lastInsertRowid
      );
      [1, 2].forEach((n) => {
        if (has(`${p.slug}-${n}.webp`)) insertImage.run(id, `seed/${p.slug}-${n}.webp`, n);
      });
    });

    const insertSocial = db.prepare(
      'INSERT INTO socials (platform, label, value, for_orders, active, sort_order) VALUES (?, ?, ?, 1, 1, ?)'
    );
    SOCIALS.forEach(([platform, value], i) => insertSocial.run(platform, '', value, i + 1));

    const setSetting = db.prepare('INSERT OR REPLACE INTO settings (key, value) VALUES (?, ?)');
    for (const key of ['hero', 'band', 'atelier']) {
      if (has(`${key}.webp`)) setSetting.run(key === 'atelier' ? 'about_image' : `${key}_image`, `seed/${key}.webp`);
    }
    setSetting.run('_seeded', '1');
    db.exec('COMMIT');
  } catch (e) {
    db.exec('ROLLBACK');
    throw e;
  }
}
