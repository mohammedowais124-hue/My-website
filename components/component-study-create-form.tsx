"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { ArrowLeft, FileImage, Save, X } from "lucide-react";
import { createSupabaseBrowserClient } from "@/lib/supabase/browser";
import { slugify } from "@/lib/utils";

export function ComponentStudyCreateForm() {
  const router = useRouter();
  const [title, setTitle] = useState("");
  const [slug, setSlug] = useState("");
  const [category, setCategory] = useState("Embedded systems");
  const [model, setModel] = useState("");
  const [summary, setSummary] = useState("");
  const [overview, setOverview] = useState("");
  const [difficulty, setDifficulty] = useState("Intermediate");
  const [studyDate, setStudyDate] = useState(new Date().toISOString().slice(0, 10));
  const [files, setFiles] = useState<File[]>([]);
  const [saving, setSaving] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");
  const [previews, setPreviews] = useState<{ file: File; url: string }[]>([]);
  useEffect(() => {
    const next = files.map((file) => ({ file, url: URL.createObjectURL(file) }));
    setPreviews(next);
    return () => next.forEach(({ url }) => URL.revokeObjectURL(url));
  }, [files]);

  function selectFiles(list: FileList | null) {
    const selected = Array.from(list ?? []);
    if (selected.length > 5) { setErrorMessage("A study can contain up to five inspection photos."); return; }
    if (selected.some((file) => !["image/jpeg", "image/png", "image/webp"].includes(file.type))) { setErrorMessage("Use JPG, PNG or WebP images."); return; }
    if (selected.some((file) => file.size > 20 * 1024 * 1024)) { setErrorMessage("Each image must be 20 MB or smaller."); return; }
    setErrorMessage("");
    setFiles(selected);
  }

  async function save(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setSaving(true); setErrorMessage("");
    if (!files.length || files.length > 5) { setErrorMessage("Add between one and five inspection photos before creating the study."); setSaving(false); return; }
    const supabase = createSupabaseBrowserClient();
    const finalSlug = slug.trim() || slugify(title);
    const { data: study, error } = await supabase.from("component_studies").insert({
      title: title.trim(), slug: finalSlug, category, model: model.trim() || null,
      summary: summary.trim(), overview: overview.trim() || null, difficulty,
      study_date: studyDate || null, status: "Exploring", is_featured: false,
      is_published: false, display_order: 0,
    }).select("id").single();
    if (error || !study) { setSaving(false); setErrorMessage(error?.message ?? "The study could not be created."); return; }

    const uploadedPaths: string[] = [];
    for (const [index, file] of files.entries()) {
      const path = `component-studies/${study.id}/${String(index + 1).padStart(2, "0")}-${Date.now()}-${slugify(file.name)}`;
      const { error: uploadError } = await supabase.storage.from("portfolio-assets").upload(path, file, { upsert: false, cacheControl: "3600" });
      if (uploadError) {
        await supabase.storage.from("portfolio-assets").remove(uploadedPaths);
        await supabase.from("component_studies").delete().eq("id", study.id);
        setSaving(false); setErrorMessage(uploadError.message); return;
      }
      uploadedPaths.push(path);
      const { error: frameError } = await supabase.from("component_study_images").insert({ study_id: study.id, storage_path: path, caption: `Inspection frame ${String(index + 1).padStart(2, "0")}`, display_order: index });
      if (frameError) {
        await supabase.storage.from("portfolio-assets").remove(uploadedPaths);
        await supabase.from("component_studies").delete().eq("id", study.id);
        setSaving(false); setErrorMessage(frameError.message); return;
      }
    }
    router.push(`/admin/component-studies/${study.id}`);
    router.refresh();
  }

  return <form className="editor-form component-study-create" onSubmit={save}>
    <div className="form-grid">
      <label className="form-span-2">Study title<input required value={title} onChange={(event) => setTitle(event.target.value)} placeholder="e.g. Inside an automated chessboard actuator" /></label>
      <label>URL slug<input value={slug} onChange={(event) => setSlug(slugify(event.target.value))} placeholder={slugify(title) || "component-study-name"} /></label>
      <label>Hardware category<select value={category} onChange={(event) => setCategory(event.target.value)}><option>Embedded systems</option><option>Robotics & automation</option><option>Electronics</option><option>Mechanical systems</option><option>Consumer hardware</option><option>Power systems</option><option>Other</option></select></label>
      <label>Device / model<input value={model} onChange={(event) => setModel(event.target.value)} placeholder="Board, device or model number" /></label>
      <label>Inspection date<input type="date" value={studyDate} onChange={(event) => setStudyDate(event.target.value)} /></label>
      <label>Difficulty<select value={difficulty} onChange={(event) => setDifficulty(event.target.value)}><option>Beginner</option><option>Intermediate</option><option>Advanced</option></select></label>
      <label className="form-span-2">Short introduction<textarea required rows={2} value={summary} onChange={(event) => setSummary(event.target.value)} placeholder="What did you dismantle, and what were you trying to understand?" /></label>
      <label className="form-span-2">Investigation notes<textarea rows={4} value={overview} onChange={(event) => setOverview(event.target.value)} placeholder="Context, approach, observations and lessons learned." /></label>
      <label className="form-span-2">Inspection photographs <span className="field-note">1–5 images · JPG, PNG or WebP · maximum 20 MB each</span><input type="file" accept="image/jpeg,image/png,image/webp" multiple onChange={(event) => selectFiles(event.target.files)} /></label>
    </div>
    {files.length ? <div className="component-study-upload-preview"><div className="eyebrow">PHOTO SEQUENCE / {files.length} OF 05</div><div className="component-study-preview-grid">{previews.map(({ file, url }, index) => <div className="component-study-preview" key={`${file.name}-${index}`}><img src={url} alt={`Preview ${index + 1}`} /><span>FRAME {String(index + 1).padStart(2, "0")}</span><button type="button" aria-label={`Remove ${file.name}`} onClick={() => setFiles((current) => current.filter((_, itemIndex) => itemIndex !== index))}><X size={13} /></button></div>)}</div></div> : <div className="component-study-drop-note"><FileImage size={20} /><span>Choose up to five photographs. You will add clickable component markers after uploading.</span></div>}
    <div className="component-study-create-note"><strong>Next:</strong> upload the frames, then click directly on each photo to place numbered component markers and write their descriptions. New studies stay private drafts until you publish them.</div>
    {errorMessage ? <p className="form-error">{errorMessage}</p> : null}
    <div className="form-actions"><Link className="button button-outline" href="/admin/component-studies"><ArrowLeft size={14} /> Cancel</Link><button type="submit" className="button button-primary" disabled={saving}><Save size={15} />{saving ? "Creating study…" : "Create study & annotate"}</button></div>
  </form>;
}
