"use client";

import { useState } from "react";
import { Notice } from "@/types";
import NoticeCard from "@/components/NoticeCard";
import NoticeDetailModal from "@/components/NoticeDetailModal";
import { Search, AlertCircle } from "lucide-react";
import { useLanguage } from "@/context/LanguageContext";

interface NoticesClientProps {
  initialNotices: Notice[];
}

const CATEGORIES = ["All", "Admission", "Exam", "Holiday", "General", "Others"] as const;

const CATEGORY_NAMES = {
  All: { en: "All", hi: "सभी" },
  Admission: { en: "Admissions", hi: "प्रवेश" },
  Exam: { en: "Exams", hi: "परीक्षाएँ" },
  Holiday: { en: "Holidays", hi: "अवकाश" },
  General: { en: "General", hi: "सामान्य" },
  Others: { en: "Others", hi: "अन्य" },
};

export default function NoticesClient({ initialNotices }: NoticesClientProps) {
  const { language } = useLanguage();
  const [searchTerm, setSearchTerm] = useState("");
  const [activeCategory, setActiveCategory] =
    useState<(typeof CATEGORIES)[number]>("All");
  const [selectedNotice, setSelectedNotice] = useState<Notice | null>(null);

  const filteredNotices = initialNotices.filter((notice) => {
    let matchesCategory = false;
    if (activeCategory === "All") {
      matchesCategory = true;
    } else if (activeCategory === "Others") {
      matchesCategory = !["General", "Admission", "Exam", "Holiday"].includes(
        notice.category,
      );
    } else {
      matchesCategory = notice.category === activeCategory;
    }
    const matchesSearch =
      notice.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
      notice.description.toLowerCase().includes(searchTerm.toLowerCase());
    return matchesCategory && matchesSearch;
  });

  return (
    <div className="flex flex-col gap-6 text-left">
      <div className="flex flex-col md:flex-row gap-4 md:items-center justify-between p-4 sm:p-5 bg-surface border border-border rounded-xl">
        <div className="relative w-full md:max-w-xs">
          <Search
            className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-neutral-muted"
            aria-hidden="true"
          />
          <input
            type="text"
            placeholder={
              language === "en" ? "Search notices..." : "सूचना पट्ट में खोजें..."
            }
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full pl-10 pr-4 min-h-[44px] bg-background border border-border text-sm rounded-lg focus:border-primary text-foreground placeholder:text-neutral-muted transition-colors"
            aria-label={language === "en" ? "Search notices" : "सूचनाएँ खोजें"}
          />
        </div>

        <div
          className="flex flex-wrap gap-2"
          role="tablist"
          aria-label="Notice Board Categories"
        >
          {CATEGORIES.map((cat) => (
            <button
              key={cat}
              type="button"
              onClick={() => setActiveCategory(cat)}
              className={`px-4 min-h-[40px] text-sm font-medium rounded-lg border transition-colors cursor-pointer ${
                activeCategory === cat
                  ? "bg-primary text-white border-primary"
                  : "bg-background text-neutral-body border-border hover:border-border-strong hover:text-foreground"
              }`}
              role="tab"
              aria-selected={activeCategory === cat}
            >
              {CATEGORY_NAMES[cat][language]}
            </button>
          ))}
        </div>
      </div>

      {filteredNotices.length === 0 ? (
        <div className="text-center py-16 bg-surface border border-border rounded-xl p-6 flex flex-col items-center gap-2.5">
          <AlertCircle className="w-9 h-9 text-neutral-muted/50" aria-hidden="true" />
          <p className="font-display text-base font-semibold text-foreground">
            {language === "en"
              ? "No notices match your search."
              : "आपके मानदंडों से मेल खाती कोई सूचना नहीं है।"}
          </p>
          <p className="text-sm text-neutral-body">
            {language === "en"
              ? "Try another category or clear the search box."
              : "कृपया अन्य श्रेणी चुनें या खोज शब्द बदलें।"}
          </p>
        </div>
      ) : (
        <div className="flex flex-col gap-4">
          {filteredNotices.map((notice) => (
            <NoticeCard
              key={notice.id || notice._id}
              notice={notice}
              onClick={() => setSelectedNotice(notice)}
            />
          ))}
        </div>
      )}

      {selectedNotice && (
        <NoticeDetailModal
          isOpen={!!selectedNotice}
          notice={selectedNotice}
          onClose={() => setSelectedNotice(null)}
          language={language}
        />
      )}
    </div>
  );
}
