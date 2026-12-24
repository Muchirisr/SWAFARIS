-- AlterTable: checked nightly rate per lodge (all optional, so nothing existing changes)
ALTER TABLE "lodges" ADD COLUMN IF NOT EXISTS "price_basis" TEXT,
ADD COLUMN IF NOT EXISTS "rate_pp_low_usd" INTEGER,
ADD COLUMN IF NOT EXISTS "rate_pp_high_usd" INTEGER,
ADD COLUMN IF NOT EXISTS "board_basis" TEXT,
ADD COLUMN IF NOT EXISTS "price_fees_note" TEXT,
ADD COLUMN IF NOT EXISTS "price_source_url" TEXT,
ADD COLUMN IF NOT EXISTS "price_checked_on" DATE,
ADD COLUMN IF NOT EXISTS "price_rate_year" INTEGER,
ADD COLUMN IF NOT EXISTS "price_status" TEXT;

-- Keep the values clean at the database too (a typo in a status or basis is rejected, not stored)
ALTER TABLE "lodges" ADD CONSTRAINT "lodges_price_basis_check"
  CHECK ("price_basis" IS NULL OR "price_basis" IN ('per_person_sharing', 'per_room_for_two', 'exclusive_use'));
ALTER TABLE "lodges" ADD CONSTRAINT "lodges_price_status_check"
  CHECK ("price_status" IS NULL OR "price_status" IN ('verified', 'provisional', 'unverified'));
ALTER TABLE "lodges" ADD CONSTRAINT "lodges_rate_order_check"
  CHECK ("rate_pp_low_usd" IS NULL OR "rate_pp_high_usd" IS NULL OR "rate_pp_low_usd" <= "rate_pp_high_usd");