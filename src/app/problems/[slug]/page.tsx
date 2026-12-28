import Link from "next/link";
import { notFound } from "next/navigation";

import { createPracticeSession } from "@/app/problems/actions";
import { getProblemBySlug } from "@/lib/problems";

type ProblemPageProps = {
  params: Promise<{ slug: string }>;
};

export default async function ProblemPage({ params }: ProblemPageProps) {
  const { slug } = await params;
  const problem = await getProblemBySlug(slug);

  if (!problem) {
    notFound();
  }

  return (
    <main className="min-h-screen px-6 py-12 sm:px-10 lg:px-16">
      <div className="mx-auto max-w-5xl">
        <Link
          href="/problems"
          className="text-sm font-medium text-blue-600 hover:text-blue-700"
        >
          ← All problems
        </Link>

        <header className="mt-8 border-b border-zinc-200 pb-8 dark:border-zinc-800">
          <div className="flex flex-wrap gap-3 text-xs font-medium uppercase tracking-wider text-zinc-500">
            <span>{problem.difficulty.toLowerCase()}</span>
            <span>{problem.topic.toLowerCase().replaceAll("_", " ")}</span>
            <span>{problem.estimatedMinutes} minutes</span>
          </div>
          <h1 className="mt-4 text-4xl font-semibold tracking-tight sm:text-5xl">
            {problem.title}
          </h1>
          <p className="mt-5 max-w-3xl text-lg leading-8 text-zinc-600 dark:text-zinc-400">
            {problem.description}
          </p>
          <form action={createPracticeSession} className="mt-8">
            <input type="hidden" name="problemId" value={problem.id} />
            <button
              type="submit"
              className="rounded-lg bg-blue-600 px-5 py-3 text-sm font-medium text-white hover:bg-blue-700"
            >
              Start practice
            </button>
          </form>
        </header>

        <div className="mt-10 grid gap-10 lg:grid-cols-[1fr_0.75fr]">
          <section>
            <h2 className="text-2xl font-semibold">Requirements</h2>
            <ul className="mt-5 grid gap-3">
              {problem.requirements.map((requirement) => (
                <li
                  key={requirement.id}
                  className="rounded-xl border border-zinc-200 p-4 leading-7 dark:border-zinc-800"
                >
                  {requirement.text}
                </li>
              ))}
            </ul>

            <h2 className="mt-10 text-2xl font-semibold">Constraints</h2>
            <ul className="mt-5 grid gap-3">
              {problem.constraints.map((constraint) => (
                <li
                  key={constraint.id}
                  className="rounded-xl border border-zinc-200 p-4 leading-7 dark:border-zinc-800"
                >
                  {constraint.text}
                </li>
              ))}
            </ul>
          </section>

          <aside>
            <h2 className="text-2xl font-semibold">Hints</h2>
            <div className="mt-5 grid gap-4">
              {problem.hints.map((hint, index) => (
                <details
                  key={hint.id}
                  className="rounded-xl border border-zinc-200 p-4 dark:border-zinc-800"
                >
                  <summary className="cursor-pointer font-medium">
                    Hint {index + 1}
                  </summary>
                  <p className="mt-3 leading-7 text-zinc-600 dark:text-zinc-400">
                    {hint.text}
                  </p>
                </details>
              ))}
            </div>
          </aside>
        </div>
      </div>
    </main>
  );
}
