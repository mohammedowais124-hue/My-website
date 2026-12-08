"use client";

import { useCallback, useEffect, useState } from "react";
import { ChevronLeft, ChevronRight, Cpu, Maximize2, X } from "lucide-react";
import type { SensorItem } from "@/lib/sensors";

export function SensorGallery({ items }: { items: SensorItem[] }) {
  const [lightboxIndex, setLightboxIndex] = useState<number | null>(null);
  const [selectedImageByItem, setSelectedImageByItem] = useState<Record<string, string>>({});
  const [failedImages, setFailedImages] = useState<Record<string, boolean>>({});

  const lightboxItem = lightboxIndex !== null ? items[lightboxIndex] ?? null : null;

  const getActiveImage = (item: SensorItem) => selectedImageByItem[item.id] ?? item.image;

  const closeLightbox = useCallback(() => {
    setLightboxIndex(null);
  }, []);

  const showPrev = useCallback(() => {
    setLightboxIndex((current) => {
      if (current === null) return null;
      return (current - 1 + items.length) % items.length;
    });
  }, [items.length]);

  const showNext = useCallback(() => {
    setLightboxIndex((current) => {
      if (current === null) return null;
      return (current + 1) % items.length;
    });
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

  const markFailed = (src: string) => {
    setFailedImages((prev) => ({ ...prev, [src]: true }));
  };

  return (
    <>
      <div className="sensor-grid">
        {items.map((item, index) => {
          const activeSrc = getActiveImage(item);
          const isFailed = Boolean(failedImages[activeSrc]);

          return (
            <article key={item.id} className="sensor-card" id={item.id}>
              <button
                type="button"
                className="sensor-card-media"
                onClick={() => setLightboxIndex(index)}
                aria-label={`Inspect ${item.name}`}
              >
                {isFailed ? (
                  <div className="teardown-card-fallback" aria-hidden="true">
                    <Cpu size={32} strokeWidth={1.3} />
                  </div>
                ) : (
                  <img
                    src={activeSrc}
                    alt={item.name}
                    loading="lazy"
                    referrerPolicy="no-referrer"
                    onError={() => markFailed(activeSrc)}
                  />
                )}
                <span className="sensor-card-expand" aria-hidden="true">
                  <Maximize2 size={14} strokeWidth={1.9} />
                </span>
              </button>

              <div className="sensor-card-body">
                <div className="sensor-card-meta">
                  <span>{String(index + 1).padStart(2, "0")}</span>
                  <span aria-hidden="true">·</span>
                  <span>{item.principle}</span>
                </div>

                <h2>{item.name}</h2>
                <p>{item.howItWorks}</p>

                {item.alternateImages?.length ? (
                  <div className="sensor-angle-switcher" role="tablist" aria-label={`${item.name} views`}>
                    {item.alternateImages.map((option) => {
                      const isActive = activeSrc === option.src;
                      return (
                        <button
                          key={option.src}
                          type="button"
                          role="tab"
                          aria-selected={isActive}
                          className={`teardown-tab${isActive ? " is-active" : ""}`}
                          onClick={() =>
                            setSelectedImageByItem((prev) => ({
                              ...prev,
                              [item.id]: option.src,
                            }))
                          }
                        >
                          {option.label}
                        </button>
                      );
                    })}
                  </div>
                ) : null}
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
          aria-label={lightboxItem.name}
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
                <strong>{lightboxItem.name}</strong>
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
                  aria-label="Previous sensor"
                >
                  <ChevronLeft size={20} strokeWidth={1.8} />
                </button>
              ) : null}

              {failedImages[getActiveImage(lightboxItem)] ? (
                <div className="teardown-lightbox-fallback">
                  <Cpu size={40} strokeWidth={1.2} />
                  <span>{lightboxItem.name}</span>
                </div>
              ) : (
                <div className="teardown-media-wrap teardown-lightbox-media">
                  <img
                    src={getActiveImage(lightboxItem)}
                    alt={lightboxItem.name}
                    referrerPolicy="no-referrer"
                    onError={() => markFailed(getActiveImage(lightboxItem))}
                  />
                </div>
              )}

              {items.length > 1 ? (
                <button
                  type="button"
                  className="teardown-lightbox-nav teardown-lightbox-next"
                  onClick={showNext}
                  aria-label="Next sensor"
                >
                  <ChevronRight size={20} strokeWidth={1.8} />
                </button>
              ) : null}
            </div>

            <div className="teardown-lightbox-caption">
              <strong>{lightboxItem.principle}</strong>
              <span>{lightboxItem.howItWorks}</span>
            </div>
          </div>
        </div>
      ) : null}
    </>
  );
}
