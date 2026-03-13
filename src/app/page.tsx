"use client";
import { useSession, signIn } from "next-auth/react";
import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { motion } from "framer-motion";

export default function Home() {
  const { data: session, status } = useSession();
  const router = useRouter();

  useEffect(() => {
    if (session) router.push("/dashboard");
  }, [session, router]);

  if (status === "loading") return (
    <div className="min-h-screen bg-black flex items-center justify-center">
      <div className="text-purple-400 font-mono text-sm animate-pulse">Loading…</div>
    </div>
  );

  return (
    <div className="min-h-screen bg-black flex items-center justify-center overflow-hidden relative">
      {/* Glow orbs */}
      <div className="absolute w-96 h-96 rounded-full opacity-15 blur-3xl" style={{ background: "#7c3aed", top: -80, left: -80 }} />
      <div className="absolute w-72 h-72 rounded-full opacity-10 blur-3xl" style={{ background: "#06b6d4", top: "40%", right: -60 }} />
      <div className="absolute w-64 h-64 rounded-full opacity-10 blur-3xl" style={{ background: "#10b981", bottom: -60, left: "35%" }} />

      <motion.div
        initial={{ opacity: 0, y: 24 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6, ease: [0.4, 0, 0.2, 1] }}
        className="relative z-10 text-center px-6 max-w-lg w-full"
        style={{ background: "rgba(255,255,255,0.02)", border: "1px solid rgba(255,255,255,0.06)", borderRadius: 20, padding: 48 }}
      >
        <div className="text-xs tracking-widest uppercase text-neutral-600 mb-4 font-semibold">▸ COMMITQUEST</div>
        <h1 className="text-5xl font-extrabold tracking-tight leading-none mb-3">
          Level up your<br />
          <span style={{ color: "#a855f7" }}>code life.</span>
        </h1>
        <p className="text-sm text-neutral-500 leading-relaxed mb-8">
          Turn your GitHub activity into XP, levels, streaks, quests, and glory. Compete with developers worldwide.
        </p>
        <div className="flex flex-wrap gap-2 justify-center mb-8">
          {["XP & Levels", "Daily Quests", "Streaks", "Leaderboards", "Badges", "Squads"].map(f => (
            <span key={f} className="text-xs px-3 py-1 rounded-full font-semibold"
              style={{ background: "rgba(168,85,247,0.12)", color: "#a855f7", border: "1px solid rgba(168,85,247,0.2)" }}>
              {f}
            </span>
          ))}
        </div>
        <button
          onClick={() => signIn("github", { callbackUrl: "/dashboard" })}
          className="w-full flex items-center justify-center gap-3 py-3 rounded-xl font-bold text-sm transition-all hover:-translate-y-0.5 hover:shadow-xl"
          style={{ background: "#f0f0f0", color: "#000" }}
        >
          <svg height="20" viewBox="0 0 16 16" width="20" fill="currentColor">
            <path d="M8 0C3.58 0 0 3.58 0 8c0 3.54 2.29 6.53 5.47 7.59.4.07.55-.17.55-.38 0-.19-.01-.82-.01-1.49-2.01.37-2.53-.49-2.69-.94-.09-.23-.48-.94-.82-1.13-.28-.15-.68-.52-.01-.53.63-.01 1.08.58 1.23.82.72 1.21 1.87.87 2.33.66.07-.52.28-.87.51-1.07-1.78-.2-3.64-.89-3.64-3.95 0-.87.31-1.59.82-2.15-.08-.2-.36-1.02.08-2.12 0 0 .67-.21 2.2.82.64-.18 1.32-.27 2-.27.68 0 1.36.09 2 .27 1.53-1.04 2.2-.82 2.2-.82.44 1.1.16 1.92.08 2.12.51.56.82 1.27.82 2.15 0 3.07-1.87 3.75-3.65 3.95.29.25.54.73.54 1.48 0 1.07-.01 1.93-.01 2.2 0 .21.15.46.55.38A8.013 8.013 0 0016 8c0-4.42-3.58-8-8-8z"/>
          </svg>
          Continue with GitHub
        </button>
        <p className="text-xs text-neutral-700 mt-4">Scopes: read:user · user:email · public_repo</p>
      </motion.div>
    </div>
  );
}
