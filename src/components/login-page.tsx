// src/components/login-page.tsx
"use client";
import { signIn } from "next-auth/react";
import { motion } from "framer-motion";
import { Github } from "lucide-react";
import { CONFIG } from "@/lib/config";

const features = ["XP & Levels", "Daily Quests", "Streaks", "Leaderboards", "Squads", "Badges"];

export default function LoginPage() {
  return (
    <div className="relative min-h-screen flex items-center justify-center overflow-hidden" style={{ background: "var(--bg)" }}>
      {/* Glow orbs */}
      <div className="pointer-events-none absolute inset-0">
        <div className="absolute -top-32 -left-32 h-[500px] w-[500px] rounded-full opacity-[0.12]" style={{ background: "#7c3aed", filter: "blur(100px)" }} />
        <div className="absolute top-1/2 -right-24 h-[400px] w-[400px] rounded-full opacity-[0.08]" style={{ background: "#06b6d4", filter: "blur(100px)" }} />
        <div className="absolute -bottom-24 left-1/3 h-[350px] w-[350px] rounded-full opacity-[0.08]" style={{ background: "#10b981", filter: "blur(100px)" }} />
      </div>

      <motion.div
        initial={{ opacity: 0, y: 24 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5, ease: "easeOut" }}
        className="relative z-10 w-full max-w-md mx-4"
      >
        <div className="card" style={{ padding: "48px", textAlign: "center" }}>
          {/* Logo */}
          <div className="mb-6 text-xs font-semibold uppercase tracking-[4px]" style={{ color: "var(--text3)" }}>
            ▸ COMMITQUEST
          </div>

          {/* Headline */}
          <h1 className="text-5xl font-extrabold tracking-tight leading-none mb-2">
            Level up your
          </h1>
          <h1 className="text-5xl font-extrabold tracking-tight leading-none mb-6" style={{ color: "var(--accent2)" }}>
            code life.
          </h1>

          <p className="text-sm leading-relaxed mb-8" style={{ color: "var(--text2)" }}>
            Turn your GitHub activity into XP, levels, streaks, and glory.<br />
            Compete with developers worldwide.
          </p>

          {/* Feature pills */}
          <div className="flex flex-wrap justify-center gap-2 mb-8">
            {features.map((f) => (
              <span key={f} className="pill" style={{ background: "rgba(168,85,247,0.12)", color: "var(--accent2)", border: "1px solid rgba(168,85,247,0.2)" }}>
                {f}
              </span>
            ))}
          </div>

          {/* CTA */}
          <button
            onClick={() => signIn("github", { callbackUrl: "/dashboard" })}
            className="w-full flex items-center justify-center gap-3 rounded-xl py-3.5 text-sm font-bold transition-all duration-200 hover:-translate-y-0.5"
            style={{ background: "var(--text)", color: "#000", boxShadow: "0 0 0 0 rgba(255,255,255,0)" }}
            onMouseEnter={e => (e.currentTarget.style.boxShadow = "0 8px 30px rgba(255,255,255,0.1)")}
            onMouseLeave={e => (e.currentTarget.style.boxShadow = "0 0 0 0 rgba(255,255,255,0)")}
          >
            <Github size={18} />
            Continue with GitHub
          </button>

          <p className="mt-5 text-[11px]" style={{ color: "var(--text3)" }}>
            Scopes requested: read:user · user:email · public_repo
          </p>
        </div>
      </motion.div>
    </div>
  );
}
