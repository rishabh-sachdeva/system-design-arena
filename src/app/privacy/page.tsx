import type { Metadata } from "next";
import Link from "next/link";
import type { ReactNode } from "react";

import { SiteHeader } from "@/components/site-header";
import { mutedText, pageShell } from "@/components/ui";

export const metadata: Metadata = { title: "Privacy" };

const contactEmail = process.env.CONTACT_EMAIL;

const sections: { title: string; body: ReactNode }[] = [
  {
    title: "What we store",
    body: (
      <ul className="grid list-disc gap-2 pl-5">
        <li>
          If you sign in with Google: your name, email address, profile picture
          link, and Google account ID. We never see your password.
        </li>
        <li>
          Your practice: diagrams, notes, scores, and how long you practiced.
        </li>
        <li>If you continue as a guest: only your practice.</li>
      </ul>
    ),
  },
  {
    title: "How we use it",
    body: "To sign you in and show you your own work. We do not show ads, sell your data, or use it to train AI. Other people cannot see your work unless you post it.",
  },
  {
    title: "Posting a solution",
    body: "Posting is optional. Anyone can then see your diagram, your notes, and the name you choose, but never your email or scores. You can take a post down at any time, and deleting the session or your account removes it too. Your likes and dislikes are only shown as totals.",
  },
  {
    title: "Cookies",
    body: "We use cookies only to sign you in and keep you signed in. There are no advertising or tracking cookies.",
  },
  {
    title: "Preventing abuse",
    body: "To stop automated sign-ups, we count attempts from each network address. We keep a scrambled code instead of the address, and delete it after a day or two.",
  },
  {
    title: "Who else handles it",
    body: "Google handles sign-in. Vercel runs the app and Neon stores the database. Like most hosts, they may keep short-term technical logs, which can include network addresses.",
  },
  {
    title: "How long we keep it",
    body: "Your account and finished sessions stay until you delete them. Unfinished sessions are deleted after 30 days without practice. Guest work is deleted after about a week without practice. Deleted data can remain in database backups for a short time.",
  },
  {
    title: "Deleting your data",
    body: (
      <>
        Delete everything at any time from{" "}
        <Link href="/account" className="underline">
          your account
        </Link>
        . Guests can do the same from the{" "}
        <Link href="/sign-in" className="underline">
          sign-in page
        </Link>
        . You can also remove a single session from your history, which deletes
        it for good.
      </>
    ),
  },
  ...(contactEmail
    ? [
        {
          title: "Questions",
          body: (
            <a href={`mailto:${contactEmail}`} className="underline">
              {contactEmail}
            </a>
          ),
        },
      ]
    : []),
];

export default function PrivacyPage() {
  return (
    <>
      <SiteHeader />
      <main className={pageShell}>
        <h1 className="text-3xl font-semibold tracking-tight">Privacy</h1>
        <p className={`mt-4 max-w-2xl leading-7 ${mutedText}`}>
          What System Design Arena stores about you, in plain language.
        </p>
        <div className="mt-10 grid max-w-2xl gap-8">
          {sections.map(({ title, body }) => (
            <section key={title}>
              <h2 className="text-lg font-semibold">{title}</h2>
              <div className="mt-2 leading-7">{body}</div>
            </section>
          ))}
        </div>
      </main>
    </>
  );
}
