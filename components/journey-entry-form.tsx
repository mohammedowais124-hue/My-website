"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { createSupabaseBrowserClient } from "@/lib/supabase/browser";
import { Save } from "lucide-react";

export function JourneyEntryForm() {
  const router = useRouter();
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [entryType, setEntryType] = useState("Milestone");
  const [date, setDate] = useState(new Date().toISOString().slice(0, 10));
  const [published, setPublished] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");
  const [saving, setSaving] = useState(false);

  async function save(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setSaving(true);
    setErrorMessage("");
    const supabase = createSupabaseBrowserClient();
    const { error } = await supabase.from("journey_entries").insert({ title, description, entry_type: entryType, occurred_on: date, is_published: published });
    setSaving(false);
    if (error) setErrorMessage(error.message);
    else { setTitle(""); setDescription(""); router.refresh(); }
  }

  return <form className="editor-form" onSubmit={save}><div className="form-grid"><label className="form-span-2">Milestone title<input required value={title} onChange={(event) => setTitle(event.target.value)} placeholder="What happened?" /></label><label>Type<select value={entryType} onChange={(event) => setEntryType(event.target.value)}>{["Milestone", "Project started", "Project completed", "Skill learned", "Workshop", "Competition", "Leadership", "Breakthrough", "Other"].map((item) => <option key={item}>{item}</option>)}</select></label><label>Date<input type="date" required value={date} onChange={(event) => setDate(event.target.value)} /></label><label className="form-span-2">What did you learn or accomplish?<textarea rows={4} required value={description} onChange={(event) => setDescription(event.target.value)} placeholder="Capture the context, decisions, progress or lessons." /></label></div><label className="toggle-row"><input type="checkbox" checked={published} onChange={(event) => setPublished(event.target.checked)} /><span><strong>Publish publicly</strong><small>Show this milestone on your engineering journey.</small></span></label>{errorMessage ? <p className="form-error">{errorMessage}</p> : null}<div className="form-actions"><button className="button button-primary" disabled={saving}><Save size={15} />{saving ? "Saving…" : "Add milestone"}</button></div></form>;
}
