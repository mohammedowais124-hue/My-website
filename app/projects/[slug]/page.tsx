import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, ArrowUpRight, Github } from "lucide-react";
import { getProjectBySlug, getProjectMedia, getPublicProfile } from "@/lib/portfolio";
import { SiteHeader } from "@/components/site-header";
import { SiteFooter } from "@/components/site-footer";
import { formatDate, statusLabel } from "@/lib/utils";

type Props = { params: Promise<{ slug: string }> };

export const dynamic = "force-dynamic";

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const project = await getProjectBySlug(slug);
  return project ? { title: project.title, description: project.summary } : { title: "Project not found" };
}

export default async function ProjectDetailPage({ params }: Props) {
  const { slug } = await params;
  const [project, profile] = await Promise.all([getProjectBySlug(slug), getPublicProfile()]);
  if (!project) notFound();
  const media = await getProjectMedia(project.id);
  const lists = [
    { title: "Objectives", values: project.objectives },
    { title: "Hardware & components", values: project.hardware },
    { title: "Challenges & solutions", values: project.challenges },
    { title: "Future improvements", values: project.future_improvements },
  ].filter((item) => item.values?.length);

  return <main><SiteHeader name={profile.full_name} githubUrl={profile.github_url} showContact={Boolean(profile.email || profile.github_url || profile.linkedin_url || profile.website_url)} navItems={[{ href: "/projects", label: "Projects" }]} />
    <section className="project-detail-hero"><div className="shell"><Link href="/projects" className="back-link"><ArrowLeft size={14} /> ALL PROJECTS</Link><div className="detail-kicker"><span>{project.category}</span><span className={`status status-${project.status}`}>{statusLabel(project.status)}</span></div><h1>{project.title}<span>.</span></h1><p className="detail-summary">{project.summary}</p><div className="detail-meta"><span>STARTED / {formatDate(project.started_at)}</span><span>UPDATED / {formatDate(project.updated_at)}</span>{project.github_url ? <a href={project.github_url} target="_blank" rel="noreferrer"><Github size={14} /> VIEW SOURCE <ArrowUpRight size={13} /></a> : null}</div></div></section>
    <section className="section detail-body"><div className="shell detail-layout"><aside className="detail-aside"><div className="eyebrow">PROJECT FILE</div><div className="detail-aside-line"><span>STATUS</span><strong>{statusLabel(project.status)}</strong></div><div className="detail-aside-line"><span>DOMAIN</span><strong>{project.category}</strong></div>{project.technologies.length ? <div className="detail-tech"><span>STACK / TOOLS</span><div className="tag-list">{project.technologies.map((tech) => <span className="tag" key={tech}>{tech}</span>)}</div></div> : null}</aside><article className="detail-article">
      {project.overview ? <section><div className="eyebrow">01 / OVERVIEW</div><h2>The idea behind it.</h2><p>{project.overview}</p></section> : null}
      {project.problem_statement ? <section><div className="eyebrow">02 / PROBLEM</div><h2>Why this exists.</h2><p>{project.problem_statement}</p></section> : null}
      {project.architecture ? <section><div className="eyebrow">03 / SYSTEM DESIGN</div><h2>How it works.</h2><div className="rich-panel"><p>{project.architecture}</p></div></section> : null}
      {project.development_process ? <section><div className="eyebrow">04 / DEVELOPMENT</div><h2>From concept to implementation.</h2><p>{project.development_process}</p></section> : null}
      {lists.map((item, index) => <section key={item.title}><div className="eyebrow">{String(index + 5).padStart(2, "0")} / {item.title.toUpperCase()}</div><h2>{item.title}.</h2><ul className="detail-list">{item.values.map((value) => <li key={value}>{value}</li>)}</ul></section>)}
      {media.length ? <section><div className="eyebrow">VISUAL LOG / MEDIA</div><h2>Inside the build.</h2><div className="media-grid">{media.map((item: { id: string; public_url: string; media_type: string; alt_text: string; caption: string | null }) => item.media_type === "image" ? <figure key={item.id}><img src={item.public_url} alt={item.alt_text || project.title} loading="lazy" />{item.caption ? <figcaption>{item.caption}</figcaption> : null}</figure> : item.media_type === "video" ? <figure key={item.id}><video src={item.public_url} controls preload="metadata" />{item.caption ? <figcaption>{item.caption}</figcaption> : null}</figure> : <a key={item.id} className="document-link" href={item.public_url} target="_blank" rel="noreferrer">{item.alt_text || "Project documentation"} <ArrowUpRight size={14} /></a>)}</div></section> : null}
      {project.github_repositories?.readme ? <section><div className="eyebrow">SOURCE NOTES / README</div><h2>Repository documentation.</h2><pre className="readme-content">{project.github_repositories.readme}</pre></section> : null}
      {project.github_url ? <a href={project.github_url} target="_blank" rel="noreferrer" className="button button-primary detail-source">Explore repository <Github size={15} /><ArrowUpRight size={14} /></a> : null}
    </article></div></section>
    <SiteFooter name={profile.full_name} githubUrl={profile.github_url} websiteUrl={profile.website_url} /></main>;
}
