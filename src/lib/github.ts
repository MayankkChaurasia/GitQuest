import { graphql } from "@octokit/graphql";
import { CONFIG } from "./config";
import { isDocsCommit, isIgnoredPath, isSpamCommit, isTestCommit } from "./gamification";

export function getGithubClient(token: string) {
  return graphql.defaults({
    headers: { authorization: `token ${token}` },
  });
}

// ─── GraphQL Queries ────────────────────────────────────────

const CONTRIBUTIONS_QUERY = `
  query($login: String!, $from: DateTime!, $to: DateTime!) {
    user(login: $login) {
      contributionsCollection(from: $from, to: $to) {
        totalCommitContributions
        totalPullRequestContributions
        totalPullRequestReviewContributions
        totalIssueContributions
        commitContributionsByRepository(maxRepositories: 50) {
          repository { name isPrivate createdAt }
          contributions(first: 100) {
            nodes {
              commitCount
              occurredAt
            }
          }
        }
        pullRequestContributions(first: 100) {
          nodes {
            pullRequest {
              title
              merged
              mergedAt
              createdAt
              repository { name }
            }
          }
        }
        issueContributions(first: 100) {
          nodes {
            issue {
              title
              closedAt
              createdAt
              repository { name }
            }
          }
        }
        pullRequestReviewContributions(first: 100) {
          nodes {
            occurredAt
            pullRequest { repository { name } }
          }
        }
      }
    }
  }
`;

const RELEASES_QUERY = `
  query($login: String!, $cursor: String) {
    user(login: $login) {
      repositories(first: 20, ownerAffiliations: OWNER, orderBy: {field: PUSHED_AT, direction: DESC}) {
        nodes {
          name
          releases(first: 10, orderBy: {field: CREATED_AT, direction: DESC}, after: $cursor) {
            nodes {
              tagName
              publishedAt
              isPrerelease
            }
          }
        }
      }
    }
  }
`;

// ─── Types ──────────────────────────────────────────────────

export interface DailyActivity {
  date: string; // YYYY-MM-DD
  commits: number;
  prsOpened: number;
  prsMerged: number;
  issuesClosed: number;
  releases: number;
  reviews: number;
  docCommits: number;
  testCommits: number;
}

// ─── Fetchers ───────────────────────────────────────────────

export async function fetchContributions(
  login: string,
  token: string,
  from: Date,
  to: Date
): Promise<DailyActivity[]> {
  const client = getGithubClient(token);
  
  const data: any = await client(CONTRIBUTIONS_QUERY, {
    login,
    from: from.toISOString(),
    to: to.toISOString(),
  });

  const collection = data.user?.contributionsCollection;
  if (!collection) return [];

  // Aggregate by date
  const byDate = new Map<string, DailyActivity>();

  const ensure = (date: string): DailyActivity => {
    if (!byDate.has(date)) {
      byDate.set(date, { date, commits: 0, prsOpened: 0, prsMerged: 0, issuesClosed: 0, releases: 0, reviews: 0, docCommits: 0, testCommits: 0 });
    }
    return byDate.get(date)!;
  };

  // Commits
  for (const repoData of collection.commitContributionsByRepository) {
    const repoCreated = new Date(repoData.repository.createdAt);
    const hoursSinceCreated = (Date.now() - repoCreated.getTime()) / 3600000;
    
    // Anti-cheat: skip spam repos (very new with likely few files)
    if (hoursSinceCreated < CONFIG.antiCheat.spam_repo_threshold_hours) continue;

    for (const contrib of repoData.contributions.nodes) {
      const date = contrib.occurredAt.split("T")[0];
      const day = ensure(date);
      day.commits += contrib.commitCount;
    }
  }

  // PRs
  for (const node of collection.pullRequestContributions.nodes) {
    const pr = node.pullRequest;
    const openDate = pr.createdAt.split("T")[0];
    ensure(openDate).prsOpened++;
    if (pr.merged && pr.mergedAt) {
      const mergeDate = pr.mergedAt.split("T")[0];
      ensure(mergeDate).prsMerged++;
    }
  }

  // Issues
  for (const node of collection.issueContributions.nodes) {
    const issue = node.issue;
    if (issue.closedAt) {
      const date = issue.closedAt.split("T")[0];
      ensure(date).issuesClosed++;
    }
  }

  // Reviews
  for (const node of collection.pullRequestReviewContributions.nodes) {
    const date = node.occurredAt.split("T")[0];
    ensure(date).reviews++;
  }

  return Array.from(byDate.values());
}

export async function fetchReleases(
  login: string,
  token: string,
  since: Date
): Promise<{ date: string; count: number }[]> {
  const client = getGithubClient(token);
  const data: any = await client(RELEASES_QUERY, { login });
  
  const releasesByDate = new Map<string, number>();
  
  for (const repo of data?.user?.repositories?.nodes ?? []) {
    for (const release of repo.releases?.nodes ?? []) {
      if (!release.publishedAt || release.isPrerelease) continue;
      const releaseDate = new Date(release.publishedAt);
      if (releaseDate < since) continue;
      const date = release.publishedAt.split("T")[0];
      releasesByDate.set(date, (releasesByDate.get(date) || 0) + 1);
    }
  }

  return Array.from(releasesByDate.entries()).map(([date, count]) => ({ date, count }));
}

// Fetch commit details for heuristic analysis (doc/test detection)
export async function fetchCommitDetails(
  owner: string,
  repo: string,
  sha: string,
  token: string
): Promise<{ files: string[]; additions: number; deletions: number }> {
  const response = await fetch(
    `${CONFIG.sync.github_rest_url}/repos/${owner}/${repo}/commits/${sha}`,
    { headers: { Authorization: `token ${token}`, Accept: "application/vnd.github.v3+json" } }
  );
  if (!response.ok) return { files: [], additions: 0, deletions: 0 };
  const data = await response.json();
  return {
    files: (data.files || []).map((f: any) => f.filename),
    additions: data.stats?.additions || 0,
    deletions: data.stats?.deletions || 0,
  };
}
