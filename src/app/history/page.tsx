import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";

import { SessionList } from "@/components/session-list";
import { SiteHeader } from "@/components/site-header";
import { mutedText, pageShell, primaryButton } from "@/components/ui";
import { requireUser } from "@/lib/current-user";
import { formatDuration } from "@/lib/interview";
import { UNFINISHED_DAYS } from "@/lib/retention";
import { getSessions } from "@/lib/sessions";

export const metadata: Metadata = { title: "History" };

type HistoryPageProps = {
  searchParams: Promise<{ limit?: string | string[] }>;
};

async function LimitNotice({ searchParams }: HistoryPageProps) {
  const { limit } = await searchParams;

  return limit === "reached" ? (
    <p
      role="alert"
      className="mt-6 rounded-lg bg-amber-50 px-3 py-2.5 text-sm leading-6 text-amber-900 dark:bg-amber-950 dark:text-amber-100"
    >
      You have reached today&apos;s limit. Resume a session, or start a new one
      tomorrow.
    </p>
  ) : null;
}

async function History() {
  const user = await requireUser("/history");
  const sessions = await getSessions(user.id);

  if (sessions.length === 0) {
    return (
      <div className="mt-8">
        <p className={mutedText}>Nothing here yet.</p>
        <Link href="/problems" className={`mt-5 ${primaryButton}`}>
          Problem list
        </Link>
      </div>
    );
  }

  const open = sessions.filter(({ status }) => status === "IN_PROGRESS");
  const finished = sessions.filter(({ status }) => status === "COMPLETED");
  const scores = finished.flatMap(({ score }) => (score === null ? [] : score));
  const totalSeconds = sessions.reduce(
    (sum, { activeSeconds }) => sum + activeSeconds,
    0,
  );
  const summary = [
    `${finished.length} finished`,
    `${formatDuration(totalSeconds)} practiced`,
    ...(scores.length > 0
      ? [
          `average score ${Math.round(scores.reduce((sum, score) => sum + score, 0) / scores.length)}`,
        ]
      : []),
  ];

  return (
    <>
      <p className={`mt-2 mb-6 ${mutedText}`}>{summary.join(", ")}</p>
      <SessionList sessions={[...open, ...finished]} />
      {open.length > 0 && !user.isGuest && (
        <p className={`mt-4 text-sm ${mutedText}`}>
          Unfinished sessions are deleted after {UNFINISHED_DAYS} days without
          practice.
        </p>
      )}
    </>
  );
}

export default function HistoryPage({ searchParams }: HistoryPageProps) {
  return (
    <>
      <SiteHeader />
      <main className={pageShell}>
        <h1 className="text-3xl font-semibold tracking-tight">History</h1>
        <Suspense fallback={null}>
          <LimitNotice searchParams={searchParams} />
        </Suspense>
        <Suspense
          fallback={<p className={`mt-8 ${mutedText}`}>Loading…</p>}
        >
          <History />
        </Suspense>
      </main>
    </>
  );
}
