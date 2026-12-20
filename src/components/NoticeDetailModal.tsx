"use client";

import { useEffect, useSyncExternalStore } from "react";
import { createPortal } from "react-dom";
import { X, Calendar, Download, AlertTriangle, Paperclip } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import { Notice } from "@/types";

interface NoticeDetailModalProps {
  isOpen: boolean;
  notice: Notice | null;
  onClose: () => void;
  language: "en" | "hi";
}

const emptySubscribe = () => () => {};

const isImageUrl = (url?: string): boolean => {
  if (!url) return false;
  const cleanUrl = url.split("?")[0].split("#")[0].toLowerCase();
  // Explicitly reject non-image documents (e.g. PDF circulars on Cloudinary)
  if (/\.(pdf|doc|docx|xls|xlsx|ppt|pptx|txt|csv|zip)$/.test(cleanUrl)) {
    return false;
  }
  if (cleanUrl.includes("/raw/upload/")) {
    return false;
  }
  return (
    /\.(jpg|jpeg|png|webp|gif|avif)$/.test(cleanUrl) ||
    cleanUrl.includes("/image/upload/")
  );
};

export default function NoticeDetailModal({
  isOpen,
  notice,
  onClose,
  language,
}: NoticeDetailModalProps) {
  const mounted = useSyncExternalStore(
    emptySubscribe,
    () => true,
    () => false,
  );

  useEffect(() => {
    if (!isOpen) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [isOpen, onClose]);

  if (!mounted || !notice) return null;

  const formatDate = (isoString: string) => {
    try {
      return new Date(isoString).toLocaleDateString("en-IN", {
        day: "numeric",
        month: "short",
        year: "numeric",
      });
    } catch {
      return isoString;
    }
  };

  const categoryStyles: Record<string, string> = {
    Admission: "bg-status-blue-bg text-status-blue border-status-blue/20",
    Holiday: "bg-status-green-bg text-status-green border-status-green/20",
    Exam: "bg-status-red-bg text-status-red border-status-red/20",
    General: "bg-status-amber-bg text-status-amber border-status-amber/20",
    Others: "bg-status-slate-bg text-status-slate border-status-slate/20",
  };

  const badgeStyle = categoryStyles[notice.category] ?? categoryStyles.Others;
  const isImg = isImageUrl(notice.attachmentUrl);

  return createPortal(
    <AnimatePresence>
      {isOpen && (
        <div
          className="fixed inset-0 z-9999 flex items-center justify-center p-4"
          role="dialog"
          aria-modal="true"
          aria-label={`Notice: ${notice.title}`}
        >
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 0.55 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="absolute inset-0 bg-neutral-dark cursor-pointer"
          />

          <motion.div
            initial={{ scale: 0.96, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            exit={{ scale: 0.96, opacity: 0 }}
            transition={{ duration: 0.18 }}
            className="relative bg-surface border border-border rounded-2xl overflow-hidden max-w-2xl w-full shadow-menu z-10 flex flex-col pointer-events-auto max-h-[90vh]"
          >
            <div className="p-5 sm:p-6 pb-4 flex justify-between items-start gap-4 border-b border-border shrink-0">
              <div className="flex flex-wrap items-center gap-2.5">
                <span
                  className={`text-xs font-medium px-2.5 py-0.5 rounded-full border ${badgeStyle}`}
                >
                  {notice.category}
                </span>
                <div className="flex items-center gap-1.5 text-xs text-neutral-muted tabular-nums">
                  <Calendar className="w-3.5 h-3.5" aria-hidden="true" />
                  <time dateTime={notice.date}>{formatDate(notice.date)}</time>
                </div>
              </div>
              <button
                type="button"
                onClick={onClose}
                className="inline-flex items-center justify-center w-9 h-9 bg-background hover:bg-neutral-light text-neutral-body hover:text-foreground rounded-lg transition-colors cursor-pointer shrink-0"
                aria-label="Close notice details"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="p-5 sm:p-6 overflow-y-auto flex-1 flex flex-col gap-5 text-left">
              <h3 className="font-display text-lg sm:text-xl font-bold text-foreground leading-snug flex items-start gap-2">
                {notice.isImportant && (
                  <AlertTriangle
                    className="w-5 h-5 text-primary shrink-0 mt-0.5"
                    aria-hidden="true"
                  />
                )}
                <span>{notice.title}</span>
              </h3>

              <div className="text-foreground text-sm sm:text-[15px] leading-relaxed whitespace-pre-line bg-background p-4 sm:p-5 rounded-xl border border-border">
                {notice.description}
              </div>

              {notice.attachmentUrl && (
                <div className="flex flex-col gap-3">
                  <h4 className="text-sm font-semibold text-foreground flex items-center gap-1.5">
                    <Paperclip className="w-4 h-4 text-primary" aria-hidden="true" />
                    <span>
                      {language === "en" ? "Circular attachment" : "परिपत्र संलग्नक"}
                    </span>
                  </h4>

                  {isImg ? (
                    <div className="relative border border-border rounded-xl overflow-hidden bg-background max-h-80 flex items-center justify-center">
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img
                        src={notice.attachmentUrl}
                        alt="Circular attachment preview"
                        className="max-h-80 w-auto object-contain"
                      />
                    </div>
                  ) : (
                    <div className="p-4 bg-primary-light border border-primary/20 rounded-xl flex items-center gap-3">
                      <div className="w-10 h-10 bg-surface text-primary rounded-lg flex items-center justify-center shrink-0">
                        <Paperclip className="w-5 h-5" aria-hidden="true" />
                      </div>
                      <div className="text-left">
                        <p className="text-sm font-semibold text-foreground">
                          {language === "en" ? "Circular document" : "परिपत्र दस्तावेज़"}
                        </p>
                        <p className="text-xs text-neutral-body mt-0.5">
                          {language === "en"
                            ? "Click below to view or download the attached circular file."
                            : "संलग्न परिपत्र फ़ाइल देखने या डाउनलोड करने के लिए नीचे क्लिक करें।"}
                        </p>
                      </div>
                    </div>
                  )}

                  <a
                    href={`/api/notices/download?url=${encodeURIComponent(notice.attachmentUrl)}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center justify-center gap-2 w-full min-h-[46px] bg-primary hover:bg-primary-hover text-white text-sm font-semibold rounded-xl transition-colors"
                  >
                    <Download className="w-4 h-4" aria-hidden="true" />
                    <span>
                      {language === "en"
                        ? isImg
                          ? "View / Download circular image"
                          : "View / Download circular document"
                        : isImg
                        ? "परिपत्र छवि देखें / डाउनलोड करें"
                        : "परिपत्र दस्तावेज़ देखें / डाउनलोड करें"}
                    </span>
                  </a>
                </div>
              )}
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>,
    document.body,
  );
}
