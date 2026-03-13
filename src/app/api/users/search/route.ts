import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { dbRepo } from "@/lib/db";

export async function GET(req: NextRequest) {
  const session = await getServerSession(authOptions);
  if (!session?.user?.id) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { searchParams } = new URL(req.url);
  const query = searchParams.get("q");

  if (!query) {
    return NextResponse.json([]);
  }

  try {
    const users = await dbRepo.users.search(query);
    // Remove sensitive info or tokens
    const safeUsers = users.map((u: any) => ({
      id: u.id,
      login: u.login,
      name: u.name,
      avatarUrl: u.avatarUrl,
      level: u.level,
      xp: u.xp
    }));
    return NextResponse.json(safeUsers);
  } catch (err: any) {
    return NextResponse.json({ error: "Search failed" }, { status: 500 });
  }
}
