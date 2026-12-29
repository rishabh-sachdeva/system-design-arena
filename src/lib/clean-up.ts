import "server-only";

import { prisma } from "@/lib/prisma";
import { unfinishedAndIdle } from "@/lib/retention";

const DAY_MS = 24 * 3600 * 1000;

/**
 * Deletes what is no longer needed. A guest can only get back in with the
 * cookie in their browser, so once their sign-in expires their work is out of
 * reach and is deleted. Google accounts are kept, along with every session they
 * finished, but sessions left unfinished are deleted. See retention.ts.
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
  const unfinished = await prisma.practiceSession.deleteMany({
    where: unfinishedAndIdle(now),
  });
  const expired = { where: { expiresAt: { lt: now } } };
  const signIns = await prisma.authSession.deleteMany(expired);
  const attempts = await prisma.verification.deleteMany(expired);
  const limits = await prisma.usageLimit.deleteMany({
    where: { resetAt: { lt: BigInt(now.getTime()) } },
  });

  return {
    guests: guests.count,
    unfinished: unfinished.count,
    signIns: signIns.count,
    attempts: attempts.count,
    limits: limits.count,
  };
}
