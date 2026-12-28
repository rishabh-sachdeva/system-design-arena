"use server";

import { redirect } from "next/navigation";

import { prisma } from "@/lib/prisma";
import { getCurrentUser } from "@/lib/sessions";

export async function createPracticeSession(formData: FormData) {
  const problemId = formData.get("problemId");

  if (typeof problemId !== "string" || problemId.length === 0) {
    throw new Error("A problem ID is required.");
  }

  const user = await getCurrentUser();
  const session = await prisma.practiceSession.create({
    data: {
      userId: user.id,
      problemId,
    },
  });

  redirect(`/practice/${session.id}`);
}
