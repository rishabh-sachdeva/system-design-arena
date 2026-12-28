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
  "flex w-full items-center justify-center gap-3 rounded-lg border px-4 py-2.5 font-medium";
const guestButton = `${buttonClass} border-zinc-300 hover:border-zinc-500 dark:border-zinc-700 dark:hover:border-zinc-500`;
/** Colors from Google's sign-in button guidelines. */
const googleButton = `${buttonClass} border-[#747775] bg-white text-[#1f1f1f] hover:bg-zinc-50 dark:border-[#8e918f] dark:bg-[#131314] dark:text-[#e3e3e3] dark:hover:bg-zinc-900`;

/** Google's logo. Its shape and colors must not be changed. */
function GoogleLogo() {
  return (
    <svg aria-hidden="true" viewBox="0 0 48 48" className="size-5 shrink-0">
      <path
        fill="#EA4335"
        d="M24 9.5c3.54 0 6.71 1.22 9.21 3.6l6.85-6.85C35.9 2.38 30.47 0 24 0 14.62 0 6.51 5.38 2.56 13.22l7.98 6.19C12.43 13.72 17.74 9.5 24 9.5z"
      />
      <path
        fill="#4285F4"
        d="M46.98 24.55c0-1.57-.15-3.09-.38-4.55H24v9.02h12.94c-.58 2.96-2.26 5.48-4.78 7.18l7.73 6c4.51-4.18 7.09-10.36 7.09-17.65z"
      />
      <path
        fill="#FBBC05"
        d="M10.53 28.59c-.48-1.45-.76-2.99-.76-4.59s.27-3.14.76-4.59l-7.98-6.19C.92 16.46 0 20.12 0 24c0 3.88.92 7.54 2.56 10.78l7.97-6.19z"
      />
      <path
        fill="#34A853"
        d="M24 48c6.48 0 11.93-2.13 15.89-5.81l-7.73-6c-2.15 1.45-4.92 2.3-8.16 2.3-6.26 0-11.57-4.22-13.47-9.91l-7.98 6.19C6.51 42.62 14.62 48 24 48z"
      />
    </svg>
  );
}

function GuestOptions() {
  return (
    <>
      <p className={`text-sm leading-6 ${mutedText}`}>
        {isGoogleEnabled
          ? "You are using the app as a guest. Sign in to keep your work."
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
          <button type="submit" className={googleButton}>
            <GoogleLogo />
            Continue with Google
          </button>
        </form>
      )}
      {isGuest ? (
        <GuestOptions />
      ) : (
        <form action={continueAsGuest}>
          <input type="hidden" name="next" value={returnTo} />
          <button type="submit" className={guestButton}>
            Continue as guest
          </button>
          <p className={`mt-2 text-sm leading-6 ${mutedText}`}>
            Guest work stays in this browser for about a week.
          </p>
        </form>
      )}
      {isDemoEnabled && !isGuest && (
        <form action={signInAsDemo}>
          <input type="hidden" name="next" value={returnTo} />
          <button type="submit" className={`text-sm underline ${mutedText}`}>
            Continue as demo user
          </button>
          <p className={`text-sm leading-6 ${mutedText}`}>
            Development only.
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
          New here? Google sets up your account the first time.
        </p>
        <Suspense fallback={<div className="mt-8 h-24" />}>
          <SignInOptions searchParams={searchParams} />
        </Suspense>
        <p className={`mt-8 text-sm ${mutedText}`}>
          <Link href="/privacy" className="underline">
            Privacy
          </Link>
        </p>
      </main>
    </>
  );
}
