import type { Metadata } from "next";
import { notFound, redirect } from "next/navigation";
import { Suspense } from "react";

import PracticeLoading from "@/app/practice/loading";
import { InterviewRoom } from "@/components/interview-room";
import { parseCanvasGraph } from "@/lib/canvas";
import { requireUser } from "@/lib/current-user";
import { parseNotes } from "@/lib/interview";
import { getSessionDetail } from "@/lib/sessions";

export const metadata: Metadata = { title: "Practice" };

type PracticePageProps = {
  params: Promise<{ sessionId: string }>;
};

async function Room({ params }: PracticePageProps) {
  const { sessionId } = await params;
  const user = await requireUser(`/practice/${encodeURIComponent(sessionId)}`);
  const session = await getSessionDetail(sessionId, user.id);

  if (!session) {
    notFound();
  }

  if (session.status !== "IN_PROGRESS") {
    redirect(`/practice/${session.id}/review`);
  }

  const { problem } = session;

  return (
    <InterviewRoom
      key={session.id}
      sessionId={session.id}
      problem={{
        title: problem.title,
        description: problem.description,
        estimatedMinutes: problem.estimatedMinutes,
        requirements: problem.requirements.map(({ text }) => text),
        constraints: problem.constraints.map(({ text }) => text),
        hints: problem.hints.map(({ text }) => text),
      }}
      initialGraph={parseCanvasGraph(session.snapshots[0]?.graph)}
      initialNotes={parseNotes(session.notes)}
      initialSeconds={session.activeSeconds}
    />
  );
}

export default function PracticePage({ params }: PracticePageProps) {
  return (
    <Suspense fallback={<PracticeLoading />}>
      <Room params={params} />
    </Suspense>
  );
}
