// src/app/dashboard/squads/page.tsx
import { prisma } from "@/lib/prisma";

export default async function SquadsPage() {
  const squads = await prisma.squad.findMany({
    include: { members: { include: { user: { select: { avatarUrl: true } } }, take: 6 } },
    orderBy: { totalXP: "desc" },
    take: 20,
  });

  return (
    <div className="space-y-6 animate-fade-up">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-extrabold">Squads</h1>
          <p className="mt-1 text-sm" style={{ color: "var(--text2)" }}>Team up. Compete together. Rise together.</p>
        </div>
        <button className="btn-primary text-xs py-2 px-3">+ Create Squad</button>
      </div>

      {squads.length === 0 ? (
        <div className="card py-16 text-center text-sm" style={{ color: "var(--text2)" }}>
          No squads yet. Create the first one and recruit your team!
        </div>
      ) : (
        <div className="space-y-3">
          {squads.map((s, i) => (
            <div key={s.id} className="rounded-xl border p-5 transition-all hover:-translate-y-0.5 cursor-pointer" style={{ background: "var(--bg3)", borderColor: "var(--border)" }}>
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <div className="flex h-10 w-10 items-center justify-center rounded-lg text-[11px] font-extrabold font-mono border"
                    style={{ background: "var(--bg4)", color: "var(--accent2)", borderColor: "var(--border-hi)" }}>
                    {s.tag}
                  </div>
                  <div>
                    <div className="font-bold text-[15px]">{s.name}</div>
                    <div className="text-[11px]" style={{ color: "var(--text2)" }}>{s.members.length} members · Rank #{i + 1}</div>
                  </div>
                </div>
                <div className="text-right">
                  <div className="text-2xl font-extrabold font-mono" style={{ color: "var(--accent2)" }}>{s.totalXP.toLocaleString()}</div>
                  <div className="text-[11px]" style={{ color: "var(--text2)" }}>Squad XP</div>
                </div>
              </div>
              <div className="mt-4 flex">
                {s.members.map((m, j) => (
                  m.user.avatarUrl && <img key={j} src={m.user.avatarUrl} alt="" className="h-6 w-6 rounded-full border-2" style={{ borderColor: "var(--bg3)", marginLeft: j === 0 ? 0 : -8 }} />
                ))}
              </div>
            </div>
          ))}
        </div>
      )}

      <div>
        <div className="mb-3 text-[11px] font-semibold uppercase tracking-widest" style={{ color: "var(--text3)" }}>How Squads Work</div>
        <div className="grid gap-3 grid-cols-1 sm:grid-cols-3">
          {[
            { icon: "⚡", t: "Combined XP",   d: "Every member's XP contributes to squad rank" },
            { icon: "🎯", t: "Squad Quests",  d: "Complete special quests for XP multipliers" },
            { icon: "🏆", t: "Weekly Wars",   d: "Compete with other squads in weekly battles" },
          ].map((f, i) => (
            <div key={i} className="card" style={{ padding: 16 }}>
              <div className="text-xl mb-2">{f.icon}</div>
              <div className="text-[13px] font-semibold">{f.t}</div>
              <div className="mt-1 text-[11px]" style={{ color: "var(--text2)" }}>{f.d}</div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
