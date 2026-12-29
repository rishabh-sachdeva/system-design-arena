import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";

import { removeSolution } from "@/app/solutions/actions";
import { ArchitectureCanvas } from "@/components/architecture-canvas";
import { Expandable } from "@/components/expandable";
import { ListLoading } from "@/components/list-loading";
import { SiteHeader } from "@/components/site-header";
import { StageNotes } from "@/components/stage-notes";
import { mutedText, pageShell } from "@/components/ui";
import { VoteButtons } from "@/components/vote-buttons";
import { getUser } from "@/lib/current-user";
import { shortTitle } from "@/lib/problem-options";
import { getProblemBySlug } from "@/lib/problems";
import {
  countSolutions,
  getSolutions,
  SOLUTIONS_PER_PAGE,
} from "@/lib/solutions";

export const metadata: Metadata = { title: "Solutions" };

type SolutionsPageProps = {
  params: Promise<{ slug: string }>;
  searchParams: Promise<{ page?: string | string[] }>;
};

const link =
  "text-sm font-medium text-blue-700 hover:underline dark:text-blue-400";

const dateFormat = new Intl.DateTimeFormat("en-US", {
  month: "short",
  day: "numeric",
  year: "numeric",
});

async function Solutions({ params, searchParams }: SolutionsPageProps) {
  const [{ slug }, { page: rawPage }] = await Promise.all([
    params,
    searchParams,
  ]);
  const problem = await getProblemBySlug(slug);

  if (!problem) {
    notFound();
  }

  const user = await getUser();
  const total = await countSolutions(problem.id);
  const pageCount = Math.max(1, Math.ceil(total / SOLUTIONS_PER_PAGE));
  const page = Math.min(
    Math.max(1, Math.floor(Number(rawPage)) || 1),
    pageCount,
  );
  const solutions = await getSolutions(problem.id, user?.id ?? null, page);
  const path = `/problems/${problem.slug}/solutions`;
  const signInPath =
    user && !user.isGuest
      ? null
      : `/sign-in?${new URLSearchParams({ next: path })}`;

  return (
    <>
      <Link href={`/problems/${problem.slug}`} className={link}>
        {shortTitle(problem.title)}
      </Link>
      <h1 className="mt-5 text-3xl font-semibold tracking-tight">Solutions</h1>
      {solutions.length === 0 ? (
        <p className={`mt-4 ${mutedText}`}>
          Nothing posted yet. Finish this problem to post the first one.
        </p>
      ) : (
        <ul className="mt-8 grid max-w-3xl gap-12">
          {solutions.map((solution) => {
            const written = Object.values(solution.notes).filter((note) =>
              note.trim(),
            ).length;

            return (
              <li key={solution.id}>
                <article aria-label={`Solution by ${solution.authorName}`}>
                  <p className="flex flex-wrap items-baseline gap-x-3">
                    <span className="font-medium break-words">
                      {solution.authorName}
                      {solution.isOwn && " (you)"}
                    </span>
                    <span className={`text-sm ${mutedText}`}>
                      {dateFormat.format(solution.createdAt)}
                    </span>
                  </p>
                  {solution.graph.nodes.length > 0 && (
                    <div className="mt-3 h-80 overflow-hidden rounded-xl border border-zinc-200 dark:border-zinc-800">
                      <ArchitectureCanvas
                        readOnly
                        initialGraph={solution.graph}
                      />
                    </div>
                  )}
                  {written > 0 && (
                    <div className="mt-1">
                      <Expandable title="Notes" note={written}>
                        <StageNotes notes={solution.notes} />
                      </Expandable>
                    </div>
                  )}
                  <div className="mt-2 flex flex-wrap items-center justify-between gap-3">
                    <VoteButtons
                      solutionId={solution.id}
                      authorName={solution.authorName}
                      initialVotes={solution.votes}
                      isOwn={solution.isOwn}
                      signInPath={signInPath}
                    />
                    {solution.isOwn && (
                      <form action={removeSolution}>
                        <input
                          type="hidden"
                          name="solutionId"
                          value={solution.id}
                        />
                        <button
                          type="submit"
                          className={`text-sm hover:text-red-700 dark:hover:text-red-400 ${mutedText}`}
                        >
                          Take down
                        </button>
                      </form>
                    )}
                  </div>
                </article>
              </li>
            );
          })}
        </ul>
      )}
      {pageCount > 1 && (
        <nav aria-label="Pages" className="mt-12 flex items-center gap-5">
          {page > 1 && (
            <Link href={`${path}?page=${page - 1}`} className={link}>
              Newer
            </Link>
          )}
          <span className={`text-sm ${mutedText}`}>
            Page {page} of {pageCount}
          </span>
          {page < pageCount && (
            <Link href={`${path}?page=${page + 1}`} className={link}>
              Older
            </Link>
          )}
        </nav>
      )}
    </>
  );
}

export default function SolutionsPage(props: SolutionsPageProps) {
  return (
    <>
      <SiteHeader />
      <main className={pageShell}>
        <Suspense fallback={<ListLoading />}>
          <Solutions {...props} />
        </Suspense>
      </main>
    </>
  );
}
