const { PrismaClient, Role } = require('@prisma/client');
const { randomBytes, createHash } = require('node:crypto');
const db = new PrismaClient();

async function main() {
  const [role, name] = process.argv.slice(2);
  const validRoles = Object.values(Role);
  if (!validRoles.includes(role) || !name) {
    throw new Error(
      `Usage: node scripts/staff.cjs ${validRoles.join('|')} "Staff name"`,
    );
  }
  const key = randomBytes(32).toString('base64url');
  const created = await db.staff.create({
    data: {
      name,
      role,
      keyHash: createHash('sha256').update(key).digest('hex'),
    },
  });
  console.log('Staff ID:', created.id);
  console.log('Role:', created.role);
  console.log('Personal staff key (save privately):', key);
}

main()
  .catch((e) => {
    console.error(e.message);
    process.exitCode = 1;
  })
  .finally(() => db.$disconnect());
