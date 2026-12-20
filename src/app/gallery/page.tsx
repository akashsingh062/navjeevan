"use client";

import { useState, useEffect } from "react";
import SectionHeading from "@/components/SectionHeading";
import GalleryGrid from "@/components/GalleryGrid";
import { GalleryItem } from "@/types";
import { useLanguage } from "@/context/LanguageContext";

export default function GalleryPage() {
  const { language } = useLanguage();
  const isHindi = language === "hi";
  const [images, setImages] = useState<GalleryItem[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    document.title = isHindi
      ? "फोटो गैलरी | नव जीवन पब्लिक स्कूल"
      : "Photo Gallery | Nav Jeevan Public School";
  }, [isHindi]);

  useEffect(() => {
    fetch("/api/gallery")
      .then((res) => res.json())
      .then((data) => {
        if (data.success && Array.isArray(data.gallery)) {
          setImages(data.gallery);
        }
        setLoading(false);
      })
      .catch((err) => {
        console.error("Failed to load gallery:", err);
        setLoading(false);
      });
  }, []);

  return (
    <div className="py-12 sm:py-16 bg-background flex-1">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="mb-10 pb-6 border-b border-border text-left">
          <SectionHeading
            as="h1"
            title={isHindi ? "स्कूल फोटो गैलरी" : "School photo gallery"}
            subtitle={
              isHindi
                ? "छात्र जीवन, सांस्कृतिक कार्यक्रमों, खेलकूद और कंप्यूटर लैब की झलकियाँ।"
                : "Photographs from campus events, cultural programs, sports days, and classroom activities."
            }
          />
        </div>

        {loading ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
            {[1, 2, 3, 4].map((i) => (
              <div
                key={i}
                className="aspect-4/5 rounded-xl bg-neutral-light border border-border animate-pulse"
              />
            ))}
          </div>
        ) : images.length === 0 ? (
          <div className="text-center py-16 bg-surface border border-border rounded-xl p-6">
            <p className="text-sm text-neutral-body">
              {isHindi
                ? "अभी तक कोई फोटो अपलोड नहीं की गई है। कृपया बाद में देखें!"
                : "No photos have been uploaded yet. Please check back soon."}
            </p>
          </div>
        ) : (
          <GalleryGrid items={images} />
        )}
      </div>
    </div>
  );
}
