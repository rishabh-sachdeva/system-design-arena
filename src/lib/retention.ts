import { Prisma } from "@/generated/prisma/client";

export const UNFINISHED_DAYS = 30;

/**
 * Matches sessions that were never finished and have not been worked on for
 * UNFINISHED_DAYS. Finishing sets `endedAt`, and reopening keeps it, so a
 * session that was finished once is never matched. The review check covers
 * sessions reopened back when reopening still cleared `endedAt`.
 */
export function unfinishedAndIdle(now: Date) {
  const cutoff = new Date(now.getTime() - UNFINISHED_DAYS * 24 * 3600 * 1000);

  return {
    status: "IN_PROGRESS",
    endedAt: null,
    selfReview: { equals: Prisma.AnyNull },
    updatedAt: { lt: cutoff },
    // Saving a design does not change the session's own `updatedAt`.
    snapshots: { none: { createdAt: { gte: cutoff } } },
  } satisfies Prisma.PracticeSessionWhereInput;
}
