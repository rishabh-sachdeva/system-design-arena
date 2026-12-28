import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";

import { ListLoading } from "@/components/list-loading";
import { SiteHeader } from "@/components/site-header";
import { mutedText, pageShell } from "@/components/ui";
import { getUser } from "@/lib/current-user";
import {
  difficultyOptions,
  parseDifficulty,
  shortTitle,
  topicOptions,
} from "@/lib/problem-options";
import { getProblems } from "@/lib/problems";
import { getSessions } from "@/lib/sessions";

export const metadata: Metadata = { title: "Problems" };

type ProblemsPageProps = {
  searchParams: Promise<{
    difficulty?: string;
  }>;
};

const labelFor = (
  options: readonly { value: string; label: string }[],
  value: string,
) => options.find((option) => option.value === value)?.label;

function DifficultyFilter({ selected }: { selected: string }) {
  return (
    <nav aria-label="Difficulty" className="flex flex-wrap gap-1.5">
      {difficultyOptions.map(({ value, label }) => {
        const isSelected = value === selected;

        return (
          <Link
            key={value}
            href={
              value === "ALL" ? "/problems" : `/problems?difficulty=${value}`
            }
            aria-current={isSelected ? "true" : undefined}
            className={`rounded-full px-3 py-1.5 text-sm ${
              isSelected
                ? "bg-zinc-900 text-white dark:bg-white dark:text-zinc-950"
                : "text-zinc-600 hover:bg-zinc-100 dark:text-zinc-400 dark:hover:bg-zinc-800"
            }`}
          >
            {label}
          </Link>
        );
      })}
    </nav>
  );
}

async function ProblemList({ searchParams }: ProblemsPageProps) {
  const params = await searchParams;
  const difficulty = parseDifficulty(params.difficulty);
  const [problems, sessions] = await Promise.all([
    getProblems(difficulty),
    getUser().then((user) => (user ? getSessions(user.id) : [])),
  ]);

  const progressFor = (problemId: string) => {
    const mine = sessions.filter(({ problem }) => problem.id === problemId);
    const scores = mine.flatMap(({ score }) => (score === null ? [] : score));

    if (mine.some(({ status }) => status === "IN_PROGRESS")) {
      return "In progress";
    }

    if (scores.length > 0) {
      return `Best ${Math.max(...scores)}`;
    }

    return mine.length > 0 ? "Finished" : null;
  };

  return (
    <>
      <div className="mt-6">
        <DifficultyFilter selected={difficulty ?? "ALL"} />
      </div>

      {problems.length === 0 ? (
        <p className={`mt-10 ${mutedText}`}>
          No problems here yet.{" "}
          <Link
            href="/problems"
            className="font-medium text-blue-700 hover:underline dark:text-blue-400"
          >
            Show all
          </Link>
        </p>
      ) : (
        <ul className="mt-6 divide-y divide-zinc-200 border-y border-zinc-200 dark:divide-zinc-800 dark:border-zinc-800">
          {problems.map((problem) => {
            const progress = progressFor(problem.id);

            return (
              <li key={problem.id}>
                <Link
                  href={`/problems/${problem.slug}`}
                  className={`group flex items-baseline gap-4 py-3.5 text-sm ${mutedText}`}
                >
                  <span className="mr-auto flex flex-wrap items-baseline gap-x-3">
                    <span className="text-base font-medium text-zinc-950 group-hover:text-blue-700 dark:text-white dark:group-hover:text-blue-400">
                      {shortTitle(problem.title)}
                    </span>
                    {progress && (
                      <span className="text-blue-700 dark:text-blue-400">
                        {progress}
                      </span>
                    )}
                  </span>
                  <span className="hidden w-28 shrink-0 sm:block">
                    {labelFor(topicOptions, problem.topic)}
                  </span>
                  <span className="w-14 shrink-0">
                    {labelFor(difficultyOptions, problem.difficulty)}
                  </span>
                  <span className="w-12 shrink-0 text-right whitespace-nowrap tabular-nums">
                    {problem.estimatedMinutes} min
                  </span>
                </Link>
              </li>
            );
          })}
        </ul>
      )}
    </>
  );
}

export default function ProblemsPage({ searchParams }: ProblemsPageProps) {
  return (
    <>
      <SiteHeader />
      <main className={pageShell}>
        <h1 className="text-3xl font-semibold tracking-tight">Problem list</h1>
        <Suspense fallback={<ListLoading />}>
          <ProblemList searchParams={searchParams} />
        </Suspense>
      </main>
    </>
  );
}
