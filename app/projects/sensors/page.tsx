import type { Metadata } from "next";
import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import {
  getPublicProfile,
  getPublishedJourney,
  getPublishedProjects,
  getPublishedSectionLinks,
} from "@/lib/portfolio";
import { sensorItems } from "@/lib/sensors";
import { SiteHeader } from "@/components/site-header";
import { SiteFooter } from "@/components/site-footer";
import { SensorGallery } from "@/components/sensor-gallery";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Sensors",
  description: "Hands-on electronic sensor tests and plain-language notes on how each sensor works.",
};

export default async function SensorsPage() {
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
    <main className="sensors-page">
      <SiteHeader
        name={profile.full_name}
        githubUrl={profile.github_url}
        navItems={navItems}
        showContact={hasContact}
      />

      <section className="page-hero sensors-hero">
        <div className="shell">
          <Link href={projects.length ? "/projects" : "/"} className="back-link">
            <ArrowLeft size={14} /> {projects.length ? "ALL PROJECTS" : "BACK TO HOME"}
          </Link>
          <div className="eyebrow">PROJECTS / SENSORS</div>
          <h1>
            Sensors &amp;
            <br />
            <em>how they work.</em>
          </h1>
          <p>
            Bench tests of common electronic sensors wired to an Arduino, paired with simple notes
            on the physical principle behind each one.
          </p>
          <div className="page-meta">
            <span>{String(sensorItems.length).padStart(2, "0")} SENSORS</span>
            <span>ARDUINO UNO R4 &amp; ESP32 BENCH TESTS</span>
            <span>SELECT ANY PHOTO TO INSPECT</span>
          </div>
        </div>
      </section>

      <section className="section sensors-section">
        <div className="shell">
          <SensorGallery items={sensorItems} />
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
