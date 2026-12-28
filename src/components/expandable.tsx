import type { ReactNode } from "react";

import { mutedText } from "@/components/ui";

/** A row that opens to show more. Put it in a list with dividers. */
export function Expandable({
  title,
  note,
  children,
}: {
  title: string;
  /** Short text on the right, such as a time or a count. */
  note?: ReactNode;
  children: ReactNode;
}) {
  return (
    <details className="group">
      <summary className="flex cursor-pointer list-none items-center gap-3 py-3 [&::-webkit-details-marker]:hidden">
        <svg
          aria-hidden="true"
          viewBox="0 0 16 16"
          className="size-3.5 shrink-0 text-zinc-500 group-open:rotate-90"
        >
          <path
            d="m6 3 5 5-5 5"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.75"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
        <span className="font-medium">{title}</span>
        <span className={`ml-auto text-sm tabular-nums ${mutedText}`}>
          {note}
        </span>
      </summary>
      <div className="pb-3 pl-6.5">{children}</div>
    </details>
  );
}
