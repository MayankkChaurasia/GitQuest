// src/app/dashboard/leaderboard/page.tsx
import { prisma } from "@/lib/prisma";
import { getLevelInfo } from "@/lib/config";
import { auth } from "@/lib/auth";

export default async function LeaderboardPage() {
  const session = await auth();
  const myId = (session?.user as any)?.id;

  const users = await prisma.user.findMany({
    orderBy: { xp: "desc" },
    take: 50,
    select: { id: true, login: true, name: true, avatarUrl: true, xp: true, streak: true },
  });

  const ranked = users.map((u, i) => ({ rank: i + 1, ...u, isMe: u.id === myId, ...getLevelInfo(u.xp) }));

  return (
    <div className="space-y-6 animate-fade-up">
      <div>
        <h1 className="text-2xl font-extrabold">Leaderboard</h1>
        <p className="mt-1 text-sm" style={{ color: "var(--text2)" }}>Top developers by XP earned this month.</p>
      </div>

      {/* Podium */}
      {ranked.length >= 3 && (
        <div className="flex items-end justify-center gap-6 py-6">
          {[ranked[1], ranked[0], ranked[2]].map((u, i) => {
            const h = [80, 100, 60][i];
            const colors = ["#c0c0c0", "#f59e0b", "#cd7f32"];
            const c = colors[i];
            return (
              <div key={u.rank} className="flex flex-col items-center">
                {i === 1 && <div className="text-2xl mb-1">👑</div>}
                {u.avatarUrl && <img src={u.avatarUrl} alt="" className="rounded-full border-2" style={{ width: i === 1 ? 52 : 42, height: i === 1 ? 52 : 42, borderColor: c }} />}
                <div className="mt-2 rounded-t-lg flex items-center justify-center text-xl font-extrabold font-mono"
                  style={{ width: 60, height: h, background: `${c}15`, border: `1px solid ${c}33`, color: c }}>
                  {[2,1,3][i]}
                </div>
                <div className="mt-1.5 text-[11px] font-semibold">{u.login}</div>
                <div className="text-[10px] font-mono font-bold" style={{ color: "var(--accent2)" }}>{u.xp.toLocaleString()}</div>
              </div>
            );
          })}
        </div>
      )}

      {/* Full list */}
      <div className="card" style={{ padding: 8 }}>
        {ranked.length === 0 && (
          <div className="py-12 text-center text-sm" style={{ color: "var(--text2)" }}>No users yet. Be the first!</div>
        )}
        {ranked.map((u, i) => (
          <div key={u.id} className="flex items-center gap-4 rounded-xl px-4 py-3 transition-all"
            style={{ background: u.isMe ? "rgba(168,85,247,0.06)" : "transparent", border: u.isMe ? "1px solid rgba(168,85,247,0.15)" : "1px solid transparent" }}>
            <div className="w-7 text-[13px] font-bold font-mono text-center" style={{ color: u.rank <= 3 ? "var(--gold)" : "var(--text3)" }}>
              #{u.rank}
            </div>
            {u.avatarUrl && <img src={u.avatarUrl} alt="" className="h-9 w-9 rounded-full border" style={{ borderColor: "var(--border)" }} />}
            <div className="flex-1 min-w-0">
              <div className="flex items-center gap-2">
                <span className="text-[13px] font-semibold">{u.name ?? u.login}</span>
                {u.isMe && <span className="text-[10px]" style={{ color: "var(--accent2)" }}>· you</span>}
                <span className="rounded px-1.5 text-[9px] font-bold uppercase" style={{ background: `${u.current.color}15`, color: u.current.color }}>
                  {u.current.title}
                </span>
              </div>
              <div className="text-[11px]" style={{ color: "var(--text2)" }}>@{u.login} · 🔥 {u.streak}d</div>
            </div>
            <div className="text-right">
              <div className="text-[13px] font-bold font-mono" style={{ color: "var(--accent2)" }}>{u.xp.toLocaleString()} XP</div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
