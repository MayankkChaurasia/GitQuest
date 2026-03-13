// src/components/quests-client.tsx
"use client";
import { useState } from "react";
import { motion } from "framer-motion";
import { CONFIG } from "@/lib/config";

interface Quest {
  id: string; slug: string; title: string; description: string;
  icon: string; type: string; xpReward: number;
  total: number; progress: number; completed: boolean;
}

interface Props { quests: Quest[]; }

const TABS = ["DAILY", "WEEKLY", "SPECIAL"] as const;

export function QuestsClient({ quests }: Props) {
  const [tab, setTab] = useState<typeof TABS[number]>("DAILY");
  const filtered = quests.filter(q => q.type === tab);

  return (
    <div className="space-y-6 animate-fade-up">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-extrabold">Quests</h1>
          <p className="mt-1 text-sm" style={{ color: "var(--text2)" }}>Complete quests to earn bonus XP and unlock badges.</p>
        </div>
        <div className="flex items-center gap-2">
          <span className="pill text-[10px]" style={{ background: "rgba(245,158,11,0.12)", color: "var(--gold)", border: "1px solid rgba(245,158,11,0.2)" }}>
            +{quests.filter(q => q.completed).reduce((a, q) => a + q.xpReward, 0)} XP earned today
          </span>
        </div>
      </div>

      {/* Tabs */}
      <div className="inline-flex gap-1 rounded-xl p-1" style={{ background: "var(--bg3)" }}>
        {TABS.map(t => (
          <button key={t} onClick={() => setTab(t)}
            className="rounded-lg px-4 py-1.5 text-xs font-semibold transition-all capitalize"
            style={{ background: tab === t ? "var(--bg1)" : "transparent", color: tab === t ? "var(--text)" : "var(--text2)", boxShadow: tab === t ? "0 1px 6px rgba(0,0,0,0.4)" : "none" }}>
            {t.toLowerCase()}
          </button>
        ))}
      </div>

      {/* Quest List */}
      <div className="space-y-2.5">
        {filtered.length === 0 && (
          <div className="card py-12 text-center text-sm" style={{ color: "var(--text2)" }}>
            No {tab.toLowerCase()} quests available. Sync your GitHub to refresh quest progress.
          </div>
        )}
        {filtered.map((q, i) => (
          <motion.div key={q.id} initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.04 }}>
            <div className="flex items-center gap-4 rounded-xl border p-4 transition-all"
              style={{ background: q.completed ? "rgba(16,185,129,0.04)" : "var(--bg3)", borderColor: q.completed ? "rgba(16,185,129,0.2)" : "var(--border)" }}>
              <span className="text-2xl flex-shrink-0">{q.icon}</span>
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2">
                  <span className="text-[13px] font-semibold" style={{ textDecoration: q.completed ? "line-through" : "none", color: q.completed ? "var(--text2)" : "var(--text)" }}>
                    {q.title}
                  </span>
                  <span className="text-[9px] uppercase tracking-[1px] font-semibold" style={{ color: "var(--text3)" }}>{q.type.toLowerCase()}</span>
                </div>
                <div className="mt-0.5 text-[11px]" style={{ color: "var(--text2)" }}>{q.description}</div>
                {q.total > 1 && (
                  <div className="mt-2">
                    <div className="flex justify-between text-[10px] mb-1" style={{ color: "var(--text3)" }}>
                      <span>{q.progress}/{q.total}</span>
                      <span>{Math.floor(q.progress / q.total * 100)}%</span>
                    </div>
                    <div className="xp-bar">
                      <div className="xp-bar-fill" style={{ width: `${(q.progress / q.total) * 100}%`, background: q.completed ? "var(--green)" : "var(--accent2)" }} />
                    </div>
                  </div>
                )}
              </div>
              <div className="text-right flex-shrink-0">
                <div className="text-[11px] font-extrabold font-mono" style={{ color: "var(--gold)" }}>+{q.xpReward} XP</div>
                {q.completed
                  ? <div className="mt-1 text-lg" style={{ color: "var(--green)" }}>✓</div>
                  : <div className="mt-1 text-[10px]" style={{ color: "var(--text3)" }}>pending</div>
                }
              </div>
            </div>
          </motion.div>
        ))}
      </div>

      {/* Anti-cheat rules */}
      <div>
        <div className="mb-3 text-[11px] font-semibold uppercase tracking-widest" style={{ color: "var(--text3)" }}>Quest Rules & Anti-Cheat</div>
        <div className="grid gap-3 grid-cols-1 sm:grid-cols-3">
          {[
            { icon: "🛡️", title: "No Empty Commits", desc: `Commits with <${CONFIG.antiCheat.min_diff_lines} line diff are excluded` },
            { icon: "⚡", title: "Daily XP Cap",       desc: `Max ${CONFIG.xp.daily_cap} XP per day to prevent farming` },
            { icon: "🔒", title: "Lockfile Ignore",    desc: "Auto-generated files don't count toward XP" },
          ].map((r, i) => (
            <div key={i} className="card" style={{ padding: 16 }}>
              <div className="text-xl mb-2">{r.icon}</div>
              <div className="text-[13px] font-semibold">{r.title}</div>
              <div className="mt-1 text-[11px]" style={{ color: "var(--text2)" }}>{r.desc}</div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
