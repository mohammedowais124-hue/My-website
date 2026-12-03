import Link from "next/link";
import { ArrowUpRight, GitBranch } from "lucide-react";
import type { Project } from "@/lib/types";
import { statusLabel } from "@/lib/utils";

export function ProjectCard({ project, index = 0 }: { project: Project; index?: number }) {
  return (
    <Link className="project-card" href={`/projects/${project.slug}`}>
      {project.thumbnail_url ? <div className="project-card-media"><img src={project.thumbnail_url} alt={`${project.title} project preview`} loading="lazy" /></div> : null}
      <div className="project-card-topline">
        <span className="project-index">{String(index + 1).padStart(2, "0")}</span>
        <span className={`status status-${project.status}`}>{statusLabel(project.status)}</span>
      </div>
      <div className="project-card-content">
        <div className="eyebrow">{project.category}</div>
        <h3>{project.title}</h3>
        <p>{project.summary}</p>
      </div>
      <div className="project-card-bottom">
        <div className="tag-list">
          {project.technologies.slice(0, 3).map((tech) => <span className="tag" key={tech}>{tech}</span>)}
          {project.technologies.length > 3 ? <span className="tag">+{project.technologies.length - 3}</span> : null}
        </div>
        <span className="card-arrow"><ArrowUpRight size={17} /></span>
      </div>
      {project.github_url ? <span className="project-github"><GitBranch size={12} /> Source available</span> : null}
    </Link>
  );
}
