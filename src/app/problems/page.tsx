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
  parseTopic,
  topicOptions,
} from "@/lib/problem-options";
import { getProblems } from "@/lib/problems";
import { getSessions } from "@/lib/sessions";

export const metadata: Metadata = { title: "Problems" };

type ProblemsPageProps = {
  searchParams: Promise<{
    difficulty?: string;
    topic?: string;
  }>;
};

function FilterRow({
  label,
  options,
  selected,
  hrefFor,
}: {
  label: string;
  options: readonly { value: string; label: string }[];
  selected: string;
  hrefFor: (value: string) => string;
}) {
  return (
    <nav aria-label={label} className="flex flex-wrap gap-1.5">
      {options.map((option) => {
        const isSelected = option.value === selected;

        return (
          <Link
            key={option.value}
            href={hrefFor(option.value)}
            aria-current={isSelected ? "true" : undefined}
            className={`rounded-full px-3 py-1.5 text-sm ${
              isSelected
                ? "bg-zinc-900 text-white dark:bg-white dark:text-zinc-950"
                : "text-zinc-600 hover:bg-zinc-100 dark:text-zinc-400 dark:hover:bg-zinc-800"
            }`}
          >
            {option.label}
          </Link>
        );
      })}
    </nav>
  );
}

async function ProblemList({ searchParams }: ProblemsPageProps) {
  const params = await searchParams;
  const difficulty = parseDifficulty(params.difficulty);
  const topic = parseTopic(params.topic);
  const [problems, sessions] = await Promise.all([
    getProblems({ difficulty, topic }),
    getUser().then((user) => (user ? getSessions(user.id) : [])),
  ]);

  const hrefFor = (next: { difficulty?: string; topic?: string }) => {
    const query = new URLSearchParams();

    for (const [key, value] of Object.entries({ difficulty, topic, ...next })) {
      if (value && value !== "ALL") {
        query.set(key, value);
      }
    }

    return query.size > 0 ? `/problems?${query}` : "/problems";
  };

  const progressFor = (problemId: string) => {
    const mine = sessions.filter(({ problem }) => problem.id === problemId);
    const scores = mine.flatMap(({ score }) => (score === null ? [] : score));

    if (mine.some(({ status }) => status === "IN_PROGRESS")) {
      return "In progress";
    }

    if (scores.length > 0) {
      return `Best score ${Math.max(...scores)}`;
    }

    return mine.length > 0 ? "Finished" : null;
  };

  return (
    <>
      <div className="mt-7 grid gap-2">
        <FilterRow
          label="Difficulty"
          options={difficultyOptions}
          selected={difficulty ?? "ALL"}
          hrefFor={(value) => hrefFor({ difficulty: value })}
        />
        <FilterRow
          label="Topic"
          options={topicOptions}
          selected={topic ?? "ALL"}
          hrefFor={(value) => hrefFor({ topic: value })}
        />
      </div>

      {problems.length === 0 ? (
        <p className={`mt-10 ${mutedText}`}>
          No problems match both filters.{" "}
          <Link
            href="/problems"
            className="font-medium text-blue-700 hover:underline dark:text-blue-400"
          >
            Show all problems
          </Link>
        </p>
      ) : (
        <ul className="mt-8 divide-y divide-zinc-200 border-y border-zinc-200 dark:divide-zinc-800 dark:border-zinc-800">
          {problems.map((problem) => {
            const progress = progressFor(problem.id);

            return (
              <li key={problem.id}>
                <Link
                  href={`/problems/${problem.slug}`}
                  className="group grid gap-x-8 gap-y-1 py-5 sm:grid-cols-[1fr_auto]"
                >
                  <span>
                    <span className="text-lg font-semibold group-hover:text-blue-700 dark:group-hover:text-blue-400">
                      {problem.title}
                    </span>
                    <span
                      className={`mt-1 block max-w-2xl leading-7 ${mutedText}`}
                    >
                      {problem.description}
                    </span>
                  </span>
                  <span
                    className={`text-sm leading-7 sm:text-right ${mutedText}`}
                  >
                    <span className="block">
                      {
                        difficultyOptions.find(
                          ({ value }) => value === problem.difficulty,
                        )?.label
                      }
                      , {problem.estimatedMinutes} min
                    </span>
                    {progress && (
                      <span className="block font-medium text-blue-700 dark:text-blue-400">
                        {progress}
                      </span>
                    )}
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
        <h1 className="text-3xl font-semibold tracking-tight">
          Choose a problem
        </h1>
        <Suspense fallback={<ListLoading />}>
          <ProblemList searchParams={searchParams} />
        </Suspense>
      </main>
    </>
  );
}
