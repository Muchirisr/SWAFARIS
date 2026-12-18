-- CreateTable
CREATE TABLE "rate_limit_hits" (
    "id" TEXT NOT NULL,
    "bucket" TEXT NOT NULL,
    "key_hash" TEXT NOT NULL,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT "rate_limit_hits_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "rate_limit_hits_bucket_key_hash_created_at_idx" ON "rate_limit_hits"("bucket", "key_hash", "created_at");

-- Keep the table closed to Supabase's public API
ALTER TABLE "rate_limit_hits" ENABLE ROW LEVEL SECURITY;