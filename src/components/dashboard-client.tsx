// src/components/dashboard-client.tsx
"use client";
import { useState } from "react";
import { motion } from "framer-motion";
import { RefreshCw, Flame, GitCommit, GitMerge, AlertCircle, Rocket } from "lucide-react";
import { getLevelInfo } from "@/lib/config";

interface Props {
  user: any;
  levelInfo: ReturnType<typeof getLevelInfo>;
  activityDays: { date: string; commits: number; xpEarned: number }[];
  recentWeekXP: { date: string; xp: number }[];
}

const DAYS = ["Sun","Mon","Tue","Wed","Thu","Fri","Sat"];

function getHeatColor(count: number) {
  if (count === 0) return "var(--bg4)";
  if (count < 3)  return "rgba(16,185,129,0.25)";
  if (count < 6)  return "rgba(16,185,129,0.5)";
  if (count < 10) return "rgba(16,185,129,0.75)";
  return "#10b981";
}

export function DashboardClient({ user, levelInfo, activityDays, recentWeekXP }: Props) {
  const [syncing, setSyncing] = useState(false);
  const [lastSyncMsg, setLastSyncMsg] = useState<string | null>(null);

  const { current, next, progress } = levelInfo;

  const handleSync = async () => {
    setSyncing(true);
    setLastSyncMsg(null);
    try {
      const res = await fetch("/api/sync", { method: "POST" });
      const data = await res.json();
      if (data.ok) setLastSyncMsg(`+${data.xpGained} XP synced`);
      else setLastSyncMsg(data.error ?? "Sync failed");
    } catch {
      setLastSyncMsg("Network error");
    } finally {
      setSyncing(false);
    }
  };

  const weeks = [];
  const paddedDays = [...Array(Math.max(0, 7 - (activityDays.length % 7)))].map(() => null).concat(activityDays as any[]);
  for (let i = 0; i < 52; i++) weeks.push(paddedDays.slice(i * 7, (i + 1) * 7));

  const maxXP = Math.max(...recentWeekXP.map(d => d.xp), 1);

  return (
    <div className="space-y-6 animate-fade-up">
      {/* Profile Header */}
      <div className="card" style={{ padding: "28px" }}>
        <div className="flex flex-wrap items-center justify-between gap-6">
          <div className="flex items-center gap-4">
            {/* Avatar with level ring */}
            <div className="relative h-[72px] w-[72px] flex-shrink-0">
              <svg className="absolute inset-0 -rotate-90" width="72" height="72">
                <circle cx="36" cy="36" r="32" fill="none" stroke="rgba(255,255,255,0.05)" strokeWidth="4" />
                <circle cx="36" cy="36" r="32" fill="none" stroke={current.color} strokeWidth="4"
                  strokeDasharray={`${2 * Math.PI * 32}`}
                  strokeDashoffset={`${2 * Math.PI * 32 * (1 - progress / 100)}`}
                  strokeLinecap="round"
                  style={{ transition: "stroke-dashoffset 1.2s cubic-bezier(0.4,0,0.2,1)", filter: `drop-shadow(0 0 6px ${current.color}66)` }} />
              </svg>
              {user.avatarUrl && <img src={user.avatarUrl} alt="" className="absolute inset-[6px] rounded-full" />}
            </div>

            <div>
              <div className="flex items-center gap-2">
                <span className="text-xl font-extrabold">{user.name ?? user.login}</span>
                <span className="text-[11px] rounded px-2 py-0.5 font-semibold" style={{ background: `${current.color}20`, color: current.color, border: `1px solid ${current.color}40` }}>
                  {current.title}
                </span>
              </div>
              <div className="mt-1 text-xs" style={{ color: "var(--text2)" }}>@{user.login}{user.bio ? ` · ${user.bio}` : ""}</div>

              <div className="mt-3 flex items-center gap-3">
                <div className="text-sm font-semibold" style={{ color: current.color, fontFamily: "'JetBrains Mono', monospace" }}>
                  Lv {current.level}
                </div>
                <div className="flex-1 min-w-[160px]">
                  <div className="flex justify-between text-[11px] mb-1.5">
                    <span style={{ color: "var(--text2)" }}>{current.level} → {next?.level ?? "MAX"}</span>
                    <span style={{ color: current.color, fontFamily: "monospace" }}>{(user.xp ?? 0).toLocaleString()} XP</span>
                  </div>
                  <div className="xp-bar">
                    <div className="xp-bar-fill" style={{ width: `${progress}%`, background: `linear-gradient(90deg, ${current.color}88, ${current.color})` }} />
                  </div>
                  {next && <div className="mt-1 text-[10px]" style={{ color: "var(--text3)" }}>{(next.xp - (user.xp ?? 0)).toLocaleString()} XP to {next.title}</div>}
                </div>
              </div>
            </div>
          </div>

          {/* Sync + Streak */}
          <div className="flex items-center gap-5">
            <div className="text-center">
              <div className="animate-streak text-3xl">🔥</div>
              <div className="text-2xl font-extrabold font-mono" style={{ color: "#f97316" }}>{user.streak ?? 0}</div>
              <div className="text-[10px] uppercase tracking-[1px]" style={{ color: "var(--text3)" }}>Day Streak</div>
            </div>
            <div className="h-12 w-px" style={{ background: "var(--border)" }} />
            <div>
              <div className="flex items-center gap-1.5 mb-2">
                <div className="h-1.5 w-1.5 rounded-full animate-pulse-dot" style={{ background: "var(--green)" }} />
                <span className="text-[11px]" style={{ color: "var(--text2)" }}>
                  {user.lastSyncedAt ? `Synced ${new Date(user.lastSyncedAt).toLocaleTimeString()}` : "Never synced"}
                </span>
              </div>
              <button className="btn-primary text-xs py-1.5 px-3" onClick={handleSync} disabled={syncing}>
                <RefreshCw size={12} className={syncing ? "animate-spin" : ""} />
                {syncing ? "Syncing…" : "Sync Now"}
              </button>
              {lastSyncMsg && <div className="mt-1 text-[10px]" style={{ color: "var(--green)" }}>{lastSyncMsg}</div>}
            </div>
          </div>
        </div>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-2 gap-4 sm:grid-cols-4">
        {[
          { label: "Total XP",    value: (user.xp ?? 0).toLocaleString(), color: current.color,   icon: <GitCommit size={16} /> },
          { label: "Streak",      value: `${user.streak ?? 0}d`,          color: "#f97316",       icon: <Flame size={16} /> },
          { label: "Repos",       value: user.publicRepos ?? 0,           color: "var(--blue)",   icon: <GitMerge size={16} /> },
          { label: "Followers",   value: user.followers ?? 0,             color: "var(--green)",  icon: <AlertCircle size={16} /> },
        ].map((s, i) => (
          <motion.div key={i} initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.05 }}
            className="card hover:-translate-y-0.5 transition-transform cursor-default">
            <div className="flex justify-between items-center mb-2">
              <div className="text-[10px] font-semibold uppercase tracking-widest" style={{ color: "var(--text3)" }}>{s.label}</div>
              <span style={{ color: s.color, opacity: 0.6 }}>{s.icon}</span>
            </div>
            <div className="text-3xl font-extrabold font-mono leading-none" style={{ color: s.color }}>{s.value}</div>
          </motion.div>
        ))}
      </div>

      {/* Charts Row */}
      <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
        {/* Weekly XP Bar */}
        <div className="card">
          <div className="flex justify-between items-center mb-4">
            <span className="text-[11px] font-semibold uppercase tracking-widest" style={{ color: "var(--text3)" }}>Weekly XP</span>
            <span className="pill" style={{ background: "rgba(168,85,247,0.12)", color: "var(--accent2)", border: "1px solid rgba(168,85,247,0.2)", fontSize: 10, fontWeight: 700 }}>
              +{recentWeekXP.reduce((a, b) => a + b.xp, 0)} this week
            </span>
          </div>
          <div className="flex items-end gap-1.5" style={{ height: 100 }}>
            {recentWeekXP.length === 0
              ? <div className="text-xs w-full text-center" style={{ color: "var(--text3)" }}>No data yet — sync GitHub!</div>
              : recentWeekXP.map((d, i) => (
                <div key={i} className="flex flex-1 flex-col items-center gap-1.5">
                  <div className="w-full rounded-t transition-all duration-700" title={`${d.xp} XP`}
                    style={{ height: `${(d.xp / maxXP) * 88}px`, minHeight: 2, background: "linear-gradient(180deg,#a855f7,#7c3aed)", opacity: 0.8 + (i / recentWeekXP.length) * 0.2 }} />
                  <span className="text-[9px] font-mono" style={{ color: "var(--text3)" }}>{DAYS[new Date(d.date).getDay()]}</span>
                </div>
              ))}
          </div>
        </div>

        {/* Streak info */}
        <div className="card flex flex-col justify-between">
          <span className="text-[11px] font-semibold uppercase tracking-widest" style={{ color: "var(--text3)" }}>Streak Status</span>
          <div className="flex items-center gap-6 mt-4">
            <div className="text-center">
              <div className="text-4xl animate-streak">🔥</div>
              <div className="text-3xl font-extrabold font-mono mt-1" style={{ color: "#f97316" }}>{user.streak}</div>
              <div className="text-[10px] uppercase tracking-[1px] mt-1" style={{ color: "var(--text3)" }}>Current</div>
            </div>
            <div>
              <div className="mb-3">
                <div className="text-[11px]" style={{ color: "var(--text2)" }}>Freeze tokens</div>
                <div className="text-lg font-bold font-mono mt-0.5" style={{ color: "var(--cyan)" }}>❄️ {user.streakFreezes ?? 1}</div>
              </div>
              <div>
                <div className="text-[11px]" style={{ color: "var(--text2)" }}>Daily XP cap</div>
                <div className="text-lg font-bold font-mono mt-0.5" style={{ color: "var(--gold)" }}>250 XP</div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Heatmap */}
      <div className="card">
        <div className="flex justify-between items-center mb-4">
          <span className="text-[11px] font-semibold uppercase tracking-widest" style={{ color: "var(--text3)" }}>Contribution Heatmap</span>
          <div className="flex items-center gap-2 text-[10px]" style={{ color: "var(--text3)" }}>
            <span>Less</span>
            {["var(--bg4)", "rgba(16,185,129,0.25)", "rgba(16,185,129,0.5)", "rgba(16,185,129,0.75)", "#10b981"].map((c, i) => (
              <div key={i} className="h-2.5 w-2.5 rounded-sm" style={{ background: c }} />
            ))}
            <span>More</span>
          </div>
        </div>
        <div className="overflow-x-auto">
          <div className="grid gap-0.5" style={{ gridTemplateColumns: `repeat(52, minmax(0, 1fr))`, minWidth: 580 }}>
            {activityDays.length === 0
              ? <div className="col-span-52 py-8 text-center text-xs" style={{ color: "var(--text3)" }}>Sync your GitHub to see contributions</div>
              : weeks.map((week, wi) =>
                  week.map((day, di) => (
                    <div key={`${wi}-${di}`} className="aspect-square rounded-sm transition-all hover:scale-125 cursor-default"
                      style={{ background: day ? getHeatColor(day.commits) : "var(--bg4)" }}
                      title={day ? `${day.commits} commits · ${day.xpEarned} XP · ${day.date?.slice?.(0,10) ?? ""}` : ""} />
                  ))
                )
            }
          </div>
        </div>
      </div>
    </div>
  );
}
