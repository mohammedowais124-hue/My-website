import Link from "next/link";
import { ArrowUpRight, Plus } from "lucide-react";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import { GitHubSyncButton } from "@/components/github-sync-button";
import { RepositoryImportButton } from "@/components/repository-import-button";
import { statusLabel } from "@/lib/utils";

export default async function AdminProjectsPage() {
  const supabase = await createSupabaseServerClient();
  const [{ data: projects }, { data: repositories }] = await Promise.all([
    supabase.from("projects").select("id,title,slug,status,is_published,is_featured,updated_at,github_repo_id").order("updated_at", { ascending: false }),
    supabase.from("github_repositories").select("id,github_id,name,full_name,description,primary_language,topics,stars,repo_private,is_archived,html_url,github_updated_at").order("github_updated_at", { ascending: false }),
  ]);
  return <div className="admin-content">
    <div className="admin-page-header"><div><div className="eyebrow">WORKSPACE / PROJECTS</div><h1>Projects & repositories.</h1><p>Discover code on GitHub, then curate the work you want people to see.</p></div><div className="header-button-group"><GitHubSyncButton /><Link className="button button-primary" href="/admin/projects/new"><Plus size={15} /> New project</Link></div></div>
    <section className="admin-panel"><div className="admin-panel-heading"><div><div className="eyebrow">PUBLISHED & DRAFTED CONTENT</div><h2>Portfolio projects <span className="count-pill">{projects?.length ?? 0}</span></h2></div></div>
      {projects?.length ? <div className="admin-table-wrap"><table className="admin-table"><thead><tr><th>Project</th><th>Status</th><th>Visibility</th><th>Updated</th><th /></tr></thead><tbody>{projects.map((project) => <tr key={project.id}><td><strong>{project.title}</strong><small>/{project.slug}{project.is_featured ? " · Featured" : ""}</small></td><td><span className={`status status-${project.status}`}>{statusLabel(project.status)}</span></td><td><span className={project.is_published ? "visibility-live" : "visibility-draft"}>{project.is_published ? "Public" : "Draft"}</span></td><td>{new Date(project.updated_at).toLocaleDateString("en-IN", { day: "2-digit", month: "short", year: "numeric" })}</td><td><Link href={`/admin/projects/${project.id}`} className="table-link">Edit <ArrowUpRight size={13} /></Link></td></tr>)}</tbody></table></div> : <div className="admin-empty">No portfolio projects yet. Create one manually or turn a discovered repository into a draft.</div>}
    </section>
    <section className="admin-panel"><div className="admin-panel-heading"><div><div className="eyebrow">GITHUB / DISCOVERY INBOX</div><h2>Repositories <span className="count-pill">{repositories?.length ?? 0}</span></h2><p>Private inventory. Nothing here is visible on your public website.</p></div></div>
      {repositories?.length ? <div className="repo-list">{repositories.map((repo) => <div className="repo-row" key={repo.id}><div className="repo-icon"><span>{repo.name.slice(0, 1).toUpperCase()}</span></div><div className="repo-main"><div className="repo-title-line"><strong>{repo.full_name}</strong>{repo.repo_private ? <span className="repo-private">PRIVATE</span> : null}{repo.is_archived ? <span className="repo-private">ARCHIVED</span> : null}</div><p>{repo.description || "No repository description."}</p><div className="repo-meta">{repo.primary_language ? <span>{repo.primary_language}</span> : null}<span>★ {repo.stars}</span><span>Updated {repo.github_updated_at ? new Date(repo.github_updated_at).toLocaleDateString("en-IN", { day: "2-digit", month: "short", year: "numeric" }) : "—"}</span><a href={repo.html_url} target="_blank" rel="noreferrer">Open GitHub <ArrowUpRight size={12} /></a></div></div><RepositoryImportButton repositoryId={repo.id} alreadyImported={projects?.some((project) => project.github_repo_id === repo.id) ?? false} /></div>)}</div> : <div className="admin-empty">No repositories discovered yet. Use Sync GitHub to import repository metadata.</div>}
    </section>
  </div>;
}
