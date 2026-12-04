import Link from "next/link";
import { ArrowDown, ArrowUpRight, Cpu, Github, MoveUpRight } from "lucide-react";
import { getPublicProfile, getPublishedJourney, getPublishedProjects, getPublishedSectionLinks } from "@/lib/portfolio";
import { ProjectCard } from "@/components/project-card";
import { SiteHeader } from "@/components/site-header";
import { SiteFooter } from "@/components/site-footer";

export const dynamic = "force-dynamic";

export default async function HomePage() {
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
    ...(profile.biography ? [{ href: "#about", label: "About" }] : []),
  ];
  const featured = projects.filter((project) => project.is_featured);
  const visibleProjects = (featured.length ? featured : projects).slice(0, 3);
  const githubUrl = profile.github_url;
  const firstSectionAnchor = projects.length ? "#work" : journey.length ? "#journey" : sections.length ? "#sections" : profile.biography ? "#about" : "#footer";
  const hasContact = Boolean(profile.email || githubUrl || profile.linkedin_url || profile.website_url);

  return (
    <main>
      <SiteHeader name={profile.full_name} githubUrl={githubUrl} navItems={navItems} showContact={hasContact} />
      <section className="hero-section">
        <div className="hero-grid" aria-hidden="true" />
        <div className="shell hero-layout">
          <div className="hero-copy">
            {profile.avatar_url ? <img className="hero-avatar" src={profile.avatar_url} alt={`${profile.full_name} profile`} /> : null}
            <div className="availability"><span className="availability-dot" /> ENGINEERING IN MOTION <span className="availability-line" /></div>
            <h1>{profile.full_name}<span className="hero-period">.</span><br /><em>Building what&apos;s next.</em></h1>
            <p className="hero-description">{profile.headline}</p>
            <p className="hero-intro">{profile.introduction}</p>
            <div className="hero-actions">
              {projects.length ? (
                <Link href="/projects" className="button button-primary">Explore projects <ArrowUpRight size={16} /></Link>
              ) : (
                <Link href="/projects/teardowns" className="button button-primary">Hardware teardowns <ArrowUpRight size={16} /></Link>
              )}
              {githubUrl ? <a href={githubUrl} target="_blank" rel="noreferrer" className="button button-outline"><Github size={16} /> GitHub profile</a> : null}
              {profile.email ? <a href={`mailto:${profile.email}`} className="button button-outline">Get in touch <ArrowUpRight size={15} /></a> : null}
            </div>
          </div>
          <div className="hero-visual" aria-label="Abstract technical illustration">
            <div className="visual-topline"><span>FIG. 001 / SYSTEMS THINKING</span><span>01—∞</span></div>
            <div className="orbital orbital-one"><span /></div>
            <div className="orbital orbital-two"><span /></div>
            <div className="orbital orbital-three"><span /></div>
            <div className="visual-core"><Cpu size={34} strokeWidth={1.15} /><span>BUILD<br />ITERATE<br />REFINE</span></div>
            <div className="visual-coordinates">X 01.00<br />Y 00.00</div>
            <div className="visual-caption"><span className="caption-mark" /> A PRACTICE OF MAKING</div>
            <div className="visual-crosshair crosshair-a" /><div className="visual-crosshair crosshair-b" />
          </div>
        </div>
        <div className="shell hero-bottom"><span>MECHATRONICS / SOFTWARE / SYSTEMS</span><a href={firstSectionAnchor}>SCROLL TO EXPLORE <ArrowDown size={13} /></a><span className="hero-edition">PORTFOLIO / 2026—</span></div>
      </section>

      {visibleProjects.length ? (
        <section className="section section-work" id="work">
          <div className="shell">
            <div className="section-heading">
              <div><div className="eyebrow">SELECTED WORK / 01</div><h2>Built with <em>intent.</em></h2></div>
              <Link href="/projects" className="text-link">All projects <ArrowUpRight size={15} /></Link>
            </div>
            <div className="project-grid">{visibleProjects.map((project, index) => <ProjectCard key={project.id} project={project} index={index} />)}</div>
          </div>
        </section>
      ) : null}

      {journey.length ? (
        <section className="section section-journey" id="journey">
          <div className="shell journey-preview">
            <div><div className="eyebrow">THE PROCESS / 02</div><h2>Progress is a <em>practice.</em></h2><p>A running record of experiments, learning curves, decisions and milestones.</p><Link href="/journey" className="text-link">Follow the journey <ArrowUpRight size={15} /></Link></div>
            <div className="journey-preview-list">{journey.slice(0, 3).map((entry) => <div className="journey-preview-item" key={entry.id}><span>{new Date(entry.occurred_on).getFullYear()}</span><div><strong>{entry.title}</strong><p>{entry.description}</p></div><MoveUpRight size={15} /></div>)}</div>
          </div>
        </section>
      ) : null}

      {sections.length ? (
        <section className="section section-explore" id="sections"><div className="shell"><div className="section-heading"><div><div className="eyebrow">MORE TO EXPLORE / 03</div><h2>The wider <em>picture.</em></h2></div></div><div className="section-link-grid">{sections.map((section) => <Link href={section.href} key={section.href} className="section-link-card"><span>{String(section.count).padStart(2, "0")}</span><strong>{section.heading}</strong><ArrowUpRight size={16} /></Link>)}</div></div></section>
      ) : null}

      {profile.biography ? (
        <section className="section section-about" id="about">
          <div className="shell about-layout"><div><div className="eyebrow">A LITTLE CONTEXT / 03</div><h2>Curiosity, then <em>craft.</em></h2></div><div><p className="about-copy">{profile.biography}</p><div className="about-meta">{profile.location ? <span>{profile.location}</span> : null}<span>Independent learning · Engineering</span></div></div></div>
        </section>
      ) : null}

      {(profile.email || githubUrl || profile.linkedin_url || profile.website_url) ? (
        <section className="contact-section" id="contact"><div className="shell contact-inner"><div className="eyebrow">OPEN CHANNEL / 04</div><h2>Have something<br /><em>in mind?</em></h2><div className="contact-bottom"><p>Conversations, collaborations and interesting engineering problems are always welcome.</p><div className="contact-links">{profile.email ? <a href={`mailto:${profile.email}`}>Email <ArrowUpRight size={15} /></a> : null}{githubUrl ? <a href={githubUrl} target="_blank" rel="noreferrer">GitHub <ArrowUpRight size={15} /></a> : null}{profile.linkedin_url ? <a href={profile.linkedin_url} target="_blank" rel="noreferrer">LinkedIn <ArrowUpRight size={15} /></a> : null}{profile.website_url ? <a href={profile.website_url} target="_blank" rel="noreferrer">Website <ArrowUpRight size={15} /></a> : null}</div></div></div></section>
      ) : null}
      <SiteFooter name={profile.full_name} githubUrl={githubUrl} websiteUrl={profile.website_url} />
    </main>
  );
}
