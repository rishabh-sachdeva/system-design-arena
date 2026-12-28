"use client";

import Link from "next/link";
import { useCallback, useEffect, useRef, useState, useTransition } from "react";

import { finishSession } from "@/app/practice/actions";
import { ArchitectureCanvas } from "@/components/architecture-canvas";
import { useSessionSave, type SaveStatus } from "@/components/use-session-save";
import type { CanvasGraph } from "@/lib/canvas";
import {
  formatClock,
  interviewStages,
  stageAtTime,
  stageMinutes,
  type InterviewNotes,
  type StageId,
} from "@/lib/interview";

type InterviewRoomProps = {
  sessionId: string;
  problem: {
    title: string;
    description: string;
    estimatedMinutes: number;
    requirements: string[];
    constraints: string[];
    hints: string[];
  };
  initialGraph: CanvasGraph;
  initialNotes: InterviewNotes;
  initialSeconds: number;
};

const statusText: Record<SaveStatus, string> = {
  saved: "Saved",
  saving: "Saving…",
  error: "Not saved. Retrying…",
  "signed-out": "Not saved. Signed out",
  closed: "Finished in another tab",
};

const CLOCK_SAVE_SECONDS = 15;
/** Browsers slow timers in hidden tabs. A longer gap means the computer slept. */
const MAX_TICK_SECONDS = 65;

function useClock(initialSeconds: number, isRunning: boolean) {
  const [seconds, setSeconds] = useState(initialSeconds);

  useEffect(() => {
    if (!isRunning) {
      return;
    }

    let last = Date.now();
    const timer = setInterval(() => {
      const now = Date.now();
      const elapsed = (now - last) / 1000;
      last = now;
      setSeconds((current) => current + Math.min(elapsed, MAX_TICK_SECONDS));
    }, 1000);

    return () => clearInterval(timer);
  }, [isRunning]);

  return seconds;
}

export function InterviewRoom({
  sessionId,
  problem,
  initialGraph,
  initialNotes,
  initialSeconds,
}: InterviewRoomProps) {
  const { status, queueSave, flush } = useSessionSave(sessionId);
  const [isRunning, setIsRunning] = useState(true);
  const seconds = useClock(initialSeconds, isRunning);
  const [notes, setNotes] = useState(initialNotes);
  const [tab, setTab] = useState<"notes" | "problem">("notes");
  const [stageId, setStageId] = useState<StageId>(() =>
    stageAtTime(initialSeconds, problem.estimatedMinutes),
  );
  const [finishError, setFinishError] = useState(false);
  const [isFinishing, startFinishing] = useTransition();
  const notesRef = useRef<HTMLTextAreaElement>(null);

  const suggestedStageId = stageAtTime(seconds, problem.estimatedMinutes);
  const stageIndex = interviewStages.findIndex(({ id }) => id === stageId);
  const stage = interviewStages[stageIndex];
  const nextStage = interviewStages[stageIndex + 1];
  const remaining = problem.estimatedMinutes * 60 - seconds;
  const isOvertime = remaining < 0;

  const savedClock =
    Math.floor(seconds / CLOCK_SAVE_SECONDS) * CLOCK_SAVE_SECONDS;
  useEffect(() => {
    if (savedClock > initialSeconds) {
      queueSave({ activeSeconds: savedClock });
    }
  }, [initialSeconds, queueSave, savedClock]);

  const onGraphChange = useCallback(
    (graph: CanvasGraph) => queueSave({ graph }),
    [queueSave],
  );

  const openStage = (id: StageId) => {
    setStageId(id);
    setTab("notes");
    notesRef.current?.focus();
  };

  const finish = () =>
    startFinishing(async () => {
      setFinishError(false);
      queueSave({ activeSeconds: Math.floor(seconds) });

      if (await flush()) {
        await finishSession(sessionId);
      } else {
        setFinishError(true);
      }
    });

  return (
    <main className="flex min-h-dvh flex-col lg:h-dvh">
      <header className="flex flex-wrap items-center gap-x-5 gap-y-2 border-b border-zinc-200 px-4 py-2.5 dark:border-zinc-800">
        <Link
          href="/history"
          className="text-sm text-zinc-600 hover:text-blue-700 dark:text-zinc-400 dark:hover:text-blue-400"
        >
          Leave
        </Link>
        <h1 className="mr-auto text-base font-semibold">{problem.title}</h1>
        <p
          role="status"
          className={`text-sm ${
            status !== "saved" && status !== "saving"
              ? "font-medium text-red-700 dark:text-red-400"
              : "text-zinc-600 dark:text-zinc-400"
          }`}
        >
          {statusText[status]}
        </p>
        <div className="flex items-center gap-2">
          <p
            className={`font-mono text-lg tabular-nums ${
              isOvertime ? "text-red-700 dark:text-red-400" : ""
            }`}
          >
            <span className="sr-only">
              {isOvertime ? "Over time by " : "Time left "}
            </span>
            {isOvertime ? "+" : ""}
            {formatClock(isOvertime ? -remaining : Math.ceil(remaining))}
          </p>
          <button
            type="button"
            onClick={() => {
              setIsRunning((current) => !current);
              queueSave({ activeSeconds: Math.floor(seconds) });
            }}
            className="w-20 rounded-lg border border-zinc-300 px-3 py-1.5 text-sm font-medium hover:border-zinc-400 dark:border-zinc-700 dark:hover:border-zinc-500"
          >
            {isRunning ? "Pause" : "Resume"}
          </button>
        </div>
        <button
          type="button"
          onClick={finish}
          disabled={isFinishing}
          className="rounded-lg bg-blue-600 px-4 py-1.5 text-sm font-medium text-white hover:bg-blue-700 disabled:opacity-60"
        >
          {isFinishing ? "Finishing…" : "Finish and review"}
        </button>
      </header>

      {((finishError && status === "error") ||
        status === "signed-out" ||
        status === "closed") && (
        <p
          role="alert"
          className="border-b border-red-200 bg-red-50 px-4 py-2 text-sm text-red-800 dark:border-red-900 dark:bg-red-950 dark:text-red-200"
        >
          {status === "signed-out" ? (
            <>
              You are signed out, so your latest changes are only on this page.{" "}
              <a
                href="/sign-in"
                target="_blank"
                className="font-medium underline"
              >
                Sign in from a new tab
              </a>{" "}
              and they will save on their own.
            </>
          ) : status === "closed" ? (
            <>
              This session was finished in another tab, so new changes here are
              not saved.{" "}
              <Link
                href={`/practice/${sessionId}/review`}
                className="font-medium underline"
              >
                Open the review
              </Link>
            </>
          ) : (
            "Your latest changes could not be saved, so the session is still open. Check your connection and try again."
          )}
        </p>
      )}

      <div className="flex min-h-0 flex-1 flex-col lg:flex-row">
        <section
          aria-label="Interview guide"
          className="flex min-h-0 flex-col border-b border-zinc-200 dark:border-zinc-800 lg:w-[22rem] lg:shrink-0 lg:border-b-0 lg:border-r"
        >
          <div
            role="tablist"
            aria-label="Guide"
            className="flex gap-5 border-b border-zinc-200 px-4 dark:border-zinc-800"
          >
            {(["notes", "problem"] as const).map((id) => (
              <button
                key={id}
                type="button"
                role="tab"
                id={`tab-${id}`}
                aria-selected={tab === id}
                aria-controls="guide-panel"
                onClick={() => setTab(id)}
                className={`-mb-px border-b-2 py-2.5 text-sm font-medium ${
                  tab === id
                    ? "border-blue-600"
                    : "border-transparent text-zinc-600 hover:text-zinc-950 dark:text-zinc-400 dark:hover:text-white"
                }`}
              >
                {id === "notes" ? "Stages" : "Problem"}
              </button>
            ))}
          </div>

          <div
            role="tabpanel"
            id="guide-panel"
            aria-labelledby={`tab-${tab}`}
            className="flex min-h-0 flex-1 flex-col overflow-y-auto p-4"
          >
            {tab === "notes" ? (
              <>
                <ol className="grid gap-0.5">
                  {interviewStages.map((item) => {
                    const isOpen = item.id === stageId;
                    const isSuggested = item.id === suggestedStageId;

                    return (
                      <li key={item.id}>
                        <button
                          type="button"
                          aria-current={isOpen ? "step" : undefined}
                          onClick={() => openStage(item.id)}
                          className={`flex w-full items-center gap-2 rounded-lg px-2.5 py-1.5 text-left text-sm ${
                            isOpen
                              ? "bg-blue-50 font-medium text-blue-900 dark:bg-blue-950 dark:text-blue-100"
                              : "hover:bg-zinc-100 dark:hover:bg-zinc-800"
                          }`}
                        >
                          <span className="flex-1">{item.title}</span>
                          {isSuggested && (
                            <span className="text-xs text-blue-700 dark:text-blue-300">
                              On the clock
                            </span>
                          )}
                          <span className="text-xs font-normal tabular-nums text-zinc-600 dark:text-zinc-400">
                            {stageMinutes(item.share, problem.estimatedMinutes)}{" "}
                            min
                          </span>
                        </button>
                      </li>
                    );
                  })}
                </ol>

                <div className="mt-4 border-t border-zinc-200 pt-4 dark:border-zinc-800">
                  <h2 className="font-semibold">{stage.title}</h2>
                  <p className="mt-1 text-sm leading-6 text-zinc-600 dark:text-zinc-400">
                    {stage.goal}
                  </p>
                  <ul className="mt-3 grid list-disc gap-1.5 pl-4 text-sm leading-6 marker:text-zinc-400">
                    {stage.prompts.map((prompt) => (
                      <li key={prompt}>{prompt}</li>
                    ))}
                  </ul>
                </div>
                <textarea
                  ref={notesRef}
                  aria-label={`${stage.title} notes`}
                  value={notes[stage.id]}
                  onChange={(event) => {
                    const next = { ...notes, [stage.id]: event.target.value };
                    setNotes(next);
                    queueSave({ notes: next });
                  }}
                  maxLength={20_000}
                  placeholder="Think out loud here"
                  className="mt-4 min-h-40 flex-1 resize-none rounded-lg border border-zinc-300 bg-white p-3 text-sm leading-6 dark:border-zinc-700 dark:bg-zinc-900"
                />
                {nextStage && (
                  <button
                    type="button"
                    onClick={() => openStage(nextStage.id)}
                    className="mt-3 self-start text-sm font-medium text-blue-700 hover:underline dark:text-blue-400"
                  >
                    Next: {nextStage.title}
                  </button>
                )}
              </>
            ) : (
              <div className="grid gap-5 text-sm leading-6">
                <p>{problem.description}</p>
                {[
                  { title: "Requirements", items: problem.requirements },
                  { title: "Constraints", items: problem.constraints },
                ].map(({ title, items }) => (
                  <div key={title}>
                    <h2 className="font-semibold">{title}</h2>
                    <ul className="mt-2 grid list-disc gap-1.5 pl-4 marker:text-zinc-400">
                      {items.map((item) => (
                        <li key={item}>{item}</li>
                      ))}
                    </ul>
                  </div>
                ))}
                <div>
                  <h2 className="font-semibold">Hints</h2>
                  {problem.hints.map((hint, index) => (
                    <details key={hint} className="mt-2">
                      <summary className="cursor-pointer text-blue-700 dark:text-blue-400">
                        Show hint {index + 1}
                      </summary>
                      <p className="mt-1">{hint}</p>
                    </details>
                  ))}
                </div>
              </div>
            )}
          </div>
        </section>

        <section
          aria-label="Architecture diagram"
          className="order-first h-[75dvh] min-w-0 shrink-0 border-b border-zinc-200 dark:border-zinc-800 lg:order-none lg:h-auto lg:flex-1 lg:border-b-0"
        >
          <ArchitectureCanvas
            initialGraph={initialGraph}
            onChange={onGraphChange}
          />
        </section>
      </div>
    </main>
  );
}
