"use client";

import { useState } from "react";
import Image from "next/image";
import { Faculty } from "@/types";
import { GraduationCap, Briefcase } from "lucide-react";
import { useLanguage } from "@/context/LanguageContext";
import { getOptimizedImageUrl } from "@/lib/imageOptimizer";

interface TeacherCardProps {
  member: Faculty;
}

export default function TeacherCard({ member }: TeacherCardProps) {
  const { language } = useLanguage();
  const [imageError, setImageError] = useState(false);

  const getInitials = (name: string) => {
    const clean = name
      .replace(/^(Shri|Smt\.|Ms\.|Mr\.|Dr\.)\s+/i, "")
      .trim()
      .split(/\s+/);
    if (clean.length >= 2) {
      return (clean[0][0] + clean[clean.length - 1][0]).toUpperCase();
    }
    return (clean[0]?.[0] ?? "NJ").toUpperCase();
  };

  return (
    <article className="flex flex-col w-full rounded-xl border border-border bg-surface overflow-hidden group transition-[border-color,box-shadow] duration-200 hover:border-border-strong hover:shadow-card-md">
      <div className="relative w-full aspect-4/5 overflow-hidden bg-neutral-light shrink-0">
        {member.imageUrl && !imageError ? (
          <Image
            src={getOptimizedImageUrl(member.imageUrl, 500)}
            alt={`Photo of ${member.name}`}
            fill
            unoptimized
            sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 25vw"
            className="object-cover object-top"
            onError={() => setImageError(true)}
            loading="lazy"
          />
        ) : (
          <div className="absolute inset-0 bg-primary-light flex items-center justify-center">
            <span className="font-display text-3xl font-bold text-primary select-none">
              {getInitials(member.name)}
            </span>
          </div>
        )}
      </div>

      <div className="flex-1 p-5 flex flex-col gap-3 text-left">
        <div>
          <h3 className="font-display text-lg font-semibold text-foreground leading-snug">
            {member.name}
          </h3>
          <p className="text-sm font-medium text-accent mt-0.5">
            {member.subject}
          </p>
        </div>

        {(member.qualification || member.experience) && (
          <div className="mt-auto pt-3 border-t border-border flex flex-col gap-1.5 text-sm text-neutral-body">
            {member.qualification && (
              <div className="flex items-center gap-2">
                <GraduationCap className="w-4 h-4 text-primary shrink-0" aria-hidden="true" />
                <span className="truncate" title={member.qualification}>
                  {member.qualification}
                </span>
              </div>
            )}
            {member.experience && (
              <div className="flex items-center gap-2">
                <Briefcase className="w-4 h-4 text-primary shrink-0" aria-hidden="true" />
                <span className="truncate">
                  {member.experience.toLowerCase().includes("year") ||
                  member.experience.toLowerCase().includes("experience") ||
                  member.experience.includes("वर्ष") ||
                  member.experience.includes("अनुभव")
                    ? member.experience
                    : `${member.experience} ${
                        language === "en" ? "years experience" : "वर्षों का अनुभव"
                      }`}
                </span>
              </div>
            )}
          </div>
        )}
      </div>
    </article>
  );
}
