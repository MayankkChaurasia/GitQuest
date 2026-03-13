import { JSONFilePreset } from 'lowdb/node';
import { v4 as uuidv4 } from 'uuid';

// --- Schema Definitions ---

export type QuestType = 'DAILY' | 'WEEKLY' | 'SPECIAL';
export type BadgeRarity = 'COMMON' | 'RARE' | 'EPIC' | 'LEGENDARY';

export interface User {
  id: string;
  githubId: string;
  login: string;
  name?: string | null;
  email?: string | null;
  avatarUrl?: string | null;
  bio?: string | null;
  publicRepos: number;
  followers: number;
  following: number;
  githubToken?: string | null;
  xp: number;
  level: number;
  streak: number;
  streakFreezes: number;
  lastActiveDay?: string | null;
  lastSyncedAt?: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface DailyAggregate {
  id: string;
  userId: string;
  date: string; // YYYY-MM-DD
  commits: number;
  prsOpened: number;
  prsMerged: number;
  issuesClosed: number;
  releases: number;
  reviews: number;
  docCommits: number;
  testCommits: number;
  xpEarned: number;
  rawData?: any;
}

export interface QuestTemplate {
  id: string;
  type: QuestType;
  title: string;
  description: string;
  icon: string;
  xpReward: number;
  condition: any;
  isActive: boolean;
  sortOrder: number;
  createdAt: string;
}

export interface QuestProgress {
  id: string;
  userId: string;
  templateId: string;
  periodKey: string;
  progress: number;
  target: number;
  completed: boolean;
  completedAt?: string | null;
  xpAwarded: boolean;
  createdAt: string;
}

export interface Badge {
  id: string;
  name: string;
  description: string;
  icon: string;
  rarity: BadgeRarity;
  condition: any;
  isActive: boolean;
}

export interface UserBadge {
  id: string;
  userId: string;
  badgeId: string;
  earnedAt: string;
}

export interface Squad {
  id: string;
  name: string;
  description: string;
  avatarUrl?: string | null;
  level: number;
  xp: number;
  totalMembers: number;
  creatorId: string;
  createdAt: string;
  updatedAt: string;
}

export interface SquadMember {
  id: string;
  squadId: string;
  userId: string;
  role: 'LEADER' | 'MEMBER';
  joinedAt: string;
}

export interface Data {
  users: User[];
  dailyAggregates: DailyAggregate[];
  questTemplates: QuestTemplate[];
  questProgress: QuestProgress[];
  badges: Badge[];
  userBadges: UserBadge[];
  squads: Squad[];
  squadMembers: SquadMember[];
}

// --- DB Client ---

const defaultData: Data = {
  users: [],
  dailyAggregates: [],
  questTemplates: [],
  questProgress: [],
  badges: [],
  userBadges: [],
  squads: [],
  squadMembers: [],
};

// Singleton DB instance
let db: any = null;

export async function getDb() {
  if (!db) {
    db = await JSONFilePreset<Data>('db.json', defaultData);
    
    // Migration: ensure missing keys from newer schema exist
    let needsWrite = false;
    if (!db.data.squads) { db.data.squads = []; needsWrite = true; }
    if (!db.data.squadMembers) { db.data.squadMembers = []; needsWrite = true; }
    if (!db.data.badges) { db.data.badges = []; needsWrite = true; }
    if (!db.data.userBadges) { db.data.userBadges = []; needsWrite = true; }
    
    if (needsWrite) await db.write();
  }
  return db;
}

// --- Repository-like Helpers ---

export const dbRepo = {
  users: {
    async findById(id: string) {
      const db = await getDb();
      return db.data.users.find((u: User) => u.id === id) || null;
    },
    async findByGithubId(githubId: string) {
      const db = await getDb();
      return db.data.users.find((u: User) => u.githubId === githubId) || null;
    },
    async search(query: string) {
      const db = await getDb();
      const q = query.toLowerCase();
      return db.data.users.filter((u: User) => 
        u.login.toLowerCase().includes(q) || (u.name && u.name.toLowerCase().includes(q))
      ).slice(0, 10);
    },
    async upsert(githubId: string, data: Partial<User>) {
      const db = await getDb();
      const index = db.data.users.findIndex((u: User) => u.githubId === githubId);
      const now = new Date().toISOString();
      
      if (index !== -1) {
        db.data.users[index] = { ...db.data.users[index], ...data, updatedAt: now };
      } else {
        const newUser: User = {
          id: uuidv4(),
          githubId,
          login: data.login || '',
          name: data.name,
          email: data.email,
          avatarUrl: data.avatarUrl,
          bio: data.bio,
          publicRepos: data.publicRepos || 0,
          followers: data.followers || 0,
          following: data.following || 0,
          githubToken: data.githubToken,
          xp: 0,
          level: 1,
          streak: 0,
          streakFreezes: 1,
          createdAt: now,
          updatedAt: now,
          ...data
        };
        db.data.users.push(newUser);
      }
      await db.write();
      return this.findByGithubId(githubId);
    },
    async update(id: string, data: Partial<User>) {
      const db = await getDb();
      const index = db.data.users.findIndex((u: User) => u.id === id);
      if (index !== -1) {
        db.data.users[index] = { ...db.data.users[index], ...data, updatedAt: new Date().toISOString() };
        await db.write();
        return db.data.users[index];
      }
      return null;
    }
  },
  dailyAggregates: {
    async findByUserAndDate(userId: string, date: string) {
      const db = await getDb();
      return db.data.dailyAggregates.find((d: DailyAggregate) => d.userId === userId && d.date === date) || null;
    },
    async findByUserId(userId: string) {
      const db = await getDb();
      return db.data.dailyAggregates.filter((d: DailyAggregate) => d.userId === userId);
    },
    async upsert(userId: string, date: string, data: Partial<DailyAggregate>) {
      const db = await getDb();
      const index = db.data.dailyAggregates.findIndex((d: DailyAggregate) => d.userId === userId && d.date === date);
      
      if (index !== -1) {
        db.data.dailyAggregates[index] = { ...db.data.dailyAggregates[index], ...data };
      } else {
        const newAgg: DailyAggregate = {
          id: uuidv4(),
          userId,
          date,
          commits: data.commits || 0,
          prsOpened: data.prsOpened || 0,
          prsMerged: data.prsMerged || 0,
          issuesClosed: data.issuesClosed || 0,
          releases: data.releases || 0,
          reviews: data.reviews || 0,
          docCommits: data.docCommits || 0,
          testCommits: data.testCommits || 0,
          xpEarned: data.xpEarned || 0,
          ...data
        };
        db.data.dailyAggregates.push(newAgg);
      }
      await db.write();
    }
  },
  questTemplates: {
    async getAllActive() {
      const db = await getDb();
      return db.data.questTemplates.filter((t: QuestTemplate) => t.isActive).sort((a: any, b: any) => a.sortOrder - b.sortOrder);
    }
  },
  questProgress: {
    async findUnique(userId: string, templateId: string, periodKey: string) {
      const db = await getDb();
      return db.data.questProgress.find((p: QuestProgress) => p.userId === userId && p.templateId === templateId && p.periodKey === periodKey) || null;
    },
    async upsert(userId: string, templateId: string, periodKey: string, data: Partial<QuestProgress>) {
      const db = await getDb();
      const index = db.data.questProgress.findIndex((p: QuestProgress) => p.userId === userId && p.templateId === templateId && p.periodKey === periodKey);
      
      if (index !== -1) {
        db.data.questProgress[index] = { ...db.data.questProgress[index], ...data };
      } else {
        const newProg: QuestProgress = {
          id: uuidv4(),
          userId,
          templateId,
          periodKey,
          progress: data.progress || 0,
          target: data.target || 0,
          completed: data.completed || false,
          xpAwarded: data.xpAwarded || false,
          createdAt: new Date().toISOString(),
          ...data
        };
        db.data.questProgress.push(newProg);
      }
      await db.write();
    }
  },
  badges: {
    async getAll() {
      const db = await getDb();
      return db.data.badges;
    },
    async findEarnedByUser(userId: string) {
      const db = await getDb();
      return db.data.userBadges.filter((ub: UserBadge) => ub.userId === userId);
    },
    async award(userId: string, badgeId: string) {
      const db = await getDb();
      const existing = db.data.userBadges.find((ub: UserBadge) => ub.userId === userId && ub.badgeId === badgeId);
      if (!existing) {
        db.data.userBadges.push({
          id: uuidv4(),
          userId,
          badgeId,
          earnedAt: new Date().toISOString()
        });
        await db.write();
        return true;
      }
      return false;
    }
  },
  squads: {
    async getAll() {
      const db = await getDb();
      return db.data.squads;
    },
    async findById(id: string) {
      const db = await getDb();
      return db.data.squads.find((s: Squad) => s.id === id) || null;
    },
    async findByUserId(userId: string) {
      const db = await getDb();
      const membership = db.data.squadMembers.find((m: SquadMember) => m.userId === userId);
      if (!membership) return null;
      return db.data.squads.find((s: Squad) => s.id === membership.squadId) || null;
    },
    async create(name: string, description: string, creatorId: string) {
      const db = await getDb();
      const now = new Date().toISOString();
      const newSquad: Squad = {
        id: uuidv4(),
        name,
        description,
        level: 1,
        xp: 0,
        totalMembers: 1,
        creatorId,
        createdAt: now,
        updatedAt: now
      };
      db.data.squads.push(newSquad);
      db.data.squadMembers.push({
        id: uuidv4(),
        squadId: newSquad.id,
        userId: creatorId,
        role: 'LEADER',
        joinedAt: now
      });
      await db.write();
      return newSquad;
    },
    async join(squadId: string, userId: string) {
      const db = await getDb();
      const existing = db.data.squadMembers.find((m: SquadMember) => m.userId === userId);
      if (existing) throw new Error("User already in a squad");

      const squad = db.data.squads.find((s: Squad) => s.id === squadId);
      if (!squad) throw new Error("Squad not found");

      db.data.squadMembers.push({
        id: uuidv4(),
        squadId,
        userId,
        role: 'MEMBER',
        joinedAt: new Date().toISOString()
      });
      squad.totalMembers += 1;
      await db.write();
      return squad;
    },
    async leave(squadId: string, userId: string) {
      const db = await getDb();
      const index = db.data.squadMembers.findIndex((m: SquadMember) => m.squadId === squadId && m.userId === userId);
      if (index === -1) throw new Error("Membership not found");

      db.data.squadMembers.splice(index, 1);
      
      const squad = db.data.squads.find((s: Squad) => s.id === squadId);
      if (squad) {
        squad.totalMembers = Math.max(0, squad.totalMembers - 1);
        if (squad.totalMembers === 0) {
          // Optional: delete empty squads
          db.data.squads = db.data.squads.filter((s: Squad) => s.id !== squadId);
        }
      }
      await db.write();
      return true;
    },
    async findMembers(squadId: string) {
      const db = await getDb();
      const memberships = db.data.squadMembers.filter((m: SquadMember) => m.squadId === squadId);
      const userIds = memberships.map((m: SquadMember) => m.userId);
      return db.data.users.filter((u: User) => userIds.includes(u.id));
    }
  }
};
