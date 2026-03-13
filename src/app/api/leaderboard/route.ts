import { NextResponse } from "next/server";
import { getDb } from "@/lib/db";
import { getLevelInfo } from "@/lib/config";

export async function GET() {
  const db = await getDb();
  
  const users = [...db.data.users]
    .sort((a, b) => b.xp - a.xp)
    .slice(0, 50);

  const board = users.map((u, i) => ({
    rank: i + 1,
    id: u.id,
    login: u.login,
    name: u.name,
    avatarUrl: u.avatarUrl,
    xp: u.xp,
    level: u.level,
    streak: u.streak,
    levelInfo: getLevelInfo(u.xp).current,
  }));

  return NextResponse.json(board);
}
