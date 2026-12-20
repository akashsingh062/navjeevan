"use client";

import React from "react";
import { Facility } from "@/types";
import * as LucideIcons from "lucide-react";
import { useLanguage } from "@/context/LanguageContext";

interface FacilityCardProps {
  facility: Facility;
}

export default function FacilityCard({ facility }: FacilityCardProps) {
  const { language } = useLanguage();
  const IconComponent =
    (
      LucideIcons as unknown as Record<
        string,
        React.ComponentType<{ className?: string }>
      >
    )[facility.iconName] || LucideIcons.HelpCircle;

  return (
    <article className="bg-surface rounded-xl border border-border p-5 sm:p-6 flex gap-4 items-start text-left transition-[border-color] duration-200 hover:border-border-strong">
      <div className="w-11 h-11 rounded-lg bg-primary-light text-primary flex items-center justify-center shrink-0">
        <IconComponent className="w-5 h-5" aria-hidden="true" />
      </div>
      <div className="flex-1 min-w-0">
        <h3 className="font-display text-lg font-semibold text-foreground leading-snug">
          {typeof facility.title === "string"
            ? facility.title
            : facility.title[language]}
        </h3>
        <p className="text-sm sm:text-[15px] text-neutral-body leading-relaxed mt-1.5">
          {typeof facility.description === "string"
            ? facility.description
            : facility.description[language]}
        </p>
      </div>
    </article>
  );
}
