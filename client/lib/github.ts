import "server-only";
import { unstable_cache, updateTag } from "next/cache";
import saved from "@/data/github.json";
import type { GitHubDay } from "@/types/portfolio";

export type PublicRepo = {
  name: string;
  description: string | null;
  language: string | null;
  createdAt: string;
  updatedAt: string;
  stars: number;
};

export type Snapshot = {
  login: string;
  updatedAt: string;
  days: GitHubDay[];
  repos: PublicRepo[];
};

const levels = ["NONE", "FIRST_QUARTILE", "SECOND_QUARTILE", "THIRD_QUARTILE", "FOURTH_QUARTILE"];
const query = `query Activity($login: String!, $cursor: String, $calendar: Boolean!) {
  user(login: $login) {
    contributionsCollection @include(if: $calendar) {
      contributionCalendar {
        totalContributions
        weeks { contributionDays { date contributionCount contributionLevel } }
      }
    }
    repositories(first: 100, after: $cursor, privacy: PUBLIC, ownerAffiliations: [OWNER]) {
      totalCount
      pageInfo { hasNextPage endCursor }
      nodes { visibility name description primaryLanguage { name } createdAt updatedAt stargazerCount }
    }
  }
}`;

type Page = {
  contributionsCollection?: {
    contributionCalendar: {
      totalContributions: number;
      weeks: { contributionDays: { date: string; contributionCount: number; contributionLevel: string }[] }[];
    };
  };
  repositories: {
    totalCount: number;
    pageInfo: { hasNextPage: boolean; endCursor: string | null };
    nodes: (Pick<PublicRepo, "name" | "description" | "createdAt" | "updatedAt"> & {
      visibility: string;
      primaryLanguage: { name: string } | null;
      stargazerCount: number;
    })[];
  };
};

async function download(login: string): Promise<Snapshot> {
  const token = process.env.GITHUB_TOKEN?.trim();
  if (!token) throw new Error("GITHUB_TOKEN is missing");
  const signal = AbortSignal.timeout(10000);
  const repos: PublicRepo[] = [];
  let days: GitHubDay[] = [];
  let cursor: string | null = null;
  do {
    const response = await fetch("https://api.github.com/graphql", {
      method: "POST",
      redirect: "error",
      cache: "no-store",
      headers: { Authorization: `Bearer ${token}`, "Content-Type": "application/json" },
      body: JSON.stringify({ query, variables: { login, cursor, calendar: !cursor } }),
      signal,
    });
    if (!response.ok) throw new Error("GitHub request failed");
    const result: { data?: { user?: Page }; errors?: unknown[] } = await response.json();
    const user = result.data?.user;
    if (!user || result.errors?.length) throw new Error("Incomplete GitHub data");

    if (!cursor) {
      const calendar = user.contributionsCollection!.contributionCalendar;
      days = calendar.weeks.flatMap(week => week.contributionDays.map(day => ({
        date: day.date, count: day.contributionCount, level: levels.indexOf(day.contributionLevel),
      })));
      if (!days.length || days.some(d => d.level < 0 || !Number.isSafeInteger(d.count) || d.count < 0)
          || days.reduce((sum, day) => sum + day.count, 0) !== calendar.totalContributions)
        throw new Error("Incomplete calendar");
    }

    const { nodes, pageInfo, totalCount } = user.repositories;
    for (const repo of nodes) {
      if (repo.visibility !== "PUBLIC" || !Number.isSafeInteger(repo.stargazerCount))
        throw new Error("Unexpected repository data");
      repos.push({
        name: repo.name, description: repo.description, language: repo.primaryLanguage?.name ?? null,
        createdAt: repo.createdAt, updatedAt: repo.updatedAt, stars: repo.stargazerCount,
      });
    }
    cursor = pageInfo.hasNextPage ? pageInfo.endCursor : null;
    if (!cursor && new Set(repos.map(r => r.name)).size !== totalCount)
      throw new Error("Incomplete repository list");
  } while (cursor);
  return { login, updatedAt: new Date().toISOString(), days, repos };
}

// Only a fully validated result enters the Next data cache. A failed background
// revalidation leaves the previous entry intact. The saved copy covers cold starts.
// The server action expires the tag at the end of its request. Keep its
// successful read available to repopulate the cache without a second API call.
let latest: Snapshot | undefined;

function cached(login: string) {
  return unstable_cache(
    async () => {
      if (latest?.login === login && Date.now() - Date.parse(latest.updatedAt) < 3600_000)
        return latest;
      latest = await download(login);
      return latest;
    },
    ["github-public-v1", login],
    { revalidate: 3600, tags: [`github:${login}`] },
  )();
}

export async function getGitHubData(login: string): Promise<Snapshot | null> {
  try {
    return await cached(login);
  } catch {
    if (latest?.login === login) return latest;
    return saved.login === login ? saved : null;
  }
}

export async function refreshGitHub(login: string) {
  latest = await download(login);
  updateTag(`github:${login}`);
  return latest;
}
