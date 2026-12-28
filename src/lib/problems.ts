import type { ProblemDifficulty } from "@/generated/prisma/client";

import { prisma } from "@/lib/prisma";

export function getProblems(difficulty?: ProblemDifficulty) {
  return prisma.problem.findMany({
    where: { difficulty },
    select: {
      id: true,
      slug: true,
      title: true,
      difficulty: true,
      topic: true,
      estimatedMinutes: true,
    },
    orderBy: [{ difficulty: "asc" }, { title: "asc" }],
  });
}

export function getProblemBySlug(slug: string) {
  return prisma.problem.findUnique({
    where: { slug },
    include: {
      requirements: {
        orderBy: { sortOrder: "asc" },
      },
      constraints: {
        orderBy: { sortOrder: "asc" },
      },
      hints: {
        orderBy: { sortOrder: "asc" },
      },
    },
  });
}
