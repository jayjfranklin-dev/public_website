import { site } from "@/content/site";

export type Repo = {
  name: string;
  description: string | null;
  url: string;
  homepage: string | null;
  language: string | null;
  stars: number;
  updated: string;
  topics: string[];
};

/**
 * Public repositories for the configured GitHub user, refreshed hourly.
 * Set GITHUB_TOKEN in Amplify's environment variables to raise GitHub's rate limit (optional).
 */
export async function getRepos(): Promise<Repo[]> {
  if (!site.githubUser) return [];
  const headers: Record<string, string> = { Accept: "application/vnd.github+json" };
  if (process.env.GITHUB_TOKEN) headers.Authorization = `Bearer ${process.env.GITHUB_TOKEN}`;
  try {
    const res = await fetch(
      `https://api.github.com/users/${site.githubUser}/repos?sort=updated&per_page=100`,
      { headers, next: { revalidate: 3600 } },
    );
    if (!res.ok) return [];
    const data = (await res.json()) as Record<string, unknown>[];
    return data
      .filter((r) => !r.fork && !r.archived && !site.githubExclude.includes(String(r.name)))
      .map((r) => ({
        name: String(r.name),
        description: (r.description as string) ?? null,
        url: String(r.html_url),
        homepage: (r.homepage as string) || null,
        language: (r.language as string) ?? null,
        stars: Number(r.stargazers_count ?? 0),
        updated: String(r.pushed_at ?? r.updated_at),
        topics: (r.topics as string[]) ?? [],
      }));
  } catch {
    return [];
  }
}
