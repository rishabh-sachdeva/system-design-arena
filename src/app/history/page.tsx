import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";

import { SessionList } from "@/components/session-list";
import { SiteHeader } from "@/components/site-header";
import { mutedText, pageShell, primaryButton } from "@/components/ui";
import { requireUser } from "@/lib/current-user";
import { formatDuration } from "@/lib/interview";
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
      You have started as many sessions as you can for now. Resume one below, or
      start a new one tomorrow.
    </p>
  ) : null;
}

async function History() {
  const user = await requireUser("/history");
  const sessions = await getSessions(user.id);

  if (sessions.length === 0) {
    return (
      <div className="mt-8">
        <p className={mutedText}>
          Sessions you start will show up here, so you can resume them or look
          back at how you did.
        </p>
        <Link href="/problems" className={`mt-5 ${primaryButton}`}>
          Choose a problem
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
  const stats = [
    { label: "Finished", value: String(finished.length) },
    { label: "Time practiced", value: formatDuration(totalSeconds) },
    {
      label: "Average self-score",
      value:
        scores.length === 0
          ? "None yet"
          : `${Math.round(scores.reduce((sum, score) => sum + score, 0) / scores.length)} / 100`,
    },
  ];

  return (
    <>
      <dl className="mt-8 flex flex-wrap gap-x-12 gap-y-5">
        {stats.map(({ label, value }) => (
          <div key={label}>
            <dt className={`text-sm ${mutedText}`}>{label}</dt>
            <dd className="mt-1 text-2xl font-semibold tabular-nums">
              {value}
            </dd>
          </div>
        ))}
      </dl>
      {open.length > 0 && (
        <section className="mt-12">
          <h2 className="mb-3 text-lg font-semibold">In progress</h2>
          <SessionList sessions={open} />
        </section>
      )}
      {finished.length > 0 && (
        <section className="mt-12">
          <h2 className="mb-3 text-lg font-semibold">Finished</h2>
          <SessionList sessions={finished} />
        </section>
      )}
    </>
  );
}

export default function HistoryPage({ searchParams }: HistoryPageProps) {
  return (
    <>
      <SiteHeader />
      <main className={pageShell}>
        <h1 className="text-3xl font-semibold tracking-tight">Your practice</h1>
        <Suspense fallback={null}>
          <LimitNotice searchParams={searchParams} />
        </Suspense>
        <Suspense
          fallback={<p className={`mt-8 ${mutedText}`}>Loading sessions…</p>}
        >
          <History />
        </Suspense>
      </main>
    </>
  );
}
