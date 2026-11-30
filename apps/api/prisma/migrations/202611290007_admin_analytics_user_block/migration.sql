-- AlterTable
ALTER TABLE "Member" ADD COLUMN IF NOT EXISTS "blocked" BOOLEAN NOT NULL DEFAULT false;
ALTER TABLE "Member" ADD COLUMN IF NOT EXISTS "blockedReason" TEXT NOT NULL DEFAULT '';

-- CreateTable
CREATE TABLE IF NOT EXISTS "PageVisit" (
    "id" TEXT NOT NULL,
    "route" TEXT NOT NULL,
    "lang" TEXT NOT NULL DEFAULT 'en',
    "day" TEXT NOT NULL,
    "count" INTEGER NOT NULL DEFAULT 1,

    CONSTRAINT "PageVisit_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX IF NOT EXISTS "PageVisit_route_lang_day_key" ON "PageVisit"("route", "lang", "day");
CREATE INDEX IF NOT EXISTS "PageVisit_day_idx" ON "PageVisit"("day");
CREATE INDEX IF NOT EXISTS "PageVisit_route_idx" ON "PageVisit"("route");
