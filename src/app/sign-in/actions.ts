"use server";

import { headers } from "next/headers";
import { redirect } from "next/navigation";

import { auth, isDemoEnabled, isGoogleEnabled } from "@/lib/auth";
import { getUser } from "@/lib/current-user";
import { safePath } from "@/lib/safe-path";

export async function signInWithGoogle(formData: FormData) {
  if (!isGoogleEnabled) {
    throw new Error("Google sign-in is not set up.");
  }

  const next = safePath(formData.get("next"));
  const { url } = await auth.api.signInSocial({
    body: {
      provider: "google",
      callbackURL: next,
      errorCallbackURL: `/sign-in?${new URLSearchParams({ next })}`,
      disableRedirect: true,
    },
    headers: await headers(),
  });

  if (!url) {
    throw new Error("Google sign-in did not return an address.");
  }

  redirect(url);
}

export async function continueAsGuest(formData: FormData) {
  // Someone may already be signed in from another tab. Keep that account.
  if (!(await getUser())) {
    await auth.api.signInAnonymous({ headers: await headers() });
  }

  redirect(safePath(formData.get("next")));
}

/** Deletes the guest and everything they saved. */
export async function deleteGuest() {
  const user = await getUser();

  if (user?.isGuest) {
    await auth.api.deleteAnonymousUser({ headers: await headers() });
  }

  redirect("/");
}

export async function signInAsDemo(formData: FormData) {
  if (!isDemoEnabled) {
    throw new Error("Demo sign-in only works in development.");
  }

  await auth.api.signInDemo({ headers: await headers() });
  redirect(safePath(formData.get("next")));
}

export async function signOut() {
  await auth.api.signOut({ headers: await headers() });
  redirect("/");
}
