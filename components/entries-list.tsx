"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { createSupabaseBrowserClient } from "@/lib/supabase/browser";
import { Check, Pencil, Trash2, X } from "lucide-react";

export type AdminEntryRecord = {
  id: string;
  table: string;
  kind: string;
  title: string;
  subtitle: string;
  description: string;
  date: string;
  level?: string;
  display_order?: number;
  url?: string;
  authors?: string;
  doi?: string;
  is_published: boolean;
};

function fieldMap(table: string) {
  const map: Record<string, { title: string; subtitle: string; description: string; date: string; url?: string }> = {
    experiences: { title: "title", subtitle: "organization", description: "description", date: "start_date", url: "url" },
    certifications: { title: "title", subtitle: "issuer", description: "description", date: "issued_on", url: "credential_url" },
    publications: { title: "title", subtitle: "venue", description: "abstract", date: "published_on", url: "url" },
    skills: { title: "name", subtitle: "category", description: "description", date: "" },
    events: { title: "title", subtitle: "organizer", description: "description", date: "event_date", url: "url" },
    education: { title: "qualification", subtitle: "institution", description: "field_of_study", date: "start_date" },
  };
  return map[table];
}

export function EntriesList({ entries }: { entries: AdminEntryRecord[] }) {
  const router = useRouter();
  const [editing, setEditing] = useState<string | null>(null);
  const [draft, setDraft] = useState<AdminEntryRecord | null>(null);
  const [busyId, setBusyId] = useState<string | null>(null);
  const [message, setMessage] = useState("");

  function startEdit(entry: AdminEntryRecord) { setEditing(entry.id); setDraft({ ...entry }); setMessage(""); }

  async function saveEdit() {
    if (!draft) return;
    const fields = fieldMap(draft.table);
    if (!fields) return;
    setBusyId(draft.id); setMessage("");
    const payload: Record<string, unknown> = {
      [fields.title]: draft.title,
      [fields.subtitle]: draft.subtitle,
      [fields.description]: draft.description,
      ...(draft.table === "skills" ? { level: draft.level || null } : {}),
      is_published: draft.is_published,
      display_order: Number(draft.display_order) || 0,
      ...(draft.table === "publications" ? { authors: (draft.authors || "").split(",").map((item) => item.trim()).filter(Boolean), doi: draft.doi || null } : {}),
      ...(draft.table === "experiences" ? { updated_at: new Date().toISOString() } : {}),
    };
    if (fields.date) payload[fields.date] = draft.date || null;
    if (fields.url) payload[fields.url] = draft.url || null;
    const supabase = createSupabaseBrowserClient();
    const { error } = await supabase.from(draft.table).update(payload).eq("id", draft.id);
    setBusyId(null);
    if (error) setMessage(error.message);
    else { setEditing(null); setDraft(null); router.refresh(); }
  }

  async function remove(entry: AdminEntryRecord) {
    if (!window.confirm(`Delete “${entry.title}” permanently?`)) return;
    setBusyId(entry.id); setMessage("");
    const supabase = createSupabaseBrowserClient();
    const { error } = await supabase.from(entry.table).delete().eq("id", entry.id);
    setBusyId(null);
    if (error) setMessage(error.message); else router.refresh();
  }

  if (!entries.length) return <div className="admin-empty">No entries have been added yet.</div>;

  return <div className="managed-entry-list">{entries.map((entry) => {
    const active = editing === entry.id && draft;
    const fields = fieldMap(entry.table);
    return <article className="managed-entry" key={`${entry.table}-${entry.id}`}>
      {active ? <div className="managed-entry-edit"><div className="form-grid"><label className="form-span-2">Title<input value={draft.title} onChange={(event) => setDraft({ ...draft, title: event.target.value })} /></label><label className="form-span-2">Organization / category<input value={draft.subtitle} onChange={(event) => setDraft({ ...draft, subtitle: event.target.value })} /></label><label className="form-span-2">Description<textarea rows={3} value={draft.description} onChange={(event) => setDraft({ ...draft, description: event.target.value })} /></label>{draft.table === "skills" ? <label>Proficiency<input value={draft.level ?? ""} onChange={(event) => setDraft({ ...draft, level: event.target.value })} /></label> : null}{draft.table === "publications" ? <><label>Authors<input value={draft.authors ?? ""} onChange={(event) => setDraft({ ...draft, authors: event.target.value })} /></label><label>DOI<input value={draft.doi ?? ""} onChange={(event) => setDraft({ ...draft, doi: event.target.value })} /></label></> : null}<label>Display order<input type="number" value={draft.display_order ?? 0} onChange={(event) => setDraft({ ...draft, display_order: Number(event.target.value) || 0 })} /></label>{fields?.date ? <label>Date<input type="date" value={draft.date} onChange={(event) => setDraft({ ...draft, date: event.target.value })} /></label> : null}{fields?.url ? <label className="form-span-2">External link<input type="url" value={draft.url ?? ""} onChange={(event) => setDraft({ ...draft, url: event.target.value })} /></label> : null}<label className="toggle-row"><input type="checkbox" checked={draft.is_published} onChange={(event) => setDraft({ ...draft, is_published: event.target.checked })} /><span><strong>Published</strong><small>Visible publicly</small></span></label></div><div className="managed-entry-actions"><button className="button button-primary" onClick={saveEdit} disabled={busyId === entry.id}><Check size={14} /> Save changes</button><button className="button button-ghost" onClick={() => { setEditing(null); setDraft(null); }}><X size={14} /> Cancel</button></div></div> : <><div className="managed-entry-copy"><div className="eyebrow">{entry.kind} / {entry.subtitle || entry.table}</div><strong>{entry.title}</strong>{entry.description ? <p>{entry.description}</p> : null}{entry.date ? <small>{new Date(entry.date).toLocaleDateString("en-IN", { month: "short", year: "numeric" })}</small> : null}</div><div className="managed-entry-tools"><span className={entry.is_published ? "visibility-live" : "visibility-draft"}>{entry.is_published ? "Public" : "Draft"}</span><button type="button" className="tool-icon" title="Edit entry" onClick={() => startEdit(entry)}><Pencil size={14} /></button><button type="button" className="tool-icon tool-delete" title="Delete entry" onClick={() => remove(entry)} disabled={busyId === entry.id}><Trash2 size={14} /></button></div></>}
    </article>;
  })}{message ? <p className="form-error">{message}</p> : null}</div>;
}
