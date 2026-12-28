-- AlterTable
ALTER TABLE "practice_sessions" ADD COLUMN     "activeSeconds" INTEGER NOT NULL DEFAULT 0,
ADD COLUMN     "notes" JSONB,
ADD COLUMN     "selfReview" JSONB;
