import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { dbRepo } from "@/lib/db";
import { startOfWeek, format } from "date-fns";

function getPeriodKey(type: string): string {
  const now = new Date();
  if (type === "DAILY") return format(now, "yyyy-MM-dd");
  if (type === "WEEKLY") {
    const weekStart = startOfWeek(now, { weekStartsOn: 1 });
    return `${format(weekStart, "yyyy")}-W${format(weekStart, "ww")}`;
  }
  return "lifetime";
}

export async function GET() {
  const session = await getServerSession(authOptions);
  if (!session?.user?.id) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const templates = await dbRepo.questTemplates.getAllActive();

  const questsWithProgress = await Promise.all(
    templates.map(async (template: any) => {
      const periodKey = getPeriodKey(template.type);
      const progress = await dbRepo.questProgress.findUnique(session.user!.id, template.id, periodKey);
      return { 
        ...template, 
        periodKey, 
        progress: progress?.progress || 0, 
        completed: progress?.completed || false 
      };
    })
  );

  return NextResponse.json(questsWithProgress);
}
