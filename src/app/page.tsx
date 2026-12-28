import Link from "next/link";

export default function Home() {
  return (
    <main className="flex min-h-screen items-center justify-center px-6">
      <section className="w-full max-w-3xl">
        <p className="mb-4 text-sm font-semibold uppercase tracking-[0.2em] text-blue-600">
          System Design Arena
        </p>
        <h1 className="max-w-2xl text-5xl font-semibold tracking-tight sm:text-6xl">
          Practice the architecture decisions that matter.
        </h1>
        <p className="mt-6 max-w-2xl text-lg leading-8 text-zinc-600 dark:text-zinc-400">
          A focused workspace for solving system design problems, building
          architecture diagrams, and reviewing your decisions.
        </p>
        <div className="mt-10 flex flex-wrap gap-3">
          <Link
            href="/problems"
            className="rounded-full bg-blue-600 px-5 py-3 text-sm font-medium text-white hover:bg-blue-700"
          >
            Browse problems
          </Link>
          <span className="rounded-full border border-zinc-300 px-5 py-3 text-sm font-medium dark:border-zinc-700">
            Azure PostgreSQL
          </span>
        </div>
      </section>
    </main>
  );
}
