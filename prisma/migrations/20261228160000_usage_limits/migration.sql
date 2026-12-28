-- CreateTable
CREATE TABLE "usage_limits" (
    "key" TEXT NOT NULL,
    "count" INTEGER NOT NULL,
    "resetAt" BIGINT NOT NULL,

    CONSTRAINT "usage_limits_pkey" PRIMARY KEY ("key")
);

-- CreateIndex
CREATE INDEX "usage_limits_resetAt_idx" ON "usage_limits"("resetAt");

