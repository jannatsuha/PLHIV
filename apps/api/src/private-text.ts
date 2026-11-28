import { createCipheriv, createDecipheriv, randomBytes } from 'node:crypto';
function key() {
  const text = process.env.CASE_ENCRYPTION_KEY;
  if (!text || !/^[a-f0-9]{64}$/i.test(text))
    throw Error('CASE_ENCRYPTION_KEY must contain 32 bytes of hex');
  return Buffer.from(text, 'hex');
}
export function seal(text: string) {
  const iv = randomBytes(12),
    cipher = createCipheriv('aes-256-gcm', key(), iv);
  const encrypted = Buffer.concat([
    cipher.update(text, 'utf8'),
    cipher.final(),
  ]);
  return [iv, cipher.getAuthTag(), encrypted]
    .map((x) => x.toString('base64url'))
    .join('.');
}
export function readPrivate(value: string | null) {
  if (!value) return null;
  const [iv, tag, body] = value
    .split('.')
    .map((x) => Buffer.from(x, 'base64url'));
  const cipher = createDecipheriv('aes-256-gcm', key(), iv);
  cipher.setAuthTag(tag);
  return Buffer.concat([cipher.update(body), cipher.final()]).toString('utf8');
}
