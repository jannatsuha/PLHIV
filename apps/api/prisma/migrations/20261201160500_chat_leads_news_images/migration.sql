ALTER TABLE "Entry" ADD COLUMN IF NOT EXISTS "imageUrl" TEXT NOT NULL DEFAULT '';

CREATE TABLE IF NOT EXISTS "UploadedImage" (
    "id" TEXT NOT NULL,
    "mimeType" TEXT NOT NULL,
    "data" BYTEA NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "UploadedImage_pkey" PRIMARY KEY ("id")
);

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
);

CREATE UNIQUE INDEX IF NOT EXISTS "ChatLead_sessionId_key" ON "ChatLead"("sessionId");
CREATE INDEX IF NOT EXISTS "ChatLead_status_createdAt_idx" ON "ChatLead"("status", "createdAt");
CREATE INDEX IF NOT EXISTS "ChatLead_updatedAt_idx" ON "ChatLead"("updatedAt");
