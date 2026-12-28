"use server";

import { prisma } from "@/lib/prisma";

export async function saveCanvasSnapshot(
  sessionId: string,
  graph: unknown,
) {
  if (typeof sessionId !== "string" || sessionId.length === 0) {
    throw new Error("A practice session ID is required.");
  }

  if (
    typeof graph !== "object" ||
    graph === null ||
    Array.isArray(graph)
  ) {
    throw new Error("A valid canvas graph is required.");
  }

  await prisma.canvasSnapshot.create({
    data: {
      sessionId,
      graph,
    },
  });
}
