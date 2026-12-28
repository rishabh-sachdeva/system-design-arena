import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { Suspense } from "react";

import { deleteAccount } from "@/app/account/actions";
import { SiteHeader } from "@/components/site-header";
import { mutedText, pageShell } from "@/components/ui";
import { requireUser } from "@/lib/current-user";
import { getSessions } from "@/lib/sessions";

export const metadata: Metadata = { title: "Account" };

async function AccountDetails() {
  const user = await requireUser("/account");

  // Guests keep or delete their work from the sign-in page.
  if (user.isGuest) {
    redirect("/sign-in");
  }

  const { length } = await getSessions(user.id);

  return (
    <>
      <dl className="mt-8 grid gap-5">
        {[
          { label: "Name", value: user.name },
          { label: "Email", value: user.email },
          { label: "Practice sessions", value: length },
        ].map(({ label, value }) => (
          <div key={label}>
            <dt className={`text-sm ${mutedText}`}>{label}</dt>
            <dd className="mt-1 font-medium break-words">{value}</dd>
          </div>
        ))}
      </dl>
      <section className="mt-12 max-w-xl border-t border-zinc-200 pt-8 dark:border-zinc-800">
        <h2 className="text-lg font-semibold">Delete your account</h2>
        <p className={`mt-2 leading-7 ${mutedText}`}>
          This deletes your account and all of your diagrams, notes, and scores.
          It happens right away and cannot be undone.
        </p>
        <form action={deleteAccount} className="mt-4 grid gap-4">
          <label className="flex items-start gap-2.5 text-sm leading-6">
            <input type="checkbox" name="confirm" required className="mt-1" />
            I understand that my work will be gone for good.
          </label>
          <button
            type="submit"
            className="justify-self-start rounded-lg bg-red-700 px-4 py-2 text-sm font-medium text-white hover:bg-red-800"
          >
            Delete my account
          </button>
        </form>
      </section>
      <p className={`mt-10 text-sm ${mutedText}`}>
        <Link href="/privacy" className="underline">
          What we store about you
        </Link>
      </p>
    </>
  );
}

export default function AccountPage() {
  return (
    <>
      <SiteHeader />
      <main className={pageShell}>
        <h1 className="text-3xl font-semibold tracking-tight">Your account</h1>
        <Suspense
          fallback={<p className={`mt-8 ${mutedText}`}>Loading account…</p>}
        >
          <AccountDetails />
        </Suspense>
      </main>
    </>
  );
}
