const { PrismaClient } = require('@prisma/client');
const db = new PrismaClient();
async function run() {
  const id = process.argv[2];
  if (!id) {
    console.table(
      await db.staff.findMany({
        select: { id: true, name: true, role: true, enabled: true },
      }),
    );
    return;
  }
  await db.staff.update({ where: { id }, data: { enabled: false } });
}
run()
  .catch((e) => {
    console.error(e.message);
    process.exitCode = 1;
  })
  .finally(() => db.$disconnect());
