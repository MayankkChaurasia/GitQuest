// ============================================================
// COMMITQUEST — CENTRAL CONFIG
// Edit all gamification rules here. One file to rule them all.
// ============================================================

export const CONFIG = {
  app: {
    name: "CommitQuest",
    tagline: "Level up your code life.",
    url: process.env.NEXTAUTH_URL || "http://localhost:3000",
  },

  xp: {
    commit:        5,
    pr_opened:     10,
    pr_merged:     30,
    issue_closed:  12,
    release:       40,
    review:        8,
    docs_update:   15,
    test_update:   20,
    daily_cap:     250,
    streak_bonus_multiplier: 1.2,
    diminishing_after_commits: 10,
    diminishing_factor: 0.5,
  },

  levels: [
    { level: 1,  xp: 0,     title: "Code Cadet",        color: "#6b7280" },
    { level: 2,  xp: 150,   title: "Bug Hunter",         color: "#10b981" },
    { level: 3,  xp: 400,   title: "Branch Warden",      color: "#3b82f6" },
    { level: 4,  xp: 800,   title: "Merge Knight",       color: "#8b5cf6" },
    { level: 5,  xp: 1500,  title: "PR Paladin",         color: "#f59e0b" },
    { level: 6,  xp: 2500,  title: "Release Ranger",     color: "#ef4444" },
    { level: 7,  xp: 4000,  title: "Stack Sovereign",    color: "#ec4899" },
    { level: 8,  xp: 6000,  title: "Void Architect",     color: "#06b6d4" },
    { level: 9,  xp: 9000,  title: "Commit Overlord",    color: "#a855f7" },
    { level: 10, xp: 14000, title: "Prestige I: Infinite Loop", color: "#f97316" },
  ],

  streak: {
    min_xp_for_active_day: 10,
    freeze_tokens_per_week: 1,
  },

  antiCheat: {
    min_diff_lines: 3,
    ignore_paths: [
      "package-lock.json", "yarn.lock", "pnpm-lock.yaml",
      "vendor/", "build/", "dist/", ".next/", "node_modules/",
    ],
    empty_commit_patterns: ["chore: auto", "[skip ci]", "wip", "temp:", "fixup!"],
    spam_repo_threshold_hours: 24,
    spam_repo_min_files: 2,
  },

  sync: {
    cron_interval_minutes: 60,
    github_graphql_url: "https://api.github.com/graphql",
    github_rest_url: "https://api.github.com",
    max_events_per_sync: 500,
  },

  quests: {
    daily_reset_hour_utc: 0,
    weekly_reset_day: 1,
  },
} as const;

export type LevelConfig = (typeof CONFIG.levels)[number];

export function getLevelInfo(xp: number) {
  let current = CONFIG.levels[0] as LevelConfig;
  let next: LevelConfig | null = CONFIG.levels[1];
  for (let i = CONFIG.levels.length - 1; i >= 0; i--) {
    if (xp >= CONFIG.levels[i].xp) {
      current = CONFIG.levels[i];
      next = (CONFIG.levels[i + 1] as LevelConfig) ?? null;
      break;
    }
  }
  const progress = next ? ((xp - current.xp) / (next.xp - current.xp)) * 100 : 100;
  return { current, next, progress: Math.min(100, progress) };
}
