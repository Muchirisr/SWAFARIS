-- AlterTable
ALTER TABLE "journey_blueprints" ADD COLUMN "identity_slug" TEXT NOT NULL DEFAULT 'unknown';

ALTER TABLE "journey_blueprints" ALTER COLUMN "identity_slug" DROP DEFAULT;