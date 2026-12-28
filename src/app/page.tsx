import Link from "next/link";
import { Suspense } from "react";

import { Expandable } from "@/components/expandable";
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
          Practice system design
        </h1>
        <p className={`mt-4 max-w-xl text-lg leading-8 ${mutedText}`}>
          Pick a problem, draw your design against the clock, and review it.
        </p>
        <div className="mt-8 flex flex-wrap gap-3">
          <Link href="/problems" className={primaryButton}>
            Problem list
          </Link>
          <Link href="/history" className={secondaryButton}>
            History
          </Link>
        </div>

        <Suspense fallback={null}>
          <ContinuePractice />
        </Suspense>

        <section className="mt-16">
          <h2 className="text-lg font-semibold">
            How a {EXAMPLE_MINUTES}-minute interview runs
          </h2>
          <ul className="mt-3 max-w-xl divide-y divide-zinc-200 dark:divide-zinc-800">
            {interviewStages.map((stage) => (
              <li key={stage.id}>
                <Expandable
                  title={stage.title}
                  note={`${stageMinutes(stage.share, EXAMPLE_MINUTES)} min`}
                >
                  <p className={`text-sm leading-6 ${mutedText}`}>
                    {stage.goal}
                  </p>
                </Expandable>
              </li>
            ))}
          </ul>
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
