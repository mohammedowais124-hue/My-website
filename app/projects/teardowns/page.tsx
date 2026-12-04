import type { Metadata } from "next";
import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import {
  getPublicProfile,
  getPublishedJourney,
  getPublishedProjects,
  getPublishedSectionLinks,
} from "@/lib/portfolio";
import { hardwareTeardowns } from "@/lib/teardowns";
import { SiteHeader } from "@/components/site-header";
import { SiteFooter } from "@/components/site-footer";
import { TeardownGallery } from "@/components/teardown-gallery";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Hardware Teardowns",
  description: "Hardware and appliance teardowns photographed up close.",
};

export default async function HardwareTeardownsPage() {
  const [profile, projects, journey, sections] = await Promise.all([
    getPublicProfile(),
    getPublishedProjects(),
    getPublishedJourney(),
    getPublishedSectionLinks(),
  ]);

  const navItems = [
    { href: "/projects", label: "Projects" },
    ...(journey.length ? [{ href: "/journey", label: "Journey" }] : []),
    ...sections.map((section) => ({ href: section.href, label: section.label })),
    ...(profile.biography ? [{ href: "/#about", label: "About" }] : []),
  ];

  const hasContact = Boolean(
    profile.email || profile.github_url || profile.linkedin_url || profile.website_url
  );

  return (
    <main className="teardowns-page">
      <SiteHeader
        name={profile.full_name}
        githubUrl={profile.github_url}
        navItems={navItems}
        showContact={hasContact}
      />

      <section className="page-hero teardowns-hero">
        <div className="shell">
          <Link href={projects.length ? "/projects" : "/"} className="back-link">
            <ArrowLeft size={14} /> {projects.length ? "ALL PROJECTS" : "BACK TO HOME"}
          </Link>
          <div className="eyebrow">PROJECTS / HARDWARE TEARDOWNS</div>
          <h1>
            Hardware
            <br />
            <em>teardowns.</em>
          </h1>
          <div className="page-meta">
            <span>{String(hardwareTeardowns.length).padStart(2, "0")} TEARDOWNS</span>
            <span>
              {String(
                hardwareTeardowns.reduce((sum, item) => sum + item.partsBreakdown.length, 0)
              ).padStart(2, "0")}{" "}
              LABELED PARTS
            </span>
            <span>CLICK ANY PIN OR PART TO INSPECT</span>
          </div>
        </div>
      </section>

      <section className="section teardowns-section">
        <div className="shell">
          <TeardownGallery items={hardwareTeardowns} />
        </div>
      </section>

      <SiteFooter
        name={profile.full_name}
        githubUrl={profile.github_url}
        websiteUrl={profile.website_url}
      />
    </main>
  );
}
