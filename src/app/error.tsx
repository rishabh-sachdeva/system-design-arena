"use client";

import { useEffect } from "react";

import {
  mutedText,
  pageShell,
  primaryButton,
  secondaryButton,
} from "@/components/ui";

export default function ErrorPage({
  error,
  retry,
}: {
  error: unknown;
  retry: () => void;
}) {
  useEffect(() => {
    console.error(error);
  }, [error]);

  const digest =
    error instanceof Error && "digest" in error ? String(error.digest) : null;

  return (
    <main className={pageShell}>
      <h1 className="text-3xl font-semibold tracking-tight">
        Something went wrong
      </h1>
      <p className={`mt-4 max-w-xl leading-7 ${mutedText}`}>
        This is a problem on our side. Work that was already saved is safe.
      </p>
      <div className="mt-6 flex flex-wrap gap-3">
        <button type="button" onClick={() => retry()} className={primaryButton}>
          Try again
        </button>
        {/* A full page load, in case the problem is in the loaded page. */}
        {/* eslint-disable-next-line @next/next/no-html-link-for-pages */}
        <a href="/" className={secondaryButton}>
          Go to the home page
        </a>
      </div>
      {digest && (
        <p className={`mt-6 text-sm ${mutedText}`}>Error code: {digest}</p>
      )}
    </main>
  );
}
