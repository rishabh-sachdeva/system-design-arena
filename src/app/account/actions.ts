"use server";

import { headers } from "next/headers";
import { redirect } from "next/navigation";

import { auth } from "@/lib/auth";
import { requireUser } from "@/lib/current-user";
import { prisma } from "@/lib/prisma";

/** Permanently deletes the account with every session, diagram, and note. */
export async function deleteAccount(formData: FormData) {
  const user = await requireUser("/account");

  if (formData.get("confirm") !== "on") {
    throw new Error("Confirm that you want to delete your account.");
  }

  await prisma.user.deleteMany({ where: { id: user.id } });
  await auth.api.signOut({ headers: await headers() });
  redirect("/");
}
