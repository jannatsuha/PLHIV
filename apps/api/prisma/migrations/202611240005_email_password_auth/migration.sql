-- AlterTable Staff
ALTER TABLE "Staff"
  ADD COLUMN "email" TEXT,
  ADD COLUMN "passwordHash" TEXT,
  ADD COLUMN "sessionTokenHash" TEXT,
  ADD COLUMN "sessionExpiresAt" TIMESTAMP(3),
  ADD COLUMN "lastLoginAt" TIMESTAMP(3);

-- AlterTable Member
ALTER TABLE "Member"
  ADD COLUMN "email" TEXT,
  ADD COLUMN "passwordHash" TEXT,
  ADD COLUMN "sessionTokenHash" TEXT,
  ADD COLUMN "sessionExpiresAt" TIMESTAMP(3),
  ADD COLUMN "lastLoginAt" TIMESTAMP(3);

-- CreateIndex
CREATE UNIQUE INDEX "Staff_email_key" ON "Staff"("email");
CREATE UNIQUE INDEX "Staff_sessionTokenHash_key" ON "Staff"("sessionTokenHash");
CREATE UNIQUE INDEX "Member_email_key" ON "Member"("email");
CREATE UNIQUE INDEX "Member_sessionTokenHash_key" ON "Member"("sessionTokenHash");
