import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { dbRepo } from "@/lib/db";

export async function GET() {
  const session = await getServerSession(authOptions);
  if (!session?.user?.id) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const squads = await dbRepo.squads.getAll();
    const userSquad = await dbRepo.squads.findByUserId(session.user.id);
    let members = [];
    if (userSquad) {
      members = await dbRepo.squads.findMembers(userSquad.id);
    }
    
    return NextResponse.json({
      squads,
      userSquad,
      members
    });
  } catch (err: any) {
    return NextResponse.json({ error: "Failed to fetch squads" }, { status: 500 });
  }
}

export async function POST(req: NextRequest) {
  const session = await getServerSession(authOptions);
  if (!session?.user?.id) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const { action, name, description, squadId } = await req.json();

    if (action === "create") {
      if (!name) return NextResponse.json({ error: "Name required" }, { status: 400 });
      const squad = await dbRepo.squads.create(name, description || "", session.user.id);
      return NextResponse.json(squad);
    }

    if (action === "join") {
      if (!squadId) return NextResponse.json({ error: "Squad ID required" }, { status: 400 });
      const squad = await dbRepo.squads.join(squadId, session.user.id);
      return NextResponse.json(squad);
    }

    if (action === "leave") {
      if (!squadId) return NextResponse.json({ error: "Squad ID required" }, { status: 400 });
      await dbRepo.squads.leave(squadId, session.user.id);
      return NextResponse.json({ success: true });
    }

    return NextResponse.json({ error: "Invalid action" }, { status: 400 });
  } catch (err: any) {
    return NextResponse.json({ error: err.message || "Failed to process squad action" }, { status: 500 });
  }
}
