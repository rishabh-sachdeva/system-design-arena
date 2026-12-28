import "server-only";

import { prisma } from "@/lib/prisma";

const DAY_MS = 24 * 3600 * 1000;

/**
 * Deletes what nobody can reach any more. A guest can only get back in with
 * the cookie in their browser, so once their sign-in expires their work is out
 * of reach and is deleted too. People with a Google account are never touched.
 */
export async function cleanUp(now = new Date()) {
  const guests = await prisma.user.deleteMany({
    where: {
      isAnonymous: true,
      accounts: { none: {} },
      authSessions: { none: { expiresAt: { gt: now } } },
      createdAt: { lt: new Date(now.getTime() - DAY_MS) },
    },
  });
  const expired = { where: { expiresAt: { lt: now } } };
  const signIns = await prisma.authSession.deleteMany(expired);
  const attempts = await prisma.verification.deleteMany(expired);
  const limits = await prisma.usageLimit.deleteMany({
    where: { resetAt: { lt: BigInt(now.getTime()) } },
  });

  return {
    guests: guests.count,
    signIns: signIns.count,
    attempts: attempts.count,
    limits: limits.count,
  };
}
