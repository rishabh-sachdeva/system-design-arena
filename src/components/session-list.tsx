import Link from "next/link";

import { discardSession } from "@/app/practice/actions";
import { mutedText } from "@/components/ui";
import { formatDuration } from "@/lib/interview";
import { shortTitle } from "@/lib/problem-options";
import type { SessionSummary } from "@/lib/sessions";

const dateFormat = new Intl.DateTimeFormat("en-US", {
  month: "short",
  day: "numeric",
});

export function SessionList({ sessions }: { sessions: SessionSummary[] }) {
  return (
    <ul className="divide-y divide-zinc-200 border-y border-zinc-200 dark:divide-zinc-800 dark:border-zinc-800">
      {sessions.map((session) => {
        const isOpen = session.status === "IN_PROGRESS";
        const title = shortTitle(session.problem.title);

        return (
          <li
            key={session.id}
            className={`flex items-baseline gap-4 py-3.5 text-sm ${mutedText}`}
          >
            <span className="mr-auto flex flex-wrap items-baseline gap-x-3">
              <span className="text-base font-medium text-zinc-950 dark:text-white">
                {title}
              </span>
              <span>
                {dateFormat.format(session.startedAt)},{" "}
                {formatDuration(session.activeSeconds)}
              </span>
            </span>
            {session.score !== null && (
              <span className="shrink-0 tabular-nums">
                {session.score} / 100
              </span>
            )}
            <form action={discardSession}>
              <input type="hidden" name="sessionId" value={session.id} />
              <button
                type="submit"
                aria-label={`Remove ${title} from history`}
                className="hover:text-red-700 dark:hover:text-red-400"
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
              aria-label={`${isOpen ? "Resume" : "Review"} ${title}`}
              className="w-14 shrink-0 text-right font-medium text-blue-700 hover:underline dark:text-blue-400"
            >
              {isOpen ? "Resume" : "Review"}
            </Link>
          </li>
        );
      })}
    </ul>
  );
}
