import { randomBytes, scrypt, timingSafeEqual, createHash } from 'node:crypto';
import { promisify } from 'node:util';
const derive = promisify(scrypt);
const options = { N: 32768, r: 8, p: 1, maxmem: 64 * 1024 * 1024 };
export const token = () => randomBytes(32).toString('base64url');
export const digest = value => createHash('sha256').update(value).digest('hex');
export async function hashPassword(password) {
  const salt = randomBytes(16).toString('hex');
  const hash = await derive(password, salt, 64, options);
  return 'scrypt$' + salt + '$' + hash.toString('hex');
}
export async function verifyPassword(password, stored) {
  try {
    const [type, salt, hex] = stored.split('$');
    if (type !== 'scrypt' || !/^[a-f0-9]{32}$/.test(salt) || !/^[a-f0-9]{128}$/.test(hex)) return false;
    const hash = await derive(password, salt, 64, options);
    return timingSafeEqual(hash, Buffer.from(hex, 'hex'));
  } catch { return false; }
}
export const validPassword = p => typeof p === 'string' && p.length >= 12 && p.length <= 128;
export const normalizeEmail = e => typeof e === 'string' ? e.trim().toLowerCase() : '';
export const validEmail = e => e.length <= 254 && /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(e);
export function safeUser(u) {
  return u ? { id: u._id.toString(), name: u.name, email: u.email, role: u.role, mustChangePassword: !!u.mustChangePassword, owner: !!u.owner, savedIds: u.savedIds || [] } : null;
}
