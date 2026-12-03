import type { Metadata } from "next";
import { notFound } from "next/navigation";
import Link from "next/link";
import { ArrowLeft, ArrowUpRight } from "lucide-react";
import { getPublicProfile, getPublishedSectionRecords, publicSectionConfig } from "@/lib/portfolio";
import { SiteHeader } from "@/components/site-header";
import { SiteFooter } from "@/components/site-footer";


export const dynamic = "force-dynamic";

export async function generateMetadata({ params }: { params: Promise<{ section: string }> }): Promise<Metadata> {
  const { section: slug } = await params;
  const section = publicSectionConfig.find((item) => item.href.slice(1) === slug);
  return { title: section?.heading ?? "Portfolio" };
}

function displayDate(value: unknown) {
  if (typeof value !== "string" || !value) return null;
  const date = new Date(value);
  return Number.isNaN(date.valueOf()) ? null : date.toLocaleDateString("en-IN", { month: "short", year: "numeric" });
}

export default async function DynamicSectionPage({ params }: { params: Promise<{ section: string }> }) {
  const { section: slug } = await params;
  const section = publicSectionConfig.find((item) => item.href.slice(1) === slug);
  if (!section) notFound();
  const [profile, records] = await Promise.all([getPublicProfile(), getPublishedSectionRecords(section.table)]);
  if (!records.length) notFound();
  const headingParts = section.heading.split(" & ");
  return <main><SiteHeader name={profile.full_name} githubUrl={profile.github_url} showContact={Boolean(profile.email || profile.github_url || profile.linkedin_url || profile.website_url)} navItems={[{ href: section.href, label: section.label }]} />
    <section className="page-hero"><div className="shell"><Link href="/" className="back-link"><ArrowLeft size={14} /> BACK TO HOME</Link><div className="eyebrow">{section.label.toUpperCase()} / INDEX</div><h1>{headingParts.length > 1 ? <>{headingParts[0]}<br /><em>{headingParts.slice(1).join(" & ")}.</em></> : <>{section.heading}.</>}</h1><p>A curated record of work, learning and experiences that have shaped the engineering journey.</p><div className="page-meta"><span>{String(records.length).padStart(2, "0")} PUBLISHED ENTRIES</span></div></div></section>
    <section className="section"><div className="shell record-list">{records.map((record: Record<string, unknown>, index: number) => {
      const title = String(record.title ?? record.name ?? record.qualification ?? "Untitled entry");
      const subtitle = String(record.organization ?? record.issuer ?? record.venue ?? record.category ?? record.institution ?? record.organizer ?? "");
      const description = String(record.description ?? record.abstract ?? record.field_of_study ?? "");
      const date = displayDate(record.start_date ?? record.issued_on ?? record.published_on ?? record.event_date ?? record.end_date);
      const doi = typeof record.doi === "string" ? record.doi.trim() : "";
      const doiUrl = doi ? (doi.startsWith("http://") || doi.startsWith("https://") ? doi : `https://doi.org/${doi.replace(/^doi:/i, "")}`) : null;
      const externalUrl = typeof record.url === "string" && record.url ? record.url : typeof record.credential_url === "string" && record.credential_url ? record.credential_url : doiUrl;
      const attachmentUrl = typeof record.attachment_url === "string" ? record.attachment_url : null;
      const authors = Array.isArray(record.authors) ? record.authors.map(String).join(", ") : "";
      return <article className="record-row" key={String(record.id ?? index)}><div className="record-number">{String(index + 1).padStart(2, "0")}</div><div className="record-content"><div className="eyebrow">{subtitle || section.label}{date ? ` / ${date}` : ""}</div><h2>{title}</h2>{authors ? <p className="record-authors">{authors}</p> : null}{description ? <p>{description}</p> : null}{typeof record.level === "string" && record.level ? <span className="skill-level">{record.level}</span> : null}{Array.isArray(record.skills) && record.skills.length ? <div className="tag-list">{record.skills.map((skill) => <span className="tag" key={String(skill)}>{String(skill)}</span>)}</div> : null}<div className="record-actions">{externalUrl ? <a href={externalUrl} className="record-link" target="_blank" rel="noreferrer" aria-label={`Open ${title} link`}>External link <ArrowUpRight size={14} /></a> : null}{attachmentUrl ? <a href={attachmentUrl} className="record-link" target="_blank" rel="noreferrer" aria-label={`Open ${title} document`}>View document <ArrowUpRight size={14} /></a> : null}</div></div></article>;
    })}</div></section>
    <SiteFooter name={profile.full_name} githubUrl={profile.github_url} websiteUrl={profile.website_url} /></main>;
}
