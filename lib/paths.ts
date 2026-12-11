import path from 'node:path';

/** Everything the site stores at runtime (database + uploaded photos) lives here. */
export const DATA_DIR = process.env.DATA_DIR || path.join(process.cwd(), 'data');
export const UPLOAD_DIR = path.join(DATA_DIR, 'uploads');
export const DB_FILE = path.join(DATA_DIR, 'aydee.db');
