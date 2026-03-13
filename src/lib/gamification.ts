import { CONFIG, getLevelInfo } from "./config";

export interface DailyData {
  commits: number;
  prsOpened: number;
  prsMerged: number;
  issuesClosed: number;
  releases: number;
  reviews: number;
  docCommits: number;
  testCommits: number;
}

/**
 * Calculate XP for a single day's activity.
 * Applies anti-cheat rules, daily cap, and streak bonus.
 */
export function calculateDayXP(data: DailyData, streakDays: number): number {
  const cfg = CONFIG.xp;
  let xp = 0;

  // Commits with diminishing returns
  const effectiveCommits = Math.min(data.commits, cfg.diminishing_after_commits);
  const extraCommits = Math.max(0, data.commits - cfg.diminishing_after_commits);
  xp += effectiveCommits * cfg.commit;
  xp += extraCommits * cfg.commit * cfg.diminishing_factor;

  xp += data.prsOpened   * cfg.pr_opened;
  xp += data.prsMerged   * cfg.pr_merged;
  xp += data.issuesClosed * cfg.issue_closed;
  xp += data.releases    * cfg.release;
  xp += data.reviews     * cfg.review;
  xp += data.docCommits  * cfg.docs_update;
  xp += data.testCommits * cfg.test_update;

  // Apply streak bonus if streak > 3 days
  if (streakDays >= 3) {
    xp *= cfg.streak_bonus_multiplier;
  }

  // Daily cap
  return Math.min(Math.floor(xp), cfg.daily_cap);
}

/**
 * Check if a commit message looks like an auto/empty commit
 */
export function isSpamCommit(message: string): boolean {
  const lower = message.toLowerCase();
  return CONFIG.antiCheat.empty_commit_patterns.some(p => lower.includes(p));
}

/**
 * Check if a file path should be ignored for XP calculation
 */
export function isIgnoredPath(path: string): boolean {
  return CONFIG.antiCheat.ignore_paths.some(p => path.includes(p));
}

/**
 * Heuristic: is this commit a docs update?
 */
export function isDocsCommit(files: string[], message: string): boolean {
  const docPaths = ["readme", "docs/", ".md", "changelog", "contributing", "license"];
  const msgLower = message.toLowerCase();
  const hasDocFile = files.some(f => docPaths.some(d => f.toLowerCase().includes(d)));
  const hasDocMsg = docPaths.some(d => msgLower.includes(d));
  return hasDocFile || hasDocMsg;
}

/**
 * Heuristic: is this commit a test update?
 */
export function isTestCommit(files: string[], message: string): boolean {
  const testPaths = ["test/", "tests/", "__tests__", "spec/", ".test.", ".spec.", "e2e/"];
  const msgLower = message.toLowerCase();
  const hasTestFile = files.some(f => testPaths.some(t => f.toLowerCase().includes(t)));
  const hasTestMsg = ["test:", "fix test", "add test", "update test"].some(t => msgLower.startsWith(t) || msgLower.includes(t));
  return hasTestFile || hasTestMsg;
}

/**
 * Update user level based on total XP
 */
export function computeLevel(totalXp: number): number {
  const { current } = getLevelInfo(totalXp);
  return current.level;
}

/**
 * Calculate streak: given sorted array of active dates, return current streak count
 */
export function calculateStreak(activeDates: Date[], freezedDates: Date[] = []): number {
  if (activeDates.length === 0) return 0;

  const today = new Date();
  today.setUTCHours(0, 0, 0, 0);

  const dateSet = new Set(activeDates.map(d => d.toISOString().split("T")[0]));
  const freezeSet = new Set(freezedDates.map(d => d.toISOString().split("T")[0]));

  let streak = 0;
  const cursor = new Date(today);

  while (true) {
    const key = cursor.toISOString().split("T")[0];
    if (dateSet.has(key) || freezeSet.has(key)) {
      streak++;
      cursor.setUTCDate(cursor.getUTCDate() - 1);
    } else {
      break;
    }
  }
  return streak;
}
