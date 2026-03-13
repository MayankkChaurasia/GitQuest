import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { dbRepo } from "@/lib/db";

export async function GET() {
  const session = await getServerSession(authOptions);
  if (!session?.user?.id) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const [allBadges, earnedBadges] = await Promise.all([
      dbRepo.badges.getAll(),
      dbRepo.badges.findEarnedByUser(session.user.id)
    ]);

    const badgesWithStatus = allBadges.map((b: any) => ({
      ...b,
      earned: earnedBadges.some((eb: any) => eb.badgeId === b.id),
      earnedAt: earnedBadges.find((eb: any) => eb.badgeId === b.id)?.earnedAt || null
    }));

    return NextResponse.json(badgesWithStatus);
  } catch (err: any) {
    return NextResponse.json({ error: "Failed to fetch badges" }, { status: 500 });
  }
}
