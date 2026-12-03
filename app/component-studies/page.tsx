import type { Metadata } from "next";
import Link from "next/link";
import { ArrowLeft, ArrowUpRight, Camera, Cpu } from "lucide-react";
import { notFound } from "next/navigation";
import { getPublicProfile, getPublishedComponentStudies, getPublishedProjects } from "@/lib/portfolio";
import { SiteHeader } from "@/components/site-header";
import { SiteFooter } from "@/components/site-footer";

export const dynamic = "force-dynamic";
export const metadata: Metadata = { title: "Component Studies", description: "Photo-based hardware investigations and annotated component notes." };

export default async function ComponentStudiesPage() {
  const [profile, studies, projects] = await Promise.all([getPublicProfile(), getPublishedComponentStudies(), getPublishedProjects()]);
  if (!studies.length) notFound();
  const navItems = [...(projects.length ? [{ href: "/projects", label: "Projects" }] : []), { href: "/component-studies", label: "Component Studies" }];
  return <main className="component-studies-page">
    <SiteHeader name={profile.full_name} githubUrl={profile.github_url} navItems={navItems} showContact={Boolean(profile.email || profile.github_url || profile.linkedin_url || profile.website_url)} />
    <section className="page-hero component-studies-hero"><div className="shell"><Link href="/" className="back-link"><ArrowLeft size={14} /> BACK TO HOME</Link><div className="eyebrow">HARDWARE NOTEBOOK / FIELD RECORDS</div><h1>Look closer.<br /><em>Understand more.</em></h1><p>Small investigations into the hardware behind the things we use and build. Five views at most, with each identified component mapped to its place in the assembly.</p><div className="component-studies-hero-meta"><span><Cpu size={13} /> {studies.length.toString().padStart(2, "0")} STUDIES</span><span><Camera size={13} /> PHOTO-LED INSPECTIONS</span><span><span className="caption-mark" /> CLICK TO INSPECT</span></div></div></section>
    <section className="section component-studies-index"><div className="shell"><div className="component-studies-index-heading"><div><div className="eyebrow">THE WORKBENCH / INDEX 01</div><h2>Parts of the <em>bigger picture.</em></h2></div><p>Every marker connects a visible part to its purpose, role and technical notes.</p></div><div className="component-studies-grid">{studies.map((study, index) => <Link key={study.id} href={`/component-studies/${study.slug}`} className="component-study-card"><div className="component-study-card-image">{study.cover_url ? <img src={study.cover_url} alt={`${study.title} inspection`} /> : <div className="component-study-card-placeholder"><Cpu size={36} /></div>}<span className="component-study-card-index">STUDY / {String(index + 1).padStart(2, "0")}</span><span className="component-study-card-open"><ArrowUpRight size={17} /></span></div><div className="component-study-card-copy"><div className="component-study-card-meta"><span>{study.category}</span><span>{study.difficulty}</span></div><h3>{study.title}</h3><p>{study.summary}</p><div className="component-study-card-foot"><span>{study.model || "Hardware investigation"}</span><strong>Inspect study <ArrowUpRight size={13} /></strong></div></div></Link>)}</div></div></section>
    <SiteFooter name={profile.full_name} githubUrl={profile.github_url} websiteUrl={profile.website_url} />
  </main>;
}
