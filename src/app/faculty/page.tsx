"use client";

import { useState, useEffect } from "react";
import SectionHeading from "@/components/SectionHeading";
import TeacherCard from "@/components/TeacherCard";
import { Faculty } from "@/types";
import { useLanguage } from "@/context/LanguageContext";

export default function FacultyPage() {
  const { language } = useLanguage();
  const isHindi = language === "hi";
  const [teachers, setTeachers] = useState<Faculty[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    document.title = isHindi
      ? "हमारे अनुभवी शिक्षक | नव जीवन पब्लिक स्कूल"
      : "Our Faculty | Nav Jeevan Public School";
  }, [isHindi]);

  useEffect(() => {
    fetch("/api/faculty")
      .then((res) => res.json())
      .then((data) => {
        if (data.success && Array.isArray(data.faculty)) {
          setTeachers(data.faculty);
        }
        setLoading(false);
      })
      .catch((err) => {
        console.error("Failed to load faculty:", err);
        setLoading(false);
      });
  }, [isHindi]);

  return (
    <div className="py-12 sm:py-16 bg-background flex-1">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="mb-10 pb-6 border-b border-border text-left">
          <SectionHeading
            as="h1"
            title={
              isHindi
                ? "हमारे समर्पित शिक्षकों से मिलें"
                : "Meet our faculty"
            }
            subtitle={
              isHindi
                ? "खभराभार, कप्तानगंज में बच्चों का मार्गदर्शन करने वाले शिक्षक और विषय विशेषज्ञ।"
                : "The educators and subject specialists guiding students every day in Khabharabhar, Kaptanganj."
            }
          />
        </div>

        {loading ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {[1, 2, 3, 4].map((i) => (
              <div
                key={i}
                className="rounded-xl border border-border bg-surface overflow-hidden animate-pulse"
              >
                <div className="aspect-4/5 bg-neutral-light" />
                <div className="p-5 space-y-2.5">
                  <div className="h-5 bg-neutral-light rounded w-2/3" />
                  <div className="h-4 bg-neutral-light rounded w-1/3" />
                </div>
              </div>
            ))}
          </div>
        ) : teachers.length === 0 ? (
          <div className="text-center py-16 bg-surface border border-border rounded-xl p-6">
            <p className="text-sm text-neutral-body">
              {isHindi
                ? "शिक्षक प्रोफाइल वर्तमान में प्रशासक द्वारा अपडेट की जा रही हैं।"
                : "Faculty profiles are currently being updated by the school office."}
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {teachers.map((member) => (
              <TeacherCard key={member.id} member={member} />
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
