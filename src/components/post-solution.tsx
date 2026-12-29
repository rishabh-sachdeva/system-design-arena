"use client";

import Link from "next/link";
import { useActionState } from "react";

import { postSolution, removeSolution } from "@/app/solutions/actions";
import { mutedText, primaryButton, secondaryButton } from "@/components/ui";
import { MAX_AUTHOR_NAME } from "@/lib/author-name";

/** Asks whether to post a finished session. Nothing is shared until they do. */
export function PostSolution({
  sessionId,
  solutionsPath,
  suggestedName,
  posted,
}: {
  sessionId: string;
  solutionsPath: string;
  suggestedName: string;
  /** The existing post, or null when it is not posted. */
  posted: { id: string; authorName: string } | null;
}) {
  const [state, post, isPosting] = useActionState(postSolution, null);
  const isPosted = posted !== null;

  return (
    <>
      <h2 className="text-lg font-semibold">
        {isPosted ? "Your solution is posted" : "Post your solution?"}
      </h2>
      <p className={`mt-1 text-sm leading-6 ${mutedText}`}>
        {isPosted
          ? "Changes you make here stay private until you update the post."
          : "Anyone will be able to see your diagram and notes. Your scores stay private."}
      </p>
      <form action={post} className="mt-4 flex flex-wrap items-end gap-3">
        <input type="hidden" name="sessionId" value={sessionId} />
        <label className="grid gap-1.5 text-sm">
          <span className="font-medium">Name to show</span>
          <input
            name="authorName"
            defaultValue={posted?.authorName ?? suggestedName}
            key={posted?.authorName}
            maxLength={MAX_AUTHOR_NAME}
            placeholder="Anonymous"
            autoComplete="off"
            className="w-56 rounded-lg border border-zinc-300 bg-white px-3 py-2 dark:border-zinc-700 dark:bg-zinc-900"
          />
        </label>
        <button type="submit" disabled={isPosting} className={primaryButton}>
          {isPosting ? "Posting…" : isPosted ? "Update post" : "Post"}
        </button>
        {posted && (
          <>
            <input type="hidden" name="solutionId" value={posted.id} />
            <button formAction={removeSolution} className={secondaryButton}>
              Take down
            </button>
            <Link
              href={solutionsPath}
              className="py-2 text-sm font-medium text-blue-700 hover:underline dark:text-blue-400"
            >
              See solutions
            </Link>
          </>
        )}
      </form>
      {state?.error && (
        <p role="alert" className="mt-3 text-sm text-red-700 dark:text-red-400">
          {state.error}
        </p>
      )}
    </>
  );
}
