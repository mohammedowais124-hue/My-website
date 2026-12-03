"use client";

import { useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { ArrowLeft, Check, ImagePlus, MapPin, Save, Trash2, UploadCloud, X } from "lucide-react";
import { createSupabaseBrowserClient } from "@/lib/supabase/browser";
import { slugify } from "@/lib/utils";
import type { ComponentStudy, ComponentStudyImage, ComponentStudyPart } from "@/lib/types";

type DraftPoint = { x: number; y: number };

export function ComponentStudyEditor({ study, initialImages }: { study: ComponentStudy; initialImages: ComponentStudyImage[] }) {
  const router = useRouter();
  const [title, setTitle] = useState(study.title);
  const [slug, setSlug] = useState(study.slug);
  const [category, setCategory] = useState(study.category);
  const [model, setModel] = useState(study.model ?? "");
  const [summary, setSummary] = useState(study.summary);
  const [overview, setOverview] = useState(study.overview ?? "");
  const [difficulty, setDifficulty] = useState(study.difficulty);
  const [status, setStatus] = useState(study.status);
  const [studyDate, setStudyDate] = useState(study.study_date ?? "");
  const [featured, setFeatured] = useState(study.is_featured);
  const [published, setPublished] = useState(study.is_published);
  const [images, setImages] = useState(initialImages);
  const [activeImageId, setActiveImageId] = useState(initialImages[0]?.id ?? "");
  const [selectedPart, setSelectedPart] = useState<ComponentStudyPart | null>(null);
  const [draftPoint, setDraftPoint] = useState<DraftPoint | null>(null);
  const [partName, setPartName] = useState("");
  const [markerLabel, setMarkerLabel] = useState("");
  const [description, setDescription] = useState("");
  const [functionNote, setFunctionNote] = useState("");
  const [specifications, setSpecifications] = useState("");
  const [sourceUrl, setSourceUrl] = useState("");
  const [frameCaption, setFrameCaption] = useState("");
  const [newImage, setNewImage] = useState<File | null>(null);
  const [saving, setSaving] = useState(false);
  const [busyFrame, setBusyFrame] = useState(false);
  const [message, setMessage] = useState("");
  const [errorMessage, setErrorMessage] = useState("");

  const activeImage = images.find((image) => image.id === activeImageId) ?? images[0] ?? null;
  const partCount = useMemo(() => images.reduce((sum, image) => sum + image.parts.length, 0), [images]);

  function resetPartEditor() {
    setSelectedPart(null); setDraftPoint(null); setPartName(""); setMarkerLabel("");
    setDescription(""); setFunctionNote(""); setSpecifications(""); setSourceUrl("");
  }

  function choosePart(part: ComponentStudyPart) {
    setSelectedPart(part); setDraftPoint(null); setPartName(part.part_name); setMarkerLabel(part.marker_label);
    setDescription(part.description); setFunctionNote(part.function_note ?? ""); setSpecifications(part.specifications ?? ""); setSourceUrl(part.source_url ?? "");
  }

  function placeMarker(event: React.MouseEvent<HTMLDivElement>) {
    if ((event.target as HTMLElement).closest("button")) return;
    const bounds = event.currentTarget.getBoundingClientRect();
    const x = Math.max(0, Math.min(100, ((event.clientX - bounds.left) / bounds.width) * 100));
    const y = Math.max(0, Math.min(100, ((event.clientY - bounds.top) / bounds.height) * 100));
    setDraftPoint({ x: Number(x.toFixed(3)), y: Number(y.toFixed(3)) });
    setSelectedPart(null); setPartName(""); setMarkerLabel(String((activeImage?.parts.length ?? 0) + 1).padStart(2, "0"));
    setDescription(""); setFunctionNote(""); setSpecifications(""); setSourceUrl("");
    setMessage("Marker position placed. Add the component details and save it."); setErrorMessage("");
  }

  async function saveStudy(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault(); setSaving(true); setMessage(""); setErrorMessage("");
    if (published && (!images.length || partCount === 0)) {
      setSaving(false); setErrorMessage("Add at least one inspection photo and one component marker before publishing."); return;
    }
    const supabase = createSupabaseBrowserClient();
    const { error } = await supabase.from("component_studies").update({
      title: title.trim(), slug: slugify(slug || title), category, model: model.trim() || null,
      summary: summary.trim(), overview: overview.trim() || null, difficulty, status,
      study_date: studyDate || null, is_featured: featured, is_published: published,
      updated_at: new Date().toISOString(),
    }).eq("id", study.id);
    setSaving(false);
    if (error) setErrorMessage(error.message);
    else { setMessage(published ? "Study saved and published." : "Study saved as a draft."); router.refresh(); }
  }

  async function savePart(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!activeImage) return;
    if (!selectedPart && !draftPoint) { setErrorMessage("Click on the photograph to place a marker first."); return; }
    setBusyFrame(true); setErrorMessage(""); setMessage("");
    const supabase = createSupabaseBrowserClient();
    const position = selectedPart ? { x_percent: selectedPart.x_percent, y_percent: selectedPart.y_percent } : { x_percent: draftPoint!.x, y_percent: draftPoint!.y };
    const payload = {
      image_id: activeImage.id, part_name: partName.trim(), marker_label: markerLabel.trim() || String(activeImage.parts.length + 1).padStart(2, "0"),
      description: description.trim(), function_note: functionNote.trim() || null,
      specifications: specifications.trim() || null, source_url: sourceUrl.trim() || null, ...position,
    };
    const result = selectedPart
      ? await supabase.from("component_study_parts").update({ ...payload, updated_at: new Date().toISOString() }).eq("id", selectedPart.id).select("*").single()
      : await supabase.from("component_study_parts").insert(payload).select("*").single();
    setBusyFrame(false);
    if (result.error || !result.data) { setErrorMessage(result.error?.message ?? "Could not save this component marker."); return; }
    const savedPart = result.data as ComponentStudyPart;
    setImages((current) => current.map((image) => image.id !== activeImage.id ? image : {
      ...image,
      parts: selectedPart ? image.parts.map((part) => part.id === selectedPart.id ? savedPart : part) : [...image.parts, savedPart],
    }));
    setMessage(selectedPart ? "Component annotation updated." : "Component marker added.");
    resetPartEditor(); router.refresh();
  }

  async function deletePart() {
    if (!selectedPart) return;
    setBusyFrame(true); setErrorMessage("");
    const supabase = createSupabaseBrowserClient();
    const { error } = await supabase.from("component_study_parts").delete().eq("id", selectedPart.id);
    setBusyFrame(false);
    if (error) { setErrorMessage(error.message); return; }
    setImages((current) => current.map((image) => image.id === selectedPart.image_id ? { ...image, parts: image.parts.filter((part) => part.id !== selectedPart.id) } : image));
    resetPartEditor(); setMessage("Component marker removed."); router.refresh();
  }

  async function addImage(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!newImage) { setErrorMessage("Choose an image first."); return; }
    if (images.length >= 5) { setErrorMessage("This study already has five frames."); return; }
    if (!["image/jpeg", "image/png", "image/webp"].includes(newImage.type) || newImage.size > 20 * 1024 * 1024) { setErrorMessage("Use JPG, PNG or WebP images up to 20 MB."); return; }
    setBusyFrame(true); setErrorMessage("");
    const supabase = createSupabaseBrowserClient();
    const path = `component-studies/${study.id}/${String(images.length + 1).padStart(2, "0")}-${Date.now()}-${slugify(newImage.name)}`;
    const { error: uploadError } = await supabase.storage.from("portfolio-assets").upload(path, newImage, { upsert: false, cacheControl: "3600" });
    if (uploadError) { setBusyFrame(false); setErrorMessage(uploadError.message); return; }
    const { data: insertedFrame, error: insertError } = await supabase.from("component_study_images").insert({ study_id: study.id, storage_path: path, caption: frameCaption.trim() || `Inspection frame ${images.length + 1}`, display_order: images.length }).select("*").single();
    if (insertError || !insertedFrame) { await supabase.storage.from("portfolio-assets").remove([path]); setBusyFrame(false); setErrorMessage(insertError?.message ?? "Could not save the inspection frame."); return; }
    const { data: signed } = await supabase.storage.from("portfolio-assets").createSignedUrl(path, 3600);
    const nextFrame = { ...insertedFrame, image_url: signed?.signedUrl ?? "", parts: [] } as ComponentStudyImage;
    setImages((current) => [...current, nextFrame]); setActiveImageId(nextFrame.id);
    setNewImage(null); setFrameCaption(""); setBusyFrame(false); setMessage("Inspection frame uploaded."); router.refresh();
  }

  async function deleteImage(image: ComponentStudyImage) {
    if (!window.confirm("Delete this inspection photo and all its component markers?")) return;
    setBusyFrame(true); setErrorMessage("");
    const supabase = createSupabaseBrowserClient();
    const { error } = await supabase.from("component_study_images").delete().eq("id", image.id);
    if (error) { setBusyFrame(false); setErrorMessage(error.message); return; }
    await supabase.storage.from("portfolio-assets").remove([image.storage_path]);
    const remaining = images.filter((item) => item.id !== image.id).map((item, index) => ({ ...item, display_order: index }));
    for (const [index, item] of remaining.entries()) await supabase.from("component_study_images").update({ display_order: index }).eq("id", item.id);
    setImages(remaining); setActiveImageId(remaining[0]?.id ?? ""); resetPartEditor(); setBusyFrame(false); setMessage("Inspection frame deleted."); router.refresh();
  }

  async function updateCaption(image: ComponentStudyImage, caption: string) {
    const supabase = createSupabaseBrowserClient();
    const { error } = await supabase.from("component_study_images").update({ caption }).eq("id", image.id);
    if (error) setErrorMessage(error.message);
    else { setImages((current) => current.map((item) => item.id === image.id ? { ...item, caption } : item)); setMessage("Frame label updated."); }
  }

  return <div className="component-study-editor">
    <div className="component-study-editor-top"><Link href="/admin/component-studies" className="admin-back"><ArrowLeft size={14} /> COMPONENT STUDIES</Link><div className="component-study-editor-status"><span className={published ? "visibility-live" : "visibility-draft"}>{published ? "PUBLIC" : "PRIVATE DRAFT"}</span><span>{images.length} / 5 FRAMES · {partCount} MARKERS</span></div></div>
    <form className="editor-form" onSubmit={saveStudy}>
      <div className="form-grid">
        <label className="form-span-2">Study title<input required value={title} onChange={(event) => setTitle(event.target.value)} /></label>
        <label>URL slug<input required value={slug} onChange={(event) => setSlug(slugify(event.target.value))} /></label>
        <label>Category<select value={category} onChange={(event) => setCategory(event.target.value)}><option>Embedded systems</option><option>Robotics & automation</option><option>Electronics</option><option>Mechanical systems</option><option>Consumer hardware</option><option>Power systems</option><option>Other</option></select></label>
        <label>Device / model<input value={model} onChange={(event) => setModel(event.target.value)} /></label>
        <label>Inspection date<input type="date" value={studyDate} onChange={(event) => setStudyDate(event.target.value)} /></label>
        <label>Difficulty<select value={difficulty} onChange={(event) => setDifficulty(event.target.value as ComponentStudy["difficulty"])}><option>Beginner</option><option>Intermediate</option><option>Advanced</option></select></label>
        <label>Investigation status<select value={status} onChange={(event) => setStatus(event.target.value as ComponentStudy["status"])}><option>Exploring</option><option>In progress</option><option>Documented</option></select></label>
        <label className="form-span-2">Short introduction<textarea required rows={2} value={summary} onChange={(event) => setSummary(event.target.value)} /></label>
        <label className="form-span-2">Investigation notes<textarea rows={3} value={overview} onChange={(event) => setOverview(event.target.value)} /></label>
      </div>
      <div className="form-toggles"><label className="toggle-row"><input type="checkbox" checked={featured} onChange={(event) => setFeatured(event.target.checked)} /><span><strong>Feature this study</strong><small>Prioritize it in the public Component Studies index.</small></span></label><label className="toggle-row"><input type="checkbox" checked={published} onChange={(event) => setPublished(event.target.checked)} /><span><strong>Publish publicly</strong><small>Visitors can inspect the photos and annotated components.</small></span></label></div>
      {errorMessage ? <p className="form-error">{errorMessage}</p> : null}
      {message ? <p className="component-study-message" role="status">{message}</p> : null}
      <div className="form-actions"><button type="submit" className="button button-primary" disabled={saving}><Save size={15} />{saving ? "Saving…" : "Save study details"}</button></div>
    </form>

    <section className="component-study-annotation">
      <div className="component-study-section-heading"><div><div className="eyebrow">INTERACTIVE ANNOTATION / 02</div><h2>Map the components.</h2><p>Select a frame, then click directly on a part in the image to place a marker.</p></div><span className="component-study-frame-count">{images.length.toString().padStart(2, "0")} / 05</span></div>
      {images.length ? <>
        <div className="component-study-frame-tabs">{images.map((image, index) => <button type="button" key={image.id} onClick={() => { setActiveImageId(image.id); resetPartEditor(); }} className={activeImage?.id === image.id ? "active" : ""}>FRAME {String(index + 1).padStart(2, "0")}<small>{image.parts.length} PARTS</small></button>)}</div>
        {activeImage ? <div className="component-study-workbench">
          <div className="component-study-annotate-column">
            <div className="component-study-canvas-head"><span>{activeImage.caption}</span><span><MapPin size={12} /> CLICK IMAGE TO ADD MARKER</span></div>
            <div className="component-study-editor-canvas" onClick={placeMarker} role="button" tabIndex={0} onKeyDown={(event) => { if (event.key === "Enter" || event.key === " ") { event.preventDefault(); setDraftPoint({ x: 50, y: 50 }); setSelectedPart(null); setPartName(""); setMarkerLabel(String(activeImage.parts.length + 1).padStart(2, "0")); setDescription(""); setFunctionNote(""); setSpecifications(""); setSourceUrl(""); } }} aria-label="Click the photograph to position a component marker">
              <img src={activeImage.image_url} alt={activeImage.caption} />
              <div className="component-study-marker-layer">{activeImage.parts.map((part, index) => <button type="button" key={part.id} className={`study-hotspot ${selectedPart?.id === part.id ? "is-selected" : ""}`} style={{ left: `${part.x_percent}%`, top: `${part.y_percent}%` }} onClick={(event) => { event.stopPropagation(); choosePart(part); }}><span>{part.marker_label || String(index + 1).padStart(2, "0")}</span></button>)}{draftPoint ? <span className="study-hotspot draft" style={{ left: `${draftPoint.x}%`, top: `${draftPoint.y}%` }}><span>+</span></span> : null}</div>
            </div>
            <div className="component-study-canvas-foot"><span>{activeImage.parts.length} mapped component{activeImage.parts.length === 1 ? "" : "s"}</span><button type="button" className="text-button-danger" onClick={() => deleteImage(activeImage)} disabled={busyFrame}><Trash2 size={13} /> Remove frame</button></div>
            <label className="component-study-caption-edit">Frame label<input value={activeImage.caption} onChange={(event) => setImages((current) => current.map((item) => item.id === activeImage.id ? { ...item, caption: event.target.value } : item))} onBlur={(event) => updateCaption(activeImage, event.target.value)} /></label>
          </div>
          <form className="component-study-part-form" onSubmit={savePart}>
            <div className="eyebrow">{selectedPart ? "EDIT COMPONENT" : draftPoint ? "NEW MARKER / DETAILS" : "PART INSPECTOR"}</div>
            {draftPoint || selectedPart ? <>
              <label>Component name<input required value={partName} onChange={(event) => setPartName(event.target.value)} placeholder="e.g. ESP32-S3 module" /></label>
              <label>Marker label<input value={markerLabel} onChange={(event) => setMarkerLabel(event.target.value)} placeholder="01" maxLength={4} /></label>
              <label>What is it?<textarea required rows={3} value={description} onChange={(event) => setDescription(event.target.value)} placeholder="Identify the component and its place in the assembly." /></label>
              <label>What does it do?<textarea rows={3} value={functionNote} onChange={(event) => setFunctionNote(event.target.value)} placeholder="Explain its role in the system." /></label>
              <label>Technical notes<textarea rows={2} value={specifications} onChange={(event) => setSpecifications(event.target.value)} placeholder="Part number, rating, interface or useful specs." /></label>
              <label>Reference / datasheet URL<input type="url" value={sourceUrl} onChange={(event) => setSourceUrl(event.target.value)} placeholder="https://" /></label>
              <div className="component-study-part-actions"><button type="submit" className="button button-primary" disabled={busyFrame}><Save size={14} />{busyFrame ? "Saving…" : selectedPart ? "Update marker" : "Save marker"}</button><button type="button" className="button button-outline" onClick={resetPartEditor}><X size={14} /> Cancel</button>{selectedPart ? <button type="button" className="tool-icon tool-delete" onClick={deletePart} disabled={busyFrame} aria-label="Delete component marker"><Trash2 size={14} /></button> : null}</div>
            </> : <div className="component-study-part-empty"><MapPin size={23} /><strong>No marker selected.</strong><p>Click a component in the photograph to edit it, or click an empty point to create a new annotation.</p></div>}
          </form>
        </div> : null}
      </> : <div className="admin-empty">Upload your first inspection frame to begin annotating components.</div>}
      {images.length < 5 ? <form className="component-study-add-frame" onSubmit={addImage}><div><div className="eyebrow">ADD ANOTHER VIEW</div><strong>Add an inspection photo</strong><small>{5 - images.length} frame{5 - images.length === 1 ? "" : "s"} remaining · JPG / PNG / WebP · 20 MB max</small></div><input type="text" value={frameCaption} onChange={(event) => setFrameCaption(event.target.value)} placeholder="Frame label e.g. Power board close-up" /><input type="file" accept="image/jpeg,image/png,image/webp" onChange={(event) => setNewImage(event.target.files?.[0] ?? null)} /><button type="submit" className="button button-outline" disabled={busyFrame || !newImage}><UploadCloud size={14} /> Upload frame</button></form> : <div className="component-study-limit"><Check size={14} /> Five-frame limit reached for this study.</div>}
    </section>
  </div>;
}
