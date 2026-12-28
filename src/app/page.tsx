import Link from "next/link";
import { Suspense } from "react";

import { SessionList } from "@/components/session-list";
import { SiteHeader } from "@/components/site-header";
import {
  mutedText,
  pageShell,
  primaryButton,
  secondaryButton,
} from "@/components/ui";
import { getUser } from "@/lib/current-user";
import { interviewStages, stageMinutes } from "@/lib/interview";
import { getSessions } from "@/lib/sessions";

const EXAMPLE_MINUTES = 60;

async function ContinuePractice() {
  const user = await getUser();
  const sessions = user ? await getSessions(user.id) : [];
  const open = sessions.filter(({ status }) => status === "IN_PROGRESS");

  if (open.length === 0) {
    return null;
  }

  return (
    <section className="mt-16">
      <h2 className="mb-3 text-lg font-semibold">Pick up where you left off</h2>
      <SessionList sessions={open.slice(0, 3)} />
    </section>
  );
}

export default function Home() {
  return (
    <>
      <SiteHeader />
      <main className={pageShell}>
        <h1 className="max-w-2xl text-4xl font-semibold tracking-tight text-balance sm:text-5xl">
          Practice the architecture decisions that matter.
        </h1>
        <p className={`mt-5 max-w-xl text-lg leading-8 ${mutedText}`}>
          Work through a system design interview against the clock: scope it,
          size it, draw it, and then review it with a clear head.
        </p>
        <div className="mt-8 flex flex-wrap gap-3">
          <Link href="/problems" className={primaryButton}>
            Choose a problem
          </Link>
          <Link href="/history" className={secondaryButton}>
            See your history
          </Link>
        </div>

        <Suspense fallback={null}>
          <ContinuePractice />
        </Suspense>

        <section className="mt-16">
          <h2 className="text-lg font-semibold">
            How a {EXAMPLE_MINUTES}-minute interview runs
          </h2>
          <ol className="mt-5 grid gap-x-10 gap-y-7 sm:grid-cols-2 lg:grid-cols-3">
            {interviewStages.map((stage) => (
              <li
                key={stage.id}
                className="border-t-2 border-blue-600 pt-3"
              >
                <p className="flex justify-between gap-3 font-medium">
                  {stage.title}
                  <span className={`text-sm font-normal ${mutedText}`}>
                    {stageMinutes(stage.share, EXAMPLE_MINUTES)} min
                  </span>
                </p>
                <p className={`mt-1 text-sm leading-6 ${mutedText}`}>
                  {stage.goal}
                </p>
              </li>
            ))}
          </ol>
        </section>
      </main>
      <footer
        className={`mx-auto mt-auto w-full max-w-5xl px-6 pb-8 text-sm ${mutedText}`}
      >
        <Link href="/privacy" className="hover:underline">
          Privacy
        </Link>
      </footer>
    </>
  );
}
