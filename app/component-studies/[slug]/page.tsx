import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, ArrowUpRight, Cpu } from "lucide-react";
import { getPublicProfile, getPublishedComponentStudy, getPublishedComponentStudies, getPublishedProjects } from "@/lib/portfolio";
import { SiteHeader } from "@/components/site-header";
import { SiteFooter } from "@/components/site-footer";
import { ComponentStudyViewer } from "@/components/component-study-viewer";

export const dynamic = "force-dynamic";

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params;
  const study = await getPublishedComponentStudy(slug);
  return { title: study?.title ?? "Component Study", description: study?.summary ?? "Hardware investigation" };
}

export default async function ComponentStudyDetailPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const [profile, study, studies, projects] = await Promise.all([getPublicProfile(), getPublishedComponentStudy(slug), getPublishedComponentStudies(), getPublishedProjects()]);
  if (!study) notFound();
  const navItems = [...(projects.length ? [{ href: "/projects", label: "Projects" }] : []), ...(studies.length ? [{ href: "/component-studies", label: "Component Studies" }] : [])];
  const mappedParts = (study.images ?? []).reduce((sum, image) => sum + image.parts.length, 0);
  return <main className="component-study-detail-page">
    <SiteHeader name={profile.full_name} githubUrl={profile.github_url} navItems={navItems} showContact={Boolean(profile.email || profile.github_url || profile.linkedin_url || profile.website_url)} />
    <section className="component-study-detail-hero"><div className="shell"><Link href="/component-studies" className="back-link"><ArrowLeft size={14} /> ALL COMPONENT STUDIES</Link><div className="eyebrow">{study.category.toUpperCase()} / HARDWARE FIELD NOTE</div><h1>{study.title}</h1><p>{study.summary}</p><div className="component-study-detail-meta"><span><Cpu size={13} /> {study.model || "Hardware investigation"}</span><span>{study.difficulty.toUpperCase()} LEVEL</span><span>{(study.images ?? []).length} PHOTO FRAMES</span><span>{mappedParts} MAPPED COMPONENTS</span></div></div></section>
    <section className="section component-study-inspection"><div className="shell"><div className="component-study-inspection-heading"><div><div className="eyebrow">INSPECTION TABLE / INTERACTIVE VIEW</div><h2>Tap a point.<br /><em>Trace its purpose.</em></h2></div><div className="component-study-inspection-copy"><p>Switch between the inspection photographs. Select a numbered marker or a component in the frame index to see what it is and how it contributes to the assembly.</p>{study.overview ? <p>{study.overview}</p> : null}</div></div><ComponentStudyViewer study={study} /><div className="component-study-return"><Link href="/component-studies">Explore other component studies <ArrowUpRight size={14} /></Link></div></div></section>
    <SiteFooter name={profile.full_name} githubUrl={profile.github_url} websiteUrl={profile.website_url} />
  </main>;
}
