import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";

import { createPracticeSession } from "@/app/problems/actions";
import { ListLoading } from "@/components/list-loading";
import { SessionList } from "@/components/session-list";
import { SiteHeader } from "@/components/site-header";
import {
  mutedText,
  pageShell,
  primaryButton,
  secondaryButton,
} from "@/components/ui";
import { getUser } from "@/lib/current-user";
import { difficultyOptions, topicOptions } from "@/lib/problem-options";
import { getProblemBySlug } from "@/lib/problems";
import { getSessions } from "@/lib/sessions";

export const metadata: Metadata = { title: "Problem" };

type ProblemPageProps = {
  params: Promise<{ slug: string }>;
};

async function ProblemDetail({ params }: ProblemPageProps) {
  const { slug } = await params;
  const problem = await getProblemBySlug(slug);

  if (!problem) {
    notFound();
  }

  const user = await getUser();
  const sessions = user ? await getSessions(user.id, problem.id) : [];
  const openSession = sessions.find(({ status }) => status === "IN_PROGRESS");
  const difficulty = difficultyOptions.find(
    ({ value }) => value === problem.difficulty,
  );
  const topic = topicOptions.find(({ value }) => value === problem.topic);

  return (
    <>
      <h1 className="mt-5 text-3xl font-semibold tracking-tight sm:text-4xl">
        {problem.title}
      </h1>
      <p className="mt-4 max-w-2xl text-lg leading-8">{problem.description}</p>
      <p className={`mt-3 text-sm ${mutedText}`}>
        {difficulty?.label}, {topic?.label.toLowerCase()},{" "}
        {problem.estimatedMinutes} minutes
      </p>

      <div className="mt-7 flex flex-wrap items-center gap-3">
        {openSession && (
          <Link href={`/practice/${openSession.id}`} className={primaryButton}>
            Resume your session
          </Link>
        )}
        <form action={createPracticeSession}>
          <input type="hidden" name="problemId" value={problem.id} />
          <button
            type="submit"
            className={openSession ? secondaryButton : primaryButton}
          >
            {openSession
              ? "Start a new one"
              : user
                ? "Start the interview"
                : "Sign in to start"}
          </button>
        </form>
        {user && !openSession && (
          <p className={`text-sm ${mutedText}`}>
            The clock starts right away. You can pause it.
          </p>
        )}
      </div>

      <div className="mt-12 grid gap-10 sm:grid-cols-2">
        {[
          { title: "Requirements", items: problem.requirements },
          { title: "Constraints", items: problem.constraints },
        ].map(({ title, items }) => (
          <section key={title}>
            <h2 className="text-lg font-semibold">{title}</h2>
            <ul className="mt-3 grid list-disc gap-2 pl-5 leading-7 marker:text-zinc-400">
              {items.map((item) => (
                <li key={item.id}>{item.text}</li>
              ))}
            </ul>
          </section>
        ))}
      </div>
      <p className={`mt-8 text-sm ${mutedText}`}>
        Hints are available during the interview if you get stuck.
      </p>

      {sessions.length > 0 && (
        <section className="mt-12">
          <h2 className="mb-3 text-lg font-semibold">Your sessions</h2>
          <SessionList sessions={sessions} />
        </section>
      )}
    </>
  );
}

export default function ProblemPage({ params }: ProblemPageProps) {
  return (
    <>
      <SiteHeader />
      <main className={pageShell}>
        <Link
          href="/problems"
          className="text-sm font-medium text-blue-700 hover:underline dark:text-blue-400"
        >
          All problems
        </Link>
        <Suspense fallback={<ListLoading />}>
          <ProblemDetail params={params} />
        </Suspense>
      </main>
    </>
  );
}
