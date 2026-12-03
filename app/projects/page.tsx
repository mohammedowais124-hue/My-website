import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { ArrowLeft } from "lucide-react";
import Link from "next/link";
import { getPublicProfile, getPublishedProjects } from "@/lib/portfolio";
import { SiteHeader } from "@/components/site-header";
import { SiteFooter } from "@/components/site-footer";
import { ProjectCard } from "@/components/project-card";

export const dynamic = "force-dynamic";

export const metadata: Metadata = { title: "Projects" };

export default async function ProjectsPage() {
  const [profile, projects] = await Promise.all([getPublicProfile(), getPublishedProjects()]);
  if (!projects.length) notFound();
  return <main><SiteHeader name={profile.full_name} githubUrl={profile.github_url} showContact={Boolean(profile.email || profile.github_url || profile.linkedin_url || profile.website_url)} navItems={[{ href: "/projects", label: "Projects" }]} />
    <section className="page-hero"><div className="shell"><Link href="/" className="back-link"><ArrowLeft size={14} /> BACK TO HOME</Link><div className="eyebrow">ENGINEERING WORK / INDEX</div><h1>Projects &<br /><em>experiments.</em></h1><p>A selection of things designed, built, tested and improved. Each project is a work in progress in its own way.</p><div className="page-meta"><span>{String(projects.length).padStart(2, "0")} PUBLISHED PROJECTS</span><span>LAST UPDATED / {new Date(projects[0].updated_at).toLocaleDateString("en-IN", { month: "short", year: "numeric" })}</span></div></div></section>
    <section className="section"><div className="shell"><div className="project-grid">{projects.map((project, index) => <ProjectCard key={project.id} project={project} index={index} />)}</div></div></section>
    <SiteFooter name={profile.full_name} githubUrl={profile.github_url} websiteUrl={profile.website_url} /></main>;
}
