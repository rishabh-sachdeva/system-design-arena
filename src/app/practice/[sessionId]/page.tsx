import Link from "next/link";
import { notFound } from "next/navigation";

import { ArchitectureCanvas } from "@/components/architecture-canvas";
import { parseCanvasGraph } from "@/lib/canvas";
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
      snapshots: {
        orderBy: { createdAt: "desc" },
        take: 1,
        select: {
          graph: true,
        },
      },
    },
  });

  if (!session) {
    notFound();
  }

  return (
    <main className="min-h-screen px-4 py-6 sm:px-6">
      <header className="mx-auto mb-5 flex max-w-[1600px] flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.18em] text-blue-600">
            Practice session
          </p>
          <h1 className="mt-2 text-3xl font-semibold">{session.problem.title}</h1>
        </div>
        <div className="flex flex-wrap gap-3">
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
      </header>
      <div className="mx-auto max-w-[1600px]">
        <ArchitectureCanvas
          sessionId={session.id}
          initialGraph={parseCanvasGraph(session.snapshots[0]?.graph)}
        />
      </div>
    </main>
  );
}
