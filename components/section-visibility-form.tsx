"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { createSupabaseBrowserClient } from "@/lib/supabase/browser";
import { Eye, EyeOff, Save } from "lucide-react";

const sections = [
  { key: "projects", label: "Engineering projects", note: "Published project cards and individual project pages" },
  { key: "journey", label: "Engineering journey", note: "Timeline and progress entries" },
  { key: "experiences", label: "Experience", note: "Internships and professional roles" },
  { key: "certifications", label: "Certifications & courses", note: "Credentials and completed learning" },
  { key: "publications", label: "Research & publications", note: "Papers, posters and research outputs" },
  { key: "skills", label: "Technical skills", note: "Languages, tools and engineering domains" },
  { key: "events", label: "Events & leadership", note: "Clubs, workshops and competitions" },
  { key: "education", label: "Education", note: "Academic history and qualifications" },
  { key: "component_studies", label: "Component Studies", note: "Hardware investigations with annotated inspection photos" },
];

export function SectionVisibilityForm({ initial }: { initial: Record<string, boolean> }) {
  const router = useRouter();
  const [values, setValues] = useState<Record<string, boolean>>(() => Object.fromEntries(sections.map(({ key }) => [key, initial[key] !== false])));
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState("");

  async function save() {
    setSaving(true); setMessage("");
    const supabase = createSupabaseBrowserClient();
    const { error } = await supabase.from("site_settings").update({ section_visibility: values, updated_at: new Date().toISOString() }).eq("singleton", true);
    setSaving(false);
    if (error) setMessage(error.message);
    else { setMessage("Visibility settings saved."); router.refresh(); }
  }

  return <div className="visibility-manager"><div className="visibility-list">{sections.map((section) => <label className="visibility-row" key={section.key}><span className="visibility-copy"><strong>{section.label}</strong><small>{section.note}</small></span><span className="visibility-control">{values[section.key] ? <Eye size={15} /> : <EyeOff size={15} />}<input type="checkbox" checked={values[section.key]} onChange={(event) => setValues((current) => ({ ...current, [section.key]: event.target.checked }))} /></span></label>)}</div><div className="visibility-save-row">{message ? <span className="sync-message" role="status">{message}</span> : <span className="sync-message">A section also needs published content before it appears.</span>}<button className="button button-primary" onClick={save} disabled={saving}><Save size={15} />{saving ? "Saving…" : "Save visibility"}</button></div></div>;
}
