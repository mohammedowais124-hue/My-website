"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { createSupabaseBrowserClient } from "@/lib/supabase/browser";
import { Check, Pencil, Trash2, X } from "lucide-react";

type Entry = { id: string; title: string; description: string; entry_type: string; occurred_on: string; is_published: boolean };

export function JourneyEntriesList({ entries }: { entries: Entry[] }) {
  const router = useRouter();
  const [draft, setDraft] = useState<Entry | null>(null);
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState("");
  async function save() {
    if (!draft) return;
    setBusy(true); setMessage("");
    const supabase = createSupabaseBrowserClient();
    const { error } = await supabase.from("journey_entries").update({ title: draft.title, description: draft.description, entry_type: draft.entry_type, occurred_on: draft.occurred_on, is_published: draft.is_published }).eq("id", draft.id);
    setBusy(false);
    if (error) setMessage(error.message); else { setDraft(null); router.refresh(); }
  }
  async function remove(entry: Entry) {
    if (!window.confirm(`Delete “${entry.title}” permanently?`)) return;
    setBusy(true); setMessage("");
    const supabase = createSupabaseBrowserClient();
    const { error } = await supabase.from("journey_entries").delete().eq("id", entry.id);
    setBusy(false);
    if (error) setMessage(error.message); else router.refresh();
  }
  if (!entries.length) return <div className="admin-empty">Your timeline is ready for its first entry.</div>;
  return <div className="managed-entry-list">{entries.map((entry) => draft?.id === entry.id ? <article className="managed-entry" key={entry.id}><div className="managed-entry-edit"><div className="form-grid"><label className="form-span-2">Title<input value={draft.title} onChange={(event) => setDraft({ ...draft, title: event.target.value })} /></label><label>Type<input value={draft.entry_type} onChange={(event) => setDraft({ ...draft, entry_type: event.target.value })} /></label><label>Date<input type="date" value={draft.occurred_on} onChange={(event) => setDraft({ ...draft, occurred_on: event.target.value })} /></label><label className="form-span-2">Description<textarea rows={3} value={draft.description} onChange={(event) => setDraft({ ...draft, description: event.target.value })} /></label><label className="toggle-row"><input type="checkbox" checked={draft.is_published} onChange={(event) => setDraft({ ...draft, is_published: event.target.checked })} /><span><strong>Published</strong><small>Visible publicly</small></span></label></div><div className="managed-entry-actions"><button className="button button-primary" onClick={save} disabled={busy}><Check size={14} /> Save</button><button className="button button-ghost" onClick={() => setDraft(null)}><X size={14} /> Cancel</button></div></div></article> : <article className="managed-entry" key={entry.id}><div className="managed-entry-copy"><div className="eyebrow">{entry.entry_type} / {new Date(entry.occurred_on).toLocaleDateString("en-IN", { month: "short", year: "numeric" })}</div><strong>{entry.title}</strong><p>{entry.description}</p></div><div className="managed-entry-tools"><span className={entry.is_published ? "visibility-live" : "visibility-draft"}>{entry.is_published ? "Public" : "Draft"}</span><button type="button" className="tool-icon" onClick={() => setDraft({ ...entry })} aria-label="Edit entry"><Pencil size={14} /></button><button type="button" className="tool-icon tool-delete" onClick={() => remove(entry)} disabled={busy} aria-label="Delete entry"><Trash2 size={14} /></button></div></article>)}{message ? <p className="form-error">{message}</p> : null}</div>;
}
