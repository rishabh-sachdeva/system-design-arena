import "server-only";

import { parseCanvasGraph } from "@/lib/canvas";
import { parseNotes } from "@/lib/interview";
import { prisma } from "@/lib/prisma";

export const SOLUTIONS_PER_PAGE = 10;

export function countSolutions(problemId: string) {
  return prisma.solution.count({ where: { problemId } });
}

/** Newest first. Only returns what everyone may see: no user or session IDs. */
export async function getSolutions(
  problemId: string,
  viewerId: string | null,
  page: number,
) {
  const solutions = await prisma.solution.findMany({
    where: { problemId },
    orderBy: [{ createdAt: "desc" }, { id: "asc" }],
    skip: (page - 1) * SOLUTIONS_PER_PAGE,
    take: SOLUTIONS_PER_PAGE,
  });
  const solutionId = { in: solutions.map(({ id }) => id) };
  const [totals, ownVotes] = await Promise.all([
    prisma.solutionVote.groupBy({
      by: ["solutionId", "isLike"],
      where: { solutionId },
      _count: true,
    }),
    viewerId
      ? prisma.solutionVote.findMany({
          where: { solutionId, userId: viewerId },
          select: { solutionId: true, isLike: true },
        })
      : [],
  ]);
  const total = (id: string, isLike: boolean) =>
    totals.find((row) => row.solutionId === id && row.isLike === isLike)
      ?._count ?? 0;

  return solutions.map((solution) => ({
    id: solution.id,
    authorName: solution.authorName || "Anonymous",
    createdAt: solution.createdAt,
    graph: parseCanvasGraph(solution.graph),
    notes: parseNotes(solution.notes),
    isOwn: solution.userId === viewerId,
    votes: {
      likes: total(solution.id, true),
      dislikes: total(solution.id, false),
      own:
        ownVotes.find((vote) => vote.solutionId === solution.id)?.isLike ??
        null,
    },
  }));
}

/** The post made from a session, for the person who made it. */
export function getOwnSolution(sessionId: string, userId: string) {
  return prisma.solution.findFirst({
    where: { sessionId, userId },
    select: { id: true, authorName: true },
  });
}
