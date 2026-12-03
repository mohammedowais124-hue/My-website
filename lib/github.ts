const API = "https://api.github.com";

export type GitHubRepository = {
  id: number;
  name: string;
  full_name: string;
  html_url: string;
  description: string | null;
  private: boolean;
  archived: boolean;
  fork: boolean;
  language: string | null;
  topics?: string[];
  default_branch: string;
  created_at: string;
  updated_at: string;
  pushed_at: string | null;
  stargazers_count: number;
  watchers_count: number;
  forks_count: number;
  homepage: string | null;
  owner: { login: string };
};

function headers() {
  const token = process.env.GITHUB_TOKEN;
  if (!token) throw new Error("GITHUB_TOKEN is not configured on the server.");
  return {
    Accept: "application/vnd.github+json",
    Authorization: `Bearer ${token}`,
    "X-GitHub-Api-Version": "2022-11-28",
    "User-Agent": "engineering-portfolio-sync",
  };
}

async function githubFetch<T>(path: string): Promise<T> {
  const response = await fetch(`${API}${path}`, {
    headers: headers(),
    cache: "no-store",
  });
  if (!response.ok) {
    const detail = await response.text();
    throw new Error(`GitHub API ${response.status}: ${detail.slice(0, 240)}`);
  }
  return (await response.json()) as T;
}

export async function discoverRepositories(username: string) {
  const repositories: GitHubRepository[] = [];
  for (let page = 1; page <= 10; page += 1) {
    const batch = await githubFetch<GitHubRepository[]>(
      `/user/repos?visibility=all&affiliation=owner&sort=updated&per_page=100&page=${page}`,
    );
    repositories.push(...batch.filter((repo) => repo.owner.login.toLowerCase() === username.toLowerCase()));
    if (batch.length < 100) break;
  }
  return repositories;
}

export async function getRepository(owner: string, repo: string) {
  return githubFetch<GitHubRepository>(
    `/repos/${encodeURIComponent(owner)}/${encodeURIComponent(repo)}`,
  );
}

export async function getRepositoryLanguages(owner: string, repo: string) {
  try {
    return await githubFetch<Record<string, number>>(
      `/repos/${encodeURIComponent(owner)}/${encodeURIComponent(repo)}/languages`,
    );
  } catch {
    return {};
  }
}

export async function getRepositoryReadme(owner: string, repo: string) {
  try {
    const response = await fetch(
      `${API}/repos/${encodeURIComponent(owner)}/${encodeURIComponent(repo)}/readme`,
      { headers: { ...headers(), Accept: "application/vnd.github.raw+json" }, cache: "no-store" },
    );
    if (!response.ok) return null;
    return (await response.text()).slice(0, 80_000);
  } catch {
    return null;
  }
}
