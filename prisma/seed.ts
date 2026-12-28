import "dotenv/config";
import { PrismaPg } from "@prisma/adapter-pg";
import { Pool } from "pg";

import {
  PrismaClient,
  ProblemDifficulty,
  ProblemTopic,
} from "../src/generated/prisma/client.ts";

const databaseUrl = process.env.DATABASE_URL;

if (!databaseUrl) {
  throw new Error("DATABASE_URL is required to seed the problem library.");
}

const pool = new Pool({ connectionString: databaseUrl });
const prisma = new PrismaClient({
  adapter: new PrismaPg(pool),
});

const problems = [
  {
    slug: "design-url-shortener",
    title: "Design a URL Shortener",
    description:
      "Build a service that converts long URLs into short aliases and redirects users with low latency.",
    difficulty: ProblemDifficulty.EASY,
    topic: ProblemTopic.DATA_STORAGE,
    estimatedMinutes: 45,
    requirements: [
      "Generate a short, unique alias for a long URL.",
      "Redirect a short URL to its original destination.",
      "Support custom aliases when they are available.",
      "Expose basic analytics for redirect counts.",
    ],
    constraints: [
      "Support 100 million new URLs per month.",
      "Keep short URLs available for at least ten years.",
      "Aim for redirect latency below 100 milliseconds.",
      "Design for high read-to-write ratio.",
    ],
    hints: [
      "Start by choosing an identifier strategy and deciding whether aliases are generated or assigned.",
      "Consider a read-through cache and a database index for the alias lookup.",
      "Discuss collision handling, expiration, and how to prevent abusive URLs.",
    ],
  },
  {
    slug: "design-news-feed",
    title: "Design a News Feed",
    description:
      "Design a personalized feed that combines posts from followed users and ranks them for each viewer.",
    difficulty: ProblemDifficulty.MEDIUM,
    topic: ProblemTopic.SOCIAL,
    estimatedMinutes: 60,
    requirements: [
      "Publish posts from a user account.",
      "Follow and unfollow other users.",
      "Generate a personalized feed for each viewer.",
      "Support pagination and new-post notifications.",
    ],
    constraints: [
      "Serve 100 million daily active users.",
      "Deliver the first page of a feed in under 300 milliseconds.",
      "Handle celebrity accounts with millions of followers.",
      "Prefer eventual consistency for feed delivery.",
    ],
    hints: [
      "Compare fan-out-on-write with fan-out-on-read and identify the hybrid approach.",
      "Discuss how ranking, pagination, and feed cache invalidation interact.",
      "Plan for hot users and avoid synchronously updating every follower.",
    ],
  },
  {
    slug: "design-video-streaming",
    title: "Design a Video Streaming Platform",
    description:
      "Design an upload and playback platform that delivers video globally with adaptive quality.",
    difficulty: ProblemDifficulty.HARD,
    topic: ProblemTopic.MEDIA,
    estimatedMinutes: 75,
    requirements: [
      "Upload large video files.",
      "Transcode source video into multiple resolutions.",
      "Stream video to clients with adaptive bitrate.",
      "Track playback and basic viewing analytics.",
    ],
    constraints: [
      "Support 10 million concurrent viewers.",
      "Serve users across multiple geographic regions.",
      "Handle uploads that may take hours to complete.",
      "Keep rebuffering and startup latency low.",
    ],
    hints: [
      "Separate upload, processing, metadata, and delivery paths.",
      "Discuss object storage, a CDN, and adaptive bitrate manifests.",
      "Consider resumable uploads and idempotent processing jobs.",
    ],
  },
  {
    slug: "design-rate-limiter",
    title: "Design a Rate Limiter",
    description:
      "Build a distributed rate limiter that protects APIs while keeping decisions fast and consistent.",
    difficulty: ProblemDifficulty.MEDIUM,
    topic: ProblemTopic.INFRASTRUCTURE,
    estimatedMinutes: 45,
    requirements: [
      "Limit requests for an API key or user.",
      "Return clear retry information when a limit is reached.",
      "Support multiple limits for different endpoints.",
      "Make decisions across multiple application instances.",
    ],
    constraints: [
      "Process one million requests per second.",
      "Keep the decision latency below 10 milliseconds.",
      "Allow a small, documented rate-limit error margin.",
      "Remain available when a regional control plane is unavailable.",
    ],
    hints: [
      "Compare fixed-window, sliding-window, token-bucket, and leaky-bucket algorithms.",
      "Discuss local counters, Redis, and synchronization across regions.",
      "Define the behavior for clock skew and partial availability.",
    ],
  },
  {
    slug: "design-realtime-chat",
    title: "Design a Real-time Chat System",
    description:
      "Design a chat service with one-to-one and group conversations, delivery guarantees, and history.",
    difficulty: ProblemDifficulty.HARD,
    topic: ProblemTopic.REAL_TIME,
    estimatedMinutes: 75,
    requirements: [
      "Send and receive messages in real time.",
      "Support one-to-one and group conversations.",
      "Persist message history for later retrieval.",
      "Show delivery and read status.",
    ],
    constraints: [
      "Support 50 million daily active users.",
      "Deliver messages within one second for healthy connections.",
      "Preserve message order within a conversation.",
      "Handle intermittent network connections and duplicate delivery.",
    ],
    hints: [
      "Separate the real-time transport from durable message storage.",
      "Discuss sequence numbers, acknowledgements, and offline message queues.",
      "Consider partitioning conversations and fan-out for large groups.",
    ],
  },
] as const;

async function main() {
  for (const problem of problems) {
    await prisma.problem.upsert({
      where: { slug: problem.slug },
      update: {
        title: problem.title,
        description: problem.description,
        difficulty: problem.difficulty,
        topic: problem.topic,
        estimatedMinutes: problem.estimatedMinutes,
        requirements: {
          deleteMany: {},
          create: problem.requirements.map((text, sortOrder) => ({
            text,
            sortOrder,
          })),
        },
        constraints: {
          deleteMany: {},
          create: problem.constraints.map((text, sortOrder) => ({
            text,
            sortOrder,
          })),
        },
        hints: {
          deleteMany: {},
          create: problem.hints.map((text, sortOrder) => ({
            text,
            sortOrder,
          })),
        },
      },
      create: {
        slug: problem.slug,
        title: problem.title,
        description: problem.description,
        difficulty: problem.difficulty,
        topic: problem.topic,
        estimatedMinutes: problem.estimatedMinutes,
        requirements: {
          create: problem.requirements.map((text, sortOrder) => ({
            text,
            sortOrder,
          })),
        },
        constraints: {
          create: problem.constraints.map((text, sortOrder) => ({
            text,
            sortOrder,
          })),
        },
        hints: {
          create: problem.hints.map((text, sortOrder) => ({
            text,
            sortOrder,
          })),
        },
      },
    });
  }

  console.log(`Seeded ${problems.length} system design problems.`);
}

main()
  .catch((error) => {
    console.error("Problem seed failed.", error);
    process.exitCode = 1;
  })
  .finally(async () => {
    await prisma.$disconnect();
    await pool.end();
  });
