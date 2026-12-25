import { createHmac, timingSafeEqual } from 'node:crypto';

export const sessionSeconds = 8 * 60 * 60;

function signature(secret: string, expires: string) {
  return createHmac('sha256', secret).update('share:' + expires).digest();
}

export function createShareToken(secret: string, now = Date.now()) {
  const expires = String(now + sessionSeconds * 1000);
  return expires + '.' + signature(secret, expires).toString('hex');
}

export function verifyShareToken(token: string, secret: string) {
  const match = /^(\d{13})\.([a-f0-9]{64})$/.exec(token);
  if (!secret || !match || Number(match[1]) <= Date.now()) return false;
  return timingSafeEqual(Buffer.from(match[2], 'hex'), signature(secret, match[1]));
}

// The complete UUID-prefixed name is the recipient's download link.
export function isSharedFile(name: string) {
  return typeof name === 'string' &&
    /^[a-f0-9]{8}-[a-f0-9]{4}-4[a-f0-9]{3}-[89ab][a-f0-9]{3}-[a-f0-9]{12}-[^/\\\p{Cc}]+$/u.test(name);
}

export function downloadUrl(name: string) {
  return '/api/download/' + encodeURIComponent(name);
}
