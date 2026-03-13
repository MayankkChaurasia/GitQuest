// src/lib/xp-engine.ts
import { CONFIG, getLevelInfo } from "./config";
import type { DailyActivity } from "./github";

// ─── Calculate XP for a single day of activity ───────────
export function calculateDayXP(
  activity: DailyActivity,
  streakDays: number
): number {
  const cfg = CONFIG.xp;
  let xp = 0;

  // Commits with diminishing returns
  const effectiveCommits = Math.min(activity.commits, cfg.diminishing_after_commits);
  const overflowCommits  = Math.max(0, activity.commits - cfg.diminishing_after_commits);
  xp += effectiveCommits  * cfg.commit;
  xp += overflowCommits   * cfg.commit * 0.5; // 50% for excess commits

  xp += activity.prsOpened    * cfg.pr_opened;
  xp += activity.prsMerged    * cfg.pr_merged;
  xp += activity.issuesClosed * cfg.issue_closed;
  xp += activity.releases     * cfg.release;
  xp += activity.reviews      * cfg.review;
  xp += activity.docCommits   * cfg.docs_update;
  xp += activity.testCommits  * cfg.test_update;

  // Streak bonus
  if (streakDays >= 7) xp = Math.floor(xp * cfg.streak_bonus);

  // Daily cap
  return Math.min(Math.floor(xp), cfg.daily_cap);
}

// ─── Calculate streak from sorted activity days ───────────
export function calculateStreak(
  days: { date: Date; xpEarned: number }[]
): { streak: number; lastActiveDay: Date | null } {
  if (!days.length) return { streak: 0, lastActiveDay: null };

  const sorted = [...days].sort((a, b) => b.date.getTime() - a.date.getTime());
  const today = new Date();
  today.setHours(0, 0, 0, 0);

  let streak = 0;
  let cursor = new Date(today);

  for (const day of sorted) {
    const d = new Date(day.date);
    d.setHours(0, 0, 0, 0);

    const diff = Math.round((cursor.getTime() - d.getTime()) / 86_400_000);

    if (diff === 0 && day.xpEarned >= CONFIG.streak.min_xp_for_active_day) {
      streak++;
      cursor = new Date(d.getTime() - 86_400_000);
    } else if (diff === 1) {
      // skip — this day wasn't active, break streak
      break;
    } else {
      break;
    }
  }

  const lastActive = sorted.find((d) => d.xpEarned >= CONFIG.streak.min_xp_for_active_day);
  return { streak, lastActiveDay: lastActive?.date ?? null };
}

// ─── Check badge conditions ───────────────────────────────
export interface BadgeCondition {
  type: string;
  value: number;
}

export function checkBadgeCondition(
  condition: BadgeCondition,
  stats: {
    streak: number;
    xp: number;
    commits_total: number;
    prs_merged: number;
    issues_closed: number;
    releases: number;
    doc_commits: number;
    test_commits: number;
    public_repos: number;
    level: number;
  }
): boolean {
  switch (condition.type) {
    case "streak":          return stats.streak         >= condition.value;
    case "xp_total":        return stats.xp             >= condition.value;
    case "commits_total":   return stats.commits_total  >= condition.value;
    case "prs_merged":      return stats.prs_merged     >= condition.value;
    case "issues_closed":   return stats.issues_closed  >= condition.value;
    case "releases":        return stats.releases       >= condition.value;
    case "doc_commits":     return stats.doc_commits    >= condition.value;
    case "test_commits":    return stats.test_commits   >= condition.value;
    case "public_repos":    return stats.public_repos   >= condition.value;
    case "level":           return stats.level          >= condition.value;
    case "night_commit":    return stats.commits_total  >= condition.value; // simplified
    default:                return false;
  }
}

// ─── Quest progress check ─────────────────────────────────
export function checkQuestProgress(
  conditionType: string,
  conditionValue: number,
  activity: {
    commits: number;
    prsOpened: number;
    prsMerged: number;
    issuesClosed: number;
    releases: number;
    reviews: number;
    docCommits: number;
    testCommits: number;
    reposTouched: number;
    xpTotal: number;
    streak: number;
  }
): number {
  switch (conditionType) {
    case "commits":        return Math.min(activity.commits,       conditionValue);
    case "prs_opened":     return Math.min(activity.prsOpened,     conditionValue);
    case "prs_merged":     return Math.min(activity.prsMerged,     conditionValue);
    case "issues_closed":  return Math.min(activity.issuesClosed,  conditionValue);
    case "releases":       return Math.min(activity.releases,      conditionValue);
    case "reviews":        return Math.min(activity.reviews,       conditionValue);
    case "doc_commits":    return Math.min(activity.docCommits,    conditionValue);
    case "test_commits":   return Math.min(activity.testCommits,   conditionValue);
    case "repos_touched":  return Math.min(activity.reposTouched,  conditionValue);
    case "xp_total":       return Math.min(activity.xpTotal,       conditionValue);
    case "streak":         return Math.min(activity.streak,        conditionValue);
    default:               return 0;
  }
}

// ─── Level up event emitter ───────────────────────────────
export function getLevelUpEvents(oldXP: number, newXP: number) {
  return CONFIG.levels.filter((l) => l.xp > oldXP && l.xp <= newXP);
}
