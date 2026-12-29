import { interviewStages, type InterviewNotes } from "@/lib/interview";

/** The stages someone wrote about, with their text. */
export function StageNotes({ notes }: { notes: InterviewNotes }) {
  return (
    <dl className="grid gap-6">
      {interviewStages
        .filter(({ id }) => notes[id].trim())
        .map(({ id, title }) => (
          <div key={id} className="sm:grid sm:grid-cols-[11rem_1fr]">
            <dt className="font-medium">{title}</dt>
            <dd className="mt-1 max-w-prose whitespace-pre-wrap break-words leading-7 sm:mt-0">
              {notes[id]}
            </dd>
          </div>
        ))}
    </dl>
  );
}
