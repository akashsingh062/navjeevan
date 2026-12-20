"use client";

import { useState, useEffect } from "react";
import SectionHeading from "@/components/SectionHeading";
import NoticesClient from "@/components/NoticesClient";
import { Notice } from "@/types";
import { useLanguage } from "@/context/LanguageContext";

export default function NoticesPage() {
  const { language } = useLanguage();
  const isHindi = language === "hi";
  const [notices, setNotices] = useState<Notice[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    document.title = isHindi
      ? "सूचना पट्ट | नव जीवन पब्लिक स्कूल"
      : "Notice Board | Nav Jeevan Public School";
  }, [isHindi]);

  useEffect(() => {
    fetch("/api/notices")
      .then((res) => res.json())
      .then((data) => {
        if (data.success && Array.isArray(data.notices)) {
          setNotices(data.notices);
        }
        setLoading(false);
      })
      .catch((err) => {
        console.error("Failed to load notices:", err);
        setLoading(false);
      });
  }, []);

  return (
    <div className="py-12 sm:py-16 bg-background flex-1">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="mb-10 pb-6 border-b border-border text-left">
          <SectionHeading
            as="h1"
            title={
              isHindi
                ? "आधिकारिक स्कूल सूचना पट्ट"
                : "School notice board"
            }
            subtitle={
              isHindi
                ? "घोषणाओं, परीक्षा कैलेंडर, अवकाश सूचनाओं और अभिभावकों के लिए परिपत्रों की जानकारी।"
                : "Announcements, exam schedules, holiday notices, and circulars for parents and students."
            }
          />
        </div>

        {loading ? (
          <div className="flex flex-col gap-3.5">
            {[1, 2, 3].map((i) => (
              <div
                key={i}
                className="bg-surface border border-border rounded-xl p-5 animate-pulse"
              >
                <div className="h-3.5 bg-neutral-light rounded w-24 mb-3" />
                <div className="h-5 bg-neutral-light rounded w-2/3 mb-2" />
                <div className="h-4 bg-neutral-light rounded w-full" />
              </div>
            ))}
          </div>
        ) : (
          <NoticesClient initialNotices={notices} />
        )}
      </div>
    </div>
  );
}
