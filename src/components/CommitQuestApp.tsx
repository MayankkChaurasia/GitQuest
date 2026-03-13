"use client";
import { useState, useEffect, useRef } from "react";
import { useSession, signOut } from "next-auth/react";
import { useStore } from "@/store/useStore";
import { motion, AnimatePresence } from "framer-motion";
import { CONFIG, getLevelInfo } from "@/lib/config";
import { format } from "date-fns";

// ============================================================
// STYLED COMPONENTS (premium glassy design)
// ============================================================
const css = `
  @import url('https://fonts.googleapis.com/css2?family=Plus+Jakarta+Sans:wght@300;400;500;600;700&family=JetBrains+Mono:wght@400;600&display=swap');
  * { box-sizing: border-box; margin: 0; padding: 0; }
  :root {
    --bg: #030303;
    --bg1: #0a0a0a;
    --glass: rgba(255, 255, 255, 0.03);
    --glass-border: rgba(255, 255, 255, 0.08);
    --glass-bright: rgba(255, 255, 255, 0.06);
    --border: rgba(255,255,255,0.06);
    --text: #ffffff;
    --text2: #a1a1aa;
    --text3: #71717a;
    --accent: #8b5cf6;
    --accent2: #d946ef;
    --green: #10b981;
    --gold: #f59e0b;
    --red: #ef4444;
    --blue: #3b82f6;
    --cyan: #06b6d4;
  }
  html, body { background: var(--bg); color: var(--text); font-family: 'Plus Jakarta Sans', sans-serif; overflow-x: hidden; }
  
  .glass { background: var(--glass); backdrop-filter: blur(12px); border: 1px solid var(--glass-border); border-radius: 16px; }
  .glass:hover { border-color: var(--glass-bright); background: rgba(255, 255, 255, 0.05); }
  
  .sidebar { position: fixed; left: 16px; top: 16px; bottom: 16px; width: 240px; z-index: 100; display: flex; flex-direction: column; padding: 24px 0; border-radius: 20px; }
  .main { margin-left: 272px; padding: 32px 32px 32px 0; min-height: 100vh; }
  
  .logo { padding: 0 24px 24px; border-bottom: 1px solid var(--border); }
  .logo-mark { font-size: 20px; font-weight: 800; letter-spacing: -1px; background: linear-gradient(to right, #fff, #a855f7); -webkit-background-clip: text; -webkit-text-fill-color: transparent; }
  
  .nav { flex: 1; padding: 24px 12px; }
  .nav-item { display: flex; align-items: center; gap: 12px; padding: 12px 16px; cursor: pointer; font-size: 14px; font-weight: 600; color: var(--text2); transition: all 0.2s cubic-bezier(0.4, 0, 0.2, 1); border-radius: 12px; margin-bottom: 4px; }
  .nav-item:hover { color: var(--text); background: rgba(255,255,255,0.05); transform: translateX(4px); }
  .nav-item.active { color: var(--text); background: linear-gradient(90deg, rgba(139, 92, 246, 0.1), transparent); color: #c084fc; border-right: 2px solid #c084fc; }
  
  .card { padding: 24px; }
  .stat-card { transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1); }
  .stat-card:hover { transform: translateY(-4px) scale(1.02); box-shadow: 0 20px 40px rgba(0,0,0,0.4); }
  .stat-label { font-size: 11px; color: var(--text3); text-transform: uppercase; letter-spacing: 1.5px; font-weight: 700; }
  .stat-value { font-size: 34px; font-weight: 800; font-family: 'JetBrains Mono', monospace; line-height: 1.1; margin-top: 10px; }
  
  .xp-bar-wrap { background: rgba(255,255,255,0.04); border-radius: 100px; height: 8px; overflow: hidden; }
  .xp-bar-fill { height: 100%; border-radius: 100px; transition: width 1.5s cubic-bezier(0.34, 1.56, 0.64, 1); }
  
  .glow-orb { position: absolute; border-radius: 50%; filter: blur(120px); opacity: 0.15; pointer-events: none; }
  
  .lb-row { display: flex; align-items: center; gap: 14px; padding: 12px 16px; border-radius: 12px; transition: all 0.2s; }
  .lb-row:hover { background: rgba(255,255,255,0.03); }
  .lb-avatar { width: 36px; height: 36px; border-radius: 50%; border: 1px solid var(--border); }
  .lb-xp { font-family: 'JetBrains Mono', monospace; font-weight: 700; color: var(--accent2); }

  .notification { position: fixed; bottom: 24px; right: 24px; background: var(--bg1); border: 1px solid var(--glass-border); border-radius: 12px; padding: 16px 20px; z-index: 1000; box-shadow: 0 12px 48px rgba(0,0,0,0.5); }
  
  .quest-card { display: flex; align-items: center; gap: 16px; margin-bottom: 12px; }
  .quest-card.done { opacity: 0.6; border-color: var(--green); }
  
  .grid4 { display: grid; grid-template-columns: repeat(auto-fit, minmax(200px, 1fr)); gap: 16px; }
  .grid2 { display: grid; grid-template-columns: repeat(auto-fit, minmax(400px, 1fr)); gap: 16px; }
  
  @media (max-width: 1024px) {
    .sidebar { display: none; }
    .main { margin-left: 0; padding: 16px; }
  }
`;

// ============================================================
// COMPONENTS
// ============================================================

function GlowOrbs() {
  return (
    <>
      <div className="glow-orb" style={{ width: 400, height: 400, background: "var(--accent)", top: -100, left: -100 }} />
      <div className="glow-orb" style={{ width: 300, height: 300, background: "var(--cyan)", top: "40%", right: -100 }} />
      <div className="glow-orb" style={{ width: 250, height: 250, background: "var(--green)", bottom: -80, left: "30%" }} />
    </>
  );
}

function XPBar({ progress, color = "var(--accent2)" }: { progress: number, color?: string }) {
  return (
    <div className="xp-bar-wrap">
      <motion.div 
        className="xp-bar-fill" 
        initial={{ width: 0 }}
        animate={{ width: `${progress}%` }}
        style={{ background: `linear-gradient(90deg, ${color}99, ${color})`, boxShadow: `0 0 12px ${color}44` }} 
      />
    </div>
  );
}

function LevelBadge({ xp, size = "md" }: { xp: number, size?: "sm" | "md" }) {
  const { current, progress } = getLevelInfo(xp);
  const s = size === "sm" ? 40 : 56;
  const stroke = size === "sm" ? 3 : 4;
  const r = (s - stroke * 2) / 2;
  const circ = 2 * Math.PI * r;
  const dash = circ * (1 - progress / 100);
  return (
    <div style={{ position: "relative", width: s, height: s, flexShrink: 0 }}>
      <svg width={s} height={s} style={{ transform: 'rotate(-90deg)' }}>
        <circle cx={s / 2} cy={s / 2} r={r} fill="none" stroke="rgba(255,255,255,0.05)" strokeWidth={stroke} />
        <circle cx={s / 2} cy={s / 2} r={r} fill="none" stroke={current.color} strokeWidth={stroke}
          strokeDasharray={circ} strokeDashoffset={dash} strokeLinecap="round"
          style={{ transition: "stroke-dashoffset 1.5s cubic-bezier(0.34, 1.56, 0.64, 1)", filter: `drop-shadow(0 0 8px ${current.color}88)` }} />
      </svg>
      <div style={{ position: "absolute", inset: 0, display: "flex", alignItems: "center", justifyContent: "center", fontSize: size === "sm" ? 11 : 14, fontWeight: 800, fontFamily: "'JetBrains Mono', monospace", color: current.color }}>
        {current.level}
      </div>
    </div>
  );
}

function HeatMap({ data }: any) {
  const getColor = (count: number) => {
    if (count === 0) return "rgba(255,255,255,0.03)";
    if (count < 3) return "rgba(16,185,129,0.2)";
    if (count < 6) return "rgba(16,185,129,0.4)";
    if (count < 10) return "rgba(16,185,129,0.7)";
    return "#10b981";
  };
  const blocks = data && data.length > 0 ? data : Array.from({ length: 42 }, (_, i) => ({ count: i % 5 }));
  return (
    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(14, 1fr)', gap: 4 }}>
      {blocks.slice(-42).map((b: any, i: number) => (
        <div key={i} style={{ width: '100%', aspectRatio: '1', borderRadius: 2, background: getColor(b.count) }} />
      ))}
    </div>
  );
}

function ActivityFeed() {
  const activities = [
    { type: 'commit', msg: 'Updated core engine', repo: 'nexus', xp: 5, time: '2m' },
    { type: 'pr', msg: 'Merged PR #12', repo: 'commitquest', xp: 30, time: '1h' },
    { type: 'quest', msg: 'Daily Quest: Done', repo: 'System', xp: 25, time: '5h' },
  ];
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
      {activities.map((a, i) => (
        <div key={i} className="flex items-center gap-4 p-2 rounded-lg hover:bg-white/5 transition-colors">
          <div style={{ fontSize: 18 }}>{a.type === 'commit' ? '󰜘' : '󰊭'}</div>
          <div style={{ flex: 1 }}>
            <div style={{ fontSize: 13, fontWeight: 700 }}>{a.msg}</div>
            <div style={{ fontSize: 11, color: 'var(--text3)' }}>{a.repo} · {a.time} ago</div>
          </div>
          <div style={{ fontSize: 12, fontWeight: 800, color: 'var(--green)' }}>+{a.xp}XP</div>
        </div>
      ))}
    </div>
  );
}

function BadgesScreen({ badges }: { badges: any[] }) {
  return (
    <div className="fade-in">
      <h1 style={{ fontSize: 24, fontWeight: 800, marginBottom: 24 }}>Badges</h1>
      <div className="grid4">
        {badges.map((b, i) => (
            <div key={i} className={`glass card text-center ${!b.earned ? 'opacity-30 grayscale' : ''}`}>
                <div style={{ fontSize: 40, marginBottom: 12 }}>{b.icon}</div>
                <div className="font-bold">{b.name}</div>
                <div className="text-xs text-zinc-500 mt-1">{b.description}</div>
                <div className="text-[10px] mt-4 font-black uppercase tracking-widest" style={{ color: b.rarity === 'EPIC' ? 'var(--accent2)' : b.rarity === 'LEGENDARY' ? 'var(--gold)' : 'var(--text3)' }}>{b.rarity}</div>
            </div>
        ))}
      </div>
    </div>
  );
}

function SquadsScreen({ squadsData, onJoin, onLeave, onCreate }: { squadsData: any, onJoin: (id: string) => void, onLeave: (id: string) => void, onCreate: (name: string, desc: string) => void }) {
  const { squads = [], userSquad = null, members = [] } = squadsData;
  const [showCreate, setShowCreate] = useState(false);
  const [name, setName] = useState("");
  const [desc, setDesc] = useState("");
  const [searchQuery, setSearchQuery] = useState("");
  const [searchResults, setSearchResults] = useState([]);

  useEffect(() => {
    if (searchQuery.length > 2) {
      const timer = setTimeout(async () => {
        const res = await fetch(`/api/users/search?q=${searchQuery}`);
        const data = await res.json();
        setSearchResults(data);
      }, 300);
      return () => clearTimeout(timer);
    } else {
        setSearchResults([]);
    }
  }, [searchQuery]);

  return (
    <div className="fade-in">
      <div className="flex justify-between items-center mb-6">
         <h1 style={{ fontSize: 24, fontWeight: 800 }}>{userSquad ? 'Your Command' : 'Find a Squad'}</h1>
         <div className="flex gap-2">
            {!userSquad && (
              <button className="glass py-2 px-4 rounded-xl text-xs font-bold" onClick={() => setShowCreate(!showCreate)}>
                {showCreate ? "Cancel" : "Create Squad"}
              </button>
            )}
         </div>
      </div>

      {/* Global Search Panel */}
      <div className="glass mb-8 p-1 flex items-center rounded-2xl border border-white/10 bg-white/5">
         <div className="px-4 text-xl">🔍</div>
         <input 
            placeholder="Search for any developer by username..." 
            className="flex-1 bg-transparent p-4 outline-none text-sm font-medium"
            value={searchQuery}
            onChange={e => setSearchQuery(e.target.value)}
          />
      </div>

      {searchResults.length > 0 && (
         <div className="glass card mb-8 p-5 border-accent2/30 shadow-2xl shadow-accent2/10">
            <h3 className="text-[10px] font-black uppercase tracking-widest mb-4 text-zinc-400 px-1">Community Results</h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
               {searchResults.map((u: any) => (
                  <div key={u.id} className="flex items-center justify-between p-4 rounded-2xl bg-white/5 border border-white/5 hover:border-white/20 transition-all group">
                     <div className="flex items-center gap-4">
                        <img src={u.avatarUrl} className="w-12 h-12 rounded-full border-2 border-white/10 group-hover:border-accent2/50 transition-all" alt="" />
                        <div>
                           <div className="font-bold text-sm">{u.name || u.login}</div>
                           <div className="text-xs text-zinc-500 font-medium">LVL {u.level} · {u.login}</div>
                        </div>
                     </div>
                     <a href={`https://github.com/${u.login}`} target="_blank" rel="noreferrer" className="text-xl opacity-0 group-hover:opacity-100 transition-opacity">🔗</a>
                  </div>
               ))}
            </div>
         </div>
      )}

      {userSquad && (
        <div className="glass card p-8 mb-12 border-accent2/20">
           <div className="flex items-center justify-between">
              <div className="flex items-center gap-6">
                 <div style={{ fontSize: 56, filter: 'drop-shadow(0 0 10px rgba(100,200,255,0.3))' }}>🛡️</div>
                 <div>
                   <h2 className="text-2xl font-black bg-gradient-to-r from-white to-zinc-400 bg-clip-text text-transparent">{userSquad.name}</h2>
                   <p className="text-zinc-500 text-sm mt-1">{userSquad.description}</p>
                   <div className="mt-4 flex gap-4 text-[10px] font-black uppercase tracking-widest">
                      <span className="bg-accent2/10 text-accent2 px-3 py-1 rounded-full border border-accent2/20">Level {userSquad.level}</span>
                      <span className="bg-white/5 text-zinc-400 px-3 py-1 rounded-full border border-white/10">{userSquad.totalMembers} Members</span>
                   </div>
                 </div>
              </div>
              <button 
                className="glass py-2 px-6 rounded-xl text-[10px] font-black uppercase tracking-tighter border border-red-500/20 text-red-400 hover:bg-red-500/10 transition-all" 
                onClick={() => onLeave(userSquad.id)}
              >
                Exit Squad
              </button>
           </div>
           
           <div className="mt-12">
              <h3 className="text-[10px] font-black uppercase tracking-widest mb-6 text-zinc-500 flex items-center gap-2">
                 <span className="w-8 h-[1px] bg-zinc-800"></span> 
                 Live Members
              </h3>
              <div className="grid3">
                 {members.map((m: any) => (
                    <div key={m.id} className="flex items-center gap-4 p-4 rounded-2xl bg-white/5 border border-white/5">
                       <img src={m.avatarUrl} className="w-10 h-10 rounded-full border border-white/10" alt="" />
                       <div>
                          <div className="text-sm font-bold">{m.login}</div>
                          <div className="text-[10px] text-zinc-500 font-bold uppercase tracking-widest">LVL {m.level}</div>
                       </div>
                    </div>
                 ))}
              </div>
           </div>
        </div>
      )}

      {/* Explore Other Squads */}
      <h3 className="text-[10px] font-black uppercase tracking-widest mb-6 text-zinc-500 flex items-center gap-2">
         <span className="w-8 h-[1px] bg-zinc-800"></span> 
         Explore All Squads
      </h3>

      {showCreate && !userSquad && (
        <div className="glass card mb-8 p-6 border-accent2/20 animate-in fade-in slide-in-from-top-4">
           <input placeholder="Squad Name (e.g. CodeWarriors)" className="w-full bg-white/5 border border-white/10 rounded-xl p-4 mb-3 text-sm outline-none focus:border-accent2/50 transition-all font-bold" value={name} onChange={e => setName(e.target.value)} />
           <textarea placeholder="Describe your squad's mission..." className="w-full bg-white/5 border border-white/10 rounded-xl p-4 mb-3 text-sm outline-none focus:border-accent2/50 transition-all min-h-[100px]" value={desc} onChange={e => setDesc(e.target.value)} />
           <button className="glass py-4 w-full rounded-xl font-black uppercase tracking-widest text-xs bg-accent2/20 border-accent2/30 hover:bg-accent2/30 transition-all" onClick={() => onCreate(name, desc)}>Initialize Squad</button>
        </div>
      )}

      <div className="grid2">
        {squads.map((s: any) => (
          <div key={s.id} className={`glass card flex items-center justify-between p-6 transition-all hover:border-white/20 ${userSquad?.id === s.id ? 'border-accent2/50 bg-accent2/5' : ''}`}>
            <div className="flex items-center gap-5">
               <div style={{ fontSize: 40 }}>🛡️</div>
               <div>
                  <div className="font-bold text-lg">{s.name}</div>
                  <div className="text-xs text-zinc-500 font-medium">{s.totalMembers} Members</div>
               </div>
            </div>
            {userSquad?.id === s.id ? (
              <span className="text-[10px] font-black uppercase text-accent2 px-4 py-2 bg-accent2/10 rounded-lg">Current</span>
            ) : (
              <button 
                className="glass py-2 px-8 rounded-xl text-xs font-black uppercase tracking-widest border-white/10 hover:border-accent2/50 hover:text-accent2 transition-all" 
                onClick={() => onJoin(s.id)}
              >
                Join
              </button>
            )}
          </div>
        ))}
      </div>
    </div>
  );
}

// ============================================================
// MAIN APP
// ============================================================

export default function CommitQuestApp() {
  const { data: session, status } = useSession();
  const { user, setUser, syncing, setSyncing, notification, showNotification } = useStore();
  const [screen, setScreen] = useState("dashboard");
  const [profileData, setProfileData] = useState<any>(null);
  const [lbData, setLbData] = useState([]);
  const [questData, setQuestData] = useState([]);
  const [badgeData, setBadgeData] = useState([]);
  const [squadsData, setSquadsData] = useState({ squads: [], userSquad: null, members: [] });

  useEffect(() => {
    if (status === "authenticated") {
      fetchProfile();
      fetchLeaderboard();
      fetchQuests();
      fetchBadges();
      fetchSquads();
    }
  }, [status]);

  async function fetchProfile() {
    try {
      const res = await fetch("/api/user/profile");
      const data = await res.json();
      if (data.user) {
        setProfileData(data);
        setUser(data.user);
      }
    } catch (err) {
      console.error("Profile fetch error", err);
    }
  }

  async function fetchLeaderboard() {
    try {
      const res = await fetch("/api/leaderboard");
      const data = await res.json();
      setLbData(data);
    } catch (err) {
      console.error("LB fetch error", err);
    }
  }

  async function fetchQuests() {
    try {
      const res = await fetch("/api/quests");
      const data = await res.json();
      setQuestData(data);
    } catch (err) {
      console.error("Quests fetch error", err);
    }
  }

  async function fetchBadges() {
    try {
      const res = await fetch("/api/badges");
      const data = await res.json();
      setBadgeData(data);
    } catch (err) {
      console.error("Badges fetch error", err);
    }
  }

  async function fetchSquads() {
    try {
      const res = await fetch("/api/squads");
      const data = await res.json();
      setSquadsData(data);
    } catch (err) {
      console.error("Squads fetch error", err);
    }
  }

  async function handleJoinSquad(squadId: string) {
    try {
      const res = await fetch("/api/squads", {
        method: "POST",
        body: JSON.stringify({ action: "join", squadId })
      });
      const data = await res.json();
      if (data.error) showNotification(data.error, "❌");
      else {
        showNotification("Joined Squad!", "🛡️");
        fetchSquads();
      }
    } catch (err) {
      showNotification("Failed to join", "❌");
    }
  }

  async function handleLeaveSquad(squadId: string) {
    try {
      const res = await fetch("/api/squads", {
        method: "POST",
        body: JSON.stringify({ action: "leave", squadId })
      });
      const data = await res.json();
      if (data.error) showNotification(data.error, "❌");
      else {
        showNotification("Left Squad", "🚪");
        fetchSquads();
      }
    } catch (err) {
      showNotification("Failed to leave", "❌");
    }
  }

  async function handleCreateSquad(name: string, description: string) {
    try {
      const res = await fetch("/api/squads", {
        method: "POST",
        body: JSON.stringify({ action: "create", name, description })
      });
      const data = await res.json();
      if (data.error) showNotification(data.error, "❌");
      else {
        showNotification("Squad Created!", "🛡️");
        fetchSquads();
      }
    } catch (err) {
      showNotification("Failed to create", "❌");
    }
  }

  async function handleSync() {
    if (syncing) return;
    setSyncing(true);
    try {
      const res = await fetch("/api/sync", { method: "POST" });
      const data = await res.json();
      if (data.success) {
        showNotification(`Synced! Gained ${data.xpGained} XP`, "⚡");
        
        // Show quest notifications with a delay
        if (data.newlyCompletedQuests && data.newlyCompletedQuests.length > 0) {
          data.newlyCompletedQuests.forEach((q: string, i: number) => {
            setTimeout(() => {
              showNotification(`Quest Completed: ${q}`, "🏆");
            }, 2000 + (i * 1500));
          });
        }
        
        await fetchProfile();
        await fetchQuests();
        await fetchLeaderboard();
      } else {
        showNotification(data.error || "Sync failed", "❌");
      }
    } catch (err) {
      showNotification("Sync failed", "❌");
    } finally {
      setSyncing(false);
    }
  }

  if (status === "loading") return <div className="min-h-screen bg-black flex items-center justify-center text-zinc-500 font-mono">LOADING...</div>;
  if (!session) return null;

  return (
    <div className="app">
      <style dangerouslySetInnerHTML={{ __html: css }} />
      <GlowOrbs />
      
      <div className="sidebar glass">
        <div className="logo">
          <div className="logo-mark">COMMIT<span>QUEST</span></div>
          <div style={{ fontSize: 10, color: "var(--text3)", letterSpacing: 2, textTransform: "uppercase", marginTop: 4 }}>Level up your code</div>
        </div>
        
        <nav className="nav">
          {[
            { id: "dashboard", icon: "🏠", label: "Dashboard" },
            { id: "quests", icon: "⚔️", label: "Quests" },
            { id: "leaderboard", icon: "🏆", label: "Leaderboard" },
            { id: "badges", icon: "🏅", label: "Badges" },
            { id: "squads", icon: "🛡️", label: "Squads" },
          ].map(item => (
            <div 
              key={item.id} 
              className={`nav-item ${screen === item.id ? "active" : ""}`}
              onClick={() => setScreen(item.id)}
            >
              <span className="nav-icon">{item.icon}</span>
              {item.label}
            </div>
          ))}
        </nav>
        
          <button className="nav-item" style={{ width: "100%", color: "var(--red)" }} onClick={() => signOut()}>
            <span className="nav-icon">🚪</span>
            Sign Out
          </button>
      </div>

      <main className="main">
        <AnimatePresence mode="wait">
          {screen === "dashboard" && (
            <motion.div key="dashboard" initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -20 }}>
              <DashboardScreen user={user} onSync={handleSync} syncing={syncing} aggregates={profileData?.dailyAggregates || []} />
            </motion.div>
          )}
          {screen === "quests" && (
            <motion.div key="quests" initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -20 }}>
              <QuestsScreen quests={questData} />
            </motion.div>
          )}
          {screen === "leaderboard" && (
            <motion.div key="leaderboard" initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -20 }}>
              <LeaderboardScreen data={lbData} />
            </motion.div>
          )}
          {screen === "badges" && (
            <motion.div key="badges" initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -20 }}>
              <BadgesScreen badges={badgeData} />
            </motion.div>
          )}
          {screen === "squads" && (
            <motion.div key="squads" initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -20 }}>
              <SquadsScreen squadsData={squadsData} onJoin={handleJoinSquad} onLeave={handleLeaveSquad} onCreate={handleCreateSquad} />
            </motion.div>
          )}
        </AnimatePresence>
      </main>
      
      <AnimatePresence>
        {notification && (
          <motion.div 
            initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }}
            className="notification glass"
          >
            <div className="flex items-center gap-3">
              <span className="text-xl">{notification.icon}</span>
              <span className="font-semibold">{notification.msg}</span>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

// --- Sub-screens ---

function DashboardScreen({ user, onSync, syncing, aggregates }: any) {
  if (!user) return <div className="animate-pulse glass card" style={{ height: 400 }} />;
  const { current, progress } = getLevelInfo(user.xp);
  
  return (
    <div className="fade-in">
      <div className="glass card" style={{ marginBottom: 24 }}>
        <div className="flex items-center justify-between" style={{ flexWrap: "wrap", gap: 24 }}>
          <div className="flex items-center gap-6">
            <motion.div className="avatar-ring" whileHover={{ scale: 1.05 }} style={{ width: 80, height: 80, borderRadius: '50%', padding: 3, background: `linear-gradient(135deg, ${current.color}, transparent)` }}>
              <img src={user.avatarUrl} alt={user.login} style={{ width: '100%', height: '100%', borderRadius: '50%', border: '2px solid #000' }} />
            </motion.div>
            <div>
              <div className="flex items-center gap-3">
                <h1 style={{ fontSize: 24, fontWeight: 800 }}>{user.name || user.login}</h1>
                <span style={{ fontSize: 10, background: `${current.color}20`, color: current.color, border: '1px solid', padding: '2px 8px', borderRadius: 4, fontWeight: 800 }}>{current.title}</span>
              </div>
              <p style={{ color: "var(--text2)", fontSize: 13, marginTop: 4 }}>@{user.login} · {user.bio}</p>
              
              <div className="flex items-center gap-4" style={{ marginTop: 16 }}>
                <LevelBadge xp={user.xp} />
                <div style={{ flex: 1, minWidth: 200 }}>
                  <div className="flex justify-between" style={{ marginBottom: 6, fontSize: 12 }}>
                    <span className="font-bold">LV {current.level}</span>
                    <span className="font-bold" style={{ color: current.color }}>{user.xp.toLocaleString()} XP</span>
                  </div>
                  <XPBar progress={progress} color={current.color} />
                </div>
              </div>
            </div>
          </div>
          
          <div className="flex items-center gap-12">
            <div className="text-center">
              <div style={{ fontSize: 32 }}>🔥</div>
              <div style={{ fontSize: 28, fontWeight: 800 }}>{user.streak}</div>
              <div style={{ fontSize: 10, color: 'var(--text3)', textTransform: 'uppercase' }}>Streak</div>
            </div>
            <button 
              className={`glass ${syncing ? 'opacity-50' : ''}`}
              onClick={onSync}
              disabled={syncing}
              style={{ padding: '12px 24px', borderRadius: 12, fontWeight: 700, background: 'var(--accent)', border: 'none' }}
            >
              {syncing ? "Syncing..." : "Sync GitHub"}
            </button>
          </div>
        </div>
      </div>

      <div className="grid4">
        {[
          { label: "Public Repos", value: user.publicRepos, color: "var(--blue)" },
          { label: "Followers", value: user.followers, color: "var(--green)" },
          { label: "Following", value: user.following, color: "var(--cyan)" },
          { label: "Streak Freezes", value: user.streakFreezes, color: "var(--red)" },
        ].map((s, i) => (
          <div key={i} className="glass card stat-card">
            <div className="stat-label">{s.label}</div>
            <div className="stat-value" style={{ color: s.color }}>{s.value}</div>
          </div>
        ))}
      </div>

      <div className="grid2" style={{ marginTop: 24 }}>
        <div className="glass card">
          <div className="stat-label mb-4" style={{ marginBottom: 16 }}>Contribution Heatmap</div>
          <HeatMap data={aggregates || []} />
        </div>
        <div className="glass card">
          <div className="stat-label mb-4" style={{ marginBottom: 16 }}>Recent Activity</div>
          <ActivityFeed />
        </div>
      </div>
    </div>
  );
}

function QuestsScreen({ quests }: any) {
  return (
    <div className="fade-in">
      <h1 style={{ fontSize: 24, fontWeight: 800, marginBottom: 24 }}>Active Quests</h1>
      {quests.length === 0 ? <div className="glass card text-zinc-500">No active quests</div> : (
        quests.map((q: any) => (
          <div key={q.id} className={`glass card quest-card ${q.completed ? 'done' : ''}`}>
             <div style={{ fontSize: 32 }}>{q.icon}</div>
             <div style={{ flex: 1 }}>
               <div style={{ fontWeight: 800, fontSize: 16 }}>{q.title}</div>
               <div style={{ fontSize: 13, color: 'var(--text2)' }}>{q.description}</div>
             </div>
             <div style={{ textAlign: 'right' }}>
                <div style={{ color: 'var(--gold)', fontWeight: 800 }}>+{q.xpReward} XP</div>
                <div style={{ fontSize: 12, color: 'var(--text3)' }}>{q.progress}/{q.target}</div>
             </div>
          </div>
        ))
      )}
    </div>
  );
}

function LeaderboardScreen({ data }: any) {
    return (
      <div className="fade-in">
        <h1 style={{ fontSize: 24, fontWeight: 800, marginBottom: 24 }}>Leaderboard</h1>
        <div className="glass card" style={{ padding: 12 }}>
            {data.map((u: any, i: number) => (
                <div key={u.id} className="lb-row">
                    <div style={{ width: 40, fontWeight: 900, color: i < 3 ? 'var(--gold)' : 'var(--text3)' }}>#{i + 1}</div>
                    <img src={u.avatarUrl} className="lb-avatar" />
                    <div style={{ flex: 1 }}>
                        <div style={{ fontWeight: 700 }}>{u.name || u.login}</div>
                        <div style={{ fontSize: 12, color: 'var(--text2)' }}>@{u.login}</div>
                    </div>
                    <div className="lb-xp">{u.xp.toLocaleString()} XP</div>
                </div>
            ))}
        </div>
      </div>
    );
}
