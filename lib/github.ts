import { unstable_cache } from "next/cache";
import { profile } from "@/data/portfolio";

export type Repository = {
  id: number; name: string; full_name: string; description: string | null; html_url: string;
  homepage: string | null; stargazers_count: number; forks_count: number; updated_at: string;
  language: string | null; topics: string[]; fork: boolean; archived: boolean; readme_url?: string;
  languages?: Record<string, number>; readme_excerpt?: string; category: string;
};

export type PublicActivity = { type: string; created_at: string; repo: { name: string }; payload: { commits?: unknown[]; ref_type?: string; action?: string } };

const headers: HeadersInit = {
  Accept: "application/vnd.github+json",
  "X-GitHub-Api-Version": "2022-11-28",
  "User-Agent": "NikhilSahuPortfolio",
  ...(process.env.GITHUB_TOKEN ? { Authorization: `Bearer ${process.env.GITHUB_TOKEN}` } : {}),
};

function categorize(repo: Pick<Repository, "name" | "description" | "language" | "topics"> & { readme_excerpt?: string }) {
  const words = `${repo.name} ${repo.description ?? ""} ${repo.language ?? ""} ${repo.topics.join(" ")} ${repo.readme_excerpt ?? ""}`.toLowerCase();
  if (/leetcode|dsa|competitive|algorithm|problem.?solv/.test(words)) return "DSA & Competitive Programming";
  if (/data|analyt|sales|sql|pandas|jupyter/.test(words)) return "Data & Analytics";
  if (/ai|bot|automat|gpt|openrouter/.test(words)) return "AI & Automation";
  if (/react|frontend|html|css|ui/.test(words)) return "Frontend Development";
  if (/node|express|django|backend|api/.test(words)) return "Backend Development";
  if (/full.?stack|chat|mern/.test(words)) return "Full Stack Development";
  return "Academic & Other Projects";
}

async function request<T>(url: string): Promise<T | null> {
  try {
    const response = await fetch(url, { headers, signal: AbortSignal.timeout(8000), next: { revalidate: 3600 } });
    if (!response.ok) return null;
    return (await response.json()) as T;
  } catch {
    return null;
  }
}

async function getRepositoryIndexUncached(): Promise<Repository[]> {
  const all: Repository[] = [];
  for (let page = 1; page <= 100; page++) {
    const repos = await request<Repository[]>(`https://api.github.com/users/nikhilsahu2005/repos?per_page=100&page=${page}&type=owner&sort=updated`);
    if (!repos?.length) break;
    all.push(...repos);
    if (repos.length < 100) break;
  }
  return all.map((repo) => ({ ...repo, languages: repo.language ? { [repo.language]: 1 } : {}, category: categorize(repo) }));
}

export const getRepositoryIndex = unstable_cache(getRepositoryIndexUncached, ["github-repository-index-nikhilsahu2005"], {
  revalidate: 3600,
  tags: ["github-repository-index"],
});

async function getAllRepositories(): Promise<Repository[]> {
  const all = await getRepositoryIndex();
  if (!all.length) return [];
  let cursor = 0;
  const enrich = async () => {
    while (cursor < all.length) {
      const index = cursor++;
      const repo = all[index];
      const [languages, readme] = await Promise.all([
        request<Record<string, number>>(`https://api.github.com/repos/${repo.full_name}/languages`),
        request<{ html_url?: string; content?: string; encoding?: string }>(`https://api.github.com/repos/${repo.full_name}/readme`),
      ]);
      repo.languages = languages ?? (repo.language ? { [repo.language]: 1 } : {});
      repo.readme_url = readme?.html_url;
      if (readme?.content && readme.encoding === "base64") {
        const text = Buffer.from(readme.content, "base64").toString("utf8");
        repo.readme_excerpt = text.split(/\r?\n/).map((line) => line.trim())
          .filter((line) => line && !line.startsWith("#") && !line.startsWith("!") && !line.startsWith("[") && !line.startsWith("<"))
          .join(" ").replace(/[`*_]/g, "").slice(0, 240);
      }
      repo.category = categorize(repo);
    }
  };
  await Promise.all(Array.from({ length: Math.min(5, all.length) }, enrich));
  return all;
}

export const getRepositories = unstable_cache(getAllRepositories, ["github-repositories-nikhilsahu2005"], {
  revalidate: 3600,
  tags: ["github-repositories"],
});

async function getPublicActivity(): Promise<PublicActivity[]> {
  return (await request<PublicActivity[]>("https://api.github.com/users/nikhilsahu2005/events/public?per_page=100")) ?? [];
}

export const getRecentPublicActivity = unstable_cache(getPublicActivity, ["github-public-activity-nikhilsahu2005"], {
  revalidate: 3600,
  tags: ["github-public-activity"],
});

export function fallbackRepositories(): Repository[] {
  return profile.projects.filter((project) => project.github).map((project, index) => ({
    id: index + 1,
    name: project.github!.split("/").pop()!,
    full_name: `nikhilsahu2005/${project.github!.split("/").pop()!}`,
    description: project.description,
    html_url: project.github!, homepage: project.demo, stargazers_count: 0, forks_count: 0,
    updated_at: "", language: project.tech[0], topics: project.tech.map((t) => t.toLowerCase()),
    fork: false, archived: false, category: categorize({ name: project.name, description: project.description, language: project.tech[0], topics: [] }),
  }));
}

export async function getRepositoryBySlug(slug: string) {
  const repos = await getRepositories();
  return repos.find((repo) => repo.name.toLowerCase() === slug.toLowerCase()) ?? null;
}
