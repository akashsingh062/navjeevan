"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import Image from "next/image";
import {
  Bell,
  Lock,
  ChevronRight,
  Users,
  BookOpen,
  ArrowRight,
  Phone,
  Download,
  Paperclip,
} from "lucide-react";
import dynamic from "next/dynamic";
import HeroSection from "@/components/HeroSection";
import NoticeCard from "@/components/NoticeCard";
const NoticeDetailModal = dynamic(() => import("@/components/NoticeDetailModal"), {
  ssr: false,
});
const GalleryGrid = dynamic(() => import("@/components/GalleryGrid"), {
  ssr: false,
});
import CTASection from "@/components/CTASection";
const ImageModal = dynamic(() => import("@/components/ImageModal"), {
  ssr: false,
});
import { useLanguage } from "@/context/LanguageContext";
import { translations } from "@/lib/translations";
import { Notice, GalleryItem } from "@/types";

const ONE_WEEK_MS = 7 * 24 * 60 * 60 * 1000;

function isRecent(dateStr: string) {
  const diff = Date.now() - new Date(dateStr).getTime();
  return diff >= 0 && diff <= ONE_WEEK_MS;
}

const managementMembers = [
  {
    name: {
      en: "Shri Dhirendra Pratap Singh",
      hi: "श्री धीरेन्द्र प्रताप सिंह",
    },
    role: {
      en: "Manager",
      hi: "प्रबंधक",
    },
    photo: "/manager.jpg",
    imgPosition: "center 20%",
    href: "/about/message-manager",
  },
  {
    name: {
      en: "Shri Satyendra Pratap Singh",
      hi: "श्री सत्येंद्र प्रताप सिंह",
    },
    role: {
      en: "Principal",
      hi: "प्रधानाचार्य",
    },
    photo: "/principle.jpeg",
    imgPosition: "center 25%",
    href: "/about/message-principal",
  },
  {
    name: {
      en: "Shri Sandeep Sharma",
      hi: "श्री संदीप शर्मा",
    },
    role: {
      en: "Managing Director",
      hi: "प्रबंध निदेशक",
    },
    photo: "/director.jpg",
    imgPosition: "center 15%",
    href: "/about/message-director",
  },
];

const categoryBadgeStyles: Record<string, string> = {
  Admission: "bg-status-blue-bg text-status-blue border-status-blue/20",
  Holiday: "bg-status-green-bg text-status-green border-status-green/20",
  Exam: "bg-status-red-bg text-status-red border-status-red/20",
  General: "bg-status-amber-bg text-status-amber border-status-amber/20",
  Others: "bg-status-slate-bg text-status-slate border-status-slate/20",
};

export default function Home() {
  const { language } = useLanguage();
  const isHindi = language === "hi";
  const t = translations[language];
  const [notices, setNotices] = useState<Notice[]>([]);
  const [galleryItems, setGalleryItems] = useState<GalleryItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedNotice, setSelectedNotice] = useState<Notice | null>(null);
  const [isFormOpen, setIsFormOpen] = useState(false);

  useEffect(() => {
    Promise.all([
      fetch("/api/notices")
        .then((res) => res.json())
        .catch(() => null),
      fetch("/api/gallery")
        .then((res) => res.json())
        .catch(() => null),
    ]).then(([noticesData, galleryData]) => {
      if (noticesData) {
        setNotices(
          Array.isArray(noticesData) ? noticesData : (noticesData.notices ?? []),
        );
      }
      if (galleryData) {
        setGalleryItems(
          Array.isArray(galleryData) ? galleryData : (galleryData.gallery ?? []),
        );
      }
      setLoading(false);
    });
  }, []);

  const previewNotices = notices.slice(0, 5);
  const previewGallery = galleryItems.slice(0, 4);

  return (
    <div className="flex flex-col flex-1">
      <HeroSection />

      {/* ─── Notices + Admissions Desk ────────────────────────────── */}
      <section className="py-14 sm:py-18 bg-background">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-start">
            {/* Notices list */}
            <div className="lg:col-span-8 text-left min-w-0">
              <div className="flex flex-wrap items-end justify-between gap-4 pb-5 mb-6 border-b border-border">
                <div>
                  <h2 className="font-display text-2xl sm:text-3xl font-bold text-foreground tracking-[-0.02em]">
                    {isHindi ? "नवीनतम सूचनाएँ" : "Latest notices"}
                  </h2>
                  <p className="text-sm sm:text-base text-neutral-body mt-1">
                    {isHindi
                      ? "विद्यालय से महत्वपूर्ण अपडेट और परिपत्र।"
                      : "Updates, holidays, exam schedules, and circulars from school."}
                  </p>
                </div>
                <Link
                  href="/notices"
                  className="inline-flex items-center gap-1 text-sm font-semibold text-primary hover:underline whitespace-nowrap"
                >
                  <span>{isHindi ? "सभी देखें" : "View all notices"}</span>
                  <ChevronRight className="w-4 h-4" />
                </Link>
              </div>

              {loading ? (
                <div className="flex flex-col gap-3">
                  {[1, 2, 3].map((i) => (
                    <div
                      key={i}
                      className="bg-surface border border-border rounded-xl p-5 animate-pulse"
                    >
                      <div className="h-3.5 bg-neutral-light rounded w-28 mb-3" />
                      <div className="h-5 bg-neutral-light rounded w-2/3 mb-2" />
                      <div className="h-4 bg-neutral-light rounded w-full" />
                    </div>
                  ))}
                </div>
              ) : previewNotices.length === 0 ? (
                <div className="bg-surface border border-border rounded-xl py-12 px-6 text-center">
                  <Bell className="w-7 h-7 text-neutral-muted/60 mx-auto mb-2.5" />
                  <p className="text-sm text-neutral-body">
                    {isHindi
                      ? "अभी तक कोई सूचना पोस्ट नहीं की गई है।"
                      : "No notices have been posted yet."}
                  </p>
                </div>
              ) : (
                <>
                  {/* Desktop notices */}
                  <div className="hidden md:flex flex-col gap-3.5">
                    {previewNotices.map((notice) => (
                      <div key={notice.id || notice._id} className="relative">
                        {isRecent(notice.date) && (
                          <span className="new-badge absolute top-4 right-32 z-10 pointer-events-none">
                            {isHindi ? "नया" : "New"}
                          </span>
                        )}
                        <NoticeCard
                          notice={notice}
                          onClick={() => setSelectedNotice(notice)}
                        />
                      </div>
                    ))}
                  </div>

                  {/* Mobile notices */}
                  <div className="md:hidden flex flex-col gap-3">
                    {previewNotices.map((notice) => {
                      const badgeStyle =
                        categoryBadgeStyles[notice.category] ??
                        categoryBadgeStyles.Others;
                      return (
                        <article
                          key={notice.id || notice._id}
                          onClick={() => setSelectedNotice(notice)}
                          className="p-4 bg-surface border border-border rounded-xl flex flex-col gap-2 text-left cursor-pointer hover:border-border-strong transition-colors"
                        >
                          <div className="flex items-center justify-between gap-2">
                            <div className="flex items-center gap-2">
                              <span
                                className={`text-xs font-medium px-2 py-0.5 rounded-full border ${badgeStyle}`}
                              >
                                {notice.category}
                              </span>
                              {isRecent(notice.date) && (
                                <span className="new-badge">
                                  {isHindi ? "नया" : "New"}
                                </span>
                              )}
                            </div>
                            <time
                              dateTime={notice.date}
                              className="text-xs text-neutral-muted tabular-nums"
                            >
                              {new Date(notice.date).toLocaleDateString("en-IN", {
                                day: "numeric",
                                month: "short",
                              })}
                            </time>
                          </div>

                          <div className="flex items-start justify-between gap-3 min-w-0">
                            <h3 className="font-display text-[15px] font-semibold text-foreground leading-snug wrap-break-word flex-1">
                              {notice.title}
                            </h3>
                            {notice.attachmentUrl && (
                              <a
                                href={`/api/notices/download?url=${encodeURIComponent(
                                  notice.attachmentUrl,
                                )}`}
                                target="_blank"
                                rel="noopener noreferrer"
                                onClick={(e) => e.stopPropagation()}
                                className="inline-flex items-center justify-center w-9 h-9 bg-primary-light hover:bg-primary/15 text-primary rounded-lg transition-colors shrink-0"
                                aria-label="Download Circular"
                              >
                                <Paperclip className="w-4 h-4" />
                              </a>
                            )}
                          </div>
                        </article>
                      );
                    })}
                  </div>
                </>
              )}
            </div>

            {/* Sidebar: Admissions + Staff portal */}
            <aside className="lg:col-span-4 flex flex-col gap-5 text-left min-w-0">
              {/* Admissions panel */}
              <div className="on-dark bg-accent rounded-xl p-6 text-white flex flex-col gap-4">
                <div>
                  <p className="text-xs font-medium text-accent-soft-text">
                    {isHindi ? "सत्र 2026–27" : "Session 2026–27"}
                  </p>
                  <h3 className="font-display text-xl font-bold text-white mt-0.5 leading-snug">
                    {isHindi ? "प्रवेश खुले हैं" : "Admissions open"}
                  </h3>
                  <p className="text-sm text-accent-warm-text leading-relaxed mt-2">
                    {isHindi
                      ? "नर्सरी से कक्षा VIII तक पंजीकरण खुला है। हिंदी और अंग्रेज़ी माध्यम।"
                      : "Enrollment open for Nursery to Class VIII in Hindi and English medium."}
                  </p>
                </div>

                <div className="flex flex-col gap-2.5 pt-1">
                  <Link
                    href="/admissions?tab=apply"
                    className="inline-flex items-center justify-center gap-2 w-full min-h-[46px] bg-surface text-accent hover:bg-background rounded-lg font-semibold text-sm transition-colors"
                  >
                    <span>
                      {isHindi ? "प्रवेश की जानकारी लें" : "Enquire about admission"}
                    </span>
                    <ArrowRight className="w-4 h-4" />
                  </Link>
                  <button
                    type="button"
                    onClick={() => setIsFormOpen(true)}
                    className="inline-flex items-center justify-center gap-2 w-full min-h-[44px] bg-transparent hover:bg-white/10 border border-white/35 text-white rounded-lg font-medium text-sm transition-colors cursor-pointer"
                  >
                    <BookOpen className="w-4 h-4" />
                    <span>{isHindi ? "प्रवेश फॉर्म देखें" : "View admission form"}</span>
                  </button>
                  <a
                    href="/admissionForm.png"
                    download="Nav_Jeevan_Public_School_Admission_Form.png"
                    className="inline-flex items-center justify-center gap-2 w-full min-h-[44px] bg-transparent hover:bg-white/10 border border-white/35 text-white rounded-lg font-medium text-sm transition-colors"
                  >
                    <Download className="w-4 h-4" />
                    <span>
                      {isHindi ? "ऑफलाइन फॉर्म डाउनलोड करें" : "Download offline form"}
                    </span>
                  </a>
                </div>
              </div>

              {/* Staff portal panel */}
              <div className="bg-surface border border-border rounded-xl p-6 flex flex-col gap-3.5">
                <div className="flex items-center gap-2.5">
                  <Lock className="w-4 h-4 text-primary shrink-0" />
                  <h3 className="font-display text-base font-semibold text-foreground">
                    {t.nav.staffPortal}
                  </h3>
                </div>
                <p className="text-sm text-neutral-body leading-relaxed">
                  {isHindi
                    ? "सूचनाओं, शिक्षकों, गैलरी और विद्यालय के रिकॉर्ड का प्रबंधन करें।"
                    : "Manage notices, faculty profiles, gallery uploads, and school records."}
                </p>
                <div className="flex flex-col gap-2 pt-1">
                  <Link
                    href="/admin"
                    className="inline-flex items-center justify-center gap-2 w-full min-h-[44px] bg-neutral-dark hover:bg-neutral-dark-hover text-white rounded-lg font-semibold text-sm transition-colors"
                  >
                    <Lock className="w-4 h-4" />
                    <span>
                      {isHindi ? "एडमिन पैनल में लॉगिन करें" : "Login to admin panel"}
                    </span>
                  </Link>
                  <a
                    href="tel:+919889897057"
                    className="inline-flex items-center justify-center gap-2 w-full min-h-[44px] border border-border hover:bg-neutral-light text-foreground rounded-lg font-medium text-sm transition-colors tabular-nums"
                  >
                    <Phone className="w-4 h-4 text-primary" />
                    <span>+91 98898 97057</span>
                  </a>
                </div>
              </div>
            </aside>
          </div>
        </div>
      </section>

      {selectedNotice && (
        <NoticeDetailModal
          isOpen={!!selectedNotice}
          notice={selectedNotice}
          onClose={() => setSelectedNotice(null)}
          language={language}
        />
      )}

      {/* ─── About Story ──────────────────────────────────────────── */}
      <section className="py-16 sm:py-20 bg-surface border-y border-border" id="about">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-14 items-center text-left">
            {/* Editorial photo */}
            <div className="lg:col-span-6 min-w-0">
              <figure>
                <div className="relative rounded-xl overflow-hidden aspect-4/3 bg-neutral-light border border-border">
                  <Image
                    src="/img-2.jpg"
                    alt="Students learning at Nav Jeevan Public School"
                    fill
                    className="object-cover"
                    sizes="(max-width: 1024px) 100vw, 50vw"
                  />
                </div>
                <figcaption className="mt-3 text-sm text-neutral-muted">
                  {isHindi
                    ? "नव जीवन पब्लिक स्कूल, खभराभार — कक्षा का वातावरण"
                    : "Nav Jeevan Public School, Khabharabhar — classroom learning"}
                </figcaption>
              </figure>
            </div>

            {/* Editorial narrative + pillars */}
            <div className="lg:col-span-6 flex flex-col gap-6 min-w-0">
              <div>
                <h2 className="font-display text-2xl sm:text-3xl lg:text-4xl font-bold text-foreground tracking-[-0.02em] leading-[1.15]">
                  {isHindi
                    ? "2011 से ग्रामीण कुशीनगर में गुणवत्तापूर्ण शिक्षा"
                    : "Building strong foundations in rural Kushinagar since 2011"}
                </h2>
                <p className="mt-4 text-base text-neutral-body leading-relaxed max-w-[62ch]">
                  {isHindi
                    ? "ग्रामीण उत्तर प्रदेश में प्राथमिक और उच्च प्राथमिक शिक्षा को सुलभ बनाने के उद्देश्य से 2011 में स्थापित, नव जीवन पब्लिक स्कूल उत्तर प्रदेश पाठ्यक्रम मानकों के अनुरूप संचालित है। हम पढ़ाई के साथ कंप्यूटर शिक्षा, सांस्कृतिक कार्यक्रमों और खेलकूद को समान महत्व देते हैं।"
                    : "Founded in 2011 to bring dependable primary and middle-school education to rural Uttar Pradesh, Nav Jeevan Public School follows UP curriculum standards. Alongside core academics, students learn digital literacy, cultural expression, and discipline through daily sports and assembly."}
                </p>
              </div>

              <dl className="divide-y divide-border border-y border-border">
                <div className="py-4 grid grid-cols-1 sm:grid-cols-12 gap-1 sm:gap-4">
                  <dt className="sm:col-span-4 font-display text-base font-semibold text-foreground">
                    {isHindi ? "हमारा दृष्टिकोण" : "Our vision"}
                  </dt>
                  <dd className="sm:col-span-8 text-sm sm:text-[15px] text-neutral-body leading-relaxed">
                    {isHindi
                      ? "हर बच्चा शिक्षित, प्रतिबद्ध और आत्मनिर्भर नागरिक बने।"
                      : "Every child growing into an educated, committed, and confident citizen."}
                  </dd>
                </div>
                <div className="py-4 grid grid-cols-1 sm:grid-cols-12 gap-1 sm:gap-4">
                  <dt className="sm:col-span-4 font-display text-base font-semibold text-foreground">
                    {isHindi ? "हमारा लक्ष्य" : "Our mission"}
                  </dt>
                  <dd className="sm:col-span-8 text-sm sm:text-[15px] text-neutral-body leading-relaxed">
                    {isHindi
                      ? "प्रत्येक बच्चे के चरित्र और योग्यता के समग्र विकास के लिए आनंदमयी शिक्षा प्रदान करना।"
                      : "Integrated development and joyful learning grounded in character and competence."}
                  </dd>
                </div>
                <div className="py-4 grid grid-cols-1 sm:grid-cols-12 gap-1 sm:gap-4">
                  <dt className="sm:col-span-4 font-display text-base font-semibold text-foreground">
                    {isHindi ? "हमारी कार्यनीति" : "Our approach"}
                  </dt>
                  <dd className="sm:col-span-8 text-sm sm:text-[15px] text-neutral-body leading-relaxed">
                    {isHindi
                      ? "निरंतर मार्गदर्शन और बाल-केंद्रित शिक्षण के साथ द्विभाषी पढ़ाई।"
                      : "Child-centered bilingual instruction with steady mentorship from Nursery to Class VIII."}
                  </dd>
                </div>
              </dl>

              <Link
                href="/about"
                className="inline-flex items-center gap-2 text-sm font-semibold text-primary hover:underline self-start"
              >
                <span>{isHindi ? "हमारी पूरी कहानी पढ़ें" : "Read our full story"}</span>
                <ArrowRight className="w-4 h-4" />
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* ─── Leadership ───────────────────────────────────────────── */}
      <section className="py-16 sm:py-20 bg-background">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-wrap items-end justify-between gap-4 pb-5 mb-10 border-b border-border text-left">
            <div>
              <h2 className="font-display text-2xl sm:text-3xl font-bold text-foreground tracking-[-0.02em]">
                {isHindi ? "हमारा प्रबंधन" : "School leadership"}
              </h2>
              <p className="text-sm sm:text-base text-neutral-body mt-1">
                {isHindi
                  ? "प्रत्येक संदेश पढ़ने के लिए किसी भी नाम पर क्लिक करें।"
                  : "Read a message from our Manager, Principal, and Managing Director."}
              </p>
            </div>
            <Link
              href="/faculty"
              className="inline-flex items-center gap-1.5 text-sm font-semibold text-primary hover:underline whitespace-nowrap"
            >
              <Users className="w-4 h-4" />
              <span>{isHindi ? "हमारे शिक्षकों से मिलें" : "Meet our faculty"}</span>
            </Link>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-6 lg:gap-8">
            {managementMembers.map((member, i) => (
              <Link
                key={member.href}
                href={member.href}
                className="group flex flex-col text-left rounded-xl bg-surface border border-border overflow-hidden transition-[border-color,box-shadow] duration-200 hover:border-border-strong hover:shadow-card-lg"
              >
                <div className="relative w-full aspect-4/5 overflow-hidden bg-neutral-light">
                  <Image
                    src={member.photo}
                    alt={`Photo of ${member.name[language]}`}
                    fill
                    className="object-cover"
                    style={{ objectPosition: member.imgPosition }}
                    sizes="(max-width: 640px) 100vw, 33vw"
                    priority={i === 0}
                  />
                </div>
                <div className="p-5 flex flex-col gap-1">
                  <h3 className="font-display text-lg font-semibold text-foreground group-hover:text-primary transition-colors leading-snug">
                    {member.name[language]}
                  </h3>
                  <p className="text-sm text-neutral-muted">
                    {member.role[language]}
                  </p>
                  <span className="mt-2 inline-flex items-center gap-1 text-sm font-medium text-primary">
                    <span>{isHindi ? "संदेश पढ़ें" : "Read message"}</span>
                    <ChevronRight className="w-4 h-4" />
                  </span>
                </div>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* ─── Why Choose Nav Jeevan (clean typographic columns) ───── */}
      <section className="py-16 sm:py-20 bg-surface border-y border-border text-left">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="max-w-2xl mb-10">
            <h2 className="font-display text-2xl sm:text-3xl font-bold text-foreground tracking-[-0.02em]">
              {isHindi
                ? "अभिभावक नव जीवन को क्यों चुनते हैं"
                : "Why families choose Nav Jeevan"}
            </h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8 md:gap-10 md:divide-x divide-border">
            <div className="pt-1 md:pr-8 border-t md:border-t-0 border-border">
              <h3 className="font-display text-xl font-semibold text-foreground">
                {isHindi ? "किफायती गुणवत्ता" : "Affordable quality"}
              </h3>
              <p className="text-base text-neutral-body leading-relaxed mt-2.5">
                {isHindi
                  ? "कुशीनगर के हर बच्चे के लिए न्यूनतम शुल्क के साथ उत्तर प्रदेश पाठ्यक्रम आधारित शिक्षा।"
                  : "UP-pattern learning with modest fees designed so families in Kaptanganj can plan with confidence."}
              </p>
            </div>
            <div className="pt-6 md:pt-1 md:px-8 border-t md:border-t-0 border-border">
              <h3 className="font-display text-xl font-semibold text-foreground">
                {isHindi ? "द्विभाषी शिक्षा" : "Bilingual instruction"}
              </h3>
              <p className="text-base text-neutral-body leading-relaxed mt-2.5">
                {isHindi
                  ? "हिंदी और अंग्रेज़ी दोनों माध्यम में पढ़ाई ताकि भाषा के कारण कोई बच्चा पीछे न रहे।"
                  : "Classes in both Hindi and English so every student builds fluency without falling behind."}
              </p>
            </div>
            <div className="pt-6 md:pt-1 md:pl-8 border-t md:border-t-0 border-border">
              <h3 className="font-display text-xl font-semibold text-foreground">
                {isHindi ? "स्मार्ट और आधुनिक" : "Practical computer skills"}
              </h3>
              <p className="text-base text-neutral-body leading-relaxed mt-2.5">
                {isHindi
                  ? "स्मार्ट कक्षाएं, कंप्यूटर लैब और शुरुआती कक्षाओं से ही डिजिटल साक्षरता पर ध्यान।"
                  : "Smart classrooms and a dedicated computer lab introducing digital literacy from early grades."}
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* ─── Campus Life Gallery Preview ──────────────────────────── */}
      {loading ? (
        <section className="py-14 bg-background">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-sm text-neutral-muted">
            {isHindi ? "गैलरी लोड हो रही है..." : "Loading campus life gallery..."}
          </div>
        </section>
      ) : previewGallery.length > 0 ? (
        <section className="py-16 sm:py-20 bg-background text-left">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="flex flex-wrap items-end justify-between gap-4 pb-5 mb-8 border-b border-border">
              <div>
                <h2 className="font-display text-2xl sm:text-3xl font-bold text-foreground tracking-[-0.02em]">
                  {isHindi ? "नव जीवन में परिसर जीवन" : "Life at Nav Jeevan"}
                </h2>
                <p className="text-sm sm:text-base text-neutral-body mt-1">
                  {isHindi
                    ? "कार्यक्रमों, खेलकूद और दैनिक गतिविधियों की झलकियाँ।"
                    : "Highlights from school functions, sports day, and classroom activities."}
                </p>
              </div>
              <Link
                href="/gallery"
                className="inline-flex items-center gap-1 text-sm font-semibold text-primary hover:underline whitespace-nowrap"
              >
                <span>{isHindi ? "पूरी गैलरी देखें" : "View full gallery"}</span>
                <ChevronRight className="w-4 h-4" />
              </Link>
            </div>
            <GalleryGrid items={previewGallery} limit={4} />
          </div>
        </section>
      ) : null}

      <CTASection />

      {/* ─── Contact Strip ────────────────────────────────────────── */}
      <section className="py-14 sm:py-16 bg-background text-left">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
            <div>
              <h2 className="font-display text-2xl sm:text-3xl font-bold text-foreground tracking-[-0.02em]">
                {isHindi ? "संपर्क में रहें" : "Get in touch"}
              </h2>
              <p className="text-base text-neutral-body mt-1">
                {isHindi
                  ? "प्रवेश, समय या किसी भी जानकारी के लिए कार्यालय से संपर्क करें।"
                  : "Call our office or send an inquiry regarding admissions and school timings."}
              </p>
            </div>

            <div className="flex flex-col sm:flex-row gap-3 shrink-0">
              <a
                href="tel:+919889897057"
                className="inline-flex items-center justify-center gap-2.5 px-5 min-h-[48px] bg-surface border border-border hover:border-border-strong rounded-lg text-foreground font-semibold text-sm transition-colors tabular-nums"
              >
                <Phone className="w-4 h-4 text-primary" />
                <span>+91 98898 97057</span>
              </a>
              <Link
                href="/contact"
                className="inline-flex items-center justify-center gap-2 px-5 min-h-[48px] bg-primary hover:bg-primary-hover text-white rounded-lg font-semibold text-sm transition-colors"
              >
                <span>{isHindi ? "पूछताछ भेजें" : "Contact page"}</span>
                <ArrowRight className="w-4 h-4" />
              </Link>
            </div>
          </div>
        </div>
      </section>

      <ImageModal
        isOpen={isFormOpen}
        imageUrl="/admissionForm.png"
        category={isHindi ? "प्रवेश फॉर्म" : "Admission Form"}
        title={
          isHindi
            ? "नव जीवन पब्लिक स्कूल प्रवेश फॉर्म"
            : "Nav Jeevan Public School Admission Form"
        }
        onClose={() => setIsFormOpen(false)}
      />
    </div>
  );
}
