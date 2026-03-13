// src/app/dashboard/config/page.tsx
import { CONFIG } from "@/lib/config";

export default function ConfigPage() {
  const xpRows = Object.entries(CONFIG.xp);
  const envVars = [
    { key: "GITHUB_CLIENT_ID",     val: "your_github_oauth_client_id",     required: true },
    { key: "GITHUB_CLIENT_SECRET", val: "your_github_oauth_client_secret",  required: true },
    { key: "NEXTAUTH_URL",         val: "https://your-app.vercel.app",      required: true },
    { key: "NEXTAUTH_SECRET",      val: "generate with: openssl rand -hex 32", required: true },
    { key: "DATABASE_URL",         val: "postgresql://user:pass@host/db",   required: true },
    { key: "DIRECT_URL",           val: "postgresql://user:pass@host/db",   required: false },
    { key: "CRON_SECRET",          val: "a random secret for cron auth",    required: false },
  ];

  return (
    <div className="space-y-8 animate-fade-up">
      <div>
        <h1 className="text-2xl font-extrabold">Config</h1>
        <p className="mt-1 text-sm" style={{ color: "var(--text2)" }}>
          Central gamification settings. Edit{" "}
          <code className="rounded px-1.5 py-0.5 text-xs font-mono" style={{ background: "var(--bg4)" }}>src/lib/config.ts</code>{" "}
          to change these.
        </p>
      </div>

      <div className="grid gap-6 grid-cols-1 md:grid-cols-2">
        {/* XP Rules */}
        <div className="card">
          <div className="mb-4 text-[11px] font-semibold uppercase tracking-widest" style={{ color: "var(--text3)" }}>XP Rules</div>
          <table className="w-full text-[12px] border-collapse">
            <thead>
              <tr>
                <th className="pb-2 text-left font-semibold uppercase tracking-wide text-[10px]" style={{ color: "var(--text3)", borderBottom: "1px solid var(--border)" }}>Action</th>
                <th className="pb-2 text-right font-semibold uppercase tracking-wide text-[10px]" style={{ color: "var(--text3)", borderBottom: "1px solid var(--border)" }}>XP</th>
              </tr>
            </thead>
            <tbody>
              {xpRows.map(([k, v]) => (
                <tr key={k} style={{ borderBottom: "1px solid rgba(255,255,255,0.03)" }}>
                  <td className="py-2.5 font-mono font-medium" style={{ color: "var(--text)" }}>{k}</td>
                  <td className="py-2.5 text-right font-mono font-bold" style={{ color: "var(--accent2)" }}>+{v}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {/* Levels */}
        <div className="space-y-4">
          <div className="card">
            <div className="mb-4 text-[11px] font-semibold uppercase tracking-widest" style={{ color: "var(--text3)" }}>Level Thresholds</div>
            <div className="space-y-1.5">
              {CONFIG.levels.map(l => (
                <div key={l.level} className="flex items-center justify-between text-[12px]">
                  <div className="flex items-center gap-2">
                    <span className="w-5 font-mono font-bold" style={{ color: l.color }}>{l.level}</span>
                    <span style={{ color: l.color }}>{l.title}</span>
                  </div>
                  <span className="font-mono" style={{ color: "var(--text3)" }}>{l.xp.toLocaleString()} XP</span>
                </div>
              ))}
            </div>
          </div>

          <div className="card">
            <div className="mb-4 text-[11px] font-semibold uppercase tracking-widest" style={{ color: "var(--text3)" }}>Anti-Cheat Rules</div>
            <div className="space-y-2 text-[12px]">
              <div className="flex justify-between">
                <span className="font-mono" style={{ color: "var(--text)" }}>min_diff_lines</span>
                <span className="font-mono font-bold" style={{ color: "var(--accent2)" }}>{CONFIG.antiCheat.min_diff_lines}</span>
              </div>
              <div className="flex justify-between">
                <span className="font-mono" style={{ color: "var(--text)" }}>ignore_paths</span>
                <span className="font-mono font-bold" style={{ color: "var(--accent2)" }}>{CONFIG.antiCheat.ignore_paths.length} paths</span>
              </div>
              <div className="flex justify-between">
                <span className="font-mono" style={{ color: "var(--text)" }}>daily_xp_cap</span>
                <span className="font-mono font-bold" style={{ color: "var(--accent2)" }}>{CONFIG.xp.daily_cap}</span>
              </div>
              <div className="flex justify-between">
                <span className="font-mono" style={{ color: "var(--text)" }}>streak_freeze/week</span>
                <span className="font-mono font-bold" style={{ color: "var(--accent2)" }}>{CONFIG.streak.freeze_tokens_per_week}</span>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Env Vars */}
      <div className="card">
        <div className="mb-4 text-[11px] font-semibold uppercase tracking-widest" style={{ color: "var(--text3)" }}>Environment Variables</div>
        <div className="space-y-0">
          {envVars.map((e, i) => (
            <div key={e.key} className="flex items-center gap-3 py-2.5 text-[12px]" style={{ borderBottom: i < envVars.length - 1 ? "1px solid var(--border)" : "none" }}>
              <span className="font-mono font-bold" style={{ color: "var(--accent2)", minWidth: 200 }}>{e.key}</span>
              <span className="font-mono" style={{ color: "var(--green)", flex: 1 }}>{e.val}</span>
              {!e.required && <span className="text-[9px] uppercase tracking-[1px]" style={{ color: "var(--text3)" }}>optional</span>}
            </div>
          ))}
        </div>
      </div>

      {/* Setup Guide */}
      <div className="card">
        <div className="mb-4 text-[11px] font-semibold uppercase tracking-widest" style={{ color: "var(--text3)" }}>Quick Setup</div>
        <ol className="space-y-3">
          {[
            "Create a GitHub OAuth app at github.com/settings/developers",
            "Set Authorization callback URL to: {NEXTAUTH_URL}/api/auth/callback/github",
            "Create a PostgreSQL database on Neon (neon.tech) or Supabase",
            "Copy .env.example to .env.local and fill in values",
            "Run: npm run db:push && npm run db:seed",
            "Deploy to Vercel: vercel deploy",
            "Add environment variables in Vercel dashboard",
            "Add vercel.json cron job for /api/cron/sync",
          ].map((step, i) => (
            <li key={i} className="flex items-start gap-3 text-[13px]">
              <span className="flex-shrink-0 w-5 h-5 rounded-full flex items-center justify-center text-[10px] font-bold font-mono" style={{ background: "rgba(168,85,247,0.15)", color: "var(--accent2)" }}>{i + 1}</span>
              <span style={{ color: "var(--text2)" }}>{step}</span>
            </li>
          ))}
        </ol>
      </div>
    </div>
  );
}
