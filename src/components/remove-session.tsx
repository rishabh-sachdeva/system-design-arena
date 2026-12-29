"use client";

import { useId, useRef } from "react";
import { useFormStatus } from "react-dom";

import { deleteSession } from "@/app/practice/actions";
import { mutedText, secondaryButton } from "@/components/ui";

function DeleteButton() {
  const { pending } = useFormStatus();

  return (
    <button
      type="submit"
      disabled={pending}
      className="rounded-lg bg-red-700 px-4 py-2 text-sm font-medium text-white hover:bg-red-800 disabled:opacity-60"
    >
      {pending ? "Deleting…" : "Delete"}
    </button>
  );
}

/** Asks before deleting a session for good. */
export function RemoveSession({
  sessionId,
  title,
  isPosted,
}: {
  sessionId: string;
  title: string;
  isPosted: boolean;
}) {
  const dialog = useRef<HTMLDialogElement>(null);
  const id = useId();

  return (
    <>
      <button
        type="button"
        aria-label={`Remove ${title}`}
        onClick={() => dialog.current?.showModal()}
        className="hover:text-red-700 dark:hover:text-red-400"
      >
        Remove
      </button>
      <dialog
        ref={dialog}
        aria-labelledby={`${id}-title`}
        aria-describedby={`${id}-text`}
        className="m-auto w-[min(24rem,calc(100vw-3rem))] rounded-xl border border-zinc-200 bg-white p-6 text-zinc-950 backdrop:bg-black/50 dark:border-zinc-800 dark:bg-zinc-950 dark:text-white"
      >
        <h2 id={`${id}-title`} className="text-lg font-semibold">
          Delete this session?
        </h2>
        <p id={`${id}-text`} className={`mt-2 leading-6 ${mutedText}`}>
          Your {title} design, notes, and scores will be gone for good.
          {isPosted && " Your posted solution will be taken down too."}
        </p>
        <div className="mt-6 flex justify-end gap-2">
          <button
            type="button"
            onClick={() => dialog.current?.close()}
            className={secondaryButton}
          >
            Cancel
          </button>
          <form action={deleteSession}>
            <input type="hidden" name="sessionId" value={sessionId} />
            <DeleteButton />
          </form>
        </div>
      </dialog>
    </>
  );
}
