import type { Metadata } from "next";
import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { notFound } from "next/navigation";
import { getPublicProfile, getPublishedJourney } from "@/lib/portfolio";
import { SiteHeader } from "@/components/site-header";
import { SiteFooter } from "@/components/site-footer";

export const dynamic = "force-dynamic";

export const metadata: Metadata = { title: "Engineering Journey" };

export default async function JourneyPage() {
  const [profile, entries] = await Promise.all([getPublicProfile(), getPublishedJourney()]);
  if (!entries.length) notFound();
  return <main><SiteHeader name={profile.full_name} githubUrl={profile.github_url} showContact={Boolean(profile.email || profile.github_url || profile.linkedin_url || profile.website_url)} navItems={[{ href: "/journey", label: "Journey" }]} />
    <section className="page-hero"><div className="shell"><Link href="/" className="back-link"><ArrowLeft size={14} /> BACK TO HOME</Link><div className="eyebrow">NOTES FROM THE PROCESS / LOG 001</div><h1>The work behind<br /><em>the work.</em></h1><p>A timeline of projects, learning, experiments and milestones. Not just outcomes — the decisions and iterations that shape them.</p></div></section>
    <section className="section"><div className="shell timeline">{entries.map((entry) => <article className="timeline-entry" key={entry.id}><div className="timeline-date">{new Date(entry.occurred_on).toLocaleDateString("en-IN", { day: "2-digit", month: "short", year: "numeric" })}</div><div className="timeline-marker" /><div className="timeline-content"><div className="eyebrow">{entry.entry_type}</div><h2>{entry.title}</h2><p>{entry.description}</p></div></article>)}</div></section>
    <SiteFooter name={profile.full_name} githubUrl={profile.github_url} websiteUrl={profile.website_url} /></main>;
}
