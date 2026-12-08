import type { Metadata } from "next";
import { ArrowLeft, ArrowUpRight } from "lucide-react";
import Link from "next/link";
import {
  getPublicProfile,
  getPublishedJourney,
  getPublishedProjects,
  getPublishedSectionLinks,
} from "@/lib/portfolio";
import { hardwareTeardowns } from "@/lib/teardowns";
import { sensorItems } from "@/lib/sensors";
import { SiteHeader } from "@/components/site-header";
import { SiteFooter } from "@/components/site-footer";
import { ProjectCard } from "@/components/project-card";

export const dynamic = "force-dynamic";

export const metadata: Metadata = { title: "Projects" };

export default async function ProjectsPage() {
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
    <main>
      <SiteHeader
        name={profile.full_name}
        githubUrl={profile.github_url}
        showContact={hasContact}
        navItems={navItems}
      />
      <section className="page-hero">
        <div className="shell">
          <Link href="/" className="back-link">
            <ArrowLeft size={14} /> BACK TO HOME
          </Link>
          <div className="eyebrow">ENGINEERING WORK / INDEX</div>
          <h1>
            Projects &amp;
            <br />
            <em>experiments.</em>
          </h1>
          <p>
            A selection of things designed, built, tested and improved. Each project is a work in
            progress in its own way.
          </p>
          <div className="page-meta">
            <span>{String(projects.length).padStart(2, "0")} PUBLISHED PROJECTS</span>
            <span>{String(hardwareTeardowns.length).padStart(2, "0")} HARDWARE TEARDOWNS</span>
            <span>{String(sensorItems.length).padStart(2, "0")} SENSORS</span>
            {projects.length ? (
              <span>
                LAST UPDATED /{" "}
                {new Date(projects[0].updated_at).toLocaleDateString("en-IN", {
                  month: "short",
                  year: "numeric",
                })}
              </span>
            ) : null}
          </div>
        </div>
      </section>

      <section className="section">
        <div className="shell">
          <div className="projects-subcollections">
            <Link href="/projects/teardowns" className="teardown-banner-link">
              <div>
                <div className="eyebrow">SUB-COLLECTION / {String(hardwareTeardowns.length).padStart(2, "0")} ITEMS</div>
                <h2>Hardware Teardowns</h2>
              </div>
              <span className="card-arrow" aria-hidden="true">
                <ArrowUpRight size={16} />
              </span>
            </Link>

            <Link href="/projects/sensors" className="teardown-banner-link">
              <div>
                <div className="eyebrow">SUB-COLLECTION / {String(sensorItems.length).padStart(2, "0")} ITEMS</div>
                <h2>Sensors</h2>
              </div>
              <span className="card-arrow" aria-hidden="true">
                <ArrowUpRight size={16} />
              </span>
            </Link>
          </div>

          {projects.length ? (
            <div className="project-grid">
              {projects.map((project, index) => (
                <ProjectCard key={project.id} project={project} index={index} />
              ))}
            </div>
          ) : null}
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
