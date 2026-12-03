"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { createSupabaseBrowserClient } from "@/lib/supabase/browser";
import { Trash2 } from "lucide-react";

export function ProjectDeleteButton({ projectId }: { projectId: string }) {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  async function remove() {
    if (!window.confirm("Delete this project permanently?")) return;
    setLoading(true);
    const supabase = createSupabaseBrowserClient();
    const { error } = await supabase.from("projects").delete().eq("id", projectId);
    setLoading(false);
    if (error) window.alert(error.message);
    else { router.replace("/admin/projects"); router.refresh(); }
  }
  return <button className="button button-danger" type="button" onClick={remove} disabled={loading}><Trash2 size={14} />{loading ? "Deleting…" : "Delete project"}</button>;
}
