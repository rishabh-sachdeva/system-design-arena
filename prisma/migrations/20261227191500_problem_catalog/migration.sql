-- CreateEnum
CREATE TYPE "ProblemTopic" AS ENUM ('GENERAL', 'DATA_STORAGE', 'REAL_TIME', 'MEDIA', 'SOCIAL', 'SEARCH', 'INFRASTRUCTURE');

-- AlterTable
ALTER TABLE "problems" ADD COLUMN "topic" "ProblemTopic" NOT NULL DEFAULT 'GENERAL';

-- CreateTable
CREATE TABLE "problem_constraints" (
    "id" TEXT NOT NULL,
    "problemId" TEXT NOT NULL,
    "text" TEXT NOT NULL,
    "sortOrder" INTEGER NOT NULL,

    CONSTRAINT "problem_constraints_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "problem_constraints_problemId_sortOrder_key" ON "problem_constraints"("problemId", "sortOrder");

-- AddForeignKey
ALTER TABLE "problem_constraints" ADD CONSTRAINT "problem_constraints_problemId_fkey" FOREIGN KEY ("problemId") REFERENCES "problems"("id") ON DELETE CASCADE ON UPDATE CASCADE;
