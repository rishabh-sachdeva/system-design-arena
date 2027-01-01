import { storageTopics } from "./storage.ts";
import { trafficTopics } from "./traffic.ts";
import type { Topic } from "./types.ts";

export const topicGroups = ["Handling traffic", "Storing data"] as const;

/** In reading order. */
export const topics: Topic[] = [...trafficTopics, ...storageTopics];

export const practiceTitles: Record<string, string> = {
  "design-url-shortener": "URL Shortener",
  "design-news-feed": "News Feed",
  "design-video-streaming": "Video Streaming Platform",
  "design-rate-limiter": "Rate Limiter",
  "design-realtime-chat": "Real-time Chat System",
  "design-search-autocomplete": "Search Autocomplete",
  "design-ticket-booking": "Ticket Booking System",
  "design-web-crawler": "Web Crawler",
  "design-file-sync": "File Sync Service",
  "design-ride-sharing": "Ride-sharing Service",
};

export function getTopic(slug: string) {
  return topics.find((topic) => topic.slug === slug);
}

const WORDS_PER_MINUTE = 180;
const MINUTES_PER_DIAGRAM = 0.5;

/** Counts the text, plus half a minute to study each diagram. */
export function readingMinutes(topic: Topic) {
  const text = [
    topic.summary,
    ...topic.interview,
    ...topic.sections.flatMap(({ title, points }) => [title, ...points]),
  ].join(" ");

  return Math.ceil(
    text.split(/\s+/).length / WORDS_PER_MINUTE +
      topic.sections.length * MINUTES_PER_DIAGRAM,
  );
}
