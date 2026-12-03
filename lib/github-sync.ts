import type { SupabaseClient } from "@supabase/supabase-js";
import { discoverRepositories, getRepositoryLanguages, getRepositoryReadme } from "@/lib/github";

/** Pull repository metadata into the private inventory without publishing projects. */
export async function syncGithubRepositoryInventory(supabase: SupabaseClient, username: string) {
  const repositories = await discoverRepositories(username);
  let synced = 0;
  const errors: string[] = [];

  // Enrich in small batches to avoid creating a burst of GitHub API traffic.
  for (let offset = 0; offset < repositories.length; offset += 4) {
    const batch = repositories.slice(offset, offset + 4);
    const rows = await Promise.all(batch.map(async (repo) => {
      const [languages, readme] = await Promise.all([
        getRepositoryLanguages(repo.owner.login, repo.name),
        getRepositoryReadme(repo.owner.login, repo.name),
      ]);
      return {
        github_id: repo.id,
        full_name: repo.full_name,
        name: repo.name,
        owner_login: repo.owner.login,
        html_url: repo.html_url,
        description: repo.description,
        primary_language: repo.language,
        languages,
        topics: repo.topics ?? [],
        readme,
        default_branch: repo.default_branch,
        homepage: repo.homepage,
        stars: repo.stargazers_count,
        forks: repo.forks_count,
        repo_private: repo.private,
        is_archived: repo.archived,
        is_fork: repo.fork,
        github_created_at: repo.created_at,
        github_updated_at: repo.updated_at,
        github_pushed_at: repo.pushed_at,
        last_synced_at: new Date().toISOString(),
        updated_at: new Date().toISOString(),
      };
    }));

    const { error } = await supabase.from("github_repositories").upsert(rows, { onConflict: "github_id" });
    if (error) {
      errors.push(error.message);
      continue;
    }
    synced += rows.length;

    const { data: savedRepos, error: lookupError } = await supabase
      .from("github_repositories")
      .select("id,github_id,html_url,repo_private")
      .in("github_id", batch.map((repo) => repo.id));
    if (lookupError) {
      errors.push(lookupError.message);
      continue;
    }
    for (const savedRepo of savedRepos ?? []) {
      const { error: projectError } = await supabase.from("projects")
        .update({ github_url: savedRepo.repo_private ? null : savedRepo.html_url })
        .eq("github_repo_id", savedRepo.id);
      if (projectError) errors.push(projectError.message);
    }
  }

  return { synced, discovered: repositories.length, errors };
}
