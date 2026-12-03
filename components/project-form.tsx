"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { createSupabaseBrowserClient } from "@/lib/supabase/browser";
import { slugify } from "@/lib/utils";
import type { Project, ProjectStatus } from "@/lib/types";
import { Save } from "lucide-react";
import { ProjectMediaList } from "@/components/project-media-list";

type ExistingMedia = { id: string; storage_path: string; media_type: string; alt_text: string; caption: string | null };

export function ProjectForm({ project, media = [] }: { project?: Project; media?: ExistingMedia[] }) {
  const router = useRouter();
  const [title, setTitle] = useState(project?.title ?? "");
  const [slug, setSlug] = useState(project?.slug ?? "");
  const [summary, setSummary] = useState(project?.summary ?? "");
  const [category, setCategory] = useState(project?.category ?? "Robotics & Automation");
  const [status, setStatus] = useState<ProjectStatus>(project?.status ?? "in_progress");
  const [technologies, setTechnologies] = useState(project?.technologies.join(", ") ?? "");
  const [overview, setOverview] = useState(project?.overview ?? "");
  const [problemStatement, setProblemStatement] = useState(project?.problem_statement ?? "");
  const [objectives, setObjectives] = useState(project?.objectives.join("\n") ?? "");
  const [hardware, setHardware] = useState(project?.hardware.join("\n") ?? "");
  const [architecture, setArchitecture] = useState(project?.architecture ?? "");
  const [developmentProcess, setDevelopmentProcess] = useState(project?.development_process ?? "");
  const [challenges, setChallenges] = useState(project?.challenges.join("\n") ?? "");
  const [futureImprovements, setFutureImprovements] = useState(project?.future_improvements.join("\n") ?? "");
  const [startedAt, setStartedAt] = useState(project?.started_at ?? "");
  const [completedAt, setCompletedAt] = useState(project?.completed_at ?? "");
  const [githubUrl, setGithubUrl] = useState(project?.github_url ?? "");
  const [featured, setFeatured] = useState(project?.is_featured ?? false);
  const [published, setPublished] = useState(project?.is_published ?? false);
  const [displayOrder, setDisplayOrder] = useState(String(project?.display_order ?? 0));
  const [files, setFiles] = useState<File[]>([]);
  const [createdProjectId, setCreatedProjectId] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");

  async function save(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setSaving(true);
    setErrorMessage("");
    try {
      const supabase = createSupabaseBrowserClient();
      const payload = {
        title: title.trim(),
        slug: (slug || slugify(title)).trim(),
        summary: summary.trim(),
        category,
        status,
        technologies: technologies.split(",").map((item) => item.trim()).filter(Boolean),
        overview: overview.trim() || null,
        problem_statement: problemStatement.trim() || null,
        objectives: objectives.split("\n").map((item) => item.trim()).filter(Boolean),
        hardware: hardware.split("\n").map((item) => item.trim()).filter(Boolean),
        architecture: architecture.trim() || null,
        development_process: developmentProcess.trim() || null,
        challenges: challenges.split("\n").map((item) => item.trim()).filter(Boolean),
        future_improvements: futureImprovements.split("\n").map((item) => item.trim()).filter(Boolean),
        started_at: startedAt || null,
        completed_at: completedAt || null,
        github_url: githubUrl.trim() || null,
        is_featured: featured,
        is_published: published,
        display_order: Number(displayOrder) || 0,
        updated_at: new Date().toISOString(),
      };
      let projectId = project?.id ?? createdProjectId;
      if (projectId) {
        const { error } = await supabase.from("projects").update(payload).eq("id", projectId);
        if (error) throw error;
      } else {
        const { data, error } = await supabase.from("projects").insert(payload).select("id").single();
        if (error) throw error;
        projectId = data.id;
        setCreatedProjectId(data.id);
      }
      for (const [index, file] of files.entries()) {
        const safeName = `${Date.now()}-${index}-${slugify(file.name)}`;
        const storagePath = `projects/${projectId}/${safeName}`;
        const { error: uploadError } = await supabase.storage.from("portfolio-assets").upload(storagePath, file, { cacheControl: "3600", upsert: false });
        if (uploadError) throw uploadError;
        const mediaType = file.type.startsWith("image/") ? "image" : file.type.startsWith("video/") ? "video" : "document";
        const { error: mediaError } = await supabase.from("project_media").insert({ project_id: projectId, storage_path: storagePath, media_type: mediaType, alt_text: file.name, caption: null, display_order: 0 });
        if (mediaError) throw mediaError;
      }
      setFiles([]);
      router.push("/admin/projects");
      router.refresh();
    } catch (error) {
      setErrorMessage(error instanceof Error ? error.message : "Unable to save project.");
    } finally {
      setSaving(false);
    }
  }

  return (
    <form className="editor-form" onSubmit={save}>
      <div className="form-grid">
        <label className="form-span-2">Project title<input required value={title} onChange={(event) => { setTitle(event.target.value); if (!project) setSlug(slugify(event.target.value)); }} placeholder="e.g. Automated chessboard" /></label>
        <label>URL slug<input required value={slug} onChange={(event) => setSlug(slugify(event.target.value))} placeholder="automated-chessboard" /></label>
        <label>Category<select value={category} onChange={(event) => setCategory(event.target.value)}>{["Robotics & Automation", "Embedded Systems", "Software Development", "Artificial Intelligence", "Quantum Computing", "Mechanical Engineering", "Research", "Other"].map((item) => <option key={item}>{item}</option>)}</select></label>
        <label>Status<select value={status} onChange={(event) => setStatus(event.target.value as ProjectStatus)}><option value="planned">Planned</option><option value="in_progress">In progress</option><option value="completed">Completed</option><option value="paused">Paused</option></select></label>
        <label>Technologies <span className="field-note">Comma separated</span><input value={technologies} onChange={(event) => setTechnologies(event.target.value)} placeholder="Arduino, C++, CAD" /></label>
        <label>Display order <span className="field-note">Lower numbers appear first</span><input type="number" value={displayOrder} onChange={(event) => setDisplayOrder(event.target.value)} /></label>
        <label className="form-span-2">Short summary<textarea required rows={2} value={summary} onChange={(event) => setSummary(event.target.value)} placeholder="A concise explanation of what this project does." /></label>
        <label className="form-span-2">Project overview<textarea rows={4} value={overview} onChange={(event) => setOverview(event.target.value)} placeholder="Explain the project in your own words." /></label>
        <label className="form-span-2">Problem statement<textarea rows={3} value={problemStatement} onChange={(event) => setProblemStatement(event.target.value)} placeholder="What problem are you trying to solve?" /></label>
        <label>Started on<input type="date" value={startedAt} onChange={(event) => setStartedAt(event.target.value)} /></label>
        <label>Completed on <span className="field-note">Optional</span><input type="date" value={completedAt} onChange={(event) => setCompletedAt(event.target.value)} /></label>
        <label className="form-span-2">Objectives <span className="field-note">One objective per line</span><textarea rows={3} value={objectives} onChange={(event) => setObjectives(event.target.value)} /></label>
        <label className="form-span-2">Hardware & components <span className="field-note">Useful for robotics / makerspace projects</span><textarea rows={3} value={hardware} onChange={(event) => setHardware(event.target.value)} /></label>
        <label className="form-span-2">Architecture & working mechanism<textarea rows={4} value={architecture} onChange={(event) => setArchitecture(event.target.value)} /></label>
        <label className="form-span-2">Development process<textarea rows={4} value={developmentProcess} onChange={(event) => setDevelopmentProcess(event.target.value)} /></label>
        <label className="form-span-2">Challenges & solutions <span className="field-note">One item per line</span><textarea rows={3} value={challenges} onChange={(event) => setChallenges(event.target.value)} /></label>
        <label className="form-span-2">Future improvements <span className="field-note">One item per line</span><textarea rows={3} value={futureImprovements} onChange={(event) => setFutureImprovements(event.target.value)} /></label>
        <label className="form-span-2">GitHub repository URL<input type="url" value={githubUrl} onChange={(event) => setGithubUrl(event.target.value)} placeholder="https://github.com/username/repository" /></label>
        <label className="form-span-2">Project media <span className="field-note">Images, MP4 videos or PDF documentation · max 50 MB per file</span><input type="file" multiple accept="image/jpeg,image/png,image/webp,image/gif,video/mp4,application/pdf" onChange={(event) => setFiles(Array.from(event.target.files ?? []))} />{files.length ? <span className="field-note">{files.length} file(s) selected: {files.map((file) => file.name).join(", ")}</span> : null}</label>
      </div>
      {media.length ? <ProjectMediaList media={media} /> : null}
      <div className="form-toggles">
        <label className="toggle-row"><input type="checkbox" checked={featured} onChange={(event) => setFeatured(event.target.checked)} /><span><strong>Featured project</strong><small>Prioritize this project on the homepage.</small></span></label>
        <label className="toggle-row"><input type="checkbox" checked={published} onChange={(event) => setPublished(event.target.checked)} /><span><strong>Publish publicly</strong><small>Make this project visible on the public website.</small></span></label>
      </div>
      {errorMessage ? <p className="form-error">{errorMessage}</p> : null}
      <div className="form-actions"><button type="button" className="button button-ghost" onClick={() => router.back()}>Cancel</button><button className="button button-primary" type="submit" disabled={saving}><Save size={15} />{saving ? "Saving…" : "Save project"}</button></div>
    </form>
  );
}
