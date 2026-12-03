import Link from "next/link";
import { ArrowUpRight, Cpu, Plus } from "lucide-react";
import { createSupabaseServerClient } from "@/lib/supabase/server";

export default async function AdminComponentStudiesPage() {
  const supabase = await createSupabaseServerClient();
  const { data: studies, error } = await supabase.from("component_studies").select("id,title,slug,category,difficulty,status,is_published,is_featured,updated_at").order("updated_at", { ascending: false });
  const ids = (studies ?? []).map((study) => study.id);
  const { data: frames } = ids.length ? await supabase.from("component_study_images").select("id,study_id").in("study_id", ids) : { data: [] };
  const { data: parts } = frames?.length ? await supabase.from("component_study_parts").select("id,image_id").in("image_id", frames.map((frame) => frame.id)) : { data: [] };
  const frameCount = new Map<string, number>();
  for (const frame of frames ?? []) frameCount.set(frame.study_id, (frameCount.get(frame.study_id) ?? 0) + 1);
  const partCountByImage = new Map<string, number>();
  for (const part of parts ?? []) partCountByImage.set(part.image_id, (partCountByImage.get(part.image_id) ?? 0) + 1);
  const partCountByStudy = new Map<string, number>();
  for (const frame of frames ?? []) partCountByStudy.set(frame.study_id, (partCountByStudy.get(frame.study_id) ?? 0) + (partCountByImage.get(frame.id) ?? 0));

  return <div className="admin-content">
    <div className="admin-page-header"><div><div className="eyebrow">WORKSPACE / HARDWARE NOTEBOOK</div><h1>Component studies.</h1><p>Document what you take apart. Add inspection photos, then map the components with clickable markers.</p></div><Link className="button button-primary" href="/admin/component-studies/new"><Plus size={15} /> New study</Link></div>
    <section className="admin-panel component-study-admin-intro"><div className="component-study-intro-icon"><Cpu size={22} /></div><div><div className="eyebrow">COMPONENT STUDIES / FIELD NOTES</div><h2>Make the inside legible.</h2><p>Each study supports up to five photographs. Open an image, click on a component to place a marker, and add the part name, function and technical notes. Drafts stay private until you publish.</p></div><div className="component-study-intro-stat"><strong>{studies?.length ?? 0}</strong><small>STUDIES</small></div></section>
    <section className="admin-panel"><div className="admin-panel-heading"><div><div className="eyebrow">YOUR HARDWARE RECORD</div><h2>Investigations <span className="count-pill">{studies?.length ?? 0}</span></h2></div></div>
      {error ? <p className="form-error">Could not load Component Studies: {error.message}</p> : studies?.length ? <div className="admin-table-wrap"><table className="admin-table"><thead><tr><th>Study</th><th>Frames</th><th>Markers</th><th>Visibility</th><th>Updated</th><th /></tr></thead><tbody>{studies.map((study) => <tr key={study.id}><td><strong>{study.title}</strong><small>{study.category} · {study.difficulty} · /{study.slug}{study.is_featured ? " · Featured" : ""}</small></td><td>{frameCount.get(study.id) ?? 0} / 5</td><td>{partCountByStudy.get(study.id) ?? 0}</td><td><span className={study.is_published ? "visibility-live" : "visibility-draft"}>{study.is_published ? "Public" : "Draft"}</span></td><td>{new Date(study.updated_at).toLocaleDateString("en-IN", { day: "2-digit", month: "short", year: "numeric" })}</td><td><Link className="table-link" href={`/admin/component-studies/${study.id}`}>Edit <ArrowUpRight size={13} /></Link></td></tr>)}</tbody></table></div> : <div className="admin-empty">No component studies yet. Add your first teardown photo sequence and annotate the parts you identified.</div>}
    </section>
  </div>;
}
