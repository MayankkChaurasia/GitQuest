// src/app/dashboard/quests/page.tsx
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { QuestsClient } from "@/components/quests-client";

export default async function QuestsPage() {
  const session = await auth();
  const userId = (session!.user as any).id;

  const today = new Date(); today.setHours(0,0,0,0);
  const weekStart = new Date(today); weekStart.setDate(today.getDate() - today.getDay());

  const templates = await prisma.questTemplate.findMany({ where: { isActive: true } });
  const progress = await prisma.questProgress.findMany({
    where: { userId, periodStart: { gte: weekStart } },
  });

  const progressMap = new Map(progress.map(p => [p.questId, p]));
  const quests = templates.map(t => {
    const p = progressMap.get(t.id);
    const cond = t.condition as { type: string; value: number };
    return {
      id: t.id, slug: t.slug, title: t.title, description: t.description,
      icon: t.icon, type: t.type, xpReward: t.xpReward,
      total: cond.value, progress: p?.progress ?? 0,
      completed: p?.completed ?? false,
    };
  });

  return <QuestsClient quests={quests} />;
}
