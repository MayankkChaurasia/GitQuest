// src/components/sidebar.tsx
"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { signOut } from "next-auth/react";
import { LayoutDashboard, Swords, Trophy, Award, Users, Settings, LogOut } from "lucide-react";
import { getLevelInfo } from "@/lib/config";

const NAV = [
  { href: "/dashboard",             icon: LayoutDashboard, label: "Dashboard" },
  { href: "/dashboard/quests",      icon: Swords,          label: "Quests" },
  { href: "/dashboard/leaderboard", icon: Trophy,          label: "Leaderboard" },
  { href: "/dashboard/badges",      icon: Award,           label: "Badges" },
  { href: "/dashboard/squads",      icon: Users,           label: "Squads" },
  { href: "/dashboard/config",      icon: Settings,        label: "Config" },
];

interface SidebarProps {
  user: { id: string; name?: string | null; image?: string | null; xp?: number; login?: string };
}

export function Sidebar({ user }: SidebarProps) {
  const pathname = usePathname();
  const { current } = getLevelInfo(user.xp ?? 0);

  return (
    <aside className="fixed left-0 top-0 z-50 flex h-screen w-[220px] flex-col border-r py-6" style={{ background: "var(--bg1)", borderColor: "var(--border)" }}>
      {/* Logo */}
      <div className="px-5 pb-6 border-b" style={{ borderColor: "var(--border)" }}>
        <div className="text-[18px] font-extrabold tracking-tight">
          Commit<span style={{ color: "var(--accent2)" }}>Quest</span>
        </div>
        <div className="mt-1 text-[10px] font-semibold uppercase tracking-[2px]" style={{ color: "var(--text3)" }}>
          Gamified GitHub
        </div>
      </div>

      {/* Nav */}
      <nav className="flex-1 py-4">
        {NAV.map(({ href, icon: Icon, label }) => {
          const active = pathname === href;
          return (
            <Link
              key={href}
              href={href}
              className="flex items-center gap-2.5 px-5 py-2.5 text-[13px] font-medium transition-all duration-150"
              style={{
                color: active ? "var(--text)" : "var(--text2)",
                borderLeft: `2px solid ${active ? "var(--accent2)" : "transparent"}`,
                background: active ? "rgba(168,85,247,0.06)" : "transparent",
              }}
            >
              <Icon size={15} />
              {label}
            </Link>
          );
        })}
      </nav>

      {/* User mini */}
      <div className="border-t px-5 pt-4" style={{ borderColor: "var(--border)" }}>
        <div className="flex items-center gap-2.5 mb-3">
          {user.image && (
            <img src={user.image} alt="" className="h-8 w-8 rounded-full border" style={{ borderColor: "var(--border-hi)" }} />
          )}
          <div>
            <div className="text-[12px] font-semibold">{user.login ?? user.name}</div>
            <div className="text-[10px] font-medium" style={{ color: current.color }}>{current.title}</div>
          </div>
        </div>
        <button
          onClick={() => signOut({ callbackUrl: "/" })}
          className="flex w-full items-center gap-2 text-[11px] font-medium transition-colors"
          style={{ color: "var(--text3)" }}
          onMouseEnter={e => (e.currentTarget.style.color = "var(--text2)")}
          onMouseLeave={e => (e.currentTarget.style.color = "var(--text3)")}
        >
          <LogOut size={12} />
          Sign out
        </button>
      </div>
    </aside>
  );
}
