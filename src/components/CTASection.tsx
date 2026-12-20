"use client";

import Link from "next/link";
import { Phone, ArrowRight, Download } from "lucide-react";
import { useLanguage } from "@/context/LanguageContext";

export default function CTASection() {
  const { language } = useLanguage();
  const isHindi = language === "hi";

  return (
    <section className="on-dark bg-primary text-white border-y border-primary-hover">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14 sm:py-16">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
          <div className="lg:col-span-7 text-left">
            <p className="text-sm font-medium text-primary-soft-text mb-2">
              {isHindi ? "सत्र 2026–27 के लिए प्रवेश खुले हैं" : "Session 2026–27 admissions open"}
            </p>
            <h2 className="font-display text-2xl sm:text-3xl lg:text-4xl font-bold leading-[1.14] tracking-[-0.02em] text-white">
              {isHindi
                ? "गुणवत्तापूर्ण शिक्षा के साथ अपने बच्चे का भविष्य संवारें"
                : "Give your child a strong foundation in Kushinagar"}
            </h2>
            <p className="mt-3 text-base text-primary-warm-text leading-relaxed max-w-[56ch]">
              {isHindi
                ? "नर्सरी से कक्षा VIII तक प्रवेश खुले हैं। स्मार्ट कक्षाएं, कंप्यूटर लैब और अनुभवी शिक्षक।"
                : "Enrollment is open from Nursery to Class VIII, with smart classrooms, a computer lab, and bilingual teaching."}
            </p>
          </div>

          <div className="lg:col-span-5 flex flex-col sm:flex-row lg:flex-col xl:flex-row gap-3 lg:justify-end">
            <Link
              href="/admissions?tab=apply"
              className="inline-flex items-center justify-center gap-2 px-6 min-h-[48px] bg-surface text-primary hover:bg-background rounded-lg font-semibold text-sm transition-colors whitespace-nowrap"
            >
              <span>{isHindi ? "प्रवेश के लिए आवेदन करें" : "Apply for admission"}</span>
              <ArrowRight className="w-4 h-4" />
            </Link>
            <a
              href="/admissionForm.png"
              download="Nav_Jeevan_Public_School_Admission_Form.png"
              className="inline-flex items-center justify-center gap-2 px-5 min-h-[48px] bg-transparent border border-white/45 text-white hover:bg-white/10 rounded-lg font-semibold text-sm transition-colors whitespace-nowrap"
            >
              <Download className="w-4 h-4" />
              <span>{isHindi ? "ऑफलाइन फॉर्म" : "Download form"}</span>
            </a>
          </div>
        </div>

        <div className="mt-8 pt-6 border-t border-white/20 flex flex-wrap items-center gap-x-6 gap-y-2 text-sm text-primary-warm-text">
          <a
            href="tel:+919889897057"
            className="inline-flex items-center gap-2 hover:text-white transition-colors tabular-nums"
          >
            <Phone className="w-4 h-4" />
            <span>
              {isHindi ? "हेल्पलाइन: +91 98898 97057" : "Helpline: +91 98898 97057"}
            </span>
          </a>
          <span>
            {isHindi
              ? "खभराभार, कप्तानगंज, कुशीनगर"
              : "Khabharabhar, Kaptanganj, Kushinagar"}
          </span>
        </div>
      </div>
    </section>
  );
}
