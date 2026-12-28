import "server-only";

import { prisma } from "@/lib/prisma";
import { parseSelfReview, reviewScore } from "@/lib/interview";

export async function getSessions(userId: string, problemId?: string) {
  const sessions = await prisma.practiceSession.findMany({
    where: {
      userId,
      problemId,
      status: { not: "ABANDONED" },
    },
    orderBy: { updatedAt: "desc" },
    select: {
      id: true,
      status: true,
      startedAt: true,
      activeSeconds: true,
      selfReview: true,
      problem: {
        select: { id: true, title: true, slug: true, estimatedMinutes: true },
      },
    },
  });

  return sessions.map(({ selfReview, ...session }) => ({
    ...session,
    score: reviewScore(parseSelfReview(selfReview)),
  }));
}

export type SessionSummary = Awaited<ReturnType<typeof getSessions>>[number];

/** Returns null when the session belongs to someone else. */
export function getSessionDetail(id: string, userId: string) {
  return prisma.practiceSession.findFirst({
    where: { id, userId },
    include: {
      problem: {
        include: {
          requirements: { orderBy: { sortOrder: "asc" } },
          constraints: { orderBy: { sortOrder: "asc" } },
          hints: { orderBy: { sortOrder: "asc" } },
        },
      },
      snapshots: {
        orderBy: { createdAt: "desc" },
        take: 1,
        select: { graph: true },
      },
    },
  });
}
