"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { createSupabaseBrowserClient } from "@/lib/supabase/browser";
import { FileText, Image as ImageIcon, Trash2, Video } from "lucide-react";

type Media = { id: string; storage_path: string; media_type: string; alt_text: string; caption: string | null };

export function ProjectMediaList({ media }: { media: Media[] }) {
  const router = useRouter();
  const [busyId, setBusyId] = useState<string | null>(null);
  const [message, setMessage] = useState("");
  if (!media.length) return null;

  async function remove(item: Media) {
    if (!window.confirm(`Remove ${item.alt_text || "this file"} from the project?`)) return;
    setBusyId(item.id); setMessage("");
    const supabase = createSupabaseBrowserClient();
    const { error: fileError } = await supabase.storage.from("portfolio-assets").remove([item.storage_path]);
    if (fileError) { setBusyId(null); setMessage(fileError.message); return; }
    const { error } = await supabase.from("project_media").delete().eq("id", item.id);
    setBusyId(null);
    if (error) setMessage(error.message); else router.refresh();
  }

  return <div className="existing-media"><div className="field-note">UPLOADED MEDIA</div>{media.map((item) => { const Icon = item.media_type === "image" ? ImageIcon : item.media_type === "video" ? Video : FileText; return <div className="existing-media-row" key={item.id}><Icon size={15} /><span>{item.alt_text || item.storage_path.split("/").pop()}</span><button className="tool-icon tool-delete" type="button" onClick={() => remove(item)} disabled={busyId === item.id} aria-label="Delete media"><Trash2 size={13} /></button></div>; })}{message ? <p className="form-error">{message}</p> : null}</div>;
}
