import Link from "next/link";

import { difficultyOptions, parseDifficulty, parseTopic, topicOptions } from "@/lib/problem-options";
import { getProblems } from "@/lib/problems";

type ProblemsPageProps = {
  searchParams: Promise<{
    difficulty?: string;
    topic?: string;
  }>;
};

export default async function ProblemsPage({
  searchParams,
}: ProblemsPageProps) {
  const params = await searchParams;
  const difficulty = parseDifficulty(params.difficulty);
  const topic = parseTopic(params.topic);
  const problems = await getProblems({ difficulty, topic });

  return (
    <main className="min-h-screen px-6 py-12 sm:px-10 lg:px-16">
      <div className="mx-auto max-w-6xl">
        <Link
          href="/"
          className="text-sm font-medium text-blue-600 hover:text-blue-700"
        >
          System Design Arena
        </Link>
        <div className="mt-8 flex flex-col gap-6 border-b border-zinc-200 pb-8 dark:border-zinc-800 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <p className="text-sm font-semibold uppercase tracking-[0.18em] text-blue-600">
              Practice library
            </p>
            <h1 className="mt-3 text-4xl font-semibold tracking-tight sm:text-5xl">
              Choose a system design problem
            </h1>
          </div>
          <p className="max-w-md text-sm leading-6 text-zinc-600 dark:text-zinc-400">
            Start with the requirements, make your architecture decisions, and
            review the result.
          </p>
        </div>

        <form className="mt-8 grid gap-4 sm:grid-cols-2" method="get">
          <label className="grid gap-2 text-sm font-medium">
            Difficulty
            <select
              name="difficulty"
              defaultValue={difficulty ?? "ALL"}
              className="rounded-lg border border-zinc-300 bg-white px-3 py-2.5 dark:border-zinc-700 dark:bg-zinc-950"
            >
              {difficultyOptions.map((option) => (
                <option key={option.value} value={option.value}>
                  {option.label}
                </option>
              ))}
            </select>
          </label>
          <label className="grid gap-2 text-sm font-medium">
            Topic
            <select
              name="topic"
              defaultValue={topic ?? "ALL"}
              className="rounded-lg border border-zinc-300 bg-white px-3 py-2.5 dark:border-zinc-700 dark:bg-zinc-950"
            >
              {topicOptions.map((option) => (
                <option key={option.value} value={option.value}>
                  {option.label}
                </option>
              ))}
            </select>
          </label>
          <button
            type="submit"
            className="w-fit rounded-lg bg-zinc-950 px-4 py-2.5 text-sm font-medium text-white dark:bg-white dark:text-zinc-950"
          >
            Apply filters
          </button>
        </form>

        <section className="mt-10 grid gap-5 md:grid-cols-2">
          {problems.map((problem) => (
            <Link
              key={problem.id}
              href={`/problems/${problem.slug}`}
              className="rounded-2xl border border-zinc-200 p-6 transition hover:border-blue-400 hover:shadow-sm dark:border-zinc-800"
            >
              <div className="flex items-center gap-2 text-xs font-medium uppercase tracking-wider text-zinc-500">
                <span>{problem.difficulty.toLowerCase()}</span>
                <span aria-hidden="true">·</span>
                <span>{problem.topic.toLowerCase().replaceAll("_", " ")}</span>
                <span aria-hidden="true">·</span>
                <span>{problem.estimatedMinutes} min</span>
              </div>
              <h2 className="mt-4 text-2xl font-semibold">{problem.title}</h2>
              <p className="mt-3 leading-7 text-zinc-600 dark:text-zinc-400">
                {problem.description}
              </p>
              <span className="mt-6 inline-block text-sm font-medium text-blue-600">
                View problem →
              </span>
            </Link>
          ))}
          {problems.length === 0 && (
            <p className="rounded-xl border border-dashed border-zinc-300 p-8 text-zinc-600 dark:border-zinc-700 dark:text-zinc-400">
              No problems match these filters.
            </p>
          )}
        </section>
      </div>
    </main>
  );
}
