import { dbRepo, getDb } from "../src/lib/db";

async function main() {
  console.log("🌱 Seeding CommitQuest (lowdb) database...");

  const db = await getDb();

  // Seed Quest Templates
  const quests = [
    // Daily
    { type: "DAILY", title: "Morning Coder", description: "Push 1 meaningful commit", icon: "🌅", xpReward: 25, condition: { field: "commits", op: "gte", value: 1 }, sortOrder: 1 },
    { type: "DAILY", title: "Issue Slayer", description: "Close 1 issue", icon: "⚔️", xpReward: 20, condition: { field: "issuesClosed", op: "gte", value: 1 }, sortOrder: 2 },
    { type: "DAILY", title: "Doc Writer", description: "Update README or docs", icon: "📝", xpReward: 30, condition: { field: "docCommits", op: "gte", value: 1 }, sortOrder: 3 },
    { type: "DAILY", title: "Test Architect", description: "Write 1 test commit", icon: "🧪", xpReward: 35, condition: { field: "testCommits", op: "gte", value: 1 }, sortOrder: 4 },
    { type: "DAILY", title: "PR Opener", description: "Open a pull request", icon: "🔀", xpReward: 20, condition: { field: "prsOpened", op: "gte", value: 1 }, sortOrder: 5 },
    // Weekly
    { type: "WEEKLY", title: "Merge Storm", description: "Merge 3 PRs this week", icon: "🌪️", xpReward: 120, condition: { field: "prsMerged", op: "gte", value: 3 }, sortOrder: 1 },
    { type: "WEEKLY", title: "Release Day", description: "Ship 1 release", icon: "🚀", xpReward: 150, condition: { field: "releases", op: "gte", value: 1 }, sortOrder: 2 },
    { type: "WEEKLY", title: "Bug Terminator", description: "Close 5 issues", icon: "🐛", xpReward: 100, condition: { field: "issuesClosed", op: "gte", value: 5 }, sortOrder: 3 },
    { type: "WEEKLY", title: "Review Guru", description: "Submit 3 code reviews", icon: "👁️", xpReward: 90, condition: { field: "reviews", op: "gte", value: 3 }, sortOrder: 4 },
    // Special
    { type: "SPECIAL", title: "Streak Legend", description: "Maintain a 30-day streak", icon: "🔥", xpReward: 500, condition: { field: "streak", op: "gte", value: 30 }, sortOrder: 1 },
    { type: "SPECIAL", title: "Century Commits", description: "Push 100 commits total", icon: "💯", xpReward: 300, condition: { field: "totalCommits", op: "gte", value: 100 }, sortOrder: 2 },
    { type: "SPECIAL", title: "Prestige", description: "Reach Level 10", icon: "⚡", xpReward: 1000, condition: { field: "level", op: "gte", value: 10 }, sortOrder: 3 },
  ];

  for (const q of quests) {
    const id = q.title.toLowerCase().replace(/\s+/g, "-");
    const index = db.data.questTemplates.findIndex((t: any) => t.id === id);
    if (index === -1) {
      db.data.questTemplates.push({
        ...q,
        id,
        isActive: true,
        createdAt: new Date().toISOString()
      });
    } else {
      db.data.questTemplates[index] = { ...db.data.questTemplates[index], ...q };
    }
  }
  
  await db.write();
  console.log(`✅ Seeded ${quests.length} quest templates`);

  // Seed Badges
  const badges = [
    { name: "First Blood", description: "Push your first ever commit", icon: "🩸", rarity: "COMMON", condition: { field: "totalCommits", op: "gte", value: 1 } },
    { name: "Streak Master", description: "Maintain a 7-day streak", icon: "🔥", rarity: "RARE", condition: { field: "streak", op: "gte", value: 7 } },
    { name: "PR Sniper", description: "Merge 10 pull requests", icon: "🎯", rarity: "RARE", condition: { field: "totalPrsMerged", op: "gte", value: 10 } },
    { name: "Release God", description: "Ship 5 releases", icon: "🚀", rarity: "EPIC", condition: { field: "totalReleases", op: "gte", value: 5 } },
    { name: "Night Owl", description: "Push a commit after midnight UTC", icon: "🦉", rarity: "COMMON", condition: { field: "nightCommit", op: "eq", value: true } },
    { name: "Bug Exterminator", description: "Close 25 issues", icon: "🐛", rarity: "EPIC", condition: { field: "totalIssuesClosed", op: "gte", value: 25 } },
    { name: "Open Source Hero", description: "Contribute to 10+ public repos", icon: "🌍", rarity: "LEGENDARY", condition: { field: "uniquePublicRepos", op: "gte", value: 10 } },
    { name: "The Architect", description: "Reach Level 10 (Prestige I)", icon: "⚡", rarity: "LEGENDARY", condition: { field: "level", op: "gte", value: 10 } },
    { name: "Doc Legend", description: "Update docs 20 times", icon: "📚", rarity: "RARE", condition: { field: "totalDocCommits", op: "gte", value: 20 } },
    { name: "Test Champion", description: "Write 15 test commits", icon: "🧪", rarity: "RARE", condition: { field: "totalTestCommits", op: "gte", value: 15 } },
  ];

  for (const b of badges) {
    const id = b.name.toLowerCase().replace(/\s+/g, "-");
    const index = db.data.badges.findIndex((x: any) => x.id === id);
    if (index === -1) {
      db.data.badges.push({
        ...b,
        id,
        isActive: true
      });
    } else {
      db.data.badges[index] = { ...db.data.badges[index], ...b };
    }
  }
  
  await db.write();
  console.log(`✅ Seeded ${badges.length} badges`);
  console.log("🎮 CommitQuest lowdb seed complete!");
}

main().catch(console.error);
