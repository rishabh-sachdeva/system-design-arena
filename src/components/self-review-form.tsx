"use client";

import { useState, useTransition } from "react";

import { saveSelfReview } from "@/app/practice/actions";
import { mutedText, primaryButton } from "@/components/ui";
import {
  reviewScore,
  rubric,
  scoreLabels,
  type SelfReview,
} from "@/lib/interview";

type SelfReviewFormProps = {
  sessionId: string;
  requirements: { sortOrder: number; text: string }[];
  initialReview: SelfReview;
};

export function SelfReviewForm({
  sessionId,
  requirements,
  initialReview,
}: SelfReviewFormProps) {
  const [review, setReview] = useState(initialReview);
  const [status, setStatus] = useState<"idle" | "saved" | "error">("idle");
  const [isSaving, startSaving] = useTransition();
  const score = reviewScore(review);
  const scoredCount = Object.keys(review.scores).length;

  const change = (patch: Partial<SelfReview>) => {
    setReview((current) => ({ ...current, ...patch }));
    setStatus("idle");
  };

  const save = () =>
    startSaving(async () => {
      try {
        const { ok } = await saveSelfReview(sessionId, review);
        setStatus(ok ? "saved" : "error");
      } catch (error) {
        console.error("Saving the review failed", error);
        setStatus("error");
      }
    });

  return (
    <form
      onSubmit={(event) => {
        event.preventDefault();
        save();
      }}
      className="grid gap-10"
    >
      <fieldset>
        <legend className="text-lg font-semibold">
          Which requirements does your design cover?
        </legend>
        <div className="mt-3 grid gap-1">
          {requirements.map(({ sortOrder, text }) => (
            <label
              key={sortOrder}
              className="flex items-start gap-3 py-1.5 leading-6"
            >
              <input
                type="checkbox"
                checked={review.coveredRequirements.includes(sortOrder)}
                onChange={(event) =>
                  change({
                    coveredRequirements: event.target.checked
                      ? [...review.coveredRequirements, sortOrder]
                      : review.coveredRequirements.filter(
                          (item) => item !== sortOrder,
                        ),
                  })
                }
                className="mt-1 h-4 w-4 shrink-0 accent-blue-600"
              />
              {text}
            </label>
          ))}
        </div>
      </fieldset>

      <section>
        <h2 className="text-lg font-semibold">Score yourself</h2>
        <div className="mt-3 divide-y divide-zinc-200 border-y border-zinc-200 dark:divide-zinc-800 dark:border-zinc-800">
          {rubric.map((area) => (
            <fieldset key={area.id} className="py-4">
              <legend className="float-left mb-2 w-full sm:mb-0 sm:w-1/2 sm:pr-6">
                <span className="block font-medium">{area.title}</span>
                <span className={`block text-sm leading-6 ${mutedText}`}>
                  {area.question}
                </span>
              </legend>
              <div className="grid grid-cols-4 gap-1.5 sm:pt-1.5">
                {scoreLabels.map((label, index) => (
                  <label
                    key={label}
                    className="cursor-pointer rounded-lg border border-zinc-300 px-1 py-2 text-center text-sm has-checked:border-blue-600 has-checked:bg-blue-600 has-checked:font-medium has-checked:text-white has-focus-visible:outline-2 has-focus-visible:outline-offset-2 has-focus-visible:outline-blue-600 dark:border-zinc-700"
                  >
                    <input
                      type="radio"
                      name={area.id}
                      checked={review.scores[area.id] === index + 1}
                      onChange={() =>
                        change({
                          scores: { ...review.scores, [area.id]: index + 1 },
                        })
                      }
                      className="sr-only"
                    />
                    {label}
                  </label>
                ))}
              </div>
            </fieldset>
          ))}
        </div>
      </section>

      <label className="grid gap-2">
        <span className="text-lg font-semibold">
          What will you do differently next time?
        </span>
        <textarea
          value={review.takeaway}
          onChange={(event) => change({ takeaway: event.target.value })}
          maxLength={20_000}
          rows={3}
          className="rounded-lg border border-zinc-300 bg-white p-3 leading-7 dark:border-zinc-700 dark:bg-zinc-900"
        />
      </label>

      <div className="flex flex-wrap items-center gap-x-5 gap-y-3">
        <button type="submit" disabled={isSaving} className={primaryButton}>
          {isSaving ? "Saving…" : "Save review"}
        </button>
        <p className="tabular-nums">
          {score === null ? (
            <span className={mutedText}>
              {scoredCount} of {rubric.length} areas scored
            </span>
          ) : (
            <>
              <span className="text-xl font-semibold">{score}</span> / 100
            </>
          )}
        </p>
        <p
          role="status"
          className={`text-sm ${
            status === "error" ? "text-red-700 dark:text-red-400" : mutedText
          }`}
        >
          {status === "saved" && "Review saved"}
          {status === "error" &&
            "The review was not saved. Check your connection and that you are still signed in, then try again."}
        </p>
      </div>
    </form>
  );
}
