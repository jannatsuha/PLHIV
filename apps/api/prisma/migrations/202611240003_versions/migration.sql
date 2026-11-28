-- AlterTable
ALTER TABLE "Entry" ADD COLUMN     "previousId" TEXT,
ADD COLUMN     "version" INTEGER NOT NULL DEFAULT 1;
