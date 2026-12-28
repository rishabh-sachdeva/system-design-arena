import Link from "next/link";

import { discardSession } from "@/app/practice/actions";
import { mutedText, primaryButton, secondaryButton } from "@/components/ui";
import { formatDuration } from "@/lib/interview";
import type { SessionSummary } from "@/lib/sessions";

const dateFormat = new Intl.DateTimeFormat("en-US", {
  month: "short",
  day: "numeric",
  year: "numeric",
});

export function SessionList({ sessions }: { sessions: SessionSummary[] }) {
  return (
    <ul className="divide-y divide-zinc-200 border-y border-zinc-200 dark:divide-zinc-800 dark:border-zinc-800">
      {sessions.map((session) => {
        const isOpen = session.status === "IN_PROGRESS";

        return (
          <li
            key={session.id}
            className="flex flex-wrap items-center gap-x-6 gap-y-3 py-4"
          >
            <div className="min-w-0 flex-1 basis-60">
              <p className="font-medium">{session.problem.title}</p>
              <p className={`mt-0.5 text-sm ${mutedText}`}>
                {dateFormat.format(session.startedAt)},{" "}
                {formatDuration(session.activeSeconds)} of{" "}
                {session.problem.estimatedMinutes} min
              </p>
            </div>
            {!isOpen && (
              <p className="text-sm tabular-nums">
                {session.score === null ? (
                  <span className={mutedText}>Not scored yet</span>
                ) : (
                  <>
                    <span className="font-semibold">{session.score}</span> / 100
                  </>
                )}
              </p>
            )}
            <div className="flex items-center gap-2">
              <form action={discardSession}>
                <input type="hidden" name="sessionId" value={session.id} />
                <button
                  type="submit"
                  aria-label={`Remove ${session.problem.title} from history`}
                  className={`px-2 py-2 text-sm hover:text-red-700 dark:hover:text-red-400 ${mutedText}`}
                >
                  Remove
                </button>
              </form>
              <Link
                href={
                  isOpen
                    ? `/practice/${session.id}`
                    : `/practice/${session.id}/review`
                }
                className={isOpen ? primaryButton : secondaryButton}
              >
                {isOpen ? "Resume" : "Review"}
              </Link>
            </div>
          </li>
        );
      })}
    </ul>
  );
}
