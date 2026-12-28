"use client";

import { useCallback, useEffect, useRef, useState } from "react";

import { saveSession, type SessionPatch } from "@/app/practice/actions";

export type SaveStatus =
  | "saved"
  | "saving"
  | "error"
  | "signed-out"
  | "closed";

const SAVE_DELAY_MS = 800;
const RETRY_DELAY_MS = 5000;

function hasContent(patch: SessionPatch) {
  return patch.graph !== undefined || patch.notes !== undefined;
}

/**
 * Collects changes and saves them one request at a time, so a slow older save
 * can never overwrite a newer one. Failed changes are kept and retried.
 */
export function useSessionSave(sessionId: string) {
  const [status, setStatus] = useState<SaveStatus>("saved");
  const pendingRef = useRef<SessionPatch>({});
  const runningRef = useRef<Promise<boolean> | null>(null);
  const timerRef = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);

  const flush = useCallback((): Promise<boolean> => {
    clearTimeout(timerRef.current);

    if (runningRef.current) {
      return runningRef.current;
    }

    const run = async () => {
      while (Object.keys(pendingRef.current).length > 0) {
        const patch = pendingRef.current;
        pendingRef.current = {};

        try {
          const result = await saveSession(sessionId, patch);

          if (!result.ok) {
            if (result.reason === "signed-out") {
              // Keep the changes. Signing in from another tab lets them save.
              pendingRef.current = { ...patch, ...pendingRef.current };
            }

            setStatus(result.reason);
            return false;
          }
        } catch (error) {
          console.error("Autosave failed", error);
          pendingRef.current = { ...patch, ...pendingRef.current };
          setStatus("error");
          return false;
        }
      }

      setStatus("saved");
      return true;
    };

    const running = run().finally(() => {
      runningRef.current = null;
    });
    runningRef.current = running;

    return running;
  }, [sessionId]);

  const queueSave = useCallback(
    (patch: SessionPatch) => {
      pendingRef.current = { ...pendingRef.current, ...patch };

      // Saving the clock is routine and not worth showing.
      if (hasContent(patch)) {
        setStatus((current) => (current === "closed" ? current : "saving"));
      }

      clearTimeout(timerRef.current);
      timerRef.current = setTimeout(flush, SAVE_DELAY_MS);
    },
    [flush],
  );

  useEffect(() => {
    if (status !== "error" && status !== "signed-out") {
      return;
    }

    const timer = setInterval(flush, RETRY_DELAY_MS);
    return () => clearInterval(timer);
  }, [flush, status]);

  useEffect(() => {
    const warnIfUnsaved = (event: BeforeUnloadEvent) => {
      if (hasContent(pendingRef.current) || runningRef.current) {
        event.preventDefault();
      }
    };

    window.addEventListener("beforeunload", warnIfUnsaved);

    return () => {
      window.removeEventListener("beforeunload", warnIfUnsaved);
      // Leaving through a link: send whatever is still waiting.
      void flush();
    };
  }, [flush]);

  return { status, queueSave, flush };
}
