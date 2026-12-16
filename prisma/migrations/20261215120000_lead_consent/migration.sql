-- AlterTable
ALTER TABLE "leads" ADD COLUMN "consent_at" TIMESTAMPTZ,
ADD COLUMN "consent_version" TEXT;