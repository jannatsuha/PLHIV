"use strict";

const { PrismaClient } = require("@prisma/client");

/**
 * Idempotent production startup guard:
 * 1. Ensures new columns & tables exist on Supabase / PostgreSQL even if
 *    Docker is redeployed without running `prisma migrate deploy` manually.
 * 2. Backfills broken asp.portal.gov.bd links, empty hospital phones, and
 *    ensures all 11 seeded news articles receive their 11 unique event photos
 *    without ever overwriting custom Admin uploads (/gateway/media/...).
 */
async function ensureSchemaAndBackfill() {
  const db = new PrismaClient();
  try {
    await db.$executeRawUnsafe(
      `ALTER TABLE "Entry" ADD COLUMN IF NOT EXISTS "imageUrl" TEXT NOT NULL DEFAULT ''`,
    );
    await db.$executeRawUnsafe(`
      CREATE TABLE IF NOT EXISTS "UploadedImage" (
        "id" TEXT NOT NULL,
        "mimeType" TEXT NOT NULL,
        "data" BYTEA NOT NULL,
        "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
        CONSTRAINT "UploadedImage_pkey" PRIMARY KEY ("id")
      )
    `);
    await db.$executeRawUnsafe(`
      CREATE TABLE IF NOT EXISTS "ChatLead" (
        "id" TEXT NOT NULL,
        "sessionId" TEXT NOT NULL,
        "language" TEXT NOT NULL DEFAULT 'bn',
        "userMessage" TEXT NOT NULL,
        "botReply" TEXT NOT NULL DEFAULT '',
        "extractedName" TEXT NOT NULL DEFAULT '',
        "extractedPhone" TEXT NOT NULL DEFAULT '',
        "extractedEmail" TEXT NOT NULL DEFAULT '',
        "status" TEXT NOT NULL DEFAULT 'NEW',
        "adminNote" TEXT NOT NULL DEFAULT '',
        "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
        "updatedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
        CONSTRAINT "ChatLead_pkey" PRIMARY KEY ("id")
      )
    `);
    await db.$executeRawUnsafe(
      `CREATE UNIQUE INDEX IF NOT EXISTS "ChatLead_sessionId_key" ON "ChatLead"("sessionId")`,
    );
    await db.$executeRawUnsafe(
      `CREATE INDEX IF NOT EXISTS "ChatLead_status_createdAt_idx" ON "ChatLead"("status", "createdAt")`,
    );
    await db.$executeRawUnsafe(
      `CREATE INDEX IF NOT EXISTS "ChatLead_updatedAt_idx" ON "ChatLead"("updatedAt")`,
    );

    // Run seed backfill if legacy links, empty phones, or duplicate news images exist
    const needsBackfill = await db.entry.count({
      where: {
        OR: [
          { url: { contains: "asp.portal.gov.bd/pages/static-pages/" } },
          { kind: "NEWS", imageUrl: "" },
          {
            kind: "NEWS",
            imageUrl: {
              in: [
                "/images/hiv/news/news-bd-update.jpg",
                "/images/hiv/news/news-maternal-dignity.jpg",
                "/images/hiv/news/default-news.jpg",
              ],
            },
          },
          { id: "plhiv-bsmmu-dhaka", publicPhone: "" },
        ],
      },
    });
    if (needsBackfill > 0) {
      await db.$disconnect();
      const { runSeed } = require("./seed.cjs");
      await runSeed();
      return;
    }
  } finally {
    await db.$disconnect().catch(() => {});
  }
}

module.exports = { ensureSchemaAndBackfill };
