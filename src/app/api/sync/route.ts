import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { dbRepo } from "@/lib/db";
import { fetchContributions, fetchReleases } from "@/lib/github";
import { calculateDayXP, calculateStreak, computeLevel } from "@/lib/gamification";
import { subDays, startOfWeek, format } from "date-fns";

export async function POST(req: NextRequest) {
  const session = await getServerSession(authOptions);
  if (!session?.user?.id) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const user = await dbRepo.users.findById(session.user.id);
  if (!user?.githubToken) {
    return NextResponse.json({ error: "No GitHub token" }, { status: 400 });
  }

  // Rate limit: max 1 sync per 5 minutes
  if (user.lastSyncedAt) {
    const diffMs = Date.now() - new Date(user.lastSyncedAt).getTime();
    if (diffMs < 5 * 60 * 1000) {
      return NextResponse.json({
        error: "Rate limited",
        retryAfter: Math.ceil((5 * 60 * 1000 - diffMs) / 1000),
      }, { status: 429 });
    }
  }

  try {
    const from = subDays(new Date(), 365);
    const to = new Date();

    // Fetch GitHub data
    const [contributions, releases] = await Promise.all([
      fetchContributions(user.login, user.githubToken, from, to),
      fetchReleases(user.login, user.githubToken, from),
    ]);

    // Merge releases into contributions
    for (const rel of releases) {
      const day = contributions.find(c => c.date === rel.date);
      if (day) day.releases += rel.count;
      else contributions.push({ date: rel.date, commits: 0, prsOpened: 0, prsMerged: 0, issuesClosed: 0, releases: rel.count, reviews: 0, docCommits: 0, testCommits: 0 });
    }

    // Get current streak to compute bonus
    const allAggregates = await dbRepo.dailyAggregates.findByUserId(user.id);
    const currentStreak = calculateStreak(allAggregates.map((d: any) => new Date(d.date)));

    let totalXpGained = 0;

    // Upsert daily aggregates
    for (const day of contributions) {
      const xpEarned = calculateDayXP(day, currentStreak);
      
      const existing = allAggregates.find((d: any) => d.date === day.date);

      await dbRepo.dailyAggregates.upsert(user.id, day.date, {
        ...day,
        xpEarned,
      });

      if (!existing) totalXpGained += xpEarned;
    }

    // Recalculate total XP and level
    const updatedAggregates = await dbRepo.dailyAggregates.findByUserId(user.id);
    const totalXP = updatedAggregates.reduce((sum: number, d: any) => sum + d.xpEarned, 0);
    const newLevel = computeLevel(totalXP);
    const newStreak = calculateStreak(updatedAggregates.filter((d: any) => d.xpEarned > 0).map((d: any) => new Date(d.date)));

    await dbRepo.users.update(user.id, { 
      xp: totalXP, 
      level: newLevel, 
      streak: newStreak, 
      lastSyncedAt: new Date().toISOString() 
    });

    // --- Quest Progress Logic ---
    const activeTemplates = await dbRepo.questTemplates.getAllActive();
    const todayStr = format(new Date(), "yyyy-MM-dd");
    
    // Get weekly period key (e.g., 2026-W11)
    const weekStart = startOfWeek(new Date(), { weekStartsOn: 1 });
    const weekKey = `${format(weekStart, "yyyy")}-W${format(weekStart, "ww")}`;

    const newlyCompletedQuests: string[] = [];
    const newlyEarnedBadges: string[] = [];

    // --- Badge Awarding Engine ---
    const allBadges = await dbRepo.badges.getAll();
    const earnedBadges = await dbRepo.badges.findEarnedByUser(user.id);
    
    // Calculate aggregate totals for badge conditions
    const totals = updatedAggregates.reduce((acc: any, curr: any) => ({
      totalCommits: (acc.totalCommits || 0) + curr.commits,
      totalPrsMerged: (acc.totalPrsMerged || 0) + curr.prsMerged,
      totalReleases: (acc.totalReleases || 0) + curr.releases,
      totalIssuesClosed: (acc.totalIssuesClosed || 0) + curr.issuesClosed,
      totalDocCommits: (acc.totalDocCommits || 0) + curr.docCommits,
      totalTestCommits: (acc.totalTestCommits || 0) + curr.testCommits,
    }), { 
      streak: newStreak, 
      level: newLevel,
      // uniquePublicRepos: user.publicRepos // Simple heuristic
    });

    for (const badge of allBadges) {
      if (earnedBadges.some((eb: any) => eb.badgeId === badge.id)) continue;

      const { field, op, value } = badge.condition;
      const currentVal = totals[field] || 0;
      let isMetricsMet = false;

      if (op === "gte") isMetricsMet = currentVal >= value;
      else if (op === "eq") isMetricsMet = currentVal === value;

      if (isMetricsMet) {
        await dbRepo.badges.award(user.id, badge.id);
        newlyEarnedBadges.push(badge.name);
      }
    }

    for (const template of activeTemplates) {
      let periodKey = "lifetime";
      let relevantData: any = null;

      if (template.type === "DAILY") {
        periodKey = todayStr;
        relevantData = contributions.find(c => c.date === todayStr);
      } else if (template.type === "WEEKLY") {
        periodKey = weekKey;
        // Basic sum for simplicity
        relevantData = contributions.reduce((acc: any, curr) => ({
          commits: (acc.commits || 0) + curr.commits,
          prsOpened: (acc.prsOpened || 0) + curr.prsOpened,
          prsMerged: (acc.prsMerged || 0) + curr.prsMerged,
          issuesClosed: (acc.issuesClosed || 0) + curr.issuesClosed,
          releases: (acc.releases || 0) + curr.releases,
        }), {} as any);
      }

      if (relevantData) {
        const { field, op, value } = template.condition;
        const currentVal = relevantData[field] || 0;
        const isCurrentlyCompleted = op === "gte" ? currentVal >= value : currentVal === value;

        const previousProgress = await dbRepo.questProgress.findUnique(user.id, template.id, periodKey);
        const wasPreviouslyCompleted = previousProgress?.completed || false;

        if (isCurrentlyCompleted && !wasPreviouslyCompleted) {
          newlyCompletedQuests.push(template.title);
        }

        await dbRepo.questProgress.upsert(user.id, template.id, periodKey, {
          progress: currentVal,
          target: value,
          completed: isCurrentlyCompleted,
          completedAt: isCurrentlyCompleted ? (wasPreviouslyCompleted ? previousProgress?.completedAt : new Date().toISOString()) : null,
        });
      }
    }

    return NextResponse.json({ 
      success: true, 
      xpGained: totalXpGained, 
      totalXP, 
      level: newLevel, 
      streak: newStreak,
      newlyCompletedQuests,
      newlyEarnedBadges
    });
  } catch (err: any) {
    console.error("Sync error:", err);
    return NextResponse.json({ error: "Sync failed", detail: err.message }, { status: 500 });
  }
}
