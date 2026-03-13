import { NextRequest, NextResponse } from "next/server";
import { getDb } from "@/lib/db";

// Called by Vercel Cron or external scheduler
export async function GET(req: NextRequest) {
  const auth = req.headers.get("authorization");
  if (auth !== `Bearer ${process.env.CRON_SECRET}`) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const db = await getDb();
  const oneHourAgo = new Date(Date.now() - 60 * 60 * 1000).toISOString();

  // Find users not synced in last hour
  const stale = db.data.users
    .filter((u: any) => u.githubToken && (!u.lastSyncedAt || u.lastSyncedAt < oneHourAgo))
    .slice(0, 10); // process in batches

  const results = await Promise.allSettled(
    stale.map((u: any) =>
      fetch(`${process.env.NEXTAUTH_URL}/api/sync`, {
        method: "POST",
        headers: { "x-user-id": u.id },
      })
    )
  );

  return NextResponse.json({ synced: stale.length, results: results.map(r => r.status) });
}
