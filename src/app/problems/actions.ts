"use server";

import { redirect } from "next/navigation";

import { prisma } from "@/lib/prisma";

const DEMO_USER_EMAIL = "demo@system-design-arena.local";

export async function createPracticeSession(formData: FormData) {
  const problemId = formData.get("problemId");

  if (typeof problemId !== "string" || problemId.length === 0) {
    throw new Error("A problem ID is required.");
  }

  const user = await prisma.user.upsert({
    where: { email: DEMO_USER_EMAIL },
    update: {},
    create: {
      email: DEMO_USER_EMAIL,
      name: "Demo user",
    },
  });

  const session = await prisma.practiceSession.create({
    data: {
      userId: user.id,
      problemId,
    },
  });

  redirect(`/practice/${session.id}`);
}
