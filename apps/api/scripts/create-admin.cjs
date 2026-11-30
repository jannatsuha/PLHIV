const { PrismaClient, Role } = require('@prisma/client');
const { randomBytes, createHash, scryptSync } = require('node:crypto');
const db = new PrismaClient();

function hashPassword(password) {
  const salt = randomBytes(16).toString('hex');
  const derived = scryptSync(password, salt, 64).toString('hex');
  return `${salt}:${derived}`;
}

async function main() {
  const [emailArg, passwordArg, nameArg] = process.argv.slice(2);
  if (!emailArg || !passwordArg || passwordArg.length < 8) {
    throw new Error(
      'Usage: node scripts/create-admin.cjs admin@domain.com "StrongPass123!" "Admin Name"',
    );
  }
  const email = emailArg.trim().toLowerCase();
  const name = nameArg || 'Platform Admin';
  const key = randomBytes(32).toString('base64url');
  const keyHash = createHash('sha256').update(key).digest('hex');

  const admin = await db.staff.upsert({
    where: { email },
    update: {
      name,
      role: Role.ADMIN,
      passwordHash: hashPassword(passwordArg),
      keyHash,
      enabled: true,
    },
    create: {
      name,
      email,
      role: Role.ADMIN,
      passwordHash: hashPassword(passwordArg),
      keyHash,
      enabled: true,
    },
  });
  console.log(`Admin ready: ${admin.name} <${admin.email}> (role=${admin.role})`);
  console.log(`Recovery Key (save securely for Forgot Password): ${key}`);
}

main()
  .catch((e) => {
    console.error(e.message);
    process.exitCode = 1;
  })
  .finally(() => db.$disconnect());
