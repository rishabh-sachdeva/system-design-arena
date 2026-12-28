import "server-only";

import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { cache } from "react";

import { auth } from "@/lib/auth";

/** The signed-in person or guest, or null. Reads the session once per request. */
export const getUser = cache(async () => {
  const session = await auth.api.getSession({ headers: await headers() });

  if (!session) {
    return null;
  }

  const { id, name, email, isAnonymous } = session.user;
  return { id, name: name || email, email, isGuest: isAnonymous === true };
});

/** Sends people who are signed out to sign in, then back to `returnTo`. */
export async function requireUser(returnTo: string) {
  const user = await getUser();

  if (!user) {
    redirect(`/sign-in?${new URLSearchParams({ next: returnTo })}`);
  }

  return user;
}
