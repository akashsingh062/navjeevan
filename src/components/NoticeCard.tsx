import { Notice } from "@/types";
import { Calendar, AlertCircle, Paperclip, FileDown } from "lucide-react";

interface NoticeCardProps {
  notice: Notice;
  onClick?: () => void;
}

const categoryConfig: Record<string, string> = {
  Admission: "bg-status-blue-bg text-status-blue border-status-blue/20",
  Holiday: "bg-status-green-bg text-status-green border-status-green/20",
  Exam: "bg-status-red-bg text-status-red border-status-red/20",
  General: "bg-status-amber-bg text-status-amber border-status-amber/20",
  Others: "bg-status-slate-bg text-status-slate border-status-slate/20",
};

export default function NoticeCard({ notice, onClick }: NoticeCardProps) {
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

  const badgeStyle = categoryConfig[notice.category] ?? categoryConfig.Others;

  return (
    <article
      onClick={onClick}
      className={`bg-surface rounded-xl border border-border overflow-hidden wrap-break-word transition-[border-color,box-shadow] duration-200 hover:border-border-strong hover:shadow-card ${
        onClick ? "cursor-pointer" : ""
      }`}
    >
      <div className="p-4 sm:p-5">
        <div className="flex flex-wrap items-center justify-between gap-2 mb-2.5">
          <div className="flex items-center gap-2">
            <span
              className={`text-xs font-medium px-2.5 py-0.5 rounded-full border shrink-0 ${badgeStyle}`}
            >
              {notice.category}
            </span>
            {notice.isImportant && (
              <span className="inline-flex items-center gap-1 text-xs font-medium text-status-red">
                <AlertCircle className="w-3.5 h-3.5" aria-hidden="true" />
                <span>Important</span>
              </span>
            )}
          </div>
          <div className="flex items-center gap-1.5 text-xs text-neutral-muted tabular-nums shrink-0">
            <Calendar className="w-3.5 h-3.5" aria-hidden="true" />
            <time dateTime={notice.date}>{formatDate(notice.date)}</time>
          </div>
        </div>

        <h3 className="font-display text-base font-semibold text-foreground leading-snug wrap-break-word">
          {notice.title}
        </h3>

        <p className="text-sm text-neutral-body leading-relaxed mt-1.5 whitespace-pre-line wrap-break-word line-clamp-3">
          {notice.description}
        </p>
      </div>

      {notice.attachmentUrl && (
        <a
          href={`/api/notices/download?url=${encodeURIComponent(notice.attachmentUrl)}`}
          target="_blank"
          rel="noopener noreferrer"
          onClick={(e) => e.stopPropagation()}
          className="flex items-center justify-between gap-2 px-4 sm:px-5 py-3 bg-primary-light border-t border-border text-primary text-sm font-medium transition-colors hover:bg-primary/10"
        >
          <span className="inline-flex items-center gap-2">
            <Paperclip className="w-4 h-4 shrink-0" aria-hidden="true" />
            <span>View / Download Circular</span>
          </span>
          <FileDown className="w-4 h-4 shrink-0" aria-hidden="true" />
        </a>
      )}
    </article>
  );
}
