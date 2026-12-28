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
  {
    slug: "design-search-autocomplete",
    title: "Design Search Autocomplete",
    description:
      "Suggest the most relevant completions while a user types, fast enough to feel instant.",
    difficulty: ProblemDifficulty.MEDIUM,
    topic: ProblemTopic.SEARCH,
    estimatedMinutes: 45,
    requirements: [
      "Return the top ten suggestions for a typed prefix.",
      "Rank suggestions by popularity and freshness.",
      "Update suggestions as search trends change.",
      "Filter out blocked or unsafe suggestions.",
    ],
    constraints: [
      "Serve 100,000 suggestion requests per second at peak.",
      "Return suggestions in under 100 milliseconds.",
      "Reflect new trends within one hour.",
      "Support a vocabulary of one billion distinct queries.",
    ],
    hints: [
      "Compare a trie with precomputed top results against prefix lookups in a search index.",
      "Separate the offline pipeline that counts queries from the online serving path.",
      "Discuss sharding by prefix, hot prefixes, and caching in the browser and at the edge.",
    ],
  },
  {
    slug: "design-ticket-booking",
    title: "Design a Ticket Booking System",
    description:
      "Sell seats for popular events without ever selling the same seat twice.",
    difficulty: ProblemDifficulty.MEDIUM,
    topic: ProblemTopic.GENERAL,
    estimatedMinutes: 60,
    requirements: [
      "Browse events and see which seats are available.",
      "Hold selected seats for a few minutes during checkout.",
      "Confirm a booking once payment succeeds.",
      "Release seats when a hold expires or payment fails.",
    ],
    constraints: [
      "Never sell the same seat twice.",
      "Handle one million users arriving when a popular sale opens.",
      "Keep browsing available while a sale is under heavy load.",
      "Tolerate slow or duplicated payment provider callbacks.",
    ],
    hints: [
      "Compare database row locks, optimistic concurrency, and expiring holds in a cache.",
      "Consider a virtual waiting room to smooth the opening spike.",
      "Make payment confirmation idempotent and plan for a hold expiring during payment.",
    ],
  },
  {
    slug: "design-web-crawler",
    title: "Design a Web Crawler",
    description:
      "Crawl the public web continuously to feed a search index, while staying polite to each site.",
    difficulty: ProblemDifficulty.MEDIUM,
    topic: ProblemTopic.INFRASTRUCTURE,
    estimatedMinutes: 60,
    requirements: [
      "Discover new pages from a set of seed URLs.",
      "Fetch pages and store their content.",
      "Avoid fetching the same content twice.",
      "Revisit pages based on how often they change.",
    ],
    constraints: [
      "Crawl one billion pages per month.",
      "Respect robots.txt and per-site rate limits.",
      "Survive malformed pages, redirect loops, and crawler traps.",
      "Resume after worker failures without losing progress.",
    ],
    hints: [
      "Design the URL frontier first: it has to balance priority with politeness.",
      "Compare exact URL sets, Bloom filters, and content fingerprints for deduplication.",
      "Discuss partitioning by host, DNS caching, and checkpointing.",
    ],
  },
  {
    slug: "design-file-sync",
    title: "Design a File Sync Service",
    description:
      "Store files in the cloud and keep them in sync across every device a user owns.",
    difficulty: ProblemDifficulty.HARD,
    topic: ProblemTopic.DATA_STORAGE,
    estimatedMinutes: 75,
    requirements: [
      "Upload, download, and delete files from any device.",
      "Sync changes automatically to a user's other devices.",
      "Share files and folders with other users.",
      "Keep previous versions of a file.",
    ],
    constraints: [
      "Support 50 million users with 10 gigabytes each on average.",
      "Support individual files up to 50 gigabytes.",
      "Never lose an acknowledged upload.",
      "Minimize bandwidth when a small part of a large file changes.",
    ],
    hints: [
      "Split files into chunks and separate chunk storage from file metadata.",
      "Discuss how devices learn about changes: polling, long polling, or a persistent connection.",
      "Decide how to resolve two devices editing the same file while offline.",
    ],
  },
  {
    slug: "design-ride-sharing",
    title: "Design a Ride-sharing Service",
    description:
      "Match riders with nearby drivers in real time and track every trip from request to drop-off.",
    difficulty: ProblemDifficulty.HARD,
    topic: ProblemTopic.REAL_TIME,
    estimatedMinutes: 75,
    requirements: [
      "Track the live location of available drivers.",
      "Match a ride request to a nearby driver.",
      "Show the driver's location to the rider during the trip.",
      "Record completed trips and calculate fares.",
    ],
    constraints: [
      "Support one million active drivers sending a location every four seconds.",
      "Offer a match within ten seconds in most cities.",
      "Never assign one driver to two riders at once.",
      "Keep active trips working during a regional failure.",
    ],
    hints: [
      "Compare geohashes, quadtrees, and hexagonal grids for finding nearby drivers.",
      "Treat live location and trip records as separate data with different durability needs.",
      "Model the trip as a state machine and discuss how assignment stays exclusive.",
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
