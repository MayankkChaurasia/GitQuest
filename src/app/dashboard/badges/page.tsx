// src/app/dashboard/badges/page.tsx
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

const RARITY_COLORS = { COMMON: "#6b7280", RARE: "#3b82f6", EPIC: "#8b5cf6", LEGENDARY: "#f59e0b" };
const RARITY_ORDER = ["LEGENDARY", "EPIC", "RARE", "COMMON"];

export default async function BadgesPage() {
  const session = await auth();
  const userId = (session!.user as any).id;

  const badges = await prisma.badge.findMany({ orderBy: { rarity: "asc" } });
  const earned = await prisma.userBadge.findMany({ where: { userId }, select: { badgeId: true, earnedAt: true } });
  const earnedMap = new Map(earned.map(e => [e.badgeId, e.earnedAt]));

  const grouped = RARITY_ORDER.reduce((acc, r) => {
    acc[r] = badges.filter(b => b.rarity === r);
    return acc;
  }, {} as Record<string, typeof badges>);

  return (
    <div className="space-y-8 animate-fade-up">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-extrabold">Badges</h1>
          <p className="mt-1 text-sm" style={{ color: "var(--text2)" }}>Earn badges by hitting milestones and achievements.</p>
        </div>
        <span className="pill text-[10px]" style={{ background: "rgba(168,85,247,0.12)", color: "var(--accent2)", border: "1px solid rgba(168,85,247,0.2)" }}>
          {earnedMap.size}/{badges.length} earned
        </span>
      </div>

      {RARITY_ORDER.map(rarity => {
        const list = grouped[rarity] ?? [];
        if (!list.length) return null;
        const color = RARITY_COLORS[rarity as keyof typeof RARITY_COLORS];
        return (
          <div key={rarity}>
            <div className="mb-3 flex items-center gap-2">
              <div className="h-2 w-2 rounded-full" style={{ background: color }} />
              <span className="text-[11px] font-semibold uppercase tracking-widest" style={{ color }}>{rarity.toLowerCase()}</span>
            </div>
            <div className="grid gap-3 grid-cols-2 sm:grid-cols-4">
              {list.map(b => {
                const isEarned = earnedMap.has(b.id);
                return (
                  <div key={b.id} className="rounded-xl border p-4 text-center transition-all hover:-translate-y-0.5"
                    style={{ background: "var(--bg3)", borderColor: isEarned ? `${color}30` : "var(--border)", opacity: isEarned ? 1 : 0.3, filter: isEarned ? "none" : "grayscale(1)" }}>
                    <div className="text-3xl mb-2">{b.icon}</div>
                    <div className="text-[12px] font-semibold">{b.name}</div>
                    <div className="mt-1 text-[10px]" style={{ color: "var(--text2)" }}>{b.description}</div>
                    <div className="mt-1.5 text-[9px] font-bold uppercase tracking-[1px]" style={{ color }}>{rarity.toLowerCase()}</div>
                    {isEarned && (
                      <div className="mt-1 text-[9px]" style={{ color: "var(--text3)" }}>
                        {new Date(earnedMap.get(b.id)!).toLocaleDateString()}
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        );
      })}

      {badges.length === 0 && (
        <div className="card py-16 text-center text-sm" style={{ color: "var(--text2)" }}>
          Run <code className="text-xs rounded px-1.5 py-0.5 font-mono" style={{ background: "var(--bg4)" }}>npm run db:seed</code> to populate badges.
        </div>
      )}
    </div>
  );
}
