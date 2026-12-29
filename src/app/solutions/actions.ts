"use server";

import { refresh } from "next/cache";

import type { Prisma } from "@/generated/prisma/client";
import { parseCanvasGraph } from "@/lib/canvas";
import { getUser } from "@/lib/current-user";
import { parseNotes } from "@/lib/interview";
import { prisma } from "@/lib/prisma";
import { cleanAuthorName } from "@/lib/author-name";

/** Posting and voting need a Google account, because guests are temporary. */
async function getMember() {
  const user = await getUser();
  return user && !user.isGuest ? user : null;
}

export type PostState = { error: string } | null;

/** Posts a finished session, or updates its post with the latest version. */
export async function postSolution(
  _previous: PostState,
  formData: FormData,
): Promise<PostState> {
  const user = await getMember();

  if (!user) {
    return { error: "Sign in with Google to post." };
  }

  const session = await prisma.practiceSession.findFirst({
    where: {
      id: String(formData.get("sessionId")),
      userId: user.id,
      status: "COMPLETED",
    },
    select: {
      id: true,
      problemId: true,
      notes: true,
      snapshots: {
        orderBy: { createdAt: "desc" },
        take: 1,
        select: { graph: true },
      },
    },
  });

  if (!session) {
    return { error: "Finish this session before posting it." };
  }

  const graph = parseCanvasGraph(session.snapshots[0]?.graph);
  const notes = parseNotes(session.notes);

  if (
    graph.nodes.length === 0 &&
    !Object.values(notes).some((note) => note.trim())
  ) {
    return { error: "Add a diagram or some notes first." };
  }

  const content = {
    authorName: cleanAuthorName(formData.get("authorName")),
    graph: graph as object as Prisma.InputJsonObject,
    notes: notes as Prisma.InputJsonObject,
  };

  await prisma.solution.upsert({
    where: { sessionId: session.id },
    create: {
      ...content,
      sessionId: session.id,
      problemId: session.problemId,
      userId: user.id,
    },
    update: content,
  });

  refresh();
  return null;
}

export async function removeSolution(formData: FormData) {
  const user = await getMember();

  if (user) {
    await prisma.solution.deleteMany({
      where: { id: String(formData.get("solutionId")), userId: user.id },
    });
  }

  refresh();
}

/** `null` takes the vote back. */
export async function voteOnSolution(
  solutionId: string,
  isLike: boolean | null,
): Promise<{ ok: boolean }> {
  const user = await getMember();

  if (
    !user ||
    typeof solutionId !== "string" ||
    (isLike !== null && typeof isLike !== "boolean")
  ) {
    return { ok: false };
  }

  const solution = await prisma.solution.findUnique({
    where: { id: solutionId },
    select: { userId: true },
  });

  // People cannot vote on their own posts.
  if (!solution || solution.userId === user.id) {
    return { ok: false };
  }

  const key = { solutionId, userId: user.id };

  if (isLike === null) {
    await prisma.solutionVote.deleteMany({ where: key });
  } else {
    await prisma.solutionVote.upsert({
      where: { solutionId_userId: key },
      create: { ...key, isLike },
      update: { isLike },
    });
  }

  return { ok: true };
}
