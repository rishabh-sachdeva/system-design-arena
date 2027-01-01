import Link from "next/link";
import { Suspense } from "react";

import { signOut } from "@/app/sign-in/actions";
import { getUser } from "@/lib/current-user";

const linkClass =
  "text-zinc-600 hover:text-zinc-950 dark:text-zinc-400 dark:hover:text-white";

async function AccountMenu() {
  const user = await getUser();

  if (!user) {
    return (
      <Link href="/sign-in" className={`ml-auto sm:ml-0 ${linkClass}`}>
        Sign in
      </Link>
    );
  }

  // Signing out would strand a guest's work, so offer to keep it instead.
  if (user.isGuest) {
    return (
      <span className="ml-auto flex items-center gap-3 sm:ml-0">
        <span className="font-medium">Guest</span>
        <Link href="/sign-in" className={linkClass}>
          Sign in
        </Link>
      </span>
    );
  }

  return (
    <form action={signOut} className="ml-auto flex items-center gap-3 sm:ml-0">
      <Link
        href="/account"
        title={`Signed in as ${user.email}`}
        className="max-w-40 truncate font-medium hover:underline"
      >
        <span className="sm:hidden">Account</span>
        <span className="hidden sm:inline">{user.name}</span>
      </Link>
      <button type="submit" className={linkClass}>
        Sign out
      </button>
    </form>
  );
}

export function SiteHeader() {
  return (
    <header className="border-b border-zinc-200 px-6 dark:border-zinc-800">
      <nav
        aria-label="Main"
        className="mx-auto flex min-h-14 max-w-5xl flex-wrap items-center gap-x-6 gap-y-2 py-3 text-sm sm:py-0"
      >
        <Link href="/" className="mr-auto basis-full font-semibold sm:basis-auto">
          System Design Arena
        </Link>
        <Link href="/learn" className={linkClass}>
          Learn
        </Link>
        <Link href="/problems" className={linkClass}>
          Problems
        </Link>
        <Link href="/history" className={linkClass}>
          History
        </Link>
        <Suspense fallback={<span className="w-14" />}>
          <AccountMenu />
        </Suspense>
      </nav>
    </header>
  );
}
