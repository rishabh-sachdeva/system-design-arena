import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { Suspense } from "react";

import {
  continueAsGuest,
  deleteGuest,
  signInAsDemo,
  signInWithGoogle,
} from "@/app/sign-in/actions";
import { SiteHeader } from "@/components/site-header";
import { mutedText } from "@/components/ui";
import { isDemoEnabled, isGoogleEnabled } from "@/lib/auth";
import { getUser } from "@/lib/current-user";
import { safePath } from "@/lib/safe-path";

export const metadata: Metadata = { title: "Sign in" };

type SignInPageProps = {
  searchParams: Promise<{ next?: string | string[]; error?: string | string[] }>;
};

const buttonClass =
  "w-full rounded-lg border border-zinc-300 px-4 py-2.5 font-medium hover:border-zinc-500 dark:border-zinc-700 dark:hover:border-zinc-500";

function GuestOptions() {
  return (
    <>
      <p className={`text-sm leading-6 ${mutedText}`}>
        {isGoogleEnabled
          ? "You are using the app as a guest. Sign in with Google and your sessions move to your account."
          : "You are using the app as a guest. Google sign-in is not available right now."}
      </p>
      <details className="text-sm leading-6">
        <summary className="cursor-pointer">On a shared computer?</summary>
        <p className={`mt-2 ${mutedText}`}>
          Anyone using this browser can open your guest work. You can delete it
          now. This cannot be undone.
        </p>
        <form action={deleteGuest} className="mt-2">
          <button
            type="submit"
            className="font-medium text-red-700 underline dark:text-red-300"
          >
            Delete my guest work and leave
          </button>
        </form>
      </details>
    </>
  );
}

async function SignInOptions({ searchParams }: SignInPageProps) {
  const { next, error } = await searchParams;
  const returnTo = safePath(next);

  const user = await getUser();
  const isGuest = user?.isGuest ?? false;

  if (user && !isGuest) {
    redirect(returnTo);
  }

  return (
    <div className="mt-8 grid gap-3">
      {error && (
        <p
          role="alert"
          className="rounded-lg bg-red-50 px-3 py-2.5 text-sm leading-6 text-red-800 dark:bg-red-950 dark:text-red-200"
        >
          {error === "guests"
            ? "Too many guests have started from your network. Sign in with Google, or try again in an hour."
            : error === "busy"
              ? "Too many sign-in attempts. Please try again in a few minutes."
              : "Sign-in did not finish. Please try again."}
        </p>
      )}
      {isGoogleEnabled && (
        <form action={signInWithGoogle}>
          <input type="hidden" name="next" value={returnTo} />
          <button type="submit" className={buttonClass}>
            Continue with Google
          </button>
        </form>
      )}
      {isGuest ? (
        <GuestOptions />
      ) : (
        <form action={continueAsGuest}>
          <input type="hidden" name="next" value={returnTo} />
          <button type="submit" className={buttonClass}>
            Continue as guest
          </button>
          <p className={`mt-2 text-sm leading-6 ${mutedText}`}>
            Guest work stays in this browser for about a week after you last
            practice. Sign in with Google at any time to keep it.
          </p>
        </form>
      )}
      {isDemoEnabled && !isGuest && (
        <form action={signInAsDemo}>
          <input type="hidden" name="next" value={returnTo} />
          <button type="submit" className={buttonClass}>
            Continue as demo user
          </button>
          <p className={`mt-2 text-sm leading-6 ${mutedText}`}>
            The demo user only exists in development.
            {!isGoogleEnabled &&
              " To turn on Google sign-in, follow docs/sign-in.md."}
          </p>
        </form>
      )}
    </div>
  );
}

export default function SignInPage({ searchParams }: SignInPageProps) {
  return (
    <>
      <SiteHeader />
      <main className="mx-auto w-full max-w-sm px-6 py-16 sm:py-24">
        <h1 className="text-3xl font-semibold tracking-tight">Sign in</h1>
        <p className={`mt-3 leading-7 ${mutedText}`}>
          Your diagrams, notes, and scores are saved to your account. Only you
          can see them.
        </p>
        <Suspense fallback={<div className="mt-8 h-24" />}>
          <SignInOptions searchParams={searchParams} />
        </Suspense>
        <p className={`mt-8 text-sm ${mutedText}`}>
          <Link href="/privacy" className="underline">
            What we store and how to delete it
          </Link>
        </p>
      </main>
    </>
  );
}
