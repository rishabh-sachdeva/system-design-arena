import "server-only";

import { createHmac } from "node:crypto";

import { getIP } from "better-auth/api";

import { prisma } from "@/lib/prisma";

const HOUR = 3600;
const DAY = 24 * HOUR;

/** Counts one use of `key` and says whether it is within `max` per window. */
export async function consume(key: string, max: number, windowSeconds: number) {
  const now = Date.now();
  const resetAt = BigInt(now + windowSeconds * 1000);
  const hash = createHmac("sha256", process.env.BETTER_AUTH_SECRET ?? "")
    .update(key)
    .digest("hex");

  // One statement, so simultaneous requests cannot slip past the limit.
  const [row] = await prisma.$queryRaw<{ count: number; resetAt: bigint }[]>`
    INSERT INTO "usage_limits" AS used ("key", "count", "resetAt")
    VALUES (${hash}, 1, ${resetAt})
    ON CONFLICT ("key") DO UPDATE SET
      "count" = CASE WHEN used."resetAt" <= ${BigInt(now)}
        THEN 1 ELSE LEAST(used."count" + 1, 1000000) END,
      "resetAt" = CASE WHEN used."resetAt" <= ${BigInt(now)}
        THEN EXCLUDED."resetAt" ELSE used."resetAt" END
    RETURNING "count", "resetAt"`;
  const allowed = row.count <= max;

  return {
    allowed,
    retryAfter: allowed
      ? null
      : Math.max(1, Math.ceil((Number(row.resetAt) - now) / 1000)),
  };
}

/** Requests without a usable address share one allowance. */
function network(headers: Headers | undefined) {
  return (headers && getIP(headers, {})) ?? "unknown";
}

/** Each network gets a few guests, and the whole app has a daily ceiling. */
export async function allowGuest(headers: Headers | undefined) {
  const { allowed } = await consume(`guest:${network(headers)}`, 10, HOUR);

  return allowed && (await consume("guests", 1000, DAY)).allowed;
}

export async function allowGoogleAttempt(headers: Headers) {
  return (await consume(`google:${network(headers)}`, 30, 10 * 60)).allowed;
}

export async function allowNewSession(user: { id: string; isGuest: boolean }) {
  return (await consume(`start:${user.id}`, user.isGuest ? 10 : 50, DAY))
    .allowed;
}
