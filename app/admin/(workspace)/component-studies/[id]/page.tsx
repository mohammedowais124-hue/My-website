import { notFound } from "next/navigation";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import { ComponentStudyEditor } from "@/components/component-study-editor";
import type { ComponentStudy, ComponentStudyImage, ComponentStudyPart } from "@/lib/types";

export default async function EditComponentStudyPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const supabase = await createSupabaseServerClient();
  const { data: study, error } = await supabase.from("component_studies").select("*").eq("id", id).maybeSingle();
  if (error || !study) notFound();
  const { data: rows } = await supabase.from("component_study_images").select("id,study_id,storage_path,caption,display_order").eq("study_id", id).order("display_order", { ascending: true });
  const images = await Promise.all((rows ?? []).map(async (row) => {
    const [{ data: parts }, { data: signed }] = await Promise.all([
      supabase.from("component_study_parts").select("*").eq("image_id", row.id).order("display_order", { ascending: true }),
      supabase.storage.from("portfolio-assets").createSignedUrl(row.storage_path, 3600),
    ]);
    return { ...row, image_url: signed?.signedUrl ?? "", parts: (parts ?? []) as ComponentStudyPart[] } as ComponentStudyImage;
  }));
  return <div className="admin-content"><div className="admin-page-header"><div><div className="eyebrow">HARDWARE NOTEBOOK / EDIT STUDY</div><h1>{study.title}</h1><p>Annotate the photographs, edit component notes and control public visibility.</p></div></div><div className="admin-panel"><ComponentStudyEditor study={study as ComponentStudy} initialImages={images} /></div></div>;
}
