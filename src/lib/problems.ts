import {
  type ProblemDifficulty,
  type ProblemTopic,
} from "@/generated/prisma/client";

import { prisma } from "@/lib/prisma";

export type ProblemFilters = {
  difficulty?: ProblemDifficulty;
  topic?: ProblemTopic;
};

export function getProblems(filters: ProblemFilters = {}) {
  return prisma.problem.findMany({
    where: {
      difficulty: filters.difficulty,
      topic: filters.topic,
    },
    select: {
      id: true,
      slug: true,
      title: true,
      description: true,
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
