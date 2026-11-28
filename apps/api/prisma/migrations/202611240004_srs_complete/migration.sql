-- AlterEnum
ALTER TYPE "Role" ADD VALUE IF NOT EXISTS 'WORKER';
ALTER TYPE "Role" ADD VALUE IF NOT EXISTS 'OPPORTUNITY_STAFF';
ALTER TYPE "Role" ADD VALUE IF NOT EXISTS 'ADMIN';

-- AlterEnum
ALTER TYPE "Kind" ADD VALUE IF NOT EXISTS 'INTERNSHIP';
ALTER TYPE "Kind" ADD VALUE IF NOT EXISTS 'SCHOLARSHIP';

-- AlterEnum
ALTER TYPE "CaseState" ADD VALUE IF NOT EXISTS 'REVIEWED';
ALTER TYPE "CaseState" ADD VALUE IF NOT EXISTS 'CONTACT_ATTEMPTED';
ALTER TYPE "CaseState" ADD VALUE IF NOT EXISTS 'REFERRED';
ALTER TYPE "CaseState" ADD VALUE IF NOT EXISTS 'REOPENED';

-- CreateEnum
CREATE TYPE "WorkflowStatus" AS ENUM ('DRAFT', 'PENDING_REVIEW', 'APPROVED', 'PUBLISHED', 'NEEDS_UPDATE', 'ARCHIVED');

-- CreateEnum
CREATE TYPE "ApplicationState" AS ENUM ('SUBMITTED', 'UNDER_REVIEW', 'SHORTLISTED', 'ACCEPTED', 'REJECTED', 'WITHDRAWN');

-- AlterTable Staff
ALTER TABLE "Staff" ADD COLUMN "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP;

-- AlterTable Entry
ALTER TABLE "Entry"
  ADD COLUMN "slug" TEXT,
  ADD COLUMN "category" TEXT NOT NULL DEFAULT '',
  ADD COLUMN "summaryBn" TEXT NOT NULL DEFAULT '',
  ADD COLUMN "summaryEn" TEXT NOT NULL DEFAULT '',
  ADD COLUMN "sourceTitle" TEXT NOT NULL DEFAULT '',
  ADD COLUMN "sourcePublishedAt" TIMESTAMP(3),
  ADD COLUMN "countryApplicability" TEXT NOT NULL DEFAULT 'bangladesh',
  ADD COLUMN "division" TEXT NOT NULL DEFAULT '',
  ADD COLUMN "upazila" TEXT NOT NULL DEFAULT '',
  ADD COLUMN "address" TEXT NOT NULL DEFAULT '',
  ADD COLUMN "publicPhone" TEXT NOT NULL DEFAULT '',
  ADD COLUMN "publicEmail" TEXT NOT NULL DEFAULT '',
  ADD COLUMN "openingHours" TEXT NOT NULL DEFAULT '',
  ADD COLUMN "eligibility" TEXT NOT NULL DEFAULT '',
  ADD COLUMN "referralRules" TEXT NOT NULL DEFAULT '',
  ADD COLUMN "languages" TEXT NOT NULL DEFAULT 'bn,en',
  ADD COLUMN "accessibility" TEXT NOT NULL DEFAULT '',
  ADD COLUMN "verificationEvidence" TEXT NOT NULL DEFAULT '',
  ADD COLUMN "temporarilyUnavailable" BOOLEAN NOT NULL DEFAULT false,
  ADD COLUMN "providerName" TEXT NOT NULL DEFAULT '',
  ADD COLUMN "deliveryMode" TEXT NOT NULL DEFAULT '',
  ADD COLUMN "schedule" TEXT NOT NULL DEFAULT '',
  ADD COLUMN "costInfo" TEXT NOT NULL DEFAULT '',
  ADD COLUMN "deadline" TIMESTAMP(3),
  ADD COLUMN "reviewerRole" TEXT,
  ADD COLUMN "workflowStatus" "WorkflowStatus" NOT NULL DEFAULT 'DRAFT',
  ADD COLUMN "updatedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP;

-- Backfill existing published entries so slugs and workflowStatus stay consistent
UPDATE "Entry" SET "slug" = "id" WHERE "slug" IS NULL;
UPDATE "Entry" SET "workflowStatus" = 'PUBLISHED' WHERE "published" = true;

-- AlterTable Ticket
ALTER TABLE "Ticket"
  ADD COLUMN "idempotencyKey" TEXT,
  ADD COLUMN "preferredLanguage" TEXT NOT NULL DEFAULT 'bn',
  ADD COLUMN "contactConsent" BOOLEAN NOT NULL DEFAULT false,
  ADD COLUMN "referralOutcome" TEXT,
  ADD COLUMN "followUpDueAt" TIMESTAMP(3),
  ADD COLUMN "updatedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP;

-- AlterTable Member
ALTER TABLE "Member"
  ADD COLUMN "displayName" TEXT,
  ADD COLUMN "updatedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP;

-- AlterTable Audit
ALTER TABLE "Audit"
  ADD COLUMN "metadata" TEXT;

-- CreateTable Application
CREATE TABLE "Application" (
    "id" TEXT NOT NULL,
    "keyHash" TEXT NOT NULL,
    "idempotencyKey" TEXT,
    "opportunityId" TEXT NOT NULL,
    "memberId" TEXT,
    "applicantName" TEXT NOT NULL,
    "contactNote" TEXT,
    "statement" TEXT,
    "status" "ApplicationState" NOT NULL DEFAULT 'SUBMITTED',
    "staffReply" TEXT,
    "reviewedBy" TEXT,
    "consentVersion" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "expiresAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "Application_pkey" PRIMARY KEY ("id")
);

-- CreateTable ConsentRecord
CREATE TABLE "ConsentRecord" (
    "id" TEXT NOT NULL,
    "subjectRef" TEXT NOT NULL,
    "purpose" TEXT NOT NULL,
    "dataCategories" TEXT NOT NULL,
    "recipient" TEXT NOT NULL DEFAULT 'HIV Care BD',
    "consentVersion" TEXT NOT NULL,
    "grantedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "withdrawnAt" TIMESTAMP(3),
    "channel" TEXT NOT NULL DEFAULT 'web',

    CONSTRAINT "ConsentRecord_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "Entry_slug_key" ON "Entry"("slug");
CREATE INDEX "Entry_workflowStatus_kind_idx" ON "Entry"("workflowStatus", "kind");
CREATE INDEX "Entry_division_district_idx" ON "Entry"("division", "district");

CREATE UNIQUE INDEX "Ticket_idempotencyKey_key" ON "Ticket"("idempotencyKey");
CREATE INDEX "Ticket_status_createdAt_idx" ON "Ticket"("status", "createdAt");
CREATE INDEX "Ticket_assignedTo_status_idx" ON "Ticket"("assignedTo", "status");

CREATE UNIQUE INDEX "Application_keyHash_key" ON "Application"("keyHash");
CREATE UNIQUE INDEX "Application_idempotencyKey_key" ON "Application"("idempotencyKey");
CREATE INDEX "Application_opportunityId_status_idx" ON "Application"("opportunityId", "status");
CREATE INDEX "Application_expiresAt_idx" ON "Application"("expiresAt");

CREATE INDEX "ConsentRecord_subjectRef_purpose_idx" ON "ConsentRecord"("subjectRef", "purpose");

CREATE INDEX "Audit_time_idx" ON "Audit"("time");
CREATE INDEX "Audit_actor_time_idx" ON "Audit"("actor", "time");

-- AddForeignKey
ALTER TABLE "Application" ADD CONSTRAINT "Application_opportunityId_fkey" FOREIGN KEY ("opportunityId") REFERENCES "Entry"("id") ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE "Application" ADD CONSTRAINT "Application_memberId_fkey" FOREIGN KEY ("memberId") REFERENCES "Member"("id") ON DELETE CASCADE ON UPDATE CASCADE;
