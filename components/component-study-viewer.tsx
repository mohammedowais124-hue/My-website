"use client";

import { useMemo, useState } from "react";
import { ArrowLeft, ArrowUpRight, Box, Crosshair, Info, ScanSearch } from "lucide-react";
import type { ComponentStudy, ComponentStudyPart } from "@/lib/types";

export function ComponentStudyViewer({ study }: { study: ComponentStudy }) {
  const images = study.images ?? [];
  const [activeFrame, setActiveFrame] = useState(0);
  const [selectedPartId, setSelectedPartId] = useState<string | null>(null);
  const frame = images[activeFrame];
  const selectedPart = useMemo(
    () => frame?.parts.find((part) => part.id === selectedPartId) ?? null,
    [frame, selectedPartId],
  );

  function changeFrame(index: number) {
    setActiveFrame(index);
    setSelectedPartId(null);
  }

  if (!frame) return <div className="study-viewer-empty">No inspection frames have been published yet.</div>;

  return (
    <div className="study-explorer">
      <div className="study-frame-column">
        <div className="study-frame-toolbar">
          <span><Crosshair size={13} /> FRAME {String(activeFrame + 1).padStart(2, "0")} / {String(images.length).padStart(2, "0")}</span>
          <span>{frame.parts.length} IDENTIFIED COMPONENT{frame.parts.length === 1 ? "" : "S"}</span>
        </div>
        <div className="study-photo-stage">
          <img src={frame.image_url} alt={`${study.title} — ${frame.caption}`} />
          {frame.parts.map((part, index) => (
            <button
              className={`study-hotspot ${selectedPartId === part.id ? "is-selected" : ""}`}
              style={{ left: `${part.x_percent}%`, top: `${part.y_percent}%` }}
              key={part.id}
              type="button"
              title={`Inspect ${part.part_name}`}
              aria-label={`Inspect ${part.part_name}`}
              onClick={() => setSelectedPartId(part.id)}
            >
              <span>{part.marker_label || String(index + 1).padStart(2, "0")}</span>
            </button>
          ))}
          {!frame.parts.length ? <div className="study-no-parts"><Info size={15} /> No component annotations on this frame yet.</div> : null}
          <div className="study-image-stamp">OWAIS / COMPONENT STUDIES</div>
        </div>
        <div className="study-frame-caption"><span>{frame.caption}</span><small>SELECT A MARKER TO INSPECT A PART</small></div>
        <div className="study-frame-strip" aria-label="Inspection frames">
          {images.map((image, index) => (
            <button key={image.id} type="button" className={`study-frame-thumb ${activeFrame === index ? "active" : ""}`} onClick={() => changeFrame(index)}>
              <span className="study-thumb-image"><img src={image.image_url} alt="" /></span>
              <span className="study-thumb-meta"><small>FRAME {String(index + 1).padStart(2, "0")}</small><strong>{image.caption}</strong></span>
              <span className="study-thumb-count">{image.parts.length}</span>
            </button>
          ))}
        </div>
      </div>

      <aside className="study-inspector">
        <div className="study-inspector-top"><div className="eyebrow">COMPONENT INSPECTOR</div><ScanSearch size={17} /></div>
        {selectedPart ? (
          <div className="study-part-detail" key={selectedPart.id}>
            <div className="study-part-number">PART / {selectedPart.marker_label || String(frame.parts.indexOf(selectedPart) + 1).padStart(2, "0")}</div>
            <h2>{selectedPart.part_name}</h2>
            {selectedPart.description ? <p className="study-part-description">{selectedPart.description}</p> : null}
            {selectedPart.function_note ? <div className="study-part-fact"><span>ROLE IN THE ASSEMBLY</span><p>{selectedPart.function_note}</p></div> : null}
            {selectedPart.specifications ? <div className="study-part-fact"><span>TECHNICAL NOTES</span><p>{selectedPart.specifications}</p></div> : null}
            {selectedPart.source_url ? <a className="study-source-link" href={selectedPart.source_url} target="_blank" rel="noreferrer">Reference / datasheet <ArrowUpRight size={14} /></a> : null}
          </div>
        ) : (
          <div className="study-inspector-idle"><div className="study-inspector-icon"><Box size={25} strokeWidth={1.2} /></div><span>WAITING FOR INPUT</span><h2>Choose a component.</h2><p>Select one of the numbered markers on the photograph to inspect its name, purpose and technical notes.</p></div>
        )}
        <div className="study-parts-index">
          <div className="eyebrow">FRAME INDEX / {String(activeFrame + 1).padStart(2, "0")}</div>
          {frame.parts.length ? frame.parts.map((part, index) => (
            <button key={part.id} type="button" className={selectedPartId === part.id ? "active" : ""} onClick={() => setSelectedPartId(part.id)}>
              <span>{part.marker_label || String(index + 1).padStart(2, "0")}</span><strong>{part.part_name}</strong><ArrowUpRight size={13} />
            </button>
          )) : <p className="study-parts-empty">This frame has no annotated parts.</p>}
        </div>
      </aside>
    </div>
  );
}
