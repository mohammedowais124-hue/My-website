import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft } from "lucide-react";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import { ProjectForm } from "@/components/project-form";
import { ProjectDeleteButton } from "@/components/project-delete-button";

export default async function EditProjectPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const supabase = await createSupabaseServerClient();
  const [{ data: project }, { data: media }] = await Promise.all([
    supabase.from("projects").select("*").eq("id", id).maybeSingle(),
    supabase.from("project_media").select("id,storage_path,media_type,alt_text,caption").eq("project_id", id).order("display_order", { ascending: true }),
  ]);
  if (!project) notFound();
  return <div className="admin-content narrow-admin-content"><div className="admin-page-header"><div><Link href="/admin/projects" className="admin-back"><ArrowLeft size={14} /> PROJECTS</Link><div className="eyebrow">CONTENT / EDIT PROJECT</div><h1>{project.title}.</h1><p>Only published projects are visible to visitors.</p></div><ProjectDeleteButton projectId={project.id} /></div><div className="admin-panel"><ProjectForm project={project} media={media ?? []} /></div></div>;
}
