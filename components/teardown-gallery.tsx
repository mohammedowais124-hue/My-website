"use client";

import { useCallback, useEffect, useState } from "react";
import {
  ChevronLeft,
  ChevronRight,
  Cpu,
  Eye,
  EyeOff,
  Film,
  Image as ImageIcon,
  Maximize2,
  X,
} from "lucide-react";
import type { TeardownItem } from "@/lib/teardowns";

type MediaTab = "photo" | string;

export function TeardownGallery({ items }: { items: TeardownItem[] }) {
  const [lightboxIndex, setLightboxIndex] = useState<number | null>(null);
  const [lightboxPartId, setLightboxPartId] = useState<string | null>(null);
  const [selectedPartByItem, setSelectedPartByItem] = useState<Record<string, string | null>>({});
  const [hoveredPartByItem, setHoveredPartByItem] = useState<Record<string, string | null>>({});
  const [hiddenLabelsByItem, setHiddenLabelsByItem] = useState<Record<string, boolean>>({});
  const [activeMediaByItem, setActiveMediaByItem] = useState<Record<string, MediaTab>>({});
  const [failedImages, setFailedImages] = useState<Record<string, boolean>>({});

  const lightboxItem = lightboxIndex !== null ? items[lightboxIndex] ?? null : null;

  const closeLightbox = useCallback(() => {
    setLightboxIndex(null);
    setLightboxPartId(null);
  }, []);

  const showPrev = useCallback(() => {
    setLightboxIndex((current) => {
      if (current === null) return null;
      return (current - 1 + items.length) % items.length;
    });
    setLightboxPartId(null);
  }, [items.length]);

  const showNext = useCallback(() => {
    setLightboxIndex((current) => {
      if (current === null) return null;
      return (current + 1) % items.length;
    });
    setLightboxPartId(null);
  }, [items.length]);

  useEffect(() => {
    if (lightboxIndex === null) return;
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") closeLightbox();
      if (event.key === "ArrowLeft") showPrev();
      if (event.key === "ArrowRight") showNext();
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [lightboxIndex, closeLightbox, showPrev, showNext]);

  const markFailed = (id: string) => {
    setFailedImages((prev) => ({ ...prev, [id]: true }));
  };

  const toggleLabels = (itemId: string) => {
    setHiddenLabelsByItem((prev) => ({ ...prev, [itemId]: !prev[itemId] }));
  };

  const selectPart = (itemId: string, partId: string) => {
    setSelectedPartByItem((prev) => ({
      ...prev,
      [itemId]: prev[itemId] === partId ? null : partId,
    }));
  };

  const openLightbox = (index: number) => {
    const item = items[index];
    setLightboxIndex(index);
    setLightboxPartId(item ? selectedPartByItem[item.id] ?? null : null);
  };

  const activeLightboxPart = lightboxItem
    ? lightboxItem.partsBreakdown.find((part) => part.id === lightboxPartId) ?? null
    : null;

  return (
    <>
      <div className="teardown-list">
        {items.map((item, itemIndex) => {
          const isFailed = Boolean(failedImages[item.id]);
          const activeMedia = activeMediaByItem[item.id] ?? "photo";
          const activeVideo = item.videos?.find((video) => video.id === activeMedia) ?? null;
          const labelsHidden = Boolean(hiddenLabelsByItem[item.id]);
          const highlightedPartId =
            hoveredPartByItem[item.id] ?? selectedPartByItem[item.id] ?? null;

          return (
            <article key={item.id} className="teardown-study" id={item.id}>
              <header className="teardown-study-header">
                <div className="teardown-study-heading">
                  <div className="eyebrow">
                    <span>
                      {String(itemIndex + 1).padStart(2, "0")} /{" "}
                      {String(items.length).padStart(2, "0")}
                    </span>
                    <span aria-hidden="true">·</span>
                    <span>{item.partsBreakdown.length} LABELED PARTS</span>
                  </div>
                  <h2>{item.title}</h2>
                </div>

                <div className="teardown-study-controls">
                  {item.videos?.length ? (
                    <div className="teardown-media-tabs" role="tablist" aria-label={`${item.title} media`}>
                      <button
                        type="button"
                        role="tab"
                        aria-selected={activeMedia === "photo"}
                        className={`teardown-tab${activeMedia === "photo" ? " is-active" : ""}`}
                        onClick={() =>
                          setActiveMediaByItem((prev) => ({ ...prev, [item.id]: "photo" }))
                        }
                      >
                        <ImageIcon size={13} />
                        <span>Labeled Photo</span>
                      </button>
                      {item.videos.map((video) => (
                        <button
                          key={video.id}
                          type="button"
                          role="tab"
                          aria-selected={activeMedia === video.id}
                          className={`teardown-tab${activeMedia === video.id ? " is-active" : ""}`}
                          onClick={() =>
                            setActiveMediaByItem((prev) => ({ ...prev, [item.id]: video.id }))
                          }
                        >
                          <Film size={13} />
                          <span>{video.label}</span>
                        </button>
                      ))}
                    </div>
                  ) : null}

                  {activeMedia === "photo" ? (
                    <div className="teardown-utility-buttons">
                      <button
                        type="button"
                        className="teardown-tool-button"
                        onClick={() => toggleLabels(item.id)}
                        aria-pressed={!labelsHidden}
                      >
                        {labelsHidden ? <Eye size={13} /> : <EyeOff size={13} />}
                        <span>{labelsHidden ? "Show labels" : "Hide labels"}</span>
                      </button>
                      <button
                        type="button"
                        className="teardown-tool-button"
                        onClick={() => openLightbox(itemIndex)}
                        aria-label={`Open full view of ${item.title}`}
                      >
                        <Maximize2 size={13} />
                        <span>Full view</span>
                      </button>
                    </div>
                  ) : null}
                </div>
              </header>

              <div className="teardown-stage">
                {activeVideo ? (
                  <div className="teardown-video-wrap">
                    <video
                      key={activeVideo.src}
                      src={activeVideo.src}
                      controls
                      playsInline
                      preload="metadata"
                    />
                  </div>
                ) : isFailed ? (
                  <div className="teardown-card-fallback" aria-hidden="true">
                    <Cpu size={36} strokeWidth={1.3} />
                  </div>
                ) : (
                  <div className="teardown-media-wrap">
                    <img
                      src={item.image}
                      alt={item.title}
                      loading="lazy"
                      referrerPolicy="no-referrer"
                      onError={() => markFailed(item.id)}
                      onClick={() => openLightbox(itemIndex)}
                    />

                    {!labelsHidden
                      ? item.partsBreakdown.map((part, partIndex) => {
                          const isHighlighted = highlightedPartId === part.id;
                          const alignClass =
                            part.x > 70
                              ? " align-right"
                              : part.x < 30
                                ? " align-left"
                                : "";
                          return (
                            <button
                              key={part.id}
                              type="button"
                              className={`teardown-pin${isHighlighted ? " is-active" : ""}${alignClass}`}
                              style={{ left: `${part.x}%`, top: `${part.y}%` }}
                              aria-label={`${partIndex + 1}. ${part.label}`}
                              aria-pressed={selectedPartByItem[item.id] === part.id}
                              onMouseEnter={() =>
                                setHoveredPartByItem((prev) => ({ ...prev, [item.id]: part.id }))
                              }
                              onMouseLeave={() =>
                                setHoveredPartByItem((prev) => ({ ...prev, [item.id]: null }))
                              }
                              onClick={() => selectPart(item.id, part.id)}
                            >
                              <span className="teardown-pin-num">{partIndex + 1}</span>
                              <span className="teardown-pin-tag">{part.label}</span>
                            </button>
                          );
                        })
                      : null}
                  </div>
                )}
              </div>

              <div className="teardown-parts">
                <div className="teardown-parts-head">
                  <span className="eyebrow">LABELED PARTS</span>
                  <span className="teardown-parts-hint">
                    Hover or click any part to highlight it on the photo
                  </span>
                </div>

                <ol className="teardown-parts-grid">
                  {item.partsBreakdown.map((part, partIndex) => {
                    const isHighlighted = highlightedPartId === part.id;
                    return (
                      <li key={part.id}>
                        <button
                          type="button"
                          className={`teardown-part-row${isHighlighted ? " is-active" : ""}`}
                          onMouseEnter={() =>
                            setHoveredPartByItem((prev) => ({ ...prev, [item.id]: part.id }))
                          }
                          onMouseLeave={() =>
                            setHoveredPartByItem((prev) => ({ ...prev, [item.id]: null }))
                          }
                          onClick={() => {
                            if (activeMedia !== "photo") {
                              setActiveMediaByItem((prev) => ({ ...prev, [item.id]: "photo" }));
                            }
                            if (labelsHidden) {
                              setHiddenLabelsByItem((prev) => ({ ...prev, [item.id]: false }));
                            }
                            selectPart(item.id, part.id);
                          }}
                        >
                          <span className="teardown-part-index">
                            {String(partIndex + 1).padStart(2, "0")}
                          </span>
                          <span className="teardown-part-copy">
                            <strong>{part.label}</strong>
                            <span>{part.description}</span>
                          </span>
                        </button>
                      </li>
                    );
                  })}
                </ol>
              </div>
            </article>
          );
        })}
      </div>

      {lightboxItem !== null && lightboxIndex !== null ? (
        <div
          className="teardown-lightbox"
          role="dialog"
          aria-modal="true"
          aria-label={lightboxItem.title}
          onClick={closeLightbox}
        >
          <div
            className="teardown-lightbox-panel"
            onClick={(event) => event.stopPropagation()}
          >
            <div className="teardown-lightbox-bar">
              <div className="teardown-lightbox-title">
                <span>
                  {String(lightboxIndex + 1).padStart(2, "0")} /{" "}
                  {String(items.length).padStart(2, "0")}
                </span>
                <strong>{lightboxItem.title}</strong>
              </div>
              <button
                type="button"
                className="teardown-lightbox-close"
                onClick={closeLightbox}
                aria-label="Close preview"
              >
                <X size={18} strokeWidth={1.8} />
              </button>
            </div>

            <div className="teardown-lightbox-stage">
              {items.length > 1 ? (
                <button
                  type="button"
                  className="teardown-lightbox-nav teardown-lightbox-prev"
                  onClick={showPrev}
                  aria-label="Previous teardown"
                >
                  <ChevronLeft size={20} strokeWidth={1.8} />
                </button>
              ) : null}

              {failedImages[lightboxItem.id] ? (
                <div className="teardown-lightbox-fallback">
                  <Cpu size={40} strokeWidth={1.2} />
                  <span>{lightboxItem.title}</span>
                </div>
              ) : (
                <div className="teardown-media-wrap teardown-lightbox-media">
                  <img
                    src={lightboxItem.image}
                    alt={lightboxItem.title}
                    referrerPolicy="no-referrer"
                    onError={() => markFailed(lightboxItem.id)}
                  />
                  {lightboxItem.partsBreakdown.map((part, partIndex) => {
                    const isHighlighted = lightboxPartId === part.id;
                    const alignClass =
                      part.x > 70
                        ? " align-right"
                        : part.x < 30
                          ? " align-left"
                          : "";
                    return (
                      <button
                        key={part.id}
                        type="button"
                        className={`teardown-pin${isHighlighted ? " is-active" : ""}${alignClass}`}
                        style={{ left: `${part.x}%`, top: `${part.y}%` }}
                        aria-label={`${partIndex + 1}. ${part.label}`}
                        onClick={() =>
                          setLightboxPartId((current) => (current === part.id ? null : part.id))
                        }
                      >
                        <span className="teardown-pin-num">{partIndex + 1}</span>
                        <span className="teardown-pin-tag">{part.label}</span>
                      </button>
                    );
                  })}
                </div>
              )}

              {items.length > 1 ? (
                <button
                  type="button"
                  className="teardown-lightbox-nav teardown-lightbox-next"
                  onClick={showNext}
                  aria-label="Next teardown"
                >
                  <ChevronRight size={20} strokeWidth={1.8} />
                </button>
              ) : null}
            </div>

            <div className="teardown-lightbox-caption">
              {activeLightboxPart ? (
                <>
                  <strong>{activeLightboxPart.label}</strong>
                  <span>{activeLightboxPart.description}</span>
                </>
              ) : (
                <span className="teardown-lightbox-hint">
                  Click any numbered pin on the photo to read what that part does.
                </span>
              )}
            </div>
          </div>
        </div>
      ) : null}
    </>
  );
}
