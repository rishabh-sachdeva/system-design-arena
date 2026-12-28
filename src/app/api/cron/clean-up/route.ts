import { createHash, timingSafeEqual } from "node:crypto";

import { cleanUp } from "@/lib/clean-up";

const digest = (value: string) => createHash("sha256").update(value).digest();

/** Vercel calls this once a day and sends CRON_SECRET. See vercel.json. */
export async function GET(request: Request) {
  const given = request.headers.get("authorization") ?? "";
  const secret = process.env.CRON_SECRET;

  if (!secret || !timingSafeEqual(digest(given), digest(`Bearer ${secret}`))) {
    return Response.json({ error: "Not allowed" }, { status: 401 });
  }

  const deleted = await cleanUp();
  console.log("Clean-up finished", deleted);

  return Response.json({ deleted });
}
