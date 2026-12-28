"use server";

import { refresh } from "next/cache";
import { redirect } from "next/navigation";

import type { Prisma } from "@/generated/prisma/client";
import { parseCanvasGraph } from "@/lib/canvas";
import { parseNotes, parseSelfReview } from "@/lib/interview";
import { getUser, requireUser } from "@/lib/current-user";
import { prisma } from "@/lib/prisma";

/** Autosaves within this window update one snapshot instead of adding more. */
const SNAPSHOT_WINDOW_MS = 5 * 60 * 1000;

export type SessionPatch = {
  graph?: unknown;
  notes?: unknown;
  activeSeconds?: number;
};

export type SaveResult =
  | { ok: true }
  | { ok: false; reason: "closed" | "signed-out" };

function toJson(value: object) {
  return value as Prisma.InputJsonObject;
}

function requireId(value: unknown): string {
  if (typeof value !== "string" || value.length === 0) {
    throw new Error("A practice session ID is required.");
  }

  return value;
}

export async function saveSession(
  sessionId: string,
  patch: SessionPatch,
): Promise<SaveResult> {
  const id = requireId(sessionId);
  const user = await getUser();

  // Report this instead of redirecting, so unsaved work stays on the page.
  if (!user) {
    return { ok: false, reason: "signed-out" };
  }

  const session = await prisma.practiceSession.findFirst({
    where: { id, userId: user.id },
    select: {
      status: true,
      snapshots: {
        orderBy: { createdAt: "desc" },
        take: 1,
        select: { id: true, createdAt: true },
      },
    },
  });

  // For example, the session was finished in another tab. Someone else's
  // session gets the same answer as one that does not exist.
  if (session?.status !== "IN_PROGRESS") {
    return { ok: false, reason: "closed" };
  }

  if (patch.graph !== undefined) {
    const graph = toJson(parseCanvasGraph(patch.graph));
    const latest = session.snapshots[0];

    if (
      latest &&
      Date.now() - latest.createdAt.getTime() < SNAPSHOT_WINDOW_MS
    ) {
      await prisma.canvasSnapshot.update({
        where: { id: latest.id },
        data: { graph },
      });
    } else {
      await prisma.canvasSnapshot.create({ data: { sessionId: id, graph } });
    }
  }

  if (patch.notes !== undefined) {
    await prisma.practiceSession.update({
      where: { id },
      data: { notes: toJson(parseNotes(patch.notes)) },
    });
  }

  if (
    typeof patch.activeSeconds === "number" &&
    Number.isFinite(patch.activeSeconds)
  ) {
    const activeSeconds = Math.min(
      Math.max(0, Math.floor(patch.activeSeconds)),
      7 * 24 * 3600,
    );

    // Never move backwards, so an older tab cannot erase time.
    await prisma.practiceSession.updateMany({
      where: { id, activeSeconds: { lt: activeSeconds } },
      data: { activeSeconds },
    });
  }

  return { ok: true };
}

export async function finishSession(sessionId: string) {
  const id = requireId(sessionId);
  const user = await requireUser(`/practice/${encodeURIComponent(id)}`);

  await prisma.practiceSession.updateMany({
    where: { id, userId: user.id, status: "IN_PROGRESS" },
    data: { status: "COMPLETED", endedAt: new Date() },
  });

  redirect(`/practice/${id}/review`);
}

export async function reopenSession(formData: FormData) {
  const id = requireId(formData.get("sessionId"));
  const user = await requireUser(`/practice/${encodeURIComponent(id)}/review`);

  await prisma.practiceSession.updateMany({
    where: { id, userId: user.id, status: "COMPLETED" },
    data: { status: "IN_PROGRESS", endedAt: null },
  });

  redirect(`/practice/${id}`);
}

/** Hides a session from history. The data stays in the database. */
export async function discardSession(formData: FormData) {
  const id = requireId(formData.get("sessionId"));
  const user = await requireUser("/history");

  await prisma.practiceSession.updateMany({
    where: { id, userId: user.id },
    data: { status: "ABANDONED", endedAt: new Date() },
  });

  refresh();
}

export async function saveSelfReview(
  sessionId: string,
  review: unknown,
): Promise<{ ok: boolean }> {
  const id = requireId(sessionId);
  const user = await getUser();

  if (!user) {
    return { ok: false };
  }

  const { count } = await prisma.practiceSession.updateMany({
    where: { id, userId: user.id },
    data: { selfReview: toJson(parseSelfReview(review)) },
  });

  return { ok: count === 1 };
}
