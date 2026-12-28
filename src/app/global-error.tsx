"use client";

import { useEffect } from "react";

/** Shown when the page frame itself fails, so it cannot use the app's styles. */
export default function GlobalError({
  error,
  retry,
}: {
  error: unknown;
  retry: () => void;
}) {
  useEffect(() => {
    console.error(error);
  }, [error]);

  return (
    <html lang="en" style={{ colorScheme: "light dark" }}>
      <body style={{ fontFamily: "system-ui, sans-serif", padding: "3rem 1.5rem" }}>
        <title>Something went wrong | System Design Arena</title>
        <h1>Something went wrong</h1>
        <p>This is a problem on our side. Work that was already saved is safe.</p>
        <button type="button" onClick={() => retry()}>
          Try again
        </button>
      </body>
    </html>
  );
}
