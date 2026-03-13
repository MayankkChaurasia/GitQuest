import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { dbRepo } from "@/lib/db";

export async function GET() {
  const session = await getServerSession(authOptions);
  if (!session?.user?.id) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const user = await dbRepo.users.findById(session.user.id);
  if (!user) {
    return NextResponse.json({ error: "User not found" }, { status: 404 });
  }

  const dailyAggregates = await dbRepo.dailyAggregates.findByUserId(user.id);
  
  // Return everything needed for the dashboard
  return NextResponse.json({
    user,
    dailyAggregates,
  });
}
