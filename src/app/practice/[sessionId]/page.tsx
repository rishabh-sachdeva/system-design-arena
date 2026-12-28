import Link from "next/link";
import { notFound } from "next/navigation";

import { prisma } from "@/lib/prisma";

type PracticePageProps = {
  params: Promise<{ sessionId: string }>;
};

export default async function PracticePage({ params }: PracticePageProps) {
  const { sessionId } = await params;
  const session = await prisma.practiceSession.findUnique({
    where: { id: sessionId },
    include: {
      problem: {
        select: {
          title: true,
          slug: true,
        },
      },
    },
  });

  if (!session) {
    notFound();
  }

  return (
    <main className="flex min-h-screen items-center justify-center px-6">
      <section className="w-full max-w-2xl rounded-2xl border border-zinc-200 p-8 dark:border-zinc-800">
        <p className="text-sm font-semibold uppercase tracking-[0.18em] text-blue-600">
          Practice session created
        </p>
        <h1 className="mt-4 text-3xl font-semibold">{session.problem.title}</h1>
        <p className="mt-4 leading-7 text-zinc-600 dark:text-zinc-400">
          The visual canvas is the next milestone. This session is saved and
          ready to resume when the canvas is available.
        </p>
        <div className="mt-8 flex flex-wrap gap-3">
          <Link
            href={`/problems/${session.problem.slug}`}
            className="rounded-lg border border-zinc-300 px-4 py-2.5 text-sm font-medium dark:border-zinc-700"
          >
            Review problem
          </Link>
          <Link
            href="/problems"
            className="rounded-lg bg-zinc-950 px-4 py-2.5 text-sm font-medium text-white dark:bg-white dark:text-zinc-950"
          >
            Browse problems
          </Link>
        </div>
      </section>
    </main>
  );
}
