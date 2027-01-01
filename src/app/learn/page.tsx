import type { Metadata } from "next";
import Link from "next/link";

import { SiteHeader } from "@/components/site-header";
import { mutedText, pageShell } from "@/components/ui";
import { readingMinutes, topicGroups, topics } from "@/lib/learn/topics";

export const metadata: Metadata = {
  title: "Learn",
  description: "Short, visual introductions to system design fundamentals.",
};

export default function LearnPage() {
  return (
    <>
      <SiteHeader />
      <main className={pageShell}>
        <h1 className="text-3xl font-semibold tracking-tight">
          Learn the basics
        </h1>
        <p className={`mt-3 ${mutedText}`}>
          Short, visual introductions, with links to go deeper.
        </p>
        {topicGroups.map((group) => (
          <section key={group} className="mt-10">
            <h2 className="text-lg font-semibold">{group}</h2>
            <ul className="mt-3 divide-y divide-zinc-200 border-y border-zinc-200 dark:divide-zinc-800 dark:border-zinc-800">
              {topics
                .filter((topic) => topic.group === group)
                .map((topic) => (
                  <li key={topic.slug}>
                    <Link
                      href={`/learn/${topic.slug}`}
                      className="group flex items-baseline gap-4 py-3.5"
                    >
                      <span className="mr-auto">
                        <span className="font-medium group-hover:text-blue-700 dark:group-hover:text-blue-400">
                          {topic.title}
                        </span>
                        <span className={`mt-0.5 block text-sm ${mutedText}`}>
                          {topic.summary}
                        </span>
                      </span>
                      <span
                        className={`shrink-0 text-sm tabular-nums ${mutedText}`}
                      >
                        {readingMinutes(topic)} min
                      </span>
                    </Link>
                  </li>
                ))}
            </ul>
          </section>
        ))}
      </main>
    </>
  );
}
