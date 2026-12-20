"use client";

import { useState, useEffect, useRef } from "react";
import Link from "next/link";
import Image from "next/image";
import { usePathname } from "next/navigation";
import {
  Phone,
  Lock,
  Menu,
  ChevronDown,
  History,
  Target,
  MessageCircle,
  MapPin,
  Languages,
} from "lucide-react";
import MobileMenu from "./MobileMenu";
import { navLinks } from "@/lib/navigation";
import { useLanguage } from "@/context/LanguageContext";
import { translations } from "@/lib/translations";
import { useHasNewNotices } from "@/lib/useHasNewNotices";

const aboutDropdown = [
  {
    label: "History",
    href: "/about/history",
    icon: History,
    desc: "Our journey since 2011",
  },
  {
    label: "Vision & Mission",
    href: "/about/vision-mission",
    icon: Target,
    desc: "What we stand for",
  },
  {
    label: "Manager's Message",
    href: "/about/message-manager",
    icon: MessageCircle,
    desc: "From the Management Desk",
  },
  {
    label: "Principal's Message",
    href: "/about/message-principal",
    icon: MessageCircle,
    desc: "From the Principal",
  },
  {
    label: "Director's Message",
    href: "/about/message-director",
    icon: MessageCircle,
    desc: "From the Director's Desk",
  },
  {
    label: "Find Us",
    href: "/about/find-us",
    icon: MapPin,
    desc: "Location & directions",
  },
];

export default function Navbar() {
  const pathname = usePathname();
  const [isOpen, setIsOpen] = useState(false);
  const [isScrolled, setIsScrolled] = useState(false);
  const [aboutOpen, setAboutOpen] = useState(false);
  const aboutWrapRef = useRef<HTMLDivElement>(null);

  const { language, toggleLanguage } = useLanguage();
  const t = translations[language];
  const { hasNew: hasNewNotice } = useHasNewNotices();

  const [prevPathname, setPrevPathname] = useState(pathname);
  if (pathname !== prevPathname) {
    setPrevPathname(pathname);
    setAboutOpen(false);
  }

  useEffect(() => {
    const handleScroll = () => setIsScrolled(window.scrollY > 8);
    window.addEventListener("scroll", handleScroll, { passive: true });
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  useEffect(() => {
    if (!aboutOpen) return;
    const handleClick = (e: MouseEvent) => {
      if (aboutWrapRef.current && !aboutWrapRef.current.contains(e.target as Node)) {
        setAboutOpen(false);
      }
    };
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setAboutOpen(false);
    };
    document.addEventListener("mousedown", handleClick);
    document.addEventListener("keydown", handleKey);
    return () => {
      document.removeEventListener("mousedown", handleClick);
      document.removeEventListener("keydown", handleKey);
    };
  }, [aboutOpen]);

  // Return null strictly after all hooks have run
  if (pathname?.startsWith("/admin")) return null;

  const translatedAboutDropdown = aboutDropdown.map((item) => {
    if (item.label === "History") {
      return {
        ...item,
        label: language === "en" ? "History" : "इतिहास",
        desc: language === "en" ? "Our journey since 2011" : "2011 से हमारा सफर",
      };
    }
    if (item.label === "Vision & Mission") {
      return {
        ...item,
        label: language === "en" ? "Vision & Mission" : "दृष्टिकोण और लक्ष्य",
        desc: language === "en" ? "What we stand for" : "हमारे आदर्श और मूल्य",
      };
    }
    if (item.label === "Director's Message") {
      return {
        ...item,
        label: language === "en" ? "Director's Message" : "निदेशक का संदेश",
        desc: language === "en" ? "From the Director's Desk" : "निदेशक डेस्क से संदेश",
      };
    }
    if (item.label === "Manager's Message") {
      return {
        ...item,
        label: language === "en" ? "Manager's Message" : "प्रबंधक का संदेश",
        desc: language === "en" ? "From the Management Desk" : "प्रबंधन डेस्क से संदेश",
      };
    }
    if (item.label === "Principal's Message") {
      return {
        ...item,
        label: language === "en" ? "Principal's Message" : "प्रधानाचार्य का संदेश",
        desc: language === "en" ? "From the Principal" : "प्रधानाचार्य की कलम से",
      };
    }
    return {
      ...item,
      label: language === "en" ? "Find Us" : "पता और मार्ग",
      desc: language === "en" ? "Location & directions" : "विद्यालय का नक्शा और मार्ग",
    };
  });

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

  return (
    <>
      <header
        className={`sticky top-0 z-40 w-full bg-surface/95 backdrop-blur-md border-b border-border transition-shadow duration-200 ${
          isScrolled ? "shadow-nav" : ""
        }`}
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-16 lg:h-[72px] gap-3">
            {/* Brand identity */}
            <Link
              href="/"
              className="flex items-center gap-2.5 min-w-0 shrink-0 group py-1"
              aria-label="Nav Jeevan Public School Home"
            >
              <div className="relative w-10 h-10 lg:w-11 lg:h-11 rounded-full overflow-hidden border border-border-strong bg-surface shrink-0">
                <Image
                  src="/navjeevanLogo.jpeg"
                  alt="Nav Jeevan Public School Logo"
                  fill
                  className="object-cover"
                  sizes="44px"
                  priority
                />
              </div>
              <div className="flex flex-col min-w-0 leading-tight">
                <span className="font-display text-sm sm:text-base font-bold text-foreground tracking-[-0.015em] truncate">
                  {language === "en" ? "Nav Jeevan Public School" : "नव जीवन पब्लिक स्कूल"}
                </span>
                <span className="text-xs text-neutral-muted truncate">
                  {language === "en"
                    ? "Khabharabhar, Kushinagar"
                    : "खभराभार, कुशीनगर"}
                </span>
              </div>
            </Link>

            {/* Primary single-row desktop nav */}
            <nav
              className="hidden lg:flex items-center gap-0.5 xl:gap-1"
              aria-label="Main Navigation"
            >
              {translatedNavLinks
                .filter((l) => l.href !== "/")
                .map((link) => {
                  const isActive =
                    pathname === link.href || pathname.startsWith(link.href + "/");
                  const isAbout = link.href === "/about";
                  const isNotices = link.href === "/notices";

                  if (isAbout) {
                    return (
                      <div key={link.href} ref={aboutWrapRef} className="relative">
                        <button
                          type="button"
                          onClick={() => setAboutOpen((o) => !o)}
                          className={`inline-flex items-center gap-1 px-3 py-2 rounded-lg text-[14px] font-medium whitespace-nowrap transition-colors cursor-pointer min-h-[40px] ${
                            isActive || aboutOpen
                              ? "text-primary bg-primary-light"
                              : "text-neutral-body hover:text-foreground hover:bg-neutral-light"
                          }`}
                          aria-expanded={aboutOpen}
                          aria-haspopup="menu"
                        >
                          <span>{link.label}</span>
                          <ChevronDown
                            className={`w-3.5 h-3.5 transition-transform duration-200 ${
                              aboutOpen ? "rotate-180" : ""
                            }`}
                          />
                        </button>

                        {aboutOpen && (
                          <div
                            role="menu"
                            className="absolute left-0 top-full mt-2 w-64 bg-surface rounded-xl border border-border shadow-menu py-1.5 z-50"
                          >
                            {translatedAboutDropdown.map((item) => {
                              const ItemIcon = item.icon;
                              return (
                                <Link
                                  key={item.href}
                                  href={item.href}
                                  role="menuitem"
                                  onClick={() => setAboutOpen(false)}
                                  className="flex items-start gap-3 px-3.5 py-2.5 hover:bg-primary-light transition-colors group"
                                >
                                  <ItemIcon className="w-4 h-4 text-primary shrink-0 mt-0.5" />
                                  <div className="min-w-0">
                                    <p className="text-sm font-semibold text-foreground group-hover:text-primary transition-colors leading-snug">
                                      {item.label}
                                    </p>
                                    <p className="text-xs text-neutral-muted leading-snug">
                                      {item.desc}
                                    </p>
                                  </div>
                                </Link>
                              );
                            })}
                          </div>
                        )}
                      </div>
                    );
                  }

                  return (
                    <Link
                      key={link.href}
                      href={link.href}
                      className={`relative inline-flex items-center px-3 py-2 rounded-lg text-[14px] font-medium whitespace-nowrap transition-colors min-h-[40px] ${
                        isActive
                          ? "text-primary bg-primary-light"
                          : "text-neutral-body hover:text-foreground hover:bg-neutral-light"
                      }`}
                      aria-current={isActive ? "page" : undefined}
                    >
                      <span>{link.label}</span>
                      {isNotices && hasNewNotice && (
                        <span
                          className="notif-dot notif-dot-sm top-1.5 right-1"
                          aria-label={language === "en" ? "New notice" : "नई सूचना"}
                        />
                      )}
                    </Link>
                  );
                })}
            </nav>

            {/* Right utilities (desktop) */}
            <div className="hidden lg:flex items-center gap-2 shrink-0">
              <button
                type="button"
                onClick={toggleLanguage}
                className="inline-flex items-center gap-1.5 px-3 min-h-[40px] rounded-lg border border-border hover:border-border-strong hover:bg-neutral-light text-sm font-medium text-foreground transition-colors cursor-pointer whitespace-nowrap"
                aria-label="Toggle language / भाषा बदलें"
              >
                <Languages className="w-4 h-4 text-primary" />
                <span>{language === "en" ? "हिन्दी" : "EN"}</span>
              </button>

              <Link
                href="/admin"
                className="inline-flex items-center gap-1.5 px-3 min-h-[40px] rounded-lg text-sm font-medium text-neutral-body hover:text-foreground hover:bg-neutral-light transition-colors whitespace-nowrap"
                aria-label={language === "en" ? "Staff Portal Login" : "स्टाफ पोर्टल लॉगिन"}
              >
                <Lock className="w-3.5 h-3.5" />
                <span>{language === "en" ? "Staff" : "स्टाफ"}</span>
              </Link>

              <Link
                href="/admissions?tab=apply"
                className="inline-flex items-center justify-center px-4 min-h-[40px] rounded-lg bg-primary hover:bg-primary-hover text-white text-sm font-semibold transition-colors whitespace-nowrap"
              >
                {language === "en" ? "Admissions" : "प्रवेश"}
              </Link>
            </div>

            {/* Mobile controls */}
            <div className="flex lg:hidden items-center gap-1.5 shrink-0">
              <button
                type="button"
                onClick={toggleLanguage}
                className="inline-flex items-center justify-center gap-1 px-2.5 min-h-[40px] min-w-[40px] rounded-lg border border-border bg-background text-foreground text-xs font-semibold cursor-pointer"
                aria-label="Switch Language / भाषा बदलें"
              >
                <Languages className="w-3.5 h-3.5 text-primary shrink-0" />
                <span>{language === "en" ? "हिन्दी" : "EN"}</span>
              </button>

              <a
                href="tel:+919889897057"
                className="inline-flex items-center justify-center w-10 h-10 rounded-lg bg-primary-light text-primary"
                aria-label="Call school"
              >
                <Phone className="w-[18px] h-[18px]" />
              </a>

              <button
                type="button"
                onClick={() => setIsOpen(true)}
                className="inline-flex items-center justify-center w-10 h-10 rounded-lg text-foreground hover:bg-neutral-light cursor-pointer"
                aria-label="Open menu"
              >
                <Menu className="w-5 h-5" />
              </button>
            </div>
          </div>
        </div>
      </header>

      <MobileMenu
        isOpen={isOpen}
        onClose={() => setIsOpen(false)}
        navLinks={translatedNavLinks}
        aboutDropdown={translatedAboutDropdown}
      />
    </>
  );
}
