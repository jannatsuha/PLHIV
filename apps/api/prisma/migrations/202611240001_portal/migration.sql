-- CreateSchema

-- CreateEnum
CREATE TYPE "Role" AS ENUM ('EDITOR', 'REVIEWER', 'VERIFIER', 'COORDINATOR');

-- CreateEnum
CREATE TYPE "Kind" AS ENUM ('RESOURCE', 'ARTICLE', 'FAQ', 'SERVICE', 'RIGHTS', 'TRAINING', 'JOB');

-- CreateEnum
CREATE TYPE "CaseState" AS ENUM ('NEW', 'ASSIGNED', 'FOLLOW_UP', 'CLOSED');

-- CreateTable
CREATE TABLE "Staff" (
    "id" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "role" "Role" NOT NULL,
    "keyHash" TEXT NOT NULL,
    "enabled" BOOLEAN NOT NULL DEFAULT true,

    CONSTRAINT "Staff_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Entry" (
    "id" TEXT NOT NULL,
    "kind" "Kind" NOT NULL,
    "bn" TEXT NOT NULL,
    "en" TEXT NOT NULL,
    "bodyBn" TEXT NOT NULL,
    "bodyEn" TEXT NOT NULL,
    "source" TEXT NOT NULL,
    "url" TEXT NOT NULL,
    "district" TEXT NOT NULL DEFAULT '',
    "createdBy" TEXT NOT NULL,
    "approvedBy" TEXT,
    "reviewedAt" TIMESTAMP(3),
    "reviewDue" TIMESTAMP(3),
    "published" BOOLEAN NOT NULL DEFAULT false,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "Entry_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Ticket" (
    "id" TEXT NOT NULL,
    "keyHash" TEXT NOT NULL,
    "category" TEXT NOT NULL,
    "opportunityId" TEXT,
    "status" "CaseState" NOT NULL DEFAULT 'NEW',
    "assignedTo" TEXT,
    "reply" TEXT,
    "consentVersion" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "expiresAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "Ticket_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Audit" (
    "id" TEXT NOT NULL,
    "actor" TEXT NOT NULL,
    "action" TEXT NOT NULL,
    "target" TEXT NOT NULL,
    "time" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "Audit_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "Staff_keyHash_key" ON "Staff"("keyHash");

-- CreateIndex
CREATE INDEX "Entry_published_kind_idx" ON "Entry"("published", "kind");

-- CreateIndex
CREATE UNIQUE INDEX "Ticket_keyHash_key" ON "Ticket"("keyHash");

-- CreateIndex
CREATE INDEX "Ticket_expiresAt_idx" ON "Ticket"("expiresAt");
