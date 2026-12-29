import type { Metadata } from "next";
import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { Suspense } from "react";

import { reopenSession } from "@/app/practice/actions";
import { createPracticeSession } from "@/app/problems/actions";
import { ArchitectureCanvas } from "@/components/architecture-canvas";
import { PostSolution } from "@/components/post-solution";
import { SelfReviewForm } from "@/components/self-review-form";
import { SiteHeader } from "@/components/site-header";
import { StageNotes } from "@/components/stage-notes";
import { mutedText, pageShell, secondaryButton } from "@/components/ui";
import { parseCanvasGraph } from "@/lib/canvas";
import { requireUser } from "@/lib/current-user";
import { runDesignChecks } from "@/lib/design-checks";
import {
  formatDuration,
  parseNotes,
  parseSelfReview,
} from "@/lib/interview";
import { getSessionDetail } from "@/lib/sessions";
import { getOwnSolution } from "@/lib/solutions";

export const metadata: Metadata = { title: "Review" };

type ReviewPageProps = {
  params: Promise<{ sessionId: string }>;
};

async function Review({ params }: ReviewPageProps) {
  const { sessionId } = await params;
  const user = await requireUser(
    `/practice/${encodeURIComponent(sessionId)}/review`,
  );
  const session = await getSessionDetail(sessionId, user.id);

  if (!session) {
    notFound();
  }

  if (session.status === "IN_PROGRESS") {
    redirect(`/practice/${session.id}`);
  }

  const { problem } = session;
  const graph = parseCanvasGraph(session.snapshots[0]?.graph);
  const notes = parseNotes(session.notes);
  const checks = runDesignChecks(graph, notes);
  const passedCount = checks.filter(({ passed }) => passed).length;
  const hasNotes = Object.values(notes).some((note) => note.trim());
  const solution = await getOwnSolution(session.id, user.id);
  const reviewPath = `/practice/${session.id}/review`;

  return (
    <>
      <div className="flex flex-wrap items-end justify-between gap-5">
        <div>
          <h1 className="text-3xl font-semibold tracking-tight">
            {problem.title}
          </h1>
          <p className={`mt-2 ${mutedText}`}>
            You spent {formatDuration(session.activeSeconds)} of{" "}
            {problem.estimatedMinutes} min.
          </p>
        </div>
        <div className="flex gap-2">
          <form action={reopenSession}>
            <input type="hidden" name="sessionId" value={session.id} />
            <button type="submit" className={secondaryButton}>
              Keep working
            </button>
          </form>
          <form action={createPracticeSession}>
            <input type="hidden" name="problemId" value={problem.id} />
            <button type="submit" className={secondaryButton}>
              Start over
            </button>
          </form>
        </div>
      </div>

      <section
        aria-label="Your diagram"
        className="mt-8 h-[26rem] overflow-hidden rounded-xl border border-zinc-200 dark:border-zinc-800"
      >
        <ArchitectureCanvas readOnly initialGraph={graph} />
      </section>

      {(hasNotes || graph.nodes.length > 0) && (
        <section className="mt-6 rounded-xl border border-zinc-200 p-5 dark:border-zinc-800">
          {user.isGuest ? (
            <>
              <h2 className="text-lg font-semibold">Post your solution?</h2>
              <p className={`mt-1 text-sm leading-6 ${mutedText}`}>
                <Link
                  href={`/sign-in?${new URLSearchParams({ next: reviewPath })}`}
                  className="underline"
                >
                  Sign in with Google
                </Link>{" "}
                to post it for others to see.
              </p>
            </>
          ) : (
            <PostSolution
              sessionId={session.id}
              solutionsPath={`/problems/${problem.slug}/solutions`}
              suggestedName={user.name.includes("@") ? "" : user.name.split(" ")[0]}
              posted={solution}
            />
          )}
        </section>
      )}

      <div className="mt-12 grid gap-x-14 gap-y-12 lg:grid-cols-[1fr_19rem]">
        <SelfReviewForm
          sessionId={session.id}
          requirements={problem.requirements.map(({ sortOrder, text }) => ({
            sortOrder,
            text,
          }))}
          initialReview={parseSelfReview(session.selfReview)}
        />

        <aside className="grid content-start gap-10">
          <section>
            <h2 className="text-lg font-semibold">
              Quick checks: {passedCount} of {checks.length}
            </h2>
            <p className={`mt-1 text-sm leading-6 ${mutedText}`}>
              These spot common gaps. They can&apos;t judge whether your design
              is good.
            </p>
            <ul className="mt-4 grid gap-4 text-sm leading-6">
              {[...checks]
                .sort((a, b) => Number(a.passed) - Number(b.passed))
                .map((check) => (
                  <li key={check.id} className="flex gap-3">
                    <span
                      aria-hidden="true"
                      className={`w-4 shrink-0 text-center font-semibold ${
                        check.passed
                          ? "text-emerald-700 dark:text-emerald-400"
                          : "text-amber-700 dark:text-amber-400"
                      }`}
                    >
                      {check.passed ? "✓" : "!"}
                    </span>
                    <div>
                      <p className="font-medium">
                        <span className="sr-only">
                          {check.passed ? "Passed: " : "Look at: "}
                        </span>
                        {check.title}
                      </p>
                      <p className={mutedText}>{check.detail}</p>
                    </div>
                  </li>
                ))}
            </ul>
          </section>

          <section>
            <h2 className="text-lg font-semibold">Did you cover these?</h2>
            <ul className="mt-3 grid list-disc gap-2 pl-4 text-sm leading-6 marker:text-zinc-400">
              {problem.hints.map(({ id, text }) => (
                <li key={id}>{text}</li>
              ))}
            </ul>
          </section>
        </aside>
      </div>

      <section className="mt-14">
        <h2 className="text-lg font-semibold">Your notes</h2>
        {hasNotes ? (
          <div className="mt-4">
            <StageNotes notes={notes} />
          </div>
        ) : (
          <p className={`mt-2 ${mutedText}`}>
            You didn&apos;t write any notes in this session.
          </p>
        )}
      </section>
    </>
  );
}

export default function ReviewPage({ params }: ReviewPageProps) {
  return (
    <>
      <SiteHeader />
      <main className={pageShell}>
        <Suspense
          fallback={<p className={mutedText}>Loading your review…</p>}
        >
          <Review params={params} />
        </Suspense>
      </main>
    </>
  );
}
