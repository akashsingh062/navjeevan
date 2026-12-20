"use client";

import { useState, useEffect } from "react";
import Image from "next/image";
import Link from "next/link";
import { ArrowRight, Pause, Play } from "lucide-react";
import { useLanguage } from "@/context/LanguageContext";

const slides = [
  {
    id: 1,
    image: "/hero-banner.jpg",
    alt: "Students and campus view at Nav Jeevan Public School Khabharabhar",
    en: {
      title: "Nav Jeevan Public School",
      subtitle:
        "Bilingual UP-pattern education from Nursery to Class VIII in Khabharabhar, Kushinagar since 2011.",
    },
    hi: {
      title: "नव जीवन पब्लिक स्कूल",
      subtitle:
        "2011 से खभराभार, कुशीनगर में नर्सरी से कक्षा VIII तक हिंदी और अंग्रेज़ी माध्यम की शिक्षा।",
    },
  },
  {
    id: 2,
    image: "/national.jpg",
    alt: "National day celebration and morning assembly at NJPS",
    en: {
      title: "Discipline, care, and strong foundations",
      subtitle:
        "Smart classrooms, computer literacy, and attentive teachers guiding every child.",
    },
    hi: {
      title: "अनुशासन, मार्गदर्शन और मज़बूत नींव",
      subtitle:
        "स्मार्ट कक्षाएं, कंप्यूटर शिक्षा और हर बच्चे पर ध्यान देने वाले शिक्षक।",
    },
  },
  {
    id: 3,
    image: "/anual.jpg",
    alt: "Annual Day cultural program at Nav Jeevan Public School",
    en: {
      title: "Learning beyond the classroom",
      subtitle:
        "Annual day celebrations, sports, and cultural events that build confidence.",
    },
    hi: {
      title: "कक्षा से आगे का सीखना",
      subtitle:
        "वार्षिकोत्सव, खेलकूद और सांस्कृतिक कार्यक्रम जो बच्चों का आत्मविश्वास बढ़ाते हैं।",
    },
  },
];

const keyFacts = [
  { value: "2011", en: "Established", hi: "स्थापना वर्ष" },
  { value: "500+", en: "Students", hi: "विद्यार्थी" },
  { value: "25+", en: "Teachers", hi: "शिक्षक" },
  { value: "Nursery–VIII", en: "Classes", hi: "कक्षाएं" },
];

export default function HeroSection() {
  const [current, setCurrent] = useState(0);
  const { language } = useLanguage();
  const isHindi = language === "hi";
  const [paused, setPaused] = useState<boolean | null>(null);
  const [reducedMotion, setReducedMotion] = useState(false);

  useEffect(() => {
    const preference = window.matchMedia("(prefers-reduced-motion: reduce)");
    const sync = () => setReducedMotion(preference.matches);
    sync();
    preference.addEventListener("change", sync);
    return () => preference.removeEventListener("change", sync);
  }, []);

  const stopped = paused ?? reducedMotion;

  useEffect(() => {
    if (stopped) return;
    const timer = window.setInterval(() => {
      setCurrent((i) => (i + 1) % slides.length);
    }, 7000);
    return () => window.clearInterval(timer);
  }, [stopped]);

  const slide = isHindi ? slides[current].hi : slides[current].en;

  return (
    <section className="on-dark relative w-full bg-neutral-dark overflow-hidden">
      {/* Photo stage — calibrated so headline, copy, actions, and fact bar fit cleanly at 1280x800 */}
      <div className="relative min-h-[500px] sm:min-h-[540px] lg:min-h-[580px] flex flex-col justify-end">
        {slides.map((s, i) => (
          <div
            key={s.id}
            className="absolute inset-0 transition-opacity duration-700"
            style={{
              opacity: i === current ? 1 : 0,
              zIndex: i === current ? 1 : 0,
            }}
            aria-hidden={i !== current}
          >
            <Image
              src={s.image}
              alt={s.alt}
              fill
              priority={i === 0}
              className="object-cover object-center"
              sizes="100vw"
            />
          </div>
        ))}

        {/* Restrained directional scrim for crisp >= 7:1 text legibility */}
        <div
          className="absolute inset-0 bg-linear-to-r from-neutral-scrim/88 via-neutral-scrim/58 to-neutral-scrim/20"
          style={{ zIndex: 2 }}
          aria-hidden="true"
        />
        <div
          className="absolute inset-0 bg-linear-to-t from-neutral-scrim/80 via-transparent to-neutral-scrim/25"
          style={{ zIndex: 2 }}
          aria-hidden="true"
        />

        {/* Slide playback control */}
        <button
          type="button"
          onClick={() => setPaused(!stopped)}
          className="absolute right-4 top-4 sm:right-6 sm:top-6 z-10 inline-flex items-center gap-1.5 rounded-lg bg-neutral-scrim/70 hover:bg-neutral-scrim/90 border border-white/15 px-3 min-h-[38px] text-xs font-medium text-on-dark transition-colors cursor-pointer"
        >
          {stopped ? <Play className="w-3.5 h-3.5" /> : <Pause className="w-3.5 h-3.5" />}
          <span>
            {stopped
              ? isHindi
                ? "स्लाइड चलाएँ"
                : "Play"
              : isHindi
              ? "रोकें"
              : "Pause"}
          </span>
        </button>

        {/* Hero copy */}
        <div
          className="relative w-full max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-24 pb-12 sm:pb-14 lg:pb-16"
          style={{ zIndex: 3 }}
        >
          <div className="max-w-2xl">
            <h1 className="font-display text-3xl sm:text-5xl lg:text-[3.5rem] font-bold text-on-dark leading-[1.08] tracking-[-0.025em]">
              {slide.title}
            </h1>

            <p className="mt-4 text-base sm:text-lg text-on-dark-body leading-relaxed max-w-[54ch]">
              {slide.subtitle}
            </p>

            <div className="mt-7 flex flex-wrap items-center gap-3">
              <Link
                href="/admissions?tab=apply"
                className="inline-flex items-center justify-center gap-2 px-6 min-h-[48px] bg-primary hover:bg-primary-hover text-white rounded-lg font-semibold text-sm sm:text-[15px] transition-colors"
              >
                <span>
                  {isHindi ? "प्रवेश की जानकारी लें" : "Enquire about admission"}
                </span>
                <ArrowRight className="w-4 h-4" />
              </Link>
              <Link
                href="/about"
                className="inline-flex items-center justify-center px-5 min-h-[48px] bg-neutral-scrim/55 hover:bg-neutral-scrim/80 border border-white/30 text-on-dark rounded-lg font-semibold text-sm sm:text-[15px] transition-colors"
              >
                {isHindi ? "विद्यालय के बारे में" : "About the school"}
              </Link>
            </div>

            {/* Quiet slide selector */}
            <div
              className="mt-8 flex items-center gap-2.5"
              role="group"
              aria-label={isHindi ? "स्लाइड चुनें" : "Choose slide"}
            >
              {slides.map((s, i) => (
                <button
                  key={s.id}
                  type="button"
                  onClick={() => {
                    setCurrent(i);
                    setPaused(true);
                  }}
                  className={`slide-dot ${i === current ? "active" : ""}`}
                  aria-label={
                    isHindi ? `स्लाइड ${i + 1}` : `Show slide ${i + 1}`
                  }
                  aria-current={i === current ? "true" : undefined}
                />
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Crisp architectural fact strip below the photo stage */}
      <div className="bg-surface border-b border-border text-foreground">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <dl className="grid grid-cols-2 md:grid-cols-4 divide-x divide-border">
            {keyFacts.map((fact, idx) => (
              <div
                key={fact.en}
                className={`py-4 sm:py-5 px-3 sm:px-6 first:pl-0 flex flex-col gap-0.5 ${
                  idx >= 2 ? "border-t md:border-t-0 border-border" : ""
                } ${idx === 2 ? "pl-0 md:pl-6" : ""}`}
              >
                <dt className="text-xs sm:text-sm text-neutral-muted">
                  {isHindi ? fact.hi : fact.en}
                </dt>
                <dd className="font-display text-xl sm:text-2xl font-bold text-foreground tabular-nums tracking-[-0.02em]">
                  {fact.value}
                </dd>
              </div>
            ))}
          </dl>
        </div>
      </div>
    </section>
  );
}
