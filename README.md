# <img src="./public/assets/images/hero.png" width="100%" alt="CommitQuest Hero" />

<div align="center">
  <h3><b>CommitQuest</b> — Level up your code life.</h3>
  <p>Transform your GitHub contributions into a legendary RPG experience.</p>
  
  <p>
    <img src="https://img.shields.io/badge/Maintained%3F-yes-6B21A8?style=for-the-badge" alt="Maintained" />
    <img src="https://img.shields.io/badge/Made%20with-Next.js-000000?style=for-the-badge&logo=next.js" alt="Next.js" />
    <img src="https://img.shields.io/badge/Gaming-XP-22C55E?style=for-the-badge" alt="Gaming" />
    <img src="https://img.shields.io/badge/Glassmorphism-Tier_1-EC4899?style=for-the-badge" alt="Design" />
  </p>
</div>

---

## 🌌 Introduction

**CommitQuest** is a gamified productivity platform that tracks your real-world GitHub activity and converts it into XP, levels, and achievements. Whether you're pushing a single commit or merging a complex PR, CommitQuest rewards your consistency and craftsmanship.

## 🚀 Key Features

### 💎 Premium Dashboard
A state-of-the-art glassmorphism interface featuring real-time contribution heatmaps, level progress, and active streaks.
<img src="./public/assets/images/dashboard.png" width="100%" alt="Dashboard Screenshot" />

### ⚔️ Epic Quests
Daily and weekly challenges that push you to be a better developer. From "Morning Coder" to "Bug Terminator," every quest is a chance to earn massive XP.
<img src="./public/assets/images/quests.png" width="100%" alt="Quests Screenshot" />

### 🏆 Global Leaderboard
Compete with developers worldwide. Rise through the ranks and prove your dominance in the GitHub ecosystem.
<img src="./public/assets/images/leaderboard.png" width="100%" alt="Leaderboard Screenshot" />

### 🏅 Achievement Badges
Collect rare and legendary badges for your milestones. Unlock 'First Blood', 'PR Sniper', and more.
<img src="./public/assets/images/badges.png" width="100%" alt="Badges Screenshot" />

### 🛡️ Squad Wars & Social
Form squads with your friends, search for elite developers, and dominate collective challenges. Includes a **Global User Search**, real-time member tracking, and easy room management.
<img src="./public/assets/images/squads.png" width="100%" alt="Squads Screenshot" />

---

## 🛠️ Technical Stack

| Category | Technology |
| :--- | :--- |
| **Frontend** | [Next.js 14](https://nextjs.org/), [Framer Motion](https://www.framer.com/motion/), [Lucide Icons](https://lucide.dev/) |
| **Logic** | TypeScript, GitHub GraphQL API, NextAuth.js |
| **Database** | LowDB (JSON Powered Local Storage) |
| **Styling** | Vanilla CSS (Custom Glassmorphism Engine) |

---

## ⚡ Quick Start

### 1. Prerequisites
- Node.js 18+
- A GitHub OAuth Application ([Tutorial](https://docs.github.com/en/apps/oauth-apps/building-oauth-apps/creating-an-oauth-app))

### 2. Installation
```bash
git clone https://github.com/MayankkChaurasia/commitquest.git
cd commitquest
npm install
```

### 3. Environment Setup
Create a `.env.local` file:
```env
GITHUB_CLIENT_ID=your_id
GITHUB_CLIENT_SECRET=your_secret
NEXTAUTH_URL=http://localhost:3000
NEXTAUTH_SECRET=your_generated_secret
CRON_SECRET=your_cron_secret
```

### 4. Run Development
```bash
npm run dev
```

---

<div align="center">
  <p>Built with ❤️ by <b>Mayank Chaurasia</b></p>
  <p><i>Phase II: AI-Powered Code Analysis & Voice Commands Coming Soon.</i></p>
</div>
