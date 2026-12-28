import { prisma } from "@/lib/prisma";
import { parseSelfReview, reviewScore } from "@/lib/interview";

const DEMO_USER_EMAIL = "demo@system-design-arena.local";

/** Everyone shares one demo user until the app has sign-in. */
export function getCurrentUser() {
  return prisma.user.upsert({
    where: { email: DEMO_USER_EMAIL },
    update: {},
    create: { email: DEMO_USER_EMAIL, name: "Demo user" },
  });
}

export async function getSessions(problemId?: string) {
  const sessions = await prisma.practiceSession.findMany({
    where: {
      user: { email: DEMO_USER_EMAIL },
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

export function getSessionDetail(id: string) {
  return prisma.practiceSession.findUnique({
    where: { id },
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
