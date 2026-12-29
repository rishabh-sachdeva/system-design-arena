"use client";

import { useRouter } from "next/navigation";
import { useState, useTransition } from "react";

import { voteOnSolution } from "@/app/solutions/actions";
import { mutedText } from "@/components/ui";

type Votes = { likes: number; dislikes: number; own: boolean | null };

function withVote(votes: Votes, own: boolean | null): Votes {
  const count = (isLike: boolean) =>
    (isLike ? votes.likes : votes.dislikes) -
    Number(votes.own === isLike) +
    Number(own === isLike);

  return { likes: count(true), dislikes: count(false), own };
}

const thumb =
  "M7 10v11H3V10h4Zm3 11h7.5a2 2 0 0 0 2-1.6l1.4-7A2 2 0 0 0 19 10h-5l1-5a2 2 0 0 0-2-2l-4 7v9a2 2 0 0 0 1 2Z";

export function VoteButtons({
  solutionId,
  authorName,
  initialVotes,
  isOwn,
  signInPath,
}: {
  solutionId: string;
  authorName: string;
  initialVotes: Votes;
  isOwn: boolean;
  /** Where to send people who cannot vote yet, or null when they can. */
  signInPath: string | null;
}) {
  const router = useRouter();
  const [votes, setVotes] = useState(initialVotes);
  const [failed, setFailed] = useState(false);
  const [isSaving, startSaving] = useTransition();

  const choose = (isLike: boolean) => {
    if (signInPath) {
      router.push(signInPath);
      return;
    }

    const before = votes;
    const own = votes.own === isLike ? null : isLike;
    setVotes(withVote(votes, own));
    setFailed(false);

    startSaving(async () => {
      const ok = await voteOnSolution(solutionId, own).then(
        (result) => result.ok,
        () => false,
      );

      if (!ok) {
        setVotes(before);
        setFailed(true);
      }
    });
  };

  return (
    <div className="flex items-center gap-2 text-sm">
      {[
        { isLike: true, label: "Like", count: votes.likes },
        { isLike: false, label: "Dislike", count: votes.dislikes },
      ].map(({ isLike, label, count }) => (
        <button
          key={label}
          type="button"
          disabled={isOwn || isSaving}
          aria-pressed={votes.own === isLike}
          aria-label={`${label} ${authorName}'s solution, ${count} so far`}
          title={isOwn ? "You cannot vote on your own solution" : label}
          onClick={() => choose(isLike)}
          className={`flex items-center gap-1.5 rounded-lg border px-3 py-1.5 tabular-nums enabled:hover:border-zinc-500 ${
            votes.own === isLike
              ? "border-blue-600 text-blue-700 dark:border-blue-400 dark:text-blue-400"
              : `border-zinc-300 dark:border-zinc-700 ${mutedText}`
          }`}
        >
          <svg
            aria-hidden="true"
            viewBox="0 0 24 24"
            className={`size-4 ${isLike ? "" : "rotate-180"}`}
            fill={votes.own === isLike ? "currentColor" : "none"}
            stroke="currentColor"
            strokeWidth="1.75"
            strokeLinejoin="round"
          >
            <path d={thumb} />
          </svg>
          {count}
        </button>
      ))}
      <span role="status" className="text-red-700 dark:text-red-400">
        {failed && "Your vote was not saved. Try again."}
      </span>
    </div>
  );
}
