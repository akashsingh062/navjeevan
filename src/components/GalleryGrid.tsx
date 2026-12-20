"use client";

import React, { useState, useEffect, useCallback, Suspense } from "react";
import { useRouter, useSearchParams, usePathname } from "next/navigation";
import { GalleryItem } from "@/types";
import {
  ZoomIn,
  Camera,
  FolderClosed,
  FolderOpen,
  ArrowLeft,
  Shuffle,
  Loader2,
  Play,
} from "lucide-react";
import ImageModal from "./ImageModal";
import { getOptimizedImageUrl } from "@/lib/imageOptimizer";

const isVideoUrl = (url: string): boolean => {
  if (!url) return false;
  const u = url.toLowerCase();
  return (
    u.includes(".mp4") ||
    u.includes(".webm") ||
    u.includes(".ogg") ||
    u.includes("/video/") ||
    u.includes("video.fna.fbcdn.net") ||
    u.includes("video-") ||
    u.includes("facebook.com/watch") ||
    u.includes("facebook.com/video.php") ||
    u.includes("fb.watch")
  );
};

const isEmbedVideoUrl = (url: string): boolean => {
  if (!url) return false;
  const u = url.toLowerCase();
  return (
    u.includes("facebook.com/watch") ||
    u.includes("facebook.com/video.php") ||
    u.includes("fb.watch")
  );
};

const getVideoPoster = (url: string): string => {
  try {
    const u = new URL(url);
    const poster = u.searchParams.get("poster");
    if (poster) return decodeURIComponent(poster);
  } catch {}
  return url;
};

interface GalleryGridProps {
  items: GalleryItem[];
  limit?: number;
}

function GalleryGridContent({ items, limit }: GalleryGridProps) {
  const router = useRouter();
  const searchParams = useSearchParams();
  const pathname = usePathname();

  const [localCategory, setLocalCategory] = useState<string | null>(null);
  const [prevCategory, setPrevCategory] = useState<string | null>(null);
  const [selectedItem, setSelectedItem] = useState<GalleryItem | null>(null);
  const [imageErrors, setImageErrors] = useState<Record<string, boolean>>({});
  const [currentHighlight, setCurrentHighlight] = useState<GalleryItem | null>(null);
  const [isFading, setIsFading] = useState(false);
  const [isShuffling, setIsShuffling] = useState(false);

  const [visibleCount, setVisibleCount] = useState(16);
  const sentinelRef = React.useRef<HTMLDivElement | null>(null);
  const isModalOpenRef = React.useRef(false);

  const folderParam = limit ? null : searchParams.get("folder");
  const selectedCategory = limit ? localCategory : folderParam;

  useEffect(() => {
    const hasItem = !!selectedItem;

    if (hasItem && !isModalOpenRef.current) {
      isModalOpenRef.current = true;
      window.history.pushState({ modalOpen: true }, "");
    } else if (!hasItem && isModalOpenRef.current) {
      isModalOpenRef.current = false;
      if (window.history.state?.modalOpen) {
        window.history.back();
      }
    }

    const handlePopState = () => {
      isModalOpenRef.current = false;
      setSelectedItem(null);
    };

    if (hasItem) {
      window.addEventListener("popstate", handlePopState);
    }

    return () => {
      window.removeEventListener("popstate", handlePopState);
    };
  }, [selectedItem]);

  const selectCategory = (category: string | null) => {
    if (limit) {
      setLocalCategory(category);
      return;
    }
    const params = new URLSearchParams(window.location.search);
    if (category) {
      params.set("folder", category);
    } else {
      params.delete("folder");
    }
    const queryStr = params.toString() ? `?${params.toString()}` : "";
    router.push(`${pathname}${queryStr}`, { scroll: false });
  };

  if (selectedCategory !== prevCategory) {
    setPrevCategory(selectedCategory);
    setVisibleCount(16);
  }

  const dynamicCategories = React.useMemo(() => {
    const standard = [
      "Annual Function",
      "Sports Day",
      "Classroom Activities",
      "Cultural Events",
      "Independence Day",
      "Prize Distribution",
      "Others",
    ];
    const custom = Array.from(new Set(items.map((item) => item.category))).filter(
      (cat): cat is string =>
        typeof cat === "string" && cat.trim() !== "" && !standard.includes(cat),
    );
    return [...standard, ...custom];
  }, [items]);

  const categoryCounts = React.useMemo(() => {
    const counts: Record<string, number> = {};
    dynamicCategories.forEach((cat) => {
      counts[cat] = items.filter((item) => item.category === cat).length;
    });
    return counts;
  }, [dynamicCategories, items]);

  const populatedCategories = React.useMemo(
    () => dynamicCategories.filter((cat) => (categoryCounts[cat] || 0) > 0),
    [dynamicCategories, categoryCounts],
  );

  const getRandomPhoto = useCallback(
    (currentId?: string): GalleryItem | null => {
      if (!items || items.length === 0) return null;
      if (items.length === 1) return items[0];
      const filtered = currentId ? items.filter((i) => i.id !== currentId) : items;
      const randomIndex = Math.floor(Math.random() * filtered.length);
      return filtered[randomIndex];
    },
    [items],
  );

  useEffect(() => {
    if (items && items.length > 0) {
      const timer = setTimeout(() => {
        setCurrentHighlight((prev) => prev || getRandomPhoto());
      }, 0);
      return () => clearTimeout(timer);
    }
  }, [items, getRandomPhoto]);

  const swapHighlight = useCallback(() => {
    if (!items || items.length === 0) return;
    setIsFading(true);
    setIsShuffling(true);
    setTimeout(() => {
      setCurrentHighlight((prev) => getRandomPhoto(prev?.id || undefined));
      setIsFading(false);
      setTimeout(() => setIsShuffling(false), 350);
    }, 240);
  }, [items, getRandomPhoto]);

  useEffect(() => {
    if (!items || items.length === 0 || selectedCategory) return;
    const interval = setInterval(() => swapHighlight(), 6500);
    return () => clearInterval(interval);
  }, [items, selectedCategory, swapHighlight]);

  const handleImageError = (id: string) => {
    setImageErrors((prev) => ({ ...prev, [id]: true }));
  };

  const filteredItems = selectedCategory
    ? items.filter((item) => item.category === selectedCategory)
    : items;

  const displayedItems = limit ? filteredItems.slice(0, limit) : filteredItems;

  useEffect(() => {
    if (limit || !selectedCategory) return;
    const observer = new IntersectionObserver(
      (entries) => {
        if (entries[0].isIntersecting) {
          setVisibleCount((prev) => Math.min(prev + 12, displayedItems.length));
        }
      },
      { rootMargin: "200px" },
    );

    const currentSentinel = sentinelRef.current;
    if (currentSentinel) observer.observe(currentSentinel);
    return () => {
      if (currentSentinel) observer.unobserve(currentSentinel);
    };
  }, [selectedCategory, displayedItems.length, limit]);

  return (
    <div className="flex flex-col gap-10">
      {limit ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5 w-full">
          {displayedItems.slice(0, limit).map((item, idx) => {
            const hasError = imageErrors[item.id || ""] || false;
            return (
              <button
                key={item.id ?? item._id ?? `home-${idx}`}
                type="button"
                onClick={() => setSelectedItem(item)}
                className="group relative w-full aspect-4/5 rounded-xl overflow-hidden border border-border bg-neutral-light text-left cursor-pointer transition-[border-color,box-shadow] duration-200 hover:border-border-strong hover:shadow-card-lg"
                aria-haspopup="dialog"
                aria-label={`View photo of ${item.title}`}
              >
                {item.imageUrl && !hasError ? (
                  <div className="relative w-full h-full overflow-hidden">
                    {isVideoUrl(item.imageUrl) && !isEmbedVideoUrl(item.imageUrl) ? (
                      <video
                        src={item.imageUrl}
                        className="w-full h-full object-cover transition-transform duration-500 ease-out group-hover:scale-[1.04]"
                        muted
                        playsInline
                        preload="metadata"
                      />
                    ) : (
                      <img
                        src={getOptimizedImageUrl(getVideoPoster(item.imageUrl), 600)}
                        alt={item.title}
                        className="w-full h-full object-cover transition-transform duration-500 ease-out group-hover:scale-[1.04]"
                        onError={() => handleImageError(item.id || "")}
                        loading="lazy"
                      />
                    )}

                    <div
                      className="absolute inset-0 bg-linear-to-t from-neutral-scrim/88 via-neutral-scrim/20 to-transparent"
                      aria-hidden="true"
                    />

                    {isVideoUrl(item.imageUrl) && (
                      <div className="absolute inset-0 flex items-center justify-center pointer-events-none z-10">
                        <div className="bg-neutral-scrim/65 border border-white/25 p-3.5 rounded-full text-white">
                          <Play className="w-5 h-5 fill-white text-white translate-x-0.5" />
                        </div>
                      </div>
                    )}

                    <div className="absolute inset-x-0 bottom-0 p-4 flex flex-col justify-end text-white">
                      <span className="text-xs font-medium text-primary-soft-text mb-1">
                        {item.category}
                      </span>
                      <h3 className="font-display text-sm sm:text-base font-semibold text-white leading-snug line-clamp-2">
                        {item.title}
                      </h3>
                    </div>
                  </div>
                ) : (
                  <div className="w-full h-full bg-neutral-light flex flex-col items-center justify-center p-6 text-center">
                    <Camera className="w-7 h-7 text-neutral-muted mb-2" />
                    <span className="text-xs font-medium text-accent">
                      {item.category}
                    </span>
                    <h3 className="text-sm font-semibold text-foreground mt-1.5 line-clamp-2">
                      {item.title}
                    </h3>
                  </div>
                )}
              </button>
            );
          })}
        </div>
      ) : (
        <>
          {!selectedCategory && items.length > 0 && currentHighlight && (
            <div className="bg-surface border border-border rounded-xl p-5 sm:p-6">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-border pb-4 mb-6">
                <div>
                  <h3 className="font-display text-lg font-semibold text-foreground">
                    Featured campus moment
                  </h3>
                  <p className="text-sm text-neutral-body mt-0.5">
                    A rotating snapshot of student life, sports, and school events.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={swapHighlight}
                  disabled={isShuffling}
                  className="inline-flex items-center justify-center gap-2 px-4 min-h-[42px] bg-primary hover:bg-primary-hover disabled:opacity-60 text-white font-semibold text-sm rounded-lg transition-colors cursor-pointer shrink-0"
                >
                  <Shuffle className={`w-4 h-4 ${isShuffling ? "animate-spin" : ""}`} />
                  <span>Next photo</span>
                </button>
              </div>

              <div className="w-full flex justify-center">
                <button
                  type="button"
                  onClick={() => setSelectedItem(currentHighlight)}
                  className={`w-full max-w-3xl rounded-xl overflow-hidden border border-border bg-neutral-light cursor-pointer relative group transition-opacity duration-300 text-left ${
                    isFading ? "opacity-0" : "opacity-100"
                  }`}
                  aria-label={`View featured snapshot: ${currentHighlight.title}`}
                >
                  {currentHighlight.imageUrl &&
                  !imageErrors[`rand-single-${currentHighlight.id}`] ? (
                    <div className="relative w-full aspect-16/10">
                      {isVideoUrl(currentHighlight.imageUrl) &&
                      !isEmbedVideoUrl(currentHighlight.imageUrl) ? (
                        <video
                          src={currentHighlight.imageUrl}
                          className="w-full h-full object-cover transition-transform duration-500 ease-out group-hover:scale-[1.02]"
                          muted
                          playsInline
                          preload="metadata"
                        />
                      ) : (
                        <img
                          src={getOptimizedImageUrl(
                            getVideoPoster(currentHighlight.imageUrl),
                            1000,
                          )}
                          alt={currentHighlight.title}
                          className="w-full h-full object-cover transition-transform duration-500 ease-out group-hover:scale-[1.02]"
                          onError={() =>
                            handleImageError(`rand-single-${currentHighlight.id}`)
                          }
                        />
                      )}

                      {isVideoUrl(currentHighlight.imageUrl) && (
                        <div className="absolute inset-0 flex items-center justify-center pointer-events-none z-10">
                          <div className="bg-neutral-scrim/65 border border-white/25 p-4 rounded-full text-white">
                            <Play className="w-7 h-7 fill-white text-white translate-x-0.5" />
                          </div>
                        </div>
                      )}

                      <div
                        className="absolute inset-0 bg-linear-to-t from-neutral-scrim/85 via-transparent to-transparent"
                        aria-hidden="true"
                      />
                    </div>
                  ) : (
                    <div className="w-full aspect-16/10 bg-neutral-light flex flex-col items-center justify-center p-6 text-center">
                      <Camera className="w-9 h-9 text-neutral-muted mb-2" />
                      <span className="text-sm font-medium text-accent">
                        {currentHighlight.category}
                      </span>
                    </div>
                  )}

                  <div className="absolute inset-x-0 bottom-0 p-5 sm:p-6 text-white">
                    <span className="text-xs font-medium text-primary-soft-text block mb-1">
                      {currentHighlight.category}
                    </span>
                    <h4 className="font-display text-base sm:text-xl font-semibold leading-snug">
                      {currentHighlight.title}
                    </h4>
                  </div>
                </button>
              </div>
            </div>
          )}

          {!selectedCategory ? (
            <div className="flex flex-col gap-5">
              <h3 className="font-display text-xl font-semibold text-foreground text-left">
                Browse by activity folder
              </h3>

              {populatedCategories.length === 0 ? (
                <div className="text-center py-16 bg-surface border border-border rounded-xl p-6">
                  <Camera className="w-10 h-10 text-neutral-muted/50 mx-auto mb-3" />
                  <p className="text-sm text-neutral-body">
                    No active photo folders are currently published.
                  </p>
                </div>
              ) : (
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                  {populatedCategories.map((cat) => {
                    const count = categoryCounts[cat] || 0;
                    return (
                      <button
                        key={cat}
                        type="button"
                        onClick={() => selectCategory(cat)}
                        className="bg-surface border border-border rounded-xl p-5 hover:border-border-strong hover:bg-neutral-light/50 transition-colors flex items-center gap-3.5 text-left group cursor-pointer"
                      >
                        <div className="w-11 h-11 rounded-lg bg-primary-light text-primary flex items-center justify-center shrink-0">
                          <FolderClosed className="w-5 h-5 group-hover:hidden" />
                          <FolderOpen className="w-5 h-5 hidden group-hover:block" />
                        </div>

                        <div className="flex-1 min-w-0">
                          <h4 className="font-display text-base font-semibold text-foreground truncate leading-tight group-hover:text-primary transition-colors">
                            {cat}
                          </h4>
                          <span className="text-xs text-neutral-muted tabular-nums block mt-0.5">
                            {count} {count === 1 ? "photo" : "photos"}
                          </span>
                        </div>
                      </button>
                    );
                  })}
                </div>
              )}
            </div>
          ) : (
            <div className="flex flex-col gap-6 animate-fade-in-up">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-border pb-4">
                <div className="flex items-center gap-3">
                  <button
                    type="button"
                    onClick={() => selectCategory(null)}
                    className="inline-flex items-center justify-center w-10 h-10 bg-surface border border-border text-foreground rounded-lg hover:bg-neutral-light transition-colors cursor-pointer shrink-0"
                    aria-label="Back to folders"
                  >
                    <ArrowLeft className="w-4 h-4" />
                  </button>
                  <div className="text-left">
                    <div className="flex items-center gap-1.5 text-xs text-neutral-muted">
                      <button
                        type="button"
                        onClick={() => selectCategory(null)}
                        className="hover:text-primary transition-colors cursor-pointer"
                      >
                        All folders
                      </button>
                      <span>/</span>
                      <span className="text-foreground font-medium">
                        {selectedCategory}
                      </span>
                    </div>
                    <h3 className="font-display text-xl font-semibold text-foreground mt-0.5 leading-snug flex items-center gap-2.5">
                      <span>{selectedCategory}</span>
                      <span className="text-xs font-sans font-medium bg-accent-light text-accent border border-accent/20 px-2.5 py-0.5 rounded-full tabular-nums">
                        {displayedItems.length}{" "}
                        {displayedItems.length === 1 ? "item" : "items"}
                      </span>
                    </h3>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={() => selectCategory(null)}
                  className="inline-flex items-center gap-1.5 text-sm font-medium text-primary hover:underline self-start sm:self-center cursor-pointer"
                >
                  <ArrowLeft className="w-4 h-4" />
                  <span>Back to all folders</span>
                </button>
              </div>

              {displayedItems.length === 0 ? (
                <div className="text-center py-16 bg-surface border border-border rounded-xl p-6">
                  <Camera className="w-10 h-10 text-neutral-muted/50 mx-auto mb-3" />
                  <p className="text-sm text-neutral-body">
                    No images are currently found in this folder.
                  </p>
                </div>
              ) : (
                <div className="columns-1 sm:columns-2 md:columns-3 lg:columns-4 gap-5 [column-fill:balance] w-full">
                  {displayedItems.slice(0, visibleCount).map((item, idx) => {
                    const hasError = imageErrors[item.id || ""] || false;
                    return (
                      <button
                        key={item.id ?? item._id ?? `cat-${idx}`}
                        type="button"
                        onClick={() => setSelectedItem(item)}
                        className="break-inside-avoid mb-5 w-full rounded-xl overflow-hidden border border-border bg-neutral-light group text-left cursor-pointer relative transition-[border-color,box-shadow] duration-200 hover:border-border-strong hover:shadow-card-md"
                        aria-haspopup="dialog"
                        aria-label={`View photo of ${item.title}`}
                      >
                        {item.imageUrl && !hasError ? (
                          <div className="relative w-full h-auto">
                            {isVideoUrl(item.imageUrl) && !isEmbedVideoUrl(item.imageUrl) ? (
                              <video
                                src={item.imageUrl}
                                className="w-full h-auto block object-cover transition-transform duration-500 group-hover:scale-[1.03]"
                                muted
                                playsInline
                                preload="metadata"
                              />
                            ) : (
                              <img
                                src={getOptimizedImageUrl(
                                  getVideoPoster(item.imageUrl),
                                  500,
                                )}
                                alt={item.title}
                                className="w-full h-auto block object-cover transition-transform duration-500 group-hover:scale-[1.03]"
                                onError={() => handleImageError(item.id || "")}
                                loading="lazy"
                              />
                            )}

                            {isVideoUrl(item.imageUrl) && (
                              <div className="absolute inset-0 flex items-center justify-center pointer-events-none z-10">
                                <div className="bg-neutral-scrim/65 border border-white/25 p-3.5 rounded-full text-white">
                                  <Play className="w-5 h-5 fill-white text-white translate-x-0.5" />
                                </div>
                              </div>
                            )}

                            <div className="absolute inset-x-0 bottom-0 bg-linear-to-t from-neutral-scrim/88 via-neutral-scrim/25 to-transparent p-4 text-white">
                              <h3 className="text-sm font-semibold leading-snug line-clamp-2">
                                {item.title}
                              </h3>
                            </div>

                            <div
                              className="absolute top-3 right-3 bg-neutral-scrim/65 p-2 rounded-full text-white opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none"
                              aria-hidden="true"
                            >
                              <ZoomIn className="w-4 h-4" />
                            </div>
                          </div>
                        ) : (
                          <div className="w-full aspect-video bg-neutral-light flex flex-col items-center justify-center p-6 text-center">
                            <Camera className="w-7 h-7 text-neutral-muted mb-2" />
                            <h3 className="text-sm font-semibold text-foreground line-clamp-2">
                              {item.title}
                            </h3>
                          </div>
                        )}
                      </button>
                    );
                  })}
                </div>
              )}

              {!limit && selectedCategory && visibleCount < displayedItems.length && (
                <div ref={sentinelRef} className="w-full flex items-center justify-center py-8">
                  <div className="inline-flex items-center gap-2 text-sm text-neutral-muted">
                    <Loader2 className="w-4 h-4 text-primary animate-spin" />
                    <span>Loading more photos...</span>
                  </div>
                </div>
              )}
            </div>
          )}
        </>
      )}

      {selectedItem &&
        (() => {
          const currentIndex = displayedItems.findIndex(
            (x) => (x.id || x._id) === (selectedItem.id || selectedItem._id),
          );
          const handlePrev =
            displayedItems.length > 1
              ? () => {
                  const prevIndex =
                    (currentIndex - 1 + displayedItems.length) % displayedItems.length;
                  setSelectedItem(displayedItems[prevIndex]);
                }
              : undefined;
          const handleNext =
            displayedItems.length > 1
              ? () => {
                  const nextIndex = (currentIndex + 1) % displayedItems.length;
                  setSelectedItem(displayedItems[nextIndex]);
                }
              : undefined;

          return (
            <ImageModal
              isOpen={!!selectedItem}
              imageUrl={selectedItem.imageUrl}
              category={selectedItem.category}
              title={selectedItem.title}
              date={selectedItem.uploadedAt}
              onClose={() => setSelectedItem(null)}
              onPrev={handlePrev}
              onNext={handleNext}
            />
          );
        })()}
    </div>
  );
}

export default function GalleryGrid(props: GalleryGridProps) {
  return (
    <Suspense
      fallback={
        <div className="w-full flex items-center justify-center py-10">
          <Loader2 className="w-5 h-5 text-primary animate-spin" />
        </div>
      }
    >
      <GalleryGridContent {...props} />
    </Suspense>
  );
}
