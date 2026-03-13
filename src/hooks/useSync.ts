import { useStore } from "@/store/useStore";
export function useSync() {
  const { setSyncing, showNotification, updateXP } = useStore();
  const sync = async () => {
    setSyncing(true);
    try {
      const res = await fetch("/api/sync", { method: "POST" });
      const data = await res.json();
      if (!res.ok) { showNotification(res.status === 429 ? `Rate limited. Retry in ${data.retryAfter}s` : "Sync failed", "❌"); return; }
      updateXP(data.totalXP);
      showNotification(`+${data.xpGained} XP synced!`, "⚡");
    } catch { showNotification("Network error", "❌"); } finally { setSyncing(false); }
  };
  return { sync };
}
