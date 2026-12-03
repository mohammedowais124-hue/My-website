import Link from "next/link";
import { ArrowUpRight, Cpu, FileCheck2, FolderGit2, Globe2, Layers3 } from "lucide-react";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import { GitHubSyncButton } from "@/components/github-sync-button";

async function countRows(supabase: Awaited<ReturnType<typeof createSupabaseServerClient>>, table: string) {
  const { count } = await supabase.from(table).select("id", { count: "exact", head: true });
  return count ?? 0;
}

export default async function AdminDashboardPage() {
  const supabase = await createSupabaseServerClient();
  const [projects, published, repos, timeline, experiences, certifications, publications, componentStudies] = await Promise.all([
    countRows(supabase, "projects"),
    supabase.from("projects").select("id", { count: "exact", head: true }).eq("is_published", true),
    countRows(supabase, "github_repositories"),
    countRows(supabase, "journey_entries"),
    countRows(supabase, "experiences"),
    countRows(supabase, "certifications"),
    countRows(supabase, "publications"),
    countRows(supabase, "component_studies"),
  ]);
  const statCards = [
    { label: "Portfolio projects", value: projects, note: `${published.count ?? 0} published`, icon: Layers3 },
    { label: "GitHub repositories", value: repos, note: "Discovered in your account", icon: FolderGit2 },
    { label: "Journey entries", value: timeline, note: "Milestones and progress", icon: FileCheck2 },
    { label: "Career & learning", value: experiences + certifications + publications, note: "Experience, credentials & research", icon: Globe2 },
    { label: "Component studies", value: componentStudies, note: "Annotated hardware investigations", icon: Cpu },
  ];

  return <div className="admin-content">
    <div className="admin-page-header"><div><div className="eyebrow">CONTROL ROOM / OVERVIEW</div><h1>Good to see you.</h1><p>Your engineering portfolio, at a glance.</p></div><GitHubSyncButton /></div>
    <div className="admin-stats">{statCards.map(({ label, value, note, icon: Icon }) => <div className="admin-stat" key={label}><div className="admin-stat-top"><span>{label}</span><Icon size={17} /></div><strong>{String(value).padStart(2, "0")}</strong><small>{note}</small></div>)}</div>
    <div className="admin-dashboard-grid">
      <section className="admin-panel"><div className="admin-panel-heading"><div><div className="eyebrow">CONTENT / MANAGEMENT</div><h2>Keep the record moving.</h2></div></div><div className="admin-action-list">
        <Link href="/admin/projects"><span className="action-icon"><FolderGit2 size={17} /></span><span><strong>Manage projects</strong><small>Review repositories, edit project stories and publish work.</small></span><ArrowUpRight size={16} /></Link>
        <Link href="/admin/component-studies"><span className="action-icon"><Cpu size={17} /></span><span><strong>Document hardware components</strong><small>Build photo-based component studies with clickable annotations.</small></span><ArrowUpRight size={16} /></Link>
        <Link href="/admin/journey"><span className="action-icon"><FileCheck2 size={17} /></span><span><strong>Update engineering journey</strong><small>Record a new milestone, experiment or learning update.</small></span><ArrowUpRight size={16} /></Link>
        <Link href="/admin/entries"><span className="action-icon"><Globe2 size={17} /></span><span><strong>Add experience and achievements</strong><small>Manage internships, certifications, research and events.</small></span><ArrowUpRight size={16} /></Link>
        <Link href="/admin/profile"><span className="action-icon"><Layers3 size={17} /></span><span><strong>Edit public profile</strong><small>Update your introduction and contact information.</small></span><ArrowUpRight size={16} /></Link>
      </div></section>
      <aside className="admin-panel admin-panel-dark"><div className="eyebrow">PUBLISHING PRINCIPLE</div><h2>Discovered is not the same as published.</h2><p>GitHub repositories stay private in your control room until you turn them into portfolio projects and explicitly publish them.</p><div className="panel-status"><span className="availability-dot" /> PUBLIC CONTENT IS CURATED</div></aside>
    </div>
  </div>;
}
