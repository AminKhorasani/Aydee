import crypto from 'node:crypto';
import { cookies, headers } from 'next/headers';
import { redirect } from 'next/navigation';
import { get, run } from './db';
import { hashPassword, verifyPassword } from './password';

const COOKIE = 'aydee_admin';
const WEEK = 60 * 60 * 24 * 7;

const sha = (token: string) => crypto.createHash('sha256').update(token).digest('hex');
const now = () => Math.floor(Date.now() / 1000);

export function checkAdminPassword(password: string): boolean {
  const row = get<{ password_hash: string }>('SELECT password_hash FROM admin WHERE id = 1');
  return !!row && !!password && verifyPassword(password, row.password_hash);
}

export function setAdminPassword(password: string) {
  run('UPDATE admin SET password_hash = ? WHERE id = 1', hashPassword(password));
}

export async function createSession() {
  const token = crypto.randomBytes(32).toString('hex');
  run('DELETE FROM sessions WHERE expires_at < ?', now());
  run('INSERT INTO sessions (token_hash, expires_at) VALUES (?, ?)', sha(token), now() + WEEK);
  // Secure cookies are only stored over HTTPS, so follow the protocol of the request itself.
  const overHttps = (await headers()).get('x-forwarded-proto')?.split(',')[0].trim() === 'https';
  (await cookies()).set(COOKIE, token, {
    httpOnly: true,
    sameSite: 'lax',
    secure: overHttps,
    path: '/',
    maxAge: WEEK,
  });
}

export async function destroySession(opts: { all?: boolean } = {}) {
  const jar = await cookies();
  const token = jar.get(COOKIE)?.value;
  if (opts.all) run('DELETE FROM sessions');
  else if (token) run('DELETE FROM sessions WHERE token_hash = ?', sha(token));
  jar.delete(COOKIE);
}

export async function isAdmin(): Promise<boolean> {
  const token = (await cookies()).get(COOKIE)?.value;
  if (!token) return false;
  return !!get('SELECT 1 AS ok FROM sessions WHERE token_hash = ? AND expires_at > ?', sha(token), now());
}

/** Call at the top of every admin page and every admin server action. */
export async function requireAdmin() {
  if (!(await isAdmin())) redirect('/admin/login');
}

// --- very small brute-force guard (in memory; resets when the server restarts) ---
const WINDOW_MS = 15 * 60 * 1000;
const MAX_PER_IP = 6;
const MAX_TOTAL = 40;
const failures: { ip: string; at: number }[] = [];

function recent() {
  const cutoff = Date.now() - WINDOW_MS;
  while (failures.length && failures[0].at < cutoff) failures.shift();
  return failures;
}

export function loginLocked(ip: string): boolean {
  const list = recent();
  return list.length >= MAX_TOTAL || list.filter((f) => f.ip === ip).length >= MAX_PER_IP;
}

export function recordLoginFailure(ip: string) {
  failures.push({ ip, at: Date.now() });
}
