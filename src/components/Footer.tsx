"use client";

import Link from "next/link";
import Image from "next/image";
import {
  MessageSquare,
  ArrowUp,
  MapPin,
  ExternalLink,
  Phone,
  Mail,
} from "lucide-react";
import { navLinks } from "@/lib/navigation";
import { useLanguage } from "@/context/LanguageContext";
import { translations } from "@/lib/translations";
import { usePathname } from "next/navigation";

export default function Footer() {
  const pathname = usePathname();
  const { language } = useLanguage();
  const t = translations[language];

  // Return null strictly after all hooks have run
  if (pathname?.startsWith("/admin")) return null;

  const currentYear = new Date().getFullYear();

  const scrollToTop = () => {
    if (typeof window !== "undefined") {
      window.scrollTo({ top: 0, behavior: "smooth" });
    }
  };

  const translatedNavLinks = navLinks.map((link) => {
    let label = link.label;
    if (link.label === "Home") label = t.nav.home;
    else if (link.label === "About") label = t.nav.about;
    else if (link.label === "Academics") label = t.nav.academics;
    else if (link.label === "Admissions") label = t.nav.admissions;
    else if (link.label === "Faculty") label = t.nav.faculty;
    else if (link.label === "Facilities") label = t.nav.facilities;
    else if (link.label === "Gallery") label = t.nav.gallery;
    else if (link.label === "Notices") label = t.nav.notices;
    else if (link.label === "Contact") label = t.nav.contact;
    return { ...link, label };
  });

  const exploreLinks = translatedNavLinks.filter((link) =>
    ["/", "/about", "/academics", "/admissions", "/facilities"].includes(link.href),
  );

  const infoLinks = translatedNavLinks.filter((link) =>
    ["/faculty", "/gallery", "/notices", "/contact"].includes(link.href),
  );

  return (
    <footer className="on-dark bg-neutral-dark text-on-dark-subtle border-t border-white/10">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-16 pb-10">
        {/* Mast row */}
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-8 pb-12 border-b border-white/10">
          <div className="flex items-start gap-4 max-w-xl">
            <div className="relative w-12 h-12 rounded-full overflow-hidden bg-surface shrink-0 border border-white/15">
              <Image
                src="/navjeevanLogo.jpeg"
                alt="Nav Jeevan Public School Logo"
                fill
                className="object-cover"
                sizes="48px"
              />
            </div>
            <div>
              <h2 className="font-display text-xl sm:text-2xl font-bold text-on-dark leading-tight">
                {language === "en" ? "Nav Jeevan Public School" : "नव जीवन पब्लिक स्कूल"}
              </h2>
              <p className="text-sm text-on-dark-muted mt-1.5 leading-relaxed">
                {language === "en"
                  ? "Established in 2011. Bilingual co-education from Nursery to Class VIII in Khabharabhar, Kaptanganj, Kushinagar."
                  : "2011 में स्थापित। खभराभार, कप्तानगंज, कुशीनगर में नर्सरी से कक्षा VIII तक द्विभाषी सह-शिक्षा।"}
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-3 shrink-0">
            <a
              href="https://wa.me/919415906899?text=Hello%20Nav%20Jeevan%20School%2C%20I%20have%20an%20admission%20inquiry."
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center justify-center gap-2 px-5 min-h-[44px] bg-accent hover:bg-accent-hover text-white font-semibold text-sm rounded-lg transition-colors"
              aria-label="WhatsApp Admission Help Desk"
            >
              <MessageSquare className="w-4 h-4" />
              <span>{t.common.admissionDesk}</span>
            </a>

            <a
              href="https://www.facebook.com/navjeevanschool2011/"
              target="_blank"
              rel="noopener noreferrer"
              className="w-11 h-11 rounded-lg bg-white/6 border border-white/10 text-on-dark-subtle hover:text-white hover:bg-white/12 flex items-center justify-center transition-colors"
              aria-label="Visit Facebook Page"
            >
              <svg className="w-4 h-4 fill-current" viewBox="0 0 24 24" aria-hidden="true">
                <path d="M22 12c0-5.52-4.48-10-10-10S2 6.48 2 12c0 4.84 3.44 8.87 8 9.8V15H8v-3h2V9.5C10 7.57 11.57 6 13.5 6H16v3h-2c-.55 0-1 .45-1 1v2h3v3h-3v6.8c4.56-.93 8-4.96 8-9.8z" />
              </svg>
            </a>

            <a
              href="https://youtube.com/@navjeevanschoolkhabharabha1894?si=2HN9rK9w_PlD4gkr"
              target="_blank"
              rel="noopener noreferrer"
              className="w-11 h-11 rounded-lg bg-white/6 border border-white/10 text-on-dark-subtle hover:text-white hover:bg-white/12 flex items-center justify-center transition-colors"
              aria-label="Visit YouTube Channel"
            >
              <svg className="w-4 h-4 fill-current" viewBox="0 0 24 24" aria-hidden="true">
                <path d="M23.498 6.163a3.003 3.003 0 0 0-2.11-2.11C19.517 3.545 12 3.545 12 3.545s-7.517 0-9.388.508a3.003 3.003 0 0 0-2.11 2.11C0 8.033 0 12 0 12s0 3.967.502 5.837a3.003 3.003 0 0 0 2.11 2.11c1.871.508 9.388.508 9.388.508s7.517 0 9.388-.508a3.003 3.003 0 0 0 2.11-2.11C24 15.967 24 12 24 12s0-3.967-.502-5.837zM9.545 15.568V8.432L15.818 12l-6.273 3.568z" />
              </svg>
            </a>

            <a
              href="https://whatsapp.com/channel/0029Vb6llG17j6g1HkdrW239"
              target="_blank"
              rel="noopener noreferrer"
              className="w-11 h-11 rounded-lg bg-white/6 border border-white/10 text-on-dark-subtle hover:text-white hover:bg-white/12 flex items-center justify-center transition-colors"
              aria-label="Follow WhatsApp Channel"
            >
              <svg className="w-4 h-4 fill-current" viewBox="0 0 24 24" aria-hidden="true">
                <path d="M.057 24l1.687-6.163c-1.041-1.804-1.588-3.849-1.587-5.946C.057 5.249 5.304 0 11.758 0c3.129 0 6.07 1.22 8.277 3.431 2.207 2.212 3.42 5.155 3.42 8.283 0 6.452-5.243 11.7-11.697 11.7-2.003 0-3.96-.518-5.701-1.51L0 24zm6.59-4.846c1.66.986 3.292 1.503 5.108 1.503 5.4 0 9.795-4.398 9.795-9.797 0-2.618-1.02-5.08-2.87-6.932-1.85-1.85-4.311-2.868-6.925-2.868-5.405 0-9.8 4.398-9.8 9.797-.002 1.773.461 3.504 1.34 5.025l-.974 3.564 3.666-.962zm10.867-7.15c-.294-.148-1.736-.856-2.004-.954-.268-.099-.463-.148-.658.148-.195.297-.756.954-.927 1.151-.17.196-.341.221-.635.074-.294-.148-1.24-.457-2.361-1.458-.873-.779-1.462-1.74-1.633-2.037-.17-.294-.018-.454.13-.601.132-.132.294-.345.441-.518.148-.173.197-.297.296-.494.099-.198.05-.371-.025-.518-.075-.148-.658-1.587-.9-2.18-.237-.569-.478-.492-.658-.502-.17-.009-.365-.01-.56-.01s-.51.074-.778.37c-.268.297-1.02 1.002-1.02 2.44 0 1.437 1.045 2.821 1.192 3.018.148.197 2.057 3.14 4.985 4.41.696.302 1.24.483 1.66.617.7.223 1.338.192 1.843.116.563-.084 1.736-.708 1.98-1.391.243-.684.243-1.272.17-1.391-.073-.119-.268-.198-.563-.347z" />
              </svg>
            </a>
          </div>
        </div>

        {/* Columns */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-10 py-12 text-left">
          <div>
            <h3 className="text-sm font-semibold text-on-dark mb-4">
              {t.common.exploreCampus}
            </h3>
            <ul className="flex flex-col gap-2.5 text-sm">
              {exploreLinks.map((link) => (
                <li key={link.href}>
                  <Link
                    href={link.href}
                    className="text-on-dark-muted hover:text-on-dark transition-colors inline-block py-0.5"
                  >
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          <div>
            <h3 className="text-sm font-semibold text-on-dark mb-4">
              {t.common.information}
            </h3>
            <ul className="flex flex-col gap-2.5 text-sm">
              {infoLinks.map((link) => (
                <li key={link.href}>
                  <Link
                    href={link.href}
                    className="text-on-dark-muted hover:text-on-dark transition-colors inline-block py-0.5"
                  >
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          <div>
            <h3 className="text-sm font-semibold text-on-dark mb-4">
              {t.common.campusTimings}
            </h3>
            <div className="flex flex-col gap-3 text-sm text-on-dark-muted tabular-nums">
              <div>
                <p className="font-medium text-on-dark">{t.common.summerHours}</p>
                <p className="text-xs mt-0.5">07:30 AM – 12:30 PM ({t.common.daysMonSat})</p>
              </div>
              <div>
                <p className="font-medium text-on-dark">{t.common.winterHours}</p>
                <p className="text-xs mt-0.5">08:30 AM – 01:30 PM ({t.common.daysMonSat})</p>
              </div>
              <div>
                <p className="font-medium text-on-dark">{t.common.sundayTimings}</p>
                <p className="text-xs mt-0.5">{t.common.sundayStatus}</p>
              </div>
            </div>
          </div>

          <div>
            <h3 className="text-sm font-semibold text-on-dark mb-4">
              {language === "en" ? "Contact & location" : "संपर्क और पता"}
            </h3>
            <div className="flex flex-col gap-3 text-sm text-on-dark-muted">
              <a
                href="tel:+919889897057"
                className="inline-flex items-center gap-2 hover:text-on-dark transition-colors tabular-nums"
              >
                <Phone className="w-4 h-4 shrink-0 text-primary-on-dark" />
                <span>+91 98898 97057</span>
              </a>
              <a
                href="mailto:navjeevanschool2011@gmail.com"
                className="inline-flex items-center gap-2 hover:text-on-dark transition-colors break-all"
              >
                <Mail className="w-4 h-4 shrink-0 text-primary-on-dark" />
                <span>navjeevanschool2011@gmail.com</span>
              </a>
              <div className="inline-flex items-start gap-2 leading-relaxed">
                <MapPin className="w-4 h-4 shrink-0 mt-0.5 text-primary-on-dark" />
                <span>
                  {language === "en"
                    ? "Khabharabhar, Kaptanganj, Kushinagar, UP – 274301"
                    : "खभराभार, कप्तानगंज, कुशीनगर, उ.प्र. – 274301"}
                </span>
              </div>
              <a
                href="https://www.google.com/maps/place/Nav+Jeevan+Public+School/@26.8790161,83.7086692,17z/data=!3m1!4b1!4m6!3m5!1s0x3993fb10720e70e7:0xd607f29150455540!8m2!3d26.8790161!4d83.7086692!16s%2Fg%2F1q64qk6fg?hl=en&entry=ttu"
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 text-sm font-medium text-on-dark underline decoration-white/30 hover:decoration-white transition-colors mt-1 w-fit"
              >
                <span>{t.common.openGps}</span>
                <ExternalLink className="w-3.5 h-3.5 shrink-0" />
              </a>
            </div>
          </div>
        </div>

        {/* Bottom row */}
        <div className="border-t border-white/10 pt-6 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-on-dark-muted">
          <p className="text-center sm:text-left">
            © {currentYear} Nav Jeevan Public School. {t.common.rightsReserved}
          </p>

          <div className="flex items-center gap-4">
            <span>{t.common.UPPattern}</span>
            <button
              type="button"
              onClick={scrollToTop}
              className="w-10 h-10 rounded-lg bg-white/6 border border-white/10 hover:bg-white/14 text-on-dark flex items-center justify-center transition-colors cursor-pointer"
              aria-label="Scroll to top"
            >
              <ArrowUp className="w-4 h-4" />
            </button>
          </div>
        </div>
      </div>

      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify({
            "@context": "https://schema.org",
            "@type": "School",
            name: "Nav Jeevan Public School",
            alternateName: [
              "NJPS",
              "NJPS Khabharabhar",
              "NJPS Kushinagar",
              "Nav Jeevan Public School Khabharabhar",
              "नव जीवन पब्लिक स्कूल",
              "नव जीवन पब्लिक स्कूल खभरबहार",
            ],
            description:
              "Nav Jeevan Public School (NJPS) is a co-educational UP-pattern school in Khabharabhar, Kaptanganj, Kushinagar, Uttar Pradesh, offering English and Hindi medium education from Nursery to Class 8 with smart classrooms, computer labs, and holistic development programs.",
            url: "https://njpskhabharabhar.vercel.app",
            logo: "https://njpskhabharabhar.vercel.app/navjeevanLogo.jpeg",
            image: "https://njpskhabharabhar.vercel.app/img-2.jpg",
            telephone: "+919889897057",
            email: "navjeevanschool2011@gmail.com",
            foundingDate: "2011",
            knowsAbout: [
              "UP Curriculum",
              "Primary Education",
              "IT Literacy",
              "Holistic Child Development",
            ],
            sameAs: [
              "https://www.facebook.com/navjeevanschool2011/",
              "https://youtube.com/@navjeevanschoolkhabharabha1894?si=2HN9rK9w_PlD4gkr",
              "https://whatsapp.com/channel/0029Vb6llG17j6g1HkdrW239",
            ],
            address: {
              "@type": "PostalAddress",
              streetAddress: "Khabharabhar, Kaptanganj",
              addressLocality: "Kushinagar",
              addressRegion: "Uttar Pradesh",
              postalCode: "274301",
              addressCountry: "IN",
            },
            geo: {
              "@type": "GeoCoordinates",
              latitude: 26.8790161,
              longitude: 83.7086692,
            },
            areaServed: [
              { "@type": "City", name: "Kaptanganj" },
              { "@type": "AdministrativeArea", name: "Kushinagar" },
              { "@type": "State", name: "Uttar Pradesh" },
            ],
            hasOfferCatalog: {
              "@type": "OfferCatalog",
              name: "Academic Programs",
              itemListElement: [
                {
                  "@type": "Course",
                  name: "Nursery to UKG (Pre-Primary)",
                  description: "Activity-based early childhood education program",
                },
                {
                  "@type": "Course",
                  name: "Class 1 to Class 5 (Primary)",
                  description: "UP-pattern primary education in English and Hindi medium",
                },
                {
                  "@type": "Course",
                  name: "Class 6 to Class 8 (Middle School)",
                  description:
                    "UP-pattern middle school education with science labs and computer training",
                },
              ],
            },
            amenityFeature: [
              { "@type": "LocationFeatureSpecification", name: "Smart Classrooms" },
              { "@type": "LocationFeatureSpecification", name: "Computer Lab" },
              { "@type": "LocationFeatureSpecification", name: "Library" },
              { "@type": "LocationFeatureSpecification", name: "Playground" },
              { "@type": "LocationFeatureSpecification", name: "Assembly Hall" },
            ],
          }),
        }}
      />
    </footer>
  );
}
