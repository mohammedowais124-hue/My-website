"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { createSupabaseBrowserClient } from "@/lib/supabase/browser";
import { Save } from "lucide-react";
import { slugify } from "@/lib/utils";

type EntryKind = "experience" | "certification" | "publication" | "skill" | "event" | "education";

const configs: Record<EntryKind, { label: string; title: string; secondary: string; description: string; dateLabel: string }> = {
  experience: { label: "Experience", title: "Role / position", secondary: "Organization", description: "Responsibilities and impact", dateLabel: "Start date" },
  certification: { label: "Certification", title: "Certification name", secondary: "Issuing organization", description: "What the course or credential covered", dateLabel: "Issue date" },
  publication: { label: "Publication", title: "Paper / publication title", secondary: "Venue / journal", description: "Abstract or short summary", dateLabel: "Publication date" },
  skill: { label: "Skill", title: "Skill name", secondary: "Category", description: "Context or practical use", dateLabel: "" },
  event: { label: "Event / leadership", title: "Event or activity", secondary: "Organizer / organization", description: "Your role and contribution", dateLabel: "Event date" },
  education: { label: "Education", title: "Qualification", secondary: "Institution", description: "Field of study or details", dateLabel: "Start date" },
};

export function EntriesManager() {
  const router = useRouter();
  const [kind, setKind] = useState<EntryKind>("experience");
  const [title, setTitle] = useState("");
  const [secondary, setSecondary] = useState("");
  const [description, setDescription] = useState("");
  const [date, setDate] = useState("");
  const [url, setUrl] = useState("");
  const [authors, setAuthors] = useState("");
  const [doi, setDoi] = useState("");
  const [file, setFile] = useState<File | null>(null);
  const [skillLevel, setSkillLevel] = useState("Intermediate");
  const [displayOrder, setDisplayOrder] = useState("0");
  const [published, setPublished] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");
  const [saving, setSaving] = useState(false);
  const config = configs[kind];

  function changeKind(value: EntryKind) {
    setKind(value); setTitle(""); setSecondary(""); setDescription(""); setDate(""); setUrl(""); setAuthors(""); setDoi(""); setFile(null); setSkillLevel("Intermediate"); setDisplayOrder("0"); setPublished(false); setErrorMessage("");
  }

  async function save(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setSaving(true);
    setErrorMessage("");
    if (file) {
      const allowedTypes = kind === "publication"
        ? ["application/pdf"]
        : kind === "certification"
          ? ["application/pdf", "image/jpeg", "image/png"]
          : ["application/pdf", "image/jpeg", "image/png", "image/webp"];
      if (!allowedTypes.includes(file.type)) {
        setSaving(false);
        setErrorMessage("This file type is not supported for the selected entry.");
        return;
      }
      if (file.size > 50 * 1024 * 1024) {
        setSaving(false);
        setErrorMessage("Files must be 50 MB or smaller.");
        return;
      }
    }

    const supabase = createSupabaseBrowserClient();
    // Keep a new item as a draft until its attachment has uploaded successfully.
    const shared = { is_published: published && !file, display_order: Number(displayOrder) || 0 };
    let table = "";
    let payload: Record<string, unknown> = {};
    if (kind === "experience") { table = "experiences"; payload = { ...shared, title, organization: secondary, description, start_date: date || null, url: url || null }; }
    if (kind === "certification") { table = "certifications"; payload = { ...shared, title, issuer: secondary, description, issued_on: date || null, credential_url: url || null }; }
    if (kind === "publication") { table = "publications"; payload = { ...shared, title, venue: secondary, abstract: description, authors: authors.split(",").map((item) => item.trim()).filter(Boolean), doi: doi || null, published_on: date || null, url: url || null }; }
    if (kind === "skill") { table = "skills"; payload = { ...shared, name: title, category: secondary, description, level: skillLevel }; }
    if (kind === "event") { table = "events"; payload = { ...shared, title, organizer: secondary, description, event_date: date || null, url: url || null }; }
    if (kind === "education") { table = "education"; payload = { ...shared, qualification: title, institution: secondary, field_of_study: description, start_date: date || null }; }

    const { data: created, error } = await supabase.from(table).insert(payload).select("id").single();
    if (error) {
      setSaving(false);
      setErrorMessage(error.message);
      return;
    }

    if (file && (kind === "certification" || kind === "publication" || kind === "event")) {
      const storagePath = `entries/${table}/${created.id}/${Date.now()}-${slugify(file.name)}`;
      const { error: uploadError } = await supabase.storage.from("portfolio-assets").upload(storagePath, file, { upsert: false, cacheControl: "3600" });
      if (uploadError) {
        setSaving(false);
        setErrorMessage(uploadError.message);
        return;
      }
      const attachmentField = kind === "event" ? "media_path" : "file_path";
      const { error: updateError } = await supabase.from(table).update({ [attachmentField]: storagePath, is_published: published }).eq("id", created.id);
      if (updateError) {
        setSaving(false);
        setErrorMessage(updateError.message);
        return;
      }
    }

    setSaving(false);
    setTitle(""); setSecondary(""); setDescription(""); setDate(""); setUrl(""); setAuthors(""); setDoi(""); setFile(null); setSkillLevel("Intermediate"); setDisplayOrder("0"); setPublished(false);
    router.refresh();
  }

  return <form className="editor-form" onSubmit={save}>
    <div className="form-grid"><label className="form-span-2">Content type<select value={kind} onChange={(event) => changeKind(event.target.value as EntryKind)}>{Object.entries(configs).map(([key, value]) => <option key={key} value={key}>{value.label}</option>)}</select></label>
      <label className="form-span-2">{config.title}<input required value={title} onChange={(event) => setTitle(event.target.value)} /></label>
      <label className="form-span-2">{config.secondary}<input required value={secondary} onChange={(event) => setSecondary(event.target.value)} /></label>
      <label className="form-span-2">{config.description}<textarea rows={3} value={description} onChange={(event) => setDescription(event.target.value)} /></label>
      {config.dateLabel ? <label>{config.dateLabel}<input type="date" value={date} onChange={(event) => setDate(event.target.value)} /></label> : null}
      <label>Display order <span className="field-note">Lower numbers appear first</span><input type="number" value={displayOrder} onChange={(event) => setDisplayOrder(event.target.value)} /></label>
      {kind === "skill" ? <label>Proficiency level<select value={skillLevel} onChange={(event) => setSkillLevel(event.target.value)}><option>Beginner</option><option>Intermediate</option><option>Advanced</option><option>Proficient</option></select></label> : null}
      {kind !== "skill" && kind !== "education" ? <label>Link <span className="field-note">Optional</span><input type="url" value={url} onChange={(event) => setUrl(event.target.value)} placeholder="https://" /></label> : null}
      {kind === "publication" ? <><label>Authors <span className="field-note">Comma separated</span><input value={authors} onChange={(event) => setAuthors(event.target.value)} placeholder="Author One, Author Two" /></label><label>DOI <span className="field-note">Optional</span><input value={doi} onChange={(event) => setDoi(event.target.value)} placeholder="10.xxxx/xxxxx" /></label><label className="form-span-2">Research paper PDF <input type="file" accept="application/pdf" onChange={(event) => setFile(event.target.files?.[0] ?? null)} /></label></> : null}
      {kind === "certification" ? <label className="form-span-2">Certificate file <span className="field-note">PDF, JPG or PNG</span><input type="file" accept="application/pdf,image/jpeg,image/png" onChange={(event) => setFile(event.target.files?.[0] ?? null)} /></label> : null}
      {kind === "event" ? <label className="form-span-2">Event / achievement attachment <span className="field-note">Image or PDF</span><input type="file" accept="application/pdf,image/jpeg,image/png,image/webp" onChange={(event) => setFile(event.target.files?.[0] ?? null)} /></label> : null}
    </div>
    <label className="toggle-row"><input type="checkbox" checked={published} onChange={(event) => setPublished(event.target.checked)} /><span><strong>Publish publicly</strong><small>The relevant public section appears when it has published content.</small></span></label>
    {errorMessage ? <p className="form-error">{errorMessage}</p> : null}
    <div className="form-actions"><button type="submit" className="button button-primary" disabled={saving}><Save size={15} />{saving ? "Saving…" : "Save entry"}</button></div>
  </form>;
}
