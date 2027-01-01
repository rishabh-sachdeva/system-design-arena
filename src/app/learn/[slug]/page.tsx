import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";

import { ListLoading } from "@/components/list-loading";
import { SiteHeader } from "@/components/site-header";
import { TopicDiagram } from "@/components/topic-diagram";
import { mutedText, pageShell } from "@/components/ui";
import {
  getTopic,
  practiceTitles,
  readingMinutes,
  topics,
} from "@/lib/learn/topics";

type TopicPageProps = { params: Promise<{ slug: string }> };

const textLink =
  "font-medium text-blue-700 hover:underline dark:text-blue-400";

export function generateStaticParams() {
  return topics.map(({ slug }) => ({ slug }));
}

export async function generateMetadata({
  params,
}: TopicPageProps): Promise<Metadata> {
  const topic = getTopic((await params).slug);
  return topic ? { title: topic.title, description: topic.summary } : {};
}

async function TopicDetail({ params }: TopicPageProps) {
  const topic = getTopic((await params).slug);

  if (!topic) {
    notFound();
  }

  const next = topics[topics.indexOf(topic) + 1];

  return (
    <>
      <h1 className="mt-5 text-3xl font-semibold tracking-tight sm:text-4xl">
        {topic.title}
      </h1>
      <p className={`mt-2 text-sm ${mutedText}`}>
        {readingMinutes(topic)} min read
      </p>
      <p className="mt-4 max-w-2xl text-lg leading-8">{topic.summary}</p>

      {topic.sections.map((section, index) => (
        <section
          key={section.title}
          className="mt-10 grid items-center gap-6 border-t border-zinc-200 pt-10 dark:border-zinc-800 lg:grid-cols-2 lg:gap-12"
        >
          <div>
            <h2 className="text-xl font-semibold">{section.title}</h2>
            <ul className="mt-3 grid list-disc gap-2 pl-4 leading-7 marker:text-zinc-400">
              {section.points.map((point) => (
                <li key={point}>{point}</li>
              ))}
            </ul>
          </div>
          <TopicDiagram section={section} id={`arrow-${index}`} />
        </section>
      ))}

      <div className="mt-10 grid gap-10 border-t border-zinc-200 pt-10 dark:border-zinc-800 lg:grid-cols-2 lg:gap-12">
        <section>
          <h2 className="text-xl font-semibold">In an interview</h2>
          <ul className="mt-3 grid list-disc gap-2 pl-4 leading-7 marker:text-zinc-400">
            {topic.interview.map((point) => (
              <li key={point}>{point}</li>
            ))}
          </ul>
        </section>
        <div className="grid content-start gap-8">
          <section>
            <h2 className="text-xl font-semibold">Study next</h2>
            <ul className="mt-3 grid gap-2 leading-7">
              {topic.study.map(({ title, source, url }) => (
                <li key={url}>
                  <a
                    href={url}
                    target="_blank"
                    rel="noreferrer"
                    className={textLink}
                  >
                    {title}
                  </a>{" "}
                  <span className={`text-sm ${mutedText}`}>{source}</span>
                </li>
              ))}
            </ul>
          </section>
          <section>
            <h2 className="text-xl font-semibold">Practice it</h2>
            <ul className="mt-3 flex flex-wrap gap-x-5 gap-y-2">
              {topic.practice.map((slug) => (
                <li key={slug}>
                  <Link href={`/problems/${slug}`} className={textLink}>
                    {practiceTitles[slug]}
                  </Link>
                </li>
              ))}
            </ul>
          </section>
        </div>
      </div>

      {next && (
        <p className="mt-12 border-t border-zinc-200 pt-6 dark:border-zinc-800">
          <span className={mutedText}>Next: </span>
          <Link href={`/learn/${next.slug}`} className={textLink}>
            {next.title}
          </Link>
        </p>
      )}
    </>
  );
}

export default function TopicPage({ params }: TopicPageProps) {
  return (
    <>
      <SiteHeader />
      <main className={pageShell}>
        <Link href="/learn" className={`text-sm ${textLink}`}>
          All topics
        </Link>
        <Suspense fallback={<ListLoading />}>
          <TopicDetail params={params} />
        </Suspense>
      </main>
    </>
  );
}
