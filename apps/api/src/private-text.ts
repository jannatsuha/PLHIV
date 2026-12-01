import {
  createCipheriv,
  createDecipheriv,
  createHash,
  randomBytes,
} from 'node:crypto';

function key() {
  const text = (
    process.env.CASE_ENCRYPTION_KEY ||
    process.env.DATA_KEY ||
    ''
  ).trim();
  if (/^[a-f0-9]{64}$/i.test(text)) {
    return Buffer.from(text, 'hex');
  }
  if (text.length >= 16) {
    return createHash('sha256').update(text).digest();
  }
  throw Error(
    'CASE_ENCRYPTION_KEY or DATA_KEY must be set (64 hex chars or >= 16 char secret)',
  );
}

export function seal(text: string) {
  const iv = randomBytes(12);
  const cipher = createCipheriv('aes-256-gcm', key(), iv);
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
  try {
    const parts = value.split('.');
    if (parts.length !== 3) return value;
    const [iv, tag, body] = parts.map((x) => Buffer.from(x, 'base64url'));
    const cipher = createDecipheriv('aes-256-gcm', key(), iv);
    cipher.setAuthTag(tag);
    return Buffer.concat([cipher.update(body), cipher.final()]).toString(
      'utf8',
    );
  } catch {
    return null;
  }
}
