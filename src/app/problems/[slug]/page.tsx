import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";

import { createPracticeSession } from "@/app/problems/actions";
import { Expandable } from "@/components/expandable";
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
import { difficultyOptions } from "@/lib/problem-options";
import { getProblemBySlug } from "@/lib/problems";
import { getSessions } from "@/lib/sessions";
import { countSolutions } from "@/lib/solutions";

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
  const solutionCount = await countSolutions(problem.id);
  const sessions = user ? await getSessions(user.id, problem.id) : [];
  const openSession = sessions.find(({ status }) => status === "IN_PROGRESS");
  const difficulty = difficultyOptions.find(
    ({ value }) => value === problem.difficulty,
  );

  return (
    <>
      <h1 className="mt-5 text-3xl font-semibold tracking-tight sm:text-4xl">
        {problem.title}
      </h1>
      <p className={`mt-2 text-sm ${mutedText}`}>
        {difficulty?.label}, {problem.estimatedMinutes} min
      </p>
      <p className="mt-4 max-w-2xl text-lg leading-8">{problem.description}</p>

      <div className="mt-7 flex flex-wrap items-center gap-3">
        {openSession && (
          <Link href={`/practice/${openSession.id}`} className={primaryButton}>
            Resume
          </Link>
        )}
        <form action={createPracticeSession}>
          <input type="hidden" name="problemId" value={problem.id} />
          <button
            type="submit"
            className={openSession ? secondaryButton : primaryButton}
          >
            {openSession
              ? "Start new"
              : user
                ? "Start"
                : "Sign in to start"}
          </button>
        </form>
        <Link
          href={`/problems/${problem.slug}/solutions`}
          className="px-1 text-sm font-medium text-blue-700 hover:underline dark:text-blue-400"
        >
          Solutions ({solutionCount})
        </Link>
      </div>

      <ul className="mt-10 max-w-2xl divide-y divide-zinc-200 border-y border-zinc-200 dark:divide-zinc-800 dark:border-zinc-800">
        {[
          { title: "Requirements", items: problem.requirements },
          { title: "Constraints", items: problem.constraints },
        ].map(({ title, items }) => (
          <li key={title}>
            <Expandable title={title} note={items.length}>
              <ul className="grid list-disc gap-1.5 pl-4 leading-7 marker:text-zinc-400">
                {items.map((item) => (
                  <li key={item.id}>{item.text}</li>
                ))}
              </ul>
            </Expandable>
          </li>
        ))}
        {sessions.length > 0 && (
          <li>
            <Expandable title="Your sessions" note={sessions.length}>
              <SessionList sessions={sessions} />
            </Expandable>
          </li>
        )}
      </ul>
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
