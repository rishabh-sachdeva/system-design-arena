"use server";

import { redirect } from "next/navigation";

import { requireUser } from "@/lib/current-user";
import { allowNewSession } from "@/lib/limits";
import { prisma } from "@/lib/prisma";

export async function createPracticeSession(formData: FormData) {
  const problemId = formData.get("problemId");

  if (typeof problemId !== "string" || problemId.length === 0) {
    throw new Error("A problem ID is required.");
  }

  const problem = await prisma.problem.findUnique({
    where: { id: problemId },
    select: { slug: true },
  });

  if (!problem) {
    throw new Error("That problem no longer exists.");
  }

  const user = await requireUser(`/problems/${problem.slug}`);

  if (!(await allowNewSession(user))) {
    redirect("/history?limit=reached");
  }

  const session = await prisma.practiceSession.create({
    data: {
      userId: user.id,
      problemId,
    },
  });

  redirect(`/practice/${session.id}`);
}
